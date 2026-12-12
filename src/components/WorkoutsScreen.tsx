import { Play } from 'lucide-react';
import { WORKOUTS } from '../data/workouts';
import { WorkoutCategory, WorkoutItem } from '../types';
import { MediaImage } from './MediaImage';

interface WorkoutsScreenProps {
  selectedCategory: WorkoutCategory | 'All';
  onSelectCategory: (cat: WorkoutCategory | 'All') => void;
  onStartWorkout: (workout: WorkoutItem) => void;
}

const FILTER_OPTIONS: (WorkoutCategory | 'All')[] = [
  'All',
  'Cardio',
  'Strength',
  'Yoga/Mind',
  'Legs & Abs',
];

export function WorkoutsScreen({
  selectedCategory,
  onSelectCategory,
  onStartWorkout,
}: WorkoutsScreenProps) {
  const filteredWorkouts =
    selectedCategory === 'All'
      ? WORKOUTS
      : WORKOUTS.filter((w) => w.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Workouts
          </h1>
          <p className="text-sm text-slate-400">
            5 guided 30-second routines engineered for strength, cardio, and focus
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter workouts by category"
          className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0D1B33] border border-slate-700/40 overflow-x-auto"
        >
          {FILTER_OPTIONS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-[#132647]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Workouts Grid / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredWorkouts.map((workout) => (
          <article
            key={workout.id}
            className="rounded-2xl bg-[#0D1B33] border border-slate-700/40 overflow-hidden flex flex-col sm:flex-row items-stretch hover:border-slate-600/80 transition-colors"
          >
            <div className="sm:w-44 md:w-48 aspect-[4/3] sm:aspect-auto shrink-0 overflow-hidden">
              <MediaImage
                src={workout.image}
                alt={workout.name}
                fallbackLabel={workout.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="text-emerald-400 font-medium">
                    {workout.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {workout.durationSeconds}s timer
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Goal {workout.targetReps} reps
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-white">
                  {workout.name}
                </h2>

                <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
                  {workout.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  ~{workout.baseKcal + workout.targetReps * workout.kcalPerRep} kcal
                </span>
                <button
                  type="button"
                  onClick={() => onStartWorkout(workout)}
                  className="min-h-[44px] px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>GO</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
