import { Building2, Compass, Landmark, Users, ShieldAlert } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  favoritesCount: number;
}

export default function Header({ activeTab, setActiveTab, favoritesCount }: HeaderProps) {
  const tabs = [
    { id: 'explorer', label: 'Estates', icon: Building2 },
    { id: 'quiz', label: 'Matchmaker', icon: Compass },
    { id: 'mortgage', label: 'Mortgage', icon: Landmark },
    { id: 'advisors', label: 'Advisors', icon: Users },
    { id: 'console', label: 'Agent Hub', icon: ShieldAlert },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/45 backdrop-blur-xl border-b border-white/50 p-4 transition-all duration-300 shadow-xs/60">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand Typography */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('explorer')}>
          <div className="w-10 h-10 rounded-full bg-stone-900 flex items-center justify-center text-white font-serif text-lg tracking-widest hover:scale-105 transition-transform duration-300">
            A
          </div>
          <div>
            <span className="font-display font-medium text-lg tracking-widest text-stone-900 block">
              AURA ESTATES
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-stone-500 block">
              Vanguard Luxury Portfolio
            </span>
          </div>
        </div>

        {/* Elegant iOS-Style Segmented Tab Capsules */}
        <nav className="flex items-center bg-white/40 backdrop-blur-md p-1 rounded-full border border-white/50 shadow-inner max-w-full overflow-x-auto hide-scrollbar">
          <div className="flex items-center gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-btn-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center justify-center gap-2 px-4 py-2 rounded-full font-sans text-xs font-semibold tracking-wide transition-all duration-300 whitespace-nowrap outline-none ${
                    isActive
                      ? 'bg-stone-900 text-white shadow-md scale-102 font-bold'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.id === 'explorer' && favoritesCount > 0 && (
                    <span className="ml-1 w-4 h-4 bg-amber-600 text-[9px] text-white flex items-center justify-center rounded-full font-bold">
                      {favoritesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}
