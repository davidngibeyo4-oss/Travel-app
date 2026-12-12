import { ArrowRight, Flame, Play, Scale } from 'lucide-react';
import { CATEGORIES, WORKOUTS } from '../data/workouts';
import { AppTab, UserSessionData, WorkoutCategory, WorkoutItem } from '../types';
import { MediaImage } from './MediaImage';

interface HomeScreenProps {
  session: UserSessionData;
  onStartWorkout: (workout: WorkoutItem) => void;
  onSelectCategory: (category: WorkoutCategory) => void;
  onNavigateTab: (tab: AppTab) => void;
}

export function HomeScreen({
  session,
  onStartWorkout,
  onSelectCategory,
  onNavigateTab,
}: HomeScreenProps) {
  const challengeWorkout = WORKOUTS[0]; // Push Ups 30s Daily Challenge
  const dailyTargetWorkouts = 3;
  const completedRatio = Math.min(1, session.workoutsDone / dailyTargetWorkouts);
  const ringRadius = 30;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - completedRatio);

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-400 tracking-wide">
            Goal · {session.goal}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Welcome, {session.name}
          </h1>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <span className="text-slate-400 text-xs block">Workouts</span>
            <span className="font-mono tabular-nums font-semibold text-white text-lg">
              {session.workoutsDone}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-700/50" />
          <div>
            <span className="text-slate-400 text-xs block">Calories</span>
            <span className="font-mono tabular-nums font-semibold text-emerald-400 text-lg">
              {session.caloriesBurned} kcal
            </span>
          </div>
        </div>
      </section>

      {/* Today's Challenge Hero Card */}
      <section aria-label="Today's Challenge">
        <div className="rounded-3xl bg-gradient-to-br from-[#102344] via-[#0D1B33] to-[#0A162B] border border-slate-700/50 p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                <Flame className="w-4 h-4" />
                <span>Today&apos;s Challenge</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-300">30 Seconds · Upper Body</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                {challengeWorkout.name} Power Sprint
              </h2>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Complete as many crisp-form push ups as you can in 30 seconds. Aim for {challengeWorkout.targetReps} reps to build momentum toward your {session.goal.toLowerCase()} target.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onStartWorkout(challengeWorkout)}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Challenge</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab('bmi')}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#071121]/80 hover:bg-[#132647] border border-slate-700/60 text-slate-200 font-medium text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Scale className="w-4 h-4 text-emerald-400" />
                  <span>Check BMI</span>
                </button>
              </div>
            </div>

            {/* Daily Progress Ring */}
            <div className="md:col-span-4 flex md:justify-end">
              <div className="rounded-2xl bg-[#071121]/80 border border-slate-700/40 px-6 py-5 flex items-center gap-4 w-full md:w-auto">
                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 76 76">
                    <circle
                      cx="38"
                      cy="38"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(148, 163, 184, 0.18)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="38"
                      cy="38"
                      r={ringRadius}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <span className="absolute font-mono tabular-nums text-sm font-bold text-white">
                    {Math.min(session.workoutsDone, dailyTargetWorkouts)}/{dailyTargetWorkouts}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">Daily Milestone</p>
                  <p className="text-xs text-slate-400">
                    {session.workoutsDone >= dailyTargetWorkouts
                      ? 'Target reached today'
                      : `${dailyTargetWorkouts - session.workoutsDone} sessions to go`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
              Training Categories
            </h2>
            <p className="text-sm text-slate-400">
              Choose a discipline to jump straight into guided drills
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('workouts')}
            className="min-h-[44px] px-3 text-sm font-medium text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>All Workouts</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className="group text-left rounded-2xl overflow-hidden bg-[#0D1B33] border border-slate-700/40 hover:border-emerald-400/60 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <MediaImage
                  src={category.image}
                  alt={category.title}
                  fallbackLabel={category.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071121] via-[#071121]/35 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="font-display text-lg font-bold text-white">
                    {category.title}
                  </h3>
                </div>
              </div>
              <div className="px-4 py-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs text-slate-300 truncate">{category.subtitle}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{category.workoutCount}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
