export type FitnessGoal =
  | 'Build Strength'
  | 'Burn Calories'
  | 'Daily Mobility'
  | 'Core & Endurance';

export type WorkoutCategory =
  | 'Cardio'
  | 'Strength'
  | 'Yoga/Mind'
  | 'Legs & Abs';

export type BmiCategory =
  | 'Underweight'
  | 'Healthy'
  | 'Overweight'
  | 'Obese';

export type AppTab = 'home' | 'workouts' | 'bmi' | 'progress' | 'profile';

export interface WorkoutItem {
  id: string;
  name: string;
  category: WorkoutCategory;
  durationSeconds: number;
  kcalPerRep: number;
  baseKcal: number;
  description: string;
  cue: string;
  image: string;
  targetReps: number;
}

export interface WorkoutLogEntry {
  id: string;
  workoutId: string;
  workoutName: string;
  category: WorkoutCategory;
  reps: number;
  durationSeconds: number;
  calories: number;
  completedAtIso: string;
}

export interface BmiRecordEntry {
  id: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
  category: BmiCategory;
  recordedAtIso: string;
}

export interface UserSessionData {
  uid: string;
  isCloudUser: boolean;
  name: string;
  goal: FitnessGoal;
  photoUrl: string;
  email?: string | null;
  totalReps: number;
  workoutsDone: number;
  caloriesBurned: number;
  lastBmi: number | null;
  lastBmiCategory: BmiCategory | null;
  workoutHistory: WorkoutLogEntry[];
  bmiHistory: BmiRecordEntry[];
}

export const FITNESS_GOALS: FitnessGoal[] = [
  'Build Strength',
  'Burn Calories',
  'Daily Mobility',
  'Core & Endurance',
];

export const MAX_NAME_LENGTH = 80;
export const MAX_PHOTO_URL_LENGTH = 500;
export const MIN_WEIGHT_KG = 20;
export const MAX_WEIGHT_KG = 400;
export const MIN_HEIGHT_CM = 80;
export const MAX_HEIGHT_CM = 260;
