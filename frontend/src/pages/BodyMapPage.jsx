import BodyMap from '../components/BodyMap';
import { useTriageStore } from '../store/triageStore';

export default function BodyMapPage() {
  const nextStep = useTriageStore((s) => s.nextStep);
  const prevStep = useTriageStore((s) => s.prevStep);
  const selectedRegions = useTriageStore((s) => s.answers.bodyRegions);

  return (
    <main className="flex-1 w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-6 pt-24 pb-32 page-enter">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-end mb-3">
          <h2 className="font-[var(--font-headline)] text-primary font-semibold text-sm uppercase tracking-widest">
            Assessment
          </h2>
          <span className="text-on-surface-variant text-xs font-bold">
            Step 1 of 5
          </span>
        </div>
        <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: '20%' }}
          />
        </div>
      </div>

      {/* Question */}
      <section className="mb-8">
        <h1 className="font-[var(--font-headline)] headline-md text-primary tracking-tight mb-3">
          Where is the problem?
        </h1>
        <p className="text-on-surface-variant body-sm leading-relaxed">
          Tap the regions on the body where you feel discomfort. You can select
          multiple areas.
        </p>
      </section>

      {/* Body Map */}
      <BodyMap />

      {/* Info card */}
      <div className="mt-6 bg-secondary-container/30 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-secondary">info</span>
        </div>
        <p className="text-[11px] font-medium leading-tight text-on-secondary-container">
          Your selection helps our AI refine its diagnosis. Tap a region again to
          deselect it.
        </p>
      </div>

      {/* Navigation */}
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
          disabled={selectedRegions.length === 0}
          className={`flex-1 flex items-center justify-center gap-2 soul-gradient px-8 py-3 rounded-full text-white font-semibold shadow-md transition-all active:scale-95 ${
            selectedRegions.length === 0
              ? 'opacity-40 pointer-events-none'
              : 'hover:opacity-90'
          }`}
        >
          Continue
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>
    </main>
  );
}
