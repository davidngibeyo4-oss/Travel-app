import {
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_AVATAR_URL } from '../data/workouts';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../firebase';
import {
  BmiCategory,
  BmiRecordEntry,
  FITNESS_GOALS,
  FitnessGoal,
  MAX_HEIGHT_CM,
  MAX_NAME_LENGTH,
  MAX_PHOTO_URL_LENGTH,
  MAX_WEIGHT_KG,
  MIN_HEIGHT_CM,
  MIN_WEIGHT_KG,
  UserSessionData,
  WorkoutItem,
  WorkoutLogEntry,
} from '../types';

const ACTIVE_UID_KEY = 'fitpro_active_uid_v1';
const USER_KEY_PREFIX = 'fitpro_user_v1_';

function makeLocalUid(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return `local_${slug || 'athlete'}`;
}

function makeRecordId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function sanitizeName(raw: string): string {
  return raw.trim().slice(0, MAX_NAME_LENGTH);
}

export function sanitizeGoal(raw: string): FitnessGoal {
  return FITNESS_GOALS.includes(raw as FitnessGoal)
    ? (raw as FitnessGoal)
    : 'Build Strength';
}

export function sanitizePhotoUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return DEFAULT_AVATAR_URL;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_PHOTO_URL_LENGTH) {
    return DEFAULT_AVATAR_URL;
  }
  return trimmed;
}

function saveLocalUser(data: UserSessionData): void {
  try {
    localStorage.setItem(ACTIVE_UID_KEY, data.uid);
    localStorage.setItem(`${USER_KEY_PREFIX}${data.uid}`, JSON.stringify(data));
  } catch (err) {
    console.warn('Unable to persist session locally:', err);
  }
}

export function loadLocalUserByUid(uid: string): UserSessionData | null {
  try {
    const raw = localStorage.getItem(`${USER_KEY_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserSessionData;
    if (!parsed || !parsed.name) return null;
    return {
      ...parsed,
      goal: sanitizeGoal(parsed.goal),
      photoUrl: sanitizePhotoUrl(parsed.photoUrl),
      workoutHistory: Array.isArray(parsed.workoutHistory)
        ? parsed.workoutHistory
        : [],
      bmiHistory: Array.isArray(parsed.bmiHistory) ? parsed.bmiHistory : [],
    };
  } catch {
    return null;
  }
}

export function loadActiveLocalSession(): UserSessionData | null {
  try {
    const activeUid = localStorage.getItem(ACTIVE_UID_KEY);
    if (!activeUid) return null;
    return loadLocalUserByUid(activeUid);
  } catch {
    return null;
  }
}

export function clearActiveLocalSessionFlag(): void {
  try {
    localStorage.removeItem(ACTIVE_UID_KEY);
  } catch {
    // ignore
  }
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function initFitProPersistence(): Promise<void> {
  await testConnection();
}

export async function fetchCloudUserProfile(
  fbUser: FirebaseUser
): Promise<UserSessionData | null> {
  const uid = fbUser.uid;
  const userPath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();

    const logsPath = `users/${uid}/workoutLogs`;
    let workoutHistory: WorkoutLogEntry[] = [];
    try {
      const logsSnap = await getDocs(
        query(
          collection(db, logsPath),
          where('userId', '==', uid),
          limit(30)
        )
      );
      workoutHistory = logsSnap.docs
        .map((d) => {
          const item = d.data();
          return {
            id: String(item.id ?? d.id),
            workoutId: String(item.workoutId ?? ''),
            workoutName: String(item.workoutName ?? 'Workout'),
            category: item.category ?? 'Strength',
            reps: Number(item.reps ?? 0),
            durationSeconds: Number(item.durationSeconds ?? 30),
            calories: Number(item.calories ?? 0),
            completedAtIso: timestampToIso(item.completedAt),
          } as WorkoutLogEntry;
        })
        .sort((a, b) => b.completedAtIso.localeCompare(a.completedAtIso));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, logsPath);
    }

    const bmiPath = `users/${uid}/bmiRecords`;
    let bmiHistory: BmiRecordEntry[] = [];
    try {
      const bmiSnap = await getDocs(
        query(
          collection(db, bmiPath),
          where('userId', '==', uid),
          limit(20)
        )
      );
      bmiHistory = bmiSnap.docs
        .map((d) => {
          const item = d.data();
          return {
            id: String(item.id ?? d.id),
            weightKg: Number(item.weightKg ?? 0),
            heightCm: Number(item.heightCm ?? 0),
            bmi: Number(item.bmi ?? 0),
            category: (item.category as BmiCategory) ?? 'Healthy',
            recordedAtIso: timestampToIso(item.recordedAt),
          };
        })
        .sort((a, b) => b.recordedAtIso.localeCompare(a.recordedAtIso));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, bmiPath);
    }

    const session: UserSessionData = {
      uid,
      isCloudUser: true,
      name: sanitizeName(String(data.name ?? fbUser.displayName ?? 'Athlete')),
      goal: sanitizeGoal(String(data.goal ?? 'Build Strength')),
      photoUrl: sanitizePhotoUrl(
        typeof data.photoUrl === 'string' && data.photoUrl
          ? data.photoUrl
          : fbUser.photoURL
      ),
      email: fbUser.email,
      totalReps: Number(data.totalReps ?? 0),
      workoutsDone: Number(data.workoutsDone ?? 0),
      caloriesBurned: Number(data.caloriesBurned ?? 0),
      lastBmi:
        typeof data.lastBmi === 'number' ? Number(data.lastBmi) : null,
      lastBmiCategory:
        typeof data.lastBmiCategory === 'string' &&
        data.lastBmiCategory !== 'None'
          ? (data.lastBmiCategory as BmiCategory)
          : null,
      workoutHistory,
      bmiHistory,
    };

    saveLocalUser(session);
    return session;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }
}

export async function loginLocalSession(
  rawName: string,
  rawGoal: FitnessGoal
): Promise<UserSessionData> {
  const name = sanitizeName(rawName);
  const goal = sanitizeGoal(rawGoal);
  const uid = makeLocalUid(name);
  const existing = loadLocalUserByUid(uid);

  const session: UserSessionData = existing
    ? {
        ...existing,
        name,
        goal,
        isCloudUser: false,
      }
    : {
        uid,
        isCloudUser: false,
        name,
        goal,
        photoUrl: DEFAULT_AVATAR_URL,
        email: null,
        totalReps: 0,
        workoutsDone: 0,
        caloriesBurned: 0,
        lastBmi: null,
        lastBmiCategory: null,
        workoutHistory: [],
        bmiHistory: [],
      };

  saveLocalUser(session);
  return session;
}

export async function signInWithGoogleFitPro(
  preferredName?: string,
  preferredGoal?: FitnessGoal,
  existingLocalData?: UserSessionData | null
): Promise<UserSessionData> {
  const result = await signInWithPopup(auth, googleProvider);
  const fbUser = result.user;
  const uid = fbUser.uid;

  const existingCloud = await fetchCloudUserProfile(fbUser);
  if (existingCloud) {
    // If the user typed a fresh name or goal on the form before clicking Google sign-in, preserve their explicit choice if provided
    const nextName = preferredName ? sanitizeName(preferredName) : existingCloud.name;
    const nextGoal = preferredGoal ? sanitizeGoal(preferredGoal) : existingCloud.goal;
    if (nextName !== existingCloud.name || nextGoal !== existingCloud.goal) {
      return updateProfileDetails(existingCloud, nextName, nextGoal, existingCloud.photoUrl);
    }
    return existingCloud;
  }

  const name = sanitizeName(
    preferredName || fbUser.displayName || 'FitPro Athlete'
  );
  const goal = sanitizeGoal(preferredGoal || 'Build Strength');
  const photoUrl = sanitizePhotoUrl(fbUser.photoURL);

  const seedReps = existingLocalData?.totalReps ?? 0;
  const seedWorkouts = existingLocalData?.workoutsDone ?? 0;
  const seedCalories = existingLocalData?.caloriesBurned ?? 0;

  const payload: Record<string, unknown> = {
    uid,
    name,
    goal,
    photoUrl,
    totalReps: Math.min(1000000, Math.max(0, Math.round(seedReps))),
    workoutsDone: Math.min(100000, Math.max(0, Math.round(seedWorkouts))),
    caloriesBurned: Math.min(10000000, Math.max(0, Math.round(seedCalories))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (
    existingLocalData?.lastBmi !== null &&
    existingLocalData?.lastBmi !== undefined &&
    existingLocalData?.lastBmiCategory
  ) {
    payload.lastBmi = existingLocalData.lastBmi;
    payload.lastBmiCategory = existingLocalData.lastBmiCategory;
  }

  const userPath = `users/${uid}`;
  try {
    await setDoc(doc(db, 'users', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, userPath);
  }

  const session: UserSessionData = {
    uid,
    isCloudUser: true,
    name,
    goal,
    photoUrl,
    email: fbUser.email,
    totalReps: Number(payload.totalReps),
    workoutsDone: Number(payload.workoutsDone),
    caloriesBurned: Number(payload.caloriesBurned),
    lastBmi: existingLocalData?.lastBmi ?? null,
    lastBmiCategory: existingLocalData?.lastBmiCategory ?? null,
    workoutHistory: existingLocalData?.workoutHistory ?? [],
    bmiHistory: existingLocalData?.bmiHistory ?? [],
  };

  saveLocalUser(session);
  return session;
}

export async function updateProfileDetails(
  session: UserSessionData,
  rawName: string,
  rawGoal: FitnessGoal,
  rawPhotoUrl?: string
): Promise<UserSessionData> {
  const name = sanitizeName(rawName) || session.name;
  const goal = sanitizeGoal(rawGoal);
  const photoUrl = sanitizePhotoUrl(rawPhotoUrl ?? session.photoUrl);

  const next: UserSessionData = {
    ...session,
    name,
    goal,
    photoUrl,
  };
  saveLocalUser(next);

  if (session.isCloudUser && auth.currentUser?.uid === session.uid) {
    const userPath = `users/${session.uid}`;
    try {
      await updateDoc(doc(db, 'users', session.uid), {
        name,
        goal,
        photoUrl,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  }

  return next;
}

export async function recordCompletedWorkout(
  session: UserSessionData,
  workout: WorkoutItem,
  reps: number,
  elapsedSeconds: number
): Promise<UserSessionData> {
  const safeReps = Math.min(10000, Math.max(0, Math.round(reps)));
  const safeDuration = Math.min(14400, Math.max(0, Math.round(elapsedSeconds)));
  const earnedCalories = Math.min(
    5000,
    Math.max(1, workout.baseKcal + safeReps * workout.kcalPerRep)
  );

  const logId = makeRecordId('log');
  const entry: WorkoutLogEntry = {
    id: logId,
    workoutId: workout.id,
    workoutName: workout.name,
    category: workout.category,
    reps: safeReps,
    durationSeconds: safeDuration,
    calories: earnedCalories,
    completedAtIso: new Date().toISOString(),
  };

  const nextTotalReps = Math.min(1000000, session.totalReps + safeReps);
  const nextWorkoutsDone = Math.min(100000, session.workoutsDone + 1);
  const nextCaloriesBurned = Math.min(
    10000000,
    session.caloriesBurned + earnedCalories
  );

  const next: UserSessionData = {
    ...session,
    totalReps: nextTotalReps,
    workoutsDone: nextWorkoutsDone,
    caloriesBurned: nextCaloriesBurned,
    workoutHistory: [entry, ...session.workoutHistory].slice(0, 30),
  };
  saveLocalUser(next);

  if (session.isCloudUser && auth.currentUser?.uid === session.uid) {
    const userRef = doc(db, 'users', session.uid);
    const logRef = doc(db, `users/${session.uid}/workoutLogs`, logId);
    const batch = writeBatch(db);
    batch.update(userRef, {
      totalReps: nextTotalReps,
      workoutsDone: nextWorkoutsDone,
      caloriesBurned: nextCaloriesBurned,
      updatedAt: serverTimestamp(),
    });
    batch.set(logRef, {
      id: logId,
      userId: session.uid,
      workoutId: workout.id,
      workoutName: workout.name,
      category: workout.category,
      reps: safeReps,
      durationSeconds: safeDuration,
      calories: earnedCalories,
      completedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `users/${session.uid}/workoutLogs/${logId}`
      );
    }
  }

  return next;
}

export function calculateBmiValue(
  weightKg: number,
  heightCm: number
): { bmi: number; category: BmiCategory } {
  const safeW = Math.min(MAX_WEIGHT_KG, Math.max(MIN_WEIGHT_KG, weightKg));
  const safeH = Math.min(MAX_HEIGHT_CM, Math.max(MIN_HEIGHT_CM, heightCm));
  const heightM = safeH / 100;
  const rawBmi = safeW / (heightM * heightM);
  const bmi = Number(rawBmi.toFixed(1));

  let category: BmiCategory = 'Healthy';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Healthy';
  else if (bmi < 30) category = 'Overweight';
  else category = 'Obese';

  return { bmi, category };
}

export async function saveBmiMeasurement(
  session: UserSessionData,
  weightKg: number,
  heightCm: number,
  bmi: number,
  category: BmiCategory
): Promise<UserSessionData> {
  const safeW = Number(
    Math.min(MAX_WEIGHT_KG, Math.max(MIN_WEIGHT_KG, weightKg)).toFixed(1)
  );
  const safeH = Number(
    Math.min(MAX_HEIGHT_CM, Math.max(MIN_HEIGHT_CM, heightCm)).toFixed(1)
  );
  const safeBmi = Number(Math.min(120, Math.max(5, bmi)).toFixed(1));

  const recordId = makeRecordId('bmi');
  const record: BmiRecordEntry = {
    id: recordId,
    weightKg: safeW,
    heightCm: safeH,
    bmi: safeBmi,
    category,
    recordedAtIso: new Date().toISOString(),
  };

  const next: UserSessionData = {
    ...session,
    lastBmi: safeBmi,
    lastBmiCategory: category,
    bmiHistory: [record, ...session.bmiHistory].slice(0, 20),
  };
  saveLocalUser(next);

  if (session.isCloudUser && auth.currentUser?.uid === session.uid) {
    const userRef = doc(db, 'users', session.uid);
    const bmiRef = doc(db, `users/${session.uid}/bmiRecords`, recordId);
    const batch = writeBatch(db);
    batch.update(userRef, {
      lastBmi: safeBmi,
      lastBmiCategory: category,
      updatedAt: serverTimestamp(),
    });
    batch.set(bmiRef, {
      id: recordId,
      userId: session.uid,
      weightKg: safeW,
      heightCm: safeH,
      bmi: safeBmi,
      category,
      recordedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `users/${session.uid}/bmiRecords/${recordId}`
      );
    }
  }

  return next;
}

export async function logoutFitPro(): Promise<void> {
  clearActiveLocalSessionFlag();
  if (auth.currentUser) {
    await signOut(auth);
  }
}
