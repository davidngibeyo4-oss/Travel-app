import { BarChart3, Dumbbell, Home, Scale, User } from 'lucide-react';
import { AppTab } from '../types';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string; Icon: typeof Home }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'workouts', label: 'Workouts', Icon: Dumbbell },
  { id: 'bmi', label: 'BMI', Icon: Scale },
  { id: 'progress', label: 'Progress', Icon: BarChart3 },
  { id: 'profile', label: 'Profile', Icon: User },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A162B]/95 backdrop-blur-md border-t border-slate-700/50 pb-safe"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-5 items-center h-16 px-2">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                active
                  ? 'text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.85} />
              <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
