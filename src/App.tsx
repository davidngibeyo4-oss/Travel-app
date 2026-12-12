import { onAuthStateChanged } from 'firebase/auth';
import { CheckCircle2, Dumbbell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BmiScreen } from './components/BmiScreen';
import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExerciseDetailScreen } from './components/ExerciseDetailScreen';
import { HomeScreen } from './components/HomeScreen';
import { LoginScreen } from './components/LoginScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ProgressScreen } from './components/ProgressScreen';
import { WorkoutsScreen } from './components/WorkoutsScreen';
import { WORKOUTS } from './data/workouts';
import { auth } from './firebase';
import {
  fetchCloudUserProfile,
  initFitProPersistence,
  loadActiveLocalSession,
  loginLocalSession,
  logoutFitPro,
  recordCompletedWorkout,
  saveBmiMeasurement,
  signInWithGoogleFitPro,
  updateProfileDetails,
} from './services/fitproStore';
import {
  AppTab,
  BmiCategory,
  FitnessGoal,
  UserSessionData,
  WorkoutCategory,
  WorkoutItem,
} from './types';

function FitProAppContent() {
  const [session, setSession] = useState<UserSessionData | null>(() =>
    loadActiveLocalSession()
  );
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<
    WorkoutCategory | 'All'
  >('All');
  const [activeWorkout, setActiveWorkout] = useState<WorkoutItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    void initFitProPersistence();

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const cloudProfile = await fetchCloudUserProfile(fbUser);
          if (cloudProfile) {
            setSession(cloudProfile);
          }
        } catch (err) {
          console.error('Failed to restore cloud session:', err);
        }
      }
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleLocalLogin = async (name: string, goal: FitnessGoal) => {
    const userSession = await loginLocalSession(name, goal);
    setSession(userSession);
    setActiveTab('home');
    setActiveWorkout(null);
  };

  const handleGoogleLogin = async (name?: string, goal?: FitnessGoal) => {
    const userSession = await signInWithGoogleFitPro(name, goal, session);
    setSession(userSession);
    setActiveTab('home');
    setActiveWorkout(null);
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveWorkout(null);
    setActiveTab(tab);
  };

  const handleSelectCategory = (category: WorkoutCategory) => {
    setSelectedCategory(category);
    setActiveWorkout(null);
    setActiveTab('workouts');
  };

  const handleStartWorkout = (workout: WorkoutItem) => {
    setActiveWorkout(workout);
    setActiveTab('workouts');
  };

  const handleFinishWorkout = async (
    workout: WorkoutItem,
    reps: number,
    elapsedSeconds: number
  ) => {
    if (!session) return;
    const updated = await recordCompletedWorkout(
      session,
      workout,
      reps,
      elapsedSeconds
    );
    setSession(updated);
    setActiveWorkout(null);
    setActiveTab('progress');
    setToastMessage(`Saved ${workout.name} (${reps} reps) to Progress.`);
  };

  const handleSaveBmi = async (
    weightKg: number,
    heightCm: number,
    bmi: number,
    category: BmiCategory
  ) => {
    if (!session) return;
    const updated = await saveBmiMeasurement(
      session,
      weightKg,
      heightCm,
      bmi,
      category
    );
    setSession(updated);
  };

  const handleUpdateProfile = async (name: string, goal: FitnessGoal) => {
    if (!session) return;
    const updated = await updateProfileDetails(session, name, goal);
    setSession(updated);
  };

  const handleLogout = async () => {
    await logoutFitPro();
    setSession(null);
    setActiveWorkout(null);
    setActiveTab('home');
    setSelectedCategory('All');
  };

  if (!authReady && !session) {
    return (
      <div className="min-h-screen bg-[#071121] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-slate-300">
          <Dumbbell className="w-6 h-6 text-emerald-400" />
          <span className="font-display text-lg font-semibold">Loading FitPro...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <LoginScreen
        onLocalLogin={handleLocalLogin}
        onGoogleLogin={handleGoogleLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#071121] text-slate-100 pb-24">
      {/* Clean Single-Row Top Header */}
      <header className="border-b border-slate-800/80 bg-[#071121]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-4 h-4" strokeWidth={2.2} />
            </span>
            <span>FitPro</span>
          </button>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            {(
              [
                ['home', 'Home'],
                ['workouts', 'Workouts'],
                ['bmi', 'BMI'],
                ['progress', 'Progress'],
                ['profile', 'Profile'],
              ] as [AppTab, string][]
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => handleSelectTab(tabId)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tabId && !activeWorkout
                    ? 'text-emerald-400 underline underline-offset-8 decoration-2'
                    : 'hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleStartWorkout(WORKOUTS[0])}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            Quick Start
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {toastMessage && (
          <div
            role="status"
            className="mb-6 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {activeWorkout ? (
          <ExerciseDetailScreen
            workout={activeWorkout}
            onBack={() => setActiveWorkout(null)}
            onFinishAndSave={handleFinishWorkout}
          />
        ) : activeTab === 'home' ? (
          <HomeScreen
            session={session}
            onStartWorkout={handleStartWorkout}
            onSelectCategory={handleSelectCategory}
            onNavigateTab={handleSelectTab}
          />
        ) : activeTab === 'workouts' ? (
          <WorkoutsScreen
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onStartWorkout={handleStartWorkout}
          />
        ) : activeTab === 'bmi' ? (
          <BmiScreen session={session} onSaveBmi={handleSaveBmi} />
        ) : activeTab === 'progress' ? (
          <ProgressScreen
            session={session}
            onNavigateTab={handleSelectTab}
          />
        ) : (
          <ProfileScreen
            session={session}
            onUpdateProfile={handleUpdateProfile}
            onConnectGoogle={() => handleGoogleLogin(session.name, session.goal)}
            onLogout={handleLogout}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FitProAppContent />
    </ErrorBoundary>
  );
}
