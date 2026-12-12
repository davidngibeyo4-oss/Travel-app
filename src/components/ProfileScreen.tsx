import { Check, CheckCircle2, Cloud, LogOut, Pencil, Target } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DEFAULT_AVATAR_URL } from '../data/workouts';
import { FITNESS_GOALS, FitnessGoal, MAX_NAME_LENGTH, UserSessionData } from '../types';
import { MediaImage } from './MediaImage';

interface ProfileScreenProps {
  session: UserSessionData;
  onUpdateProfile: (name: string, goal: FitnessGoal) => Promise<void>;
  onConnectGoogle: () => Promise<void>;
  onLogout: () => Promise<void>;
}

export function ProfileScreen({
  session,
  onUpdateProfile,
  onConnectGoogle,
  onLogout,
}: ProfileScreenProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(session.name);
  const [goal, setGoal] = useState<FitnessGoal>(session.goal);
  const [saving, setSaving] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Name cannot be empty.');
      return;
    }
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await onUpdateProfile(trimmed, goal);
      setEditing(false);
      setFeedback('Profile updated.');
    } catch {
      setError('Could not update your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    setFeedback(null);
    try {
      await onConnectGoogle();
      setFeedback('Connected to Google Cloud Sync.');
    } catch {
      setError('Google sign-in was cancelled or unavailable.');
    } finally {
      setConnecting(false);
    }
  };

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Profile
        </h1>
        <p className="text-sm text-slate-400">
          Manage your athlete identity, training goal, and session settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Identity & Photo Card */}
        <section className="lg:col-span-5 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-6 sm:p-8 flex flex-col items-center text-center justify-between gap-6">
          <div className="space-y-4 flex flex-col items-center">
            <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-emerald-400/70 bg-[#071121]">
              <MediaImage
                src={session.photoUrl || DEFAULT_AVATAR_URL}
                alt={`${session.name} profile picture`}
                fallbackLabel={session.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold text-white">
                {session.name}
              </h2>
              <p className="text-sm text-emerald-400 font-medium inline-flex items-center gap-1.5 justify-center">
                <Target className="w-4 h-4" />
                <span>{session.goal}</span>
              </p>
              {session.email && (
                <p className="text-xs text-slate-400 pt-1">{session.email}</p>
              )}
            </div>
          </div>

          <div className="w-full pt-4 border-t border-slate-700/40 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Storage Mode</span>
              <span className="text-slate-200 font-medium">
                {session.isCloudUser ? 'Cloud & Local Sync' : 'Saved Locally'}
              </span>
            </div>

            {!session.isCloudUser && (
              <button
                type="button"
                onClick={handleConnect}
                disabled={connecting}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#132647] hover:bg-[#19325C] border border-slate-600/50 text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Cloud className="w-4 h-4 text-emerald-400" />
                <span>
                  {connecting
                    ? 'Connecting Google...'
                    : 'Enable Google Cloud Sync'}
                </span>
              </button>
            )}
          </div>
        </section>

        {/* Details & Actions Card */}
        <section className="lg:col-span-7 rounded-3xl bg-[#0D1B33] border border-slate-700/40 p-6 sm:p-8 flex flex-col justify-between gap-6">
          {editing ? (
            <form onSubmit={handleSave} className="space-y-5" noValidate>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-white">
                  Edit Profile
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setName(session.name);
                    setGoal(session.goal);
                    setError(null);
                  }}
                  className="min-h-[40px] px-3 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="profile-name"
                  className="block text-sm font-medium text-slate-200"
                >
                  Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  maxLength={MAX_NAME_LENGTH}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#071121] border border-slate-700/60 text-white text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-sm font-medium text-slate-200">
                  Training Goal
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FITNESS_GOALS.map((item) => {
                    const active = goal === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setGoal(item)}
                        className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                            : 'bg-[#071121] border-slate-700/60 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        <span className="truncate">{item}</span>
                        {active && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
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

              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-white">
                  Athlete Details
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true);
                    setFeedback(null);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#132647] hover:bg-[#19325C] border border-slate-600/50 text-slate-100 text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Edit Name &amp; Goal</span>
                </button>
              </div>

              <dl className="divide-y divide-slate-700/40 text-sm">
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Name</dt>
                  <dd className="font-medium text-white">{session.name}</dd>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Primary Goal</dt>
                  <dd className="font-medium text-emerald-400">{session.goal}</dd>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Total Workouts</dt>
                  <dd className="font-mono tabular-nums font-medium text-white">
                    {session.workoutsDone}
                  </dd>
                </div>
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-slate-400">Last Saved BMI</dt>
                  <dd className="font-mono tabular-nums font-medium text-white">
                    {session.lastBmi !== null
                      ? `${session.lastBmi.toFixed(1)} (${session.lastBmiCategory})`
                      : 'Not recorded'}
                  </dd>
                </div>
              </dl>

              {feedback && (
                <p
                  role="status"
                  className="text-sm text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 rounded-xl px-4 py-3 inline-flex items-center gap-2 w-full"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{feedback}</span>
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="text-sm text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-xl px-4 py-3"
                >
                  {error}
                </p>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-slate-700/40">
            <button
              type="button"
              onClick={handleLogoutClick}
              disabled={loggingOut}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{loggingOut ? 'Logging Out...' : 'Log Out'}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
