import { Activity, ArrowRight, CheckCircle2, Flame, Repeat, Scale } from 'lucide-react';
import { AppTab, UserSessionData } from '../types';

interface ProgressScreenProps {
  session: UserSessionData;
  onNavigateTab: (tab: AppTab) => void;
}

function formatDateLabel(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

export function ProgressScreen({
  session,
  onNavigateTab,
}: ProgressScreenProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Progress
        </h1>
        <p className="text-sm text-slate-400">
          Your saved lifetime training totals and body mass index measurements
        </p>
      </div>

      {/* 4 Primary Metric Cards */}
      <section
        aria-label="Lifetime Statistics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-2xl bg-[#0D1B33] border border-slate-700/40 p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Reps</span>
            <Repeat className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-white">
            {session.totalReps}
          </p>
          <p className="text-xs text-slate-400">Completed across all drills</p>
        </div>

        <div className="rounded-2xl bg-[#0D1B33] border border-slate-700/40 p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Workouts Done</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-white">
            {session.workoutsDone}
          </p>
          <p className="text-xs text-slate-400">Finished &amp; saved sessions</p>
        </div>

        <div className="rounded-2xl bg-[#0D1B33] border border-slate-700/40 p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Calories Burned</span>
            <Flame className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-emerald-400">
            {session.caloriesBurned}
            <span className="text-sm font-normal text-slate-400 ml-1.5">kcal</span>
          </p>
          <p className="text-xs text-slate-400">Estimated active burn</p>
        </div>

        <div className="rounded-2xl bg-[#0D1B33] border border-slate-700/40 p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Last BMI</span>
            <Scale className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-mono tabular-nums text-3xl font-bold text-white">
            {session.lastBmi !== null ? session.lastBmi.toFixed(1) : '--'}
          </p>
          <p className="text-xs text-slate-300">
            {session.lastBmiCategory
              ? `Status: ${session.lastBmiCategory}`
              : 'No BMI saved yet'}
          </p>
        </div>
      </section>

      {/* Activity & BMI Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Workouts */}
        <section className="lg:col-span-7 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Recent Workouts
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('workouts')}
              className="min-h-[40px] px-3 text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Start Workout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {session.workoutHistory.length === 0 ? (
            <div className="py-10 text-center space-y-3 border-t border-slate-700/40">
              <Activity className="w-7 h-7 text-slate-500 mx-auto" />
              <p className="text-sm text-slate-300">No workouts saved yet</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Pick any drill from Workouts, count your reps, and tap Finish &amp; Save to record your progress.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-700/40">
              {session.workoutHistory.slice(0, 8).map((entry) => (
                <li
                  key={entry.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {entry.workoutName}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {entry.category} · {formatDateLabel(entry.completedAtIso)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums text-sm font-semibold text-emerald-400">
                      {entry.reps} reps
                    </p>
                    <p className="font-mono tabular-nums text-xs text-slate-400">
                      {entry.calories} kcal · {entry.durationSeconds}s
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Saved BMI History */}
        <section className="lg:col-span-5 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-white">
              BMI Log
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('bmi')}
              className="min-h-[40px] px-3 text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Calculate BMI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {session.bmiHistory.length === 0 ? (
            <div className="py-10 text-center space-y-3 border-t border-slate-700/40">
              <Scale className="w-7 h-7 text-slate-500 mx-auto" />
              <p className="text-sm text-slate-300">No BMI entries saved</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Use the BMI Calculator to record your weight, height, and body mass index.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-700/40">
              {session.bmiHistory.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.category}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                      {item.weightKg} kg · {item.heightCm} cm
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums text-base font-bold text-emerald-400">
                      {item.bmi.toFixed(1)}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatDateLabel(item.recordedAtIso)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
