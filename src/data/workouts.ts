import { WorkoutCategory, WorkoutItem } from '../types';

export const DEFAULT_AVATAR_URL =
  '/src/assets/images/profile_athlete_avatar_1797084006118.jpg';

export interface CategoryShowcase {
  id: WorkoutCategory;
  title: WorkoutCategory;
  subtitle: string;
  workoutCount: string;
  image: string;
}

export const CATEGORIES: CategoryShowcase[] = [
  {
    id: 'Cardio',
    title: 'Cardio',
    subtitle: 'High-output conditioning',
    workoutCount: '30s intervals',
    image: '/src/assets/images/workout_cardio_jacks_1797084005740.jpg',
  },
  {
    id: 'Strength',
    title: 'Strength',
    subtitle: 'Upper-body bodyweight power',
    workoutCount: 'Controlled reps',
    image: '/src/assets/images/workout_pushups_1797084005443.jpg',
  },
  {
    id: 'Yoga/Mind',
    title: 'Yoga/Mind',
    subtitle: 'Breath & mindful tempo',
    workoutCount: 'Focused flow',
    image: '/src/assets/images/workout_mindful_yoga_1797084006134.jpg',
  },
  {
    id: 'Legs & Abs',
    title: 'Legs & Abs',
    subtitle: 'Lower body & core stability',
    workoutCount: '2 core drills',
    image: '/src/assets/images/workout_squats_1797084004522.jpg',
  },
];

export const WORKOUTS: WorkoutItem[] = [
  {
    id: 'push-ups',
    name: 'Push Ups',
    category: 'Strength',
    durationSeconds: 30,
    kcalPerRep: 1,
    baseKcal: 6,
    targetReps: 15,
    description:
      'Classic upper-body compound press targeting chest, triceps, and anterior shoulders with braced core alignment.',
    cue: 'Keep elbows tucked at 45 degrees and lower chest just above the floor.',
    image: '/src/assets/images/workout_pushups_1797084005443.jpg',
  },
  {
    id: 'squats',
    name: 'Squats',
    category: 'Legs & Abs',
    durationSeconds: 30,
    kcalPerRep: 1,
    baseKcal: 8,
    targetReps: 20,
    description:
      'Full-range bodyweight squat building quadriceps, glutes, and lower-body athletic stability.',
    cue: 'Drive knees outward over toes, keep chest tall, and power up through the heels.',
    image: '/src/assets/images/workout_squats_1797084004522.jpg',
  },
  {
    id: 'plank',
    name: 'Plank',
    category: 'Legs & Abs',
    durationSeconds: 30,
    kcalPerRep: 2,
    baseKcal: 10,
    targetReps: 5,
    description:
      'Isometric forearm hold activating deep transverse abdominals, glutes, and spinal stabilizers.',
    cue: 'Stack elbows beneath shoulders and press the floor away without letting hips sag.',
    image: '/src/assets/images/workout_plank_1797084006616.jpg',
  },
  {
    id: 'jumping-jacks',
    name: 'Jumping Jacks',
    category: 'Cardio',
    durationSeconds: 30,
    kcalPerRep: 1,
    baseKcal: 12,
    targetReps: 30,
    description:
      'Rhythmic full-body plyometric drill designed to elevate heart rate and warm up total-body coordination.',
    cue: 'Land softly on the balls of your feet and reach arms fully overhead each rep.',
    image: '/src/assets/images/workout_cardio_jacks_1797084005740.jpg',
  },
  {
    id: 'quiet-reps-mind',
    name: 'Quiet Reps Mind',
    category: 'Yoga/Mind',
    durationSeconds: 30,
    kcalPerRep: 1,
    baseKcal: 5,
    targetReps: 8,
    description:
      'Slow breath-paced mindful movement cycles pairing nasal breathing with controlled posture resets.',
    cue: 'Inhale for 4 seconds, pause smoothly, and count each complete breath cycle as one rep.',
    image: '/src/assets/images/workout_mindful_yoga_1797084006134.jpg',
  },
];
