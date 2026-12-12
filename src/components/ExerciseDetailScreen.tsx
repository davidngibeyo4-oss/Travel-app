import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { WorkoutItem } from '../types';
import { MediaImage } from './MediaImage';

interface ExerciseDetailScreenProps {
  workout: WorkoutItem;
  onBack: () => void;
  onFinishAndSave: (
    workout: WorkoutItem,
    reps: number,
    elapsedSeconds: number
  ) => Promise<void>;
}

const TOTAL_SECONDS = 30;

export function ExerciseDetailScreen({
  workout,
  onBack,
  onFinishAndSave,
}: ExerciseDetailScreenProps) {
  const [reps, setReps] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft <= 0) {
      setIsRunning(false);
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, secondsLeft]);

  const handleToggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(TOTAL_SECONDS);
      setIsRunning(true);
    } else {
      setIsRunning((prev) => !prev);
    }
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(TOTAL_SECONDS);
  };

  const handleAddRep = () => {
    setReps((prev) => Math.min(10000, prev + 1));
    if (error) setError(null);
  };

  const handleRemoveRep = () => {
    setReps((prev) => Math.max(0, prev - 1));
  };

  const handleFinish = async () => {
    setIsRunning(false);
    setSaving(true);
    setError(null);
    const elapsedSeconds = Math.max(1, TOTAL_SECONDS - secondsLeft);
    try {
      await onFinishAndSave(workout, reps, elapsedSeconds);
    } catch {
      setError('Unable to save your workout right now. Please try again.');
      setSaving(false);
    }
  };

  const progressRatio = secondsLeft / TOTAL_SECONDS;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);
  const formattedSeconds = `00:${String(secondsLeft).padStart(2, '0')}`;
  const estimatedCalories = workout.baseKcal + reps * workout.kcalPerRep;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0D1B33] hover:bg-[#132647] border border-slate-700/50 text-slate-200 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Workouts</span>
        </button>

        <span className="text-xs font-medium text-emerald-400">
          {workout.category} · 30s Drill
        </span>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Exercise Image & Form Guide */}
        <div className="lg:col-span-6 rounded-3xl bg-[#0D1B33] border border-slate-700/40 overflow-hidden flex flex-col">
          <div className="relative aspect-[4/3] w-full overflow-hidden">
            <MediaImage
              src={workout.image}
              alt={workout.name}
              fallbackLabel={workout.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B33] via-transparent to-transparent" />
          </div>

          <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {workout.name}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                {workout.description}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-700/40 space-y-1">
              <p className="text-xs font-semibold text-emerald-400">
                Coaching Cue
              </p>
              <p className="text-sm text-slate-300">{workout.cue}</p>
            </div>
          </div>
        </div>

        {/* Right: Counter + 30s Timer + Action Buttons */}
        <div className="lg:col-span-6 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-6 sm:p-8 flex flex-col justify-between gap-6">
          {/* 30-Second Timer */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.16)"
                  strokeWidth="8"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke={secondsLeft === 0 ? '#22c55e' : '#10b981'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="font-mono tabular-nums text-3xl font-bold text-white">
                  {formattedSeconds}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">
                  {secondsLeft === 0
                    ? 'Time Complete'
                    : isRunning
                    ? 'Active'
                    : '30s Timer'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleToggleTimer}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#132647] hover:bg-[#19325C] border border-slate-600/50 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4 text-emerald-400" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-emerald-400 fill-current" />
                    <span>{secondsLeft === 0 ? 'Restart 30s' : 'Start Timer'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetTimer}
                aria-label="Reset 30 second timer"
                className="min-h-[44px] min-w-[44px] p-2.5 rounded-xl bg-[#071121] hover:bg-[#132647] border border-slate-700/60 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="border-t border-slate-700/40 pt-6 space-y-5">
            {/* Rep Counter */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">Rep Counter</p>
                <p className="font-mono tabular-nums text-4xl font-bold text-white mt-0.5">
                  {reps}
                </p>
                <p className="text-xs text-slate-400 mt-1 font-mono tabular-nums">
                  Est. {estimatedCalories} kcal · Target {workout.targetReps}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRemoveRep}
                  disabled={reps === 0}
                  aria-label="Decrease rep count"
                  className="min-h-[48px] min-w-[48px] rounded-xl bg-[#071121] hover:bg-[#132647] disabled:opacity-40 border border-slate-700/60 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Minus className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={handleAddRep}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Rep</span>
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-xl px-4 py-3"
              >
                {error}
              </p>
            )}

            {/* Finish & Save CTA */}
            <button
              type="button"
              onClick={handleFinish}
              disabled={saving}
              className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-60 text-slate-950 font-bold text-base inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{saving ? 'Saving Workout...' : 'Finish & Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
