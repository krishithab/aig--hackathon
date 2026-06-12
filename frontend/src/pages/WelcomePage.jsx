import { useTriageStore } from '../store/triageStore';

const LANGUAGES = [
  {
    id: 'en',
    label: 'English',
    sub: 'Default',
    icon: 'language',
    iconBg: 'bg-secondary-fixed-dim',
    iconColor: 'text-on-secondary-fixed-variant',
  },
  {
    id: 'hi',
    label: 'Hindi (नमस्ते)',
    sub: 'Regional',
    icon: 'translate',
    iconBg: 'bg-surface-container-highest',
    iconColor: 'text-on-surface-variant',
  },
  {
    id: 'te',
    label: 'Telugu (నమస్కారం)',
    sub: 'Regional',
    icon: 'language_korean_latin',
    iconBg: 'bg-surface-container-highest',
    iconColor: 'text-on-surface-variant',
  },
];

export default function WelcomePage() {
  const language = useTriageStore((s) => s.language);
  const setLanguage = useTriageStore((s) => s.setLanguage);
  const startAssessment = useTriageStore((s) => s.startAssessment);
  const hasIncomplete = useTriageStore((s) => s.hasIncompleteSession);
  const currentStep = useTriageStore((s) => s.currentStep);
  const goToStep = useTriageStore((s) => s.goToStep);

  const handleStart = () => {
    startAssessment();
  };

  const handleResume = () => {
    goToStep(currentStep);
  };

  return (
    <main className="flex-1 w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-6 pt-24 pb-32 flex flex-col page-enter">
      {/* Hero */}
      <section className="mb-10 mt-4 text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 mb-6 rounded-3xl bg-secondary-container text-on-secondary-container">
          <span
            className="material-symbols-outlined text-5xl"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            health_and_safety
          </span>
        </div>
        <h2 className="text-4xl font-[var(--font-headline)] font-extrabold text-primary leading-tight mb-3">
          Welcome to your health guide.
        </h2>
        <p className="text-on-surface-variant text-lg">
          Quickly assess symptoms and get medical guidance tailored for you.
        </p>
      </section>

      {/* Session recovery banner */}
      {hasIncomplete() && (
        <div className="bg-tertiary-fixed/20 border border-tertiary-fixed-dim/30 rounded-2xl p-4 mb-6 flex items-center gap-3">
          <span className="material-symbols-outlined text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
            restore
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-on-surface">Incomplete session found</p>
            <p className="text-xs text-on-surface-variant">You were on step {currentStep} of 5.</p>
          </div>
          <button
            onClick={handleResume}
            className="px-4 py-2 rounded-full bg-tertiary text-on-tertiary text-xs font-bold active:scale-95 transition-transform"
          >
            Resume
          </button>
        </div>
      )}

      {/* Language Selection */}
      <section className="space-y-4 mb-10">
        <h3 className="font-[var(--font-headline)] font-bold text-primary px-1">
          Choose Language
        </h3>
        {LANGUAGES.map((lang) => (
          <button
            key={lang.id}
            onClick={() => setLanguage(lang.id)}
            className={`w-full text-left rounded-xl p-5 flex items-center justify-between shadow-[0_4px_12px_rgba(24,28,32,0.04)] transition-all group active:scale-[0.98] ${
              language === lang.id
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest hover:bg-surface-container-low'
            }`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  language === lang.id
                    ? 'bg-white/20 text-white'
                    : `${lang.iconBg} ${lang.iconColor}`
                }`}
              >
                <span className="material-symbols-outlined text-2xl">
                  {lang.icon}
                </span>
              </div>
              <div>
                <div className={`font-[var(--font-headline)] font-semibold text-lg ${
                  language === lang.id ? 'text-white' : 'text-on-surface'
                }`}>
                  {lang.label}
                </div>
                <div className={`text-xs uppercase tracking-widest ${
                  language === lang.id ? 'text-white/70' : 'text-on-surface-variant'
                }`}>
                  {lang.sub}
                </div>
              </div>
            </div>
            <span
              className={`material-symbols-outlined transition-opacity ${
                language === lang.id
                  ? 'text-white opacity-100'
                  : 'text-primary opacity-0 group-hover:opacity-100'
              }`}
              style={
                language === lang.id
                  ? { fontVariationSettings: "'FILL' 1" }
                  : undefined
              }
            >
              {language === lang.id ? 'check_circle' : 'radio_button_unchecked'}
            </span>
          </button>
        ))}
      </section>

      {/* Start Button */}
      <div className="mt-auto pt-6">
        <button
          onClick={handleStart}
          className="w-full soul-gradient text-white font-[var(--font-headline)] font-bold text-xl py-5 rounded-full flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-transform duration-200"
        >
          Start Assessment
          <span className="material-symbols-outlined">play_circle</span>
        </button>
        <p className="text-center text-on-surface-variant text-xs mt-4 px-6 italic">
          By starting, you agree to our terms. This is not a substitute for
          professional medical advice.
        </p>
      </div>
    </main>
  );
}
