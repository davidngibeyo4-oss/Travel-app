import { ArrowRight, Check, Cloud, Dumbbell } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { FITNESS_GOALS, FitnessGoal, MAX_NAME_LENGTH } from '../types';

interface LoginScreenProps {
  onLocalLogin: (name: string, goal: FitnessGoal) => Promise<void>;
  onGoogleLogin: (name?: string, goal?: FitnessGoal) => Promise<void>;
}

export function LoginScreen({ onLocalLogin, onGoogleLogin }: LoginScreenProps) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState<FitnessGoal>('Build Strength');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<'local' | 'google' | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name to get started.');
      return;
    }
    setError(null);
    setLoading('local');
    try {
      await onLocalLogin(trimmed, goal);
    } catch {
      setError('Could not save your profile. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading('google');
    try {
      await onGoogleLogin(name.trim() || undefined, goal);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user')) {
        setError('Google sign-in was closed before finishing.');
      } else {
        setError('Google sign-in could not be completed. You can continue with Name and Goal above.');
      }
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#071121] text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Athletic Brand Panel */}
        <div className="lg:col-span-5 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-7 sm:p-8 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Dumbbell className="w-5 h-5" strokeWidth={2.2} />
              </div>
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                FitPro
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Train with precision every day
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Track guided 30-second drills, count every rep, monitor your BMI, and keep your training milestones saved across sessions.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-700/40 grid grid-cols-3 gap-4">
            <div>
              <p className="font-mono tabular-nums text-xl font-bold text-white">5</p>
              <p className="text-xs text-slate-400 mt-0.5">Core Drills</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-xl font-bold text-white">30s</p>
              <p className="text-xs text-slate-400 mt-0.5">Guided Timer</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-xl font-bold text-emerald-400">BMI</p>
              <p className="text-xs text-slate-400 mt-0.5">Health Check</p>
            </div>
          </div>
        </div>

        {/* Right Login Form Card */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-7 sm:p-9 flex flex-col justify-center">
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-semibold text-white">
                Set up your athlete profile
              </h2>
              <p className="text-sm text-slate-400">
                Tell us your name and primary training goal to personalize your dashboard.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="fitpro-name"
                className="block text-sm font-medium text-slate-200"
              >
                Your Name
              </label>
              <input
                id="fitpro-name"
                type="text"
                value={name}
                maxLength={MAX_NAME_LENGTH}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. Alex Morgan"
                autoComplete="name"
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#071121] border border-slate-700/60 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition-colors"
              />
            </div>

            <div className="space-y-2.5">
              <span className="block text-sm font-medium text-slate-200">
                Primary Goal
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FITNESS_GOALS.map((item) => {
                  const selected = goal === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setGoal(item)}
                      className={`min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-2 text-sm font-medium transition-colors ${
                        selected
                          ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                          : 'bg-[#071121] border-slate-700/60 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{item}</span>
                      {selected && (
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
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

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                disabled={loading !== null}
                className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-60 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>
                  {loading === 'local' ? 'Saving Profile...' : 'Continue to FitPro'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-700/50" />
                <span className="px-3 text-xs text-slate-400">or sync across devices</span>
                <div className="flex-grow border-t border-slate-700/50" />
              </div>

              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading !== null}
                className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#132647] hover:bg-[#19325C] border border-slate-600/50 disabled:opacity-60 text-slate-100 font-medium text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <Cloud className="w-4 h-4 text-emerald-400" />
                <span>
                  {loading === 'google'
                    ? 'Connecting Google Account...'
                    : 'Continue with Google Cloud Sync'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
