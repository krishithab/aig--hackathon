import QuestionCard from '../components/QuestionCard';
import VoiceInput from '../components/VoiceInput';
import { useTriageStore } from '../store/triageStore';

/* ── Step configurations ── */
const PAIN_TYPES = [
  { id: 'sharp', icon: 'turn_sharp_right', title: 'Sharp / Stabbing', desc: 'Sudden, intense, and localized' },
  { id: 'dull', icon: 'circle', title: 'Dull / Aching', desc: 'Constant, heavy, and widespread' },
  { id: 'burning', icon: 'bolt', title: 'Burning / Tingling', desc: 'Hot, electric, or pins and needles' },
  { id: 'cramping', icon: 'compress', title: 'Cramping / Squeezing', desc: 'Tightening, pressure-like' },
  { id: 'throbbing', icon: 'pulse_alert', title: 'Throbbing / Pulsating', desc: 'Rhythmic, pounding sensation' },
];

const DURATIONS = [
  { id: 'minutes', icon: 'timer', title: 'Just started', desc: 'Less than 30 minutes ago' },
  { id: 'hours', icon: 'schedule', title: 'A few hours', desc: 'Started earlier today' },
  { id: 'days', icon: 'date_range', title: 'A few days', desc: '2–7 days of symptoms' },
  { id: 'weeks', icon: 'calendar_month', title: 'Over a week', desc: 'Persistent or recurring' },
];

const SEVERITY_LABELS = [
  '', 'Minimal', 'Mild', 'Moderate', 'Moderate',
  'Significant', 'Significant', 'Severe', 'Severe',
  'Very Severe', 'Worst Possible'
];

const SEVERITY_COLORS = [
  '', '#88d982', '#88d982', '#76d6d5', '#76d6d5',
  '#90cdff', '#90cdff', '#f0a030', '#f0a030',
  '#e05050', '#ba1a1a'
];

export default function QuestionsPage() {
  const currentStep = useTriageStore((s) => s.currentStep);
  const answers = useTriageStore((s) => s.answers);
  const nextStep = useTriageStore((s) => s.nextStep);
  const prevStep = useTriageStore((s) => s.prevStep);
  const setPainType = useTriageStore((s) => s.setPainType);
  const setSeverity = useTriageStore((s) => s.setSeverity);
  const setDuration = useTriageStore((s) => s.setDuration);
  const setAdditionalNotes = useTriageStore((s) => s.setAdditionalNotes);
  const setVoiceTranscript = useTriageStore((s) => s.setVoiceTranscript);

  const stepIndex = currentStep; // 2, 3, 4, or 5
  const progress = (stepIndex / 5) * 100;

  const canProceed = () => {
    switch (stepIndex) {
      case 2: return !!answers.painType;
      case 3: return answers.severity > 0;
      case 4: return !!answers.duration;
      case 5: return true; // notes are optional
      default: return false;
    }
  };

  const renderStep = () => {
    switch (stepIndex) {
      case 2:
        return (
          <div className="page-enter">
            <section className="mb-8">
              <h1 className="font-[var(--font-headline)] headline-md text-primary tracking-tight mb-3">
                How would you describe the pain?
              </h1>
              <p className="text-on-surface-variant body-sm leading-relaxed">
                Select the option that best matches your physical sensation. You can also use voice.
              </p>
            </section>
            <div className="space-y-4 mb-8">
              {PAIN_TYPES.map((pt) => (
                <QuestionCard
                  key={pt.id}
                  icon={pt.icon}
                  title={pt.title}
                  description={pt.desc}
                  isSelected={answers.painType === pt.id}
                  onClick={() => setPainType(pt.id)}
                />
              ))}
            </div>
            <VoiceInput
              onTranscript={(text) => {
                setVoiceTranscript(text);
                // Simple keyword match for pain type from voice
                const lower = text.toLowerCase();
                if (lower.includes('sharp') || lower.includes('stab')) setPainType('sharp');
                else if (lower.includes('dull') || lower.includes('ach')) setPainType('dull');
                else if (lower.includes('burn') || lower.includes('tingl')) setPainType('burning');
                else if (lower.includes('cramp') || lower.includes('squeez') || lower.includes('pressure')) setPainType('cramping');
                else if (lower.includes('throb') || lower.includes('puls')) setPainType('throbbing');
              }}
            />
          </div>
        );

      case 3:
        return (
          <div className="page-enter">
            <section className="mb-8">
              <h1 className="font-[var(--font-headline)] headline-md text-primary tracking-tight mb-3">
                Rate the severity
              </h1>
              <p className="text-on-surface-variant body-sm leading-relaxed">
                On a scale of 1–10, how intense is the discomfort right now?
              </p>
            </section>

            {/* Severity display */}
            <div className="bg-surface-container-low rounded-3xl p-8 mb-8 text-center">
              <div
                className="text-7xl font-[var(--font-headline)] font-extrabold mb-2 transition-colors duration-300"
                style={{ color: SEVERITY_COLORS[answers.severity] || 'var(--color-primary)' }}
              >
                {answers.severity}
              </div>
              <p
                className="text-sm font-semibold uppercase tracking-widest mb-6 transition-colors duration-300"
                style={{ color: SEVERITY_COLORS[answers.severity] || 'var(--color-on-surface-variant)' }}
              >
                {SEVERITY_LABELS[answers.severity] || ''}
              </p>

              {/* Slider */}
              <input
                type="range"
                min="1"
                max="10"
                value={answers.severity}
                onChange={(e) => setSeverity(parseInt(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, ${SEVERITY_COLORS[answers.severity]} ${
                    ((answers.severity - 1) / 9) * 100
                  }%, var(--color-surface-container-highest) ${
                    ((answers.severity - 1) / 9) * 100
                  }%)`,
                  accentColor: SEVERITY_COLORS[answers.severity],
                }}
              />
              <div className="flex justify-between mt-2 text-[10px] text-on-surface-variant font-medium">
                <span>1 — Mild</span>
                <span>10 — Worst</span>
              </div>
            </div>

            {/* Quick select chips */}
            <div className="flex flex-wrap gap-2 justify-center">
              {[1, 3, 5, 7, 10].map((val) => (
                <button
                  key={val}
                  onClick={() => setSeverity(val)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all active:scale-95 ${
                    answers.severity === val
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-highest text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="page-enter">
            <section className="mb-8">
              <h1 className="font-[var(--font-headline)] headline-md text-primary tracking-tight mb-3">
                How long have you felt this?
              </h1>
              <p className="text-on-surface-variant body-sm leading-relaxed">
                Select the duration that best describes when symptoms started.
              </p>
            </section>
            <div className="space-y-4">
              {DURATIONS.map((dur) => (
                <QuestionCard
                  key={dur.id}
                  icon={dur.icon}
                  title={dur.title}
                  description={dur.desc}
                  isSelected={answers.duration === dur.id}
                  onClick={() => setDuration(dur.id)}
                />
              ))}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="page-enter">
            <section className="mb-8">
              <h1 className="font-[var(--font-headline)] headline-md text-primary tracking-tight mb-3">
                Anything else we should know?
              </h1>
              <p className="text-on-surface-variant body-sm leading-relaxed">
                Describe any additional symptoms, medications, or context. You can type or use voice.
              </p>
            </section>

            {/* Text area */}
            <div className="mb-6">
              <textarea
                value={answers.additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="e.g., Pain radiates to my left arm, started after exercise..."
                rows={4}
                className="w-full bg-surface-container-high rounded-2xl p-4 text-on-surface body-sm resize-none border-none outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-surface-tint/30 transition-all placeholder:text-on-surface-variant/50"
              />
              <p className="text-right text-[10px] text-on-surface-variant mt-1 pr-2">
                {answers.additionalNotes.length} / 500 characters
              </p>
            </div>

            <VoiceInput
              onTranscript={(text) => {
                if (text) {
                  setAdditionalNotes(
                    answers.additionalNotes
                      ? answers.additionalNotes + ' ' + text
                      : text
                  );
                  setVoiceTranscript(text);
                }
              }}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <main className="flex-1 w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-6 pt-24 pb-32">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between items-end mb-3">
          <h2 className="font-[var(--font-headline)] text-primary font-semibold text-sm uppercase tracking-widest">
            Assessment
          </h2>
          <span className="text-on-surface-variant text-xs font-bold">
            Step {stepIndex} of 5
          </span>
        </div>
        <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Dynamic step content */}
      {renderStep()}

      {/* Navigation buttons */}
      <div className="mt-8 flex justify-between gap-4">
        <button
          onClick={prevStep}
          className="flex items-center gap-2 bg-surface-container-highest/80 backdrop-blur px-6 py-3 rounded-full text-primary font-semibold hover:bg-surface-container-highest transition-all active:scale-95"
        >
          <span className="material-symbols-outlined">arrow_back</span>
          Back
        </button>
        <button
          onClick={nextStep}
          disabled={!canProceed()}
          className={`flex-1 flex items-center justify-center gap-2 soul-gradient px-8 py-3 rounded-full text-white font-semibold shadow-md transition-all active:scale-95 ${
            !canProceed() ? 'opacity-40 pointer-events-none' : 'hover:opacity-90'
          }`}
        >
          {stepIndex === 5 ? 'Next: Vitals' : 'Next'}
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>
    </main>
  );
}
