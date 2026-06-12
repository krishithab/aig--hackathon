import { useTriageStore } from '../store/triageStore';

const NAV_ITEMS = [
  { id: 'start', icon: 'play_circle', label: 'Start', step: 0 },
  { id: 'assessment', icon: 'medical_services', label: 'Assessment', step: 1 },
  { id: 'summary', icon: 'assignment_turned_in', label: 'Summary', step: 7 },
];

export default function Header() {
  const language = useTriageStore((s) => s.language);
  const LANG_LABELS = { en: 'English', hi: 'हिन्दी', te: 'తెలుగు' };

  return (
    <header className="fixed top-0 w-full z-50 glass-panel shadow-sm">
      <div className="flex justify-between items-center px-6 h-16 w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto">
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-outlined text-primary"
            style={{ fontSize: '1.5rem' }}
          >
            clinical_notes
          </span>
          <h1 className="text-xl font-bold text-primary font-[var(--font-headline)]">
            Synapse AI
          </h1>
        </div>
        <span className="text-primary font-medium text-sm px-3 py-1 rounded-lg bg-surface-container-low">
          {LANG_LABELS[language] || 'English'}
        </span>
      </div>
    </header>
  );
}

export function BottomNav() {
  const currentStep = useTriageStore((s) => s.currentStep);
  const goToStep = useTriageStore((s) => s.goToStep);

  const getActiveTab = () => {
    if (currentStep === 0) return 'start';
    if (currentStep >= 1 && currentStep <= 6) return 'assessment';
    return 'summary';
  };

  const activeTab = getActiveTab();

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 glass-panel rounded-t-[2rem] shadow-[0_-8px_24px_rgba(24,28,32,0.06)]">
      <div className="max-w-md md:max-w-2xl lg:max-w-3xl mx-auto flex justify-around items-center px-4 pt-3 pb-6">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => goToStep(item.step)}
              className={`flex flex-col items-center justify-center px-6 py-2 rounded-full transition-all duration-300 active:scale-90 ${
                isActive
                  ? 'bg-surface-container-highest text-primary'
                  : 'text-on-surface-variant hover:opacity-80'
              }`}
            >
              <span
                className="material-symbols-outlined mb-1"
                style={
                  isActive
                    ? { fontVariationSettings: "'FILL' 1" }
                    : undefined
                }
              >
                {item.icon}
              </span>
              <span className="font-[var(--font-headline)] text-[10px] font-medium uppercase tracking-wider">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
