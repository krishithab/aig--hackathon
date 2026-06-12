import { useState } from 'react';
import { useTriageStore } from '../store/triageStore';
import { submitVitals } from '../utils/api';

export default function VitalsPage() {
  const nextStep = useTriageStore((s) => s.nextStep);
  const prevStep = useTriageStore((s) => s.prevStep);
  const vitals = useTriageStore((s) => s.vitals);
  const setVitals = useTriageStore((s) => s.setVitals);
  const setVitalsEval = useTriageStore((s) => s.setVitalsEval);
  const sessionId = useTriageStore((s) => s.sessionId);
  
  const [loading, setLoading] = useState(false);

  const canProceed = vitals.age && vitals.sex;

  const handleNext = async () => {
    // If they provided basic vitals, let's evaluate
    setLoading(true);
    try {
      if (vitals.bp_sys || vitals.sugar_val) {
        const payload = {
          sessionId,
          age: parseInt(vitals.age),
          sex: vitals.sex,
          bp_sys: vitals.bp_sys ? parseInt(vitals.bp_sys) : null,
          bp_dia: vitals.bp_dia ? parseInt(vitals.bp_dia) : null,
          sugar_val: vitals.sugar_val ? parseFloat(vitals.sugar_val) : null,
          sugar_context: vitals.sugar_context || 'random'
        };
        const evaluation = await submitVitals(payload);
        setVitalsEval(evaluation);
      }
      nextStep();
    } catch (err) {
      console.error(err);
      // Proceed anyway if API fails
      nextStep();
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-6 pt-24 pb-32 page-enter">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between items-end mb-3">
          <h2 className="font-[var(--font-headline)] text-primary font-semibold text-sm uppercase tracking-widest">
            Vitals (Optional)
          </h2>
          <span className="text-on-surface-variant text-xs font-bold">
            Step 6 of 5
          </span>
        </div>
        <div className="h-2 w-full bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `100%` }}
          />
        </div>
      </div>

      <section className="mb-8">
        <h1 className="font-[var(--font-headline)] headline-md text-primary tracking-tight mb-3">
          Clinical Vitals
        </h1>
        <p className="text-on-surface-variant body-sm leading-relaxed">
          Provide your latest readings for a more accurate clinical assessment. 
          Our AI evaluates against standard AHA/ADA guidelines.
        </p>
      </section>

      <div className="space-y-6">
        {/* Basic Info */}
        <div className="bg-surface-container-low p-6 rounded-2xl flex flex-col gap-4">
            <div className="flex items-center gap-2 text-primary font-semibold text-sm uppercase tracking-widest mb-2">
                <span className="material-symbols-outlined">person</span> Patient Context (Required)
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-on-surface-variant uppercase ml-1 mb-1 block">Age</label>
                    <input 
                        type="number" 
                        value={vitals.age} 
                        onChange={(e) => setVitals('age', e.target.value)}
                        className="w-full bg-surface-container-high rounded-xl p-4 text-on-surface body-sm outline-none focus:ring-2 focus:ring-primary/30"
                        placeholder="e.g. 45"
                    />
                </div>
                <div>
                    <label className="text-xs font-bold text-on-surface-variant uppercase ml-1 mb-1 block">Sex at Birth</label>
                    <select 
                        value={vitals.sex} 
                        onChange={(e) => setVitals('sex', e.target.value)}
                        className="w-full bg-surface-container-high rounded-xl p-4 text-on-surface body-sm outline-none focus:ring-2 focus:ring-primary/30 appearance-none"
                    >
                        <option value="">Select...</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                    </select>
                </div>
            </div>
        </div>

        {/* BP */}
        <div className="bg-surface-container-low p-6 rounded-2xl flex flex-col gap-4">
            <div className="flex items-center gap-2 text-secondary font-semibold text-sm uppercase tracking-widest mb-2">
                <span className="material-symbols-outlined">favorite</span> Blood Pressure
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-on-surface-variant uppercase ml-1 mb-1 block">Systolic (Top)</label>
                    <input 
                        type="number" 
                        value={vitals.bp_sys} 
                        onChange={(e) => setVitals('bp_sys', e.target.value)}
                        className="w-full bg-surface-container-high rounded-xl p-4 text-on-surface body-sm outline-none focus:ring-2 border-none"
                        placeholder="e.g. 120"
                    />
                </div>
                <div>
                    <label className="text-xs font-bold text-on-surface-variant uppercase ml-1 mb-1 block">Diastolic (Bottom)</label>
                    <input 
                        type="number" 
                        value={vitals.bp_dia} 
                        onChange={(e) => setVitals('bp_dia', e.target.value)}
                        className="w-full bg-surface-container-high rounded-xl p-4 text-on-surface body-sm outline-none focus:ring-2"
                        placeholder="e.g. 80"
                    />
                </div>
            </div>
        </div>

        {/* Sugar */}
        <div className="bg-surface-container-low p-6 rounded-2xl flex flex-col gap-4">
            <div className="flex items-center gap-2 text-tertiary font-semibold text-sm uppercase tracking-widest mb-2">
                <span className="material-symbols-outlined">water_drop</span> Blood Sugar
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-on-surface-variant uppercase ml-1 mb-1 block">Glucose (mg/dL)</label>
                    <input 
                        type="number" 
                        value={vitals.sugar_val} 
                        onChange={(e) => setVitals('sugar_val', e.target.value)}
                        className="w-full bg-surface-container-high rounded-xl p-4 text-on-surface body-sm outline-none focus:ring-2"
                        placeholder="e.g. 95"
                    />
                </div>
                <div>
                    <label className="text-xs font-bold text-on-surface-variant uppercase ml-1 mb-1 block">Reading Context</label>
                    <select 
                        value={vitals.sugar_context} 
                        onChange={(e) => setVitals('sugar_context', e.target.value)}
                        className="w-full bg-surface-container-high rounded-xl p-4 text-on-surface body-sm outline-none focus:ring-2 appearance-none"
                    >
                        <option value="fasting">Fasting</option>
                        <option value="post-prandial">Post-Prandial (After Meal)</option>
                        <option value="random">Random</option>
                    </select>
                </div>
            </div>
        </div>
      </div>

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
          onClick={handleNext}
          disabled={!canProceed || loading}
          className={`flex-1 flex items-center justify-center gap-2 soul-gradient px-8 py-3 rounded-full text-white font-semibold shadow-md transition-all active:scale-95 ${
            (!canProceed || loading) ? 'opacity-40 pointer-events-none' : 'hover:opacity-90'
          }`}
        >
          {loading ? 'Evaluating...' : 'Review Summary'}
          {!loading && <span className="material-symbols-outlined">arrow_forward</span>}
        </button>
      </div>
    </main>
  );
}
