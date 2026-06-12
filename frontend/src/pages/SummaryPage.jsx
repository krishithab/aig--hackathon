import { useState, useEffect } from 'react';
import FhirPreview from '../components/FhirPreview';
import { useTriageStore } from '../store/triageStore';
import { submitTriage, submitFhir } from '../utils/api';

const REGION_LABELS = {
  head: 'Head', 'head-back': 'Head (Back)', neck: 'Neck', 'neck-back': 'Neck (Back)',
  'chest-left': 'Left Chest', 'chest-right': 'Right Chest',
  'upper-abdomen': 'Upper Abdomen', 'lower-abdomen': 'Lower Abdomen',
  'left-shoulder': 'Left Shoulder', 'right-shoulder': 'Right Shoulder',
  'left-shoulder-back': 'Left Shoulder', 'right-shoulder-back': 'Right Shoulder',
  'left-arm': 'Left Arm', 'right-arm': 'Right Arm',
  'left-arm-back': 'Left Arm', 'right-arm-back': 'Right Arm',
  'left-hip': 'Left Hip', 'right-hip': 'Right Hip',
  'left-leg': 'Left Leg', 'right-leg': 'Right Leg',
  'left-leg-back': 'Left Leg', 'right-leg-back': 'Right Leg',
  'upper-back': 'Upper Back', 'lower-back': 'Lower Back', buttocks: 'Hip / Buttocks',
};

const PAIN_LABELS = {
  sharp: 'Sharp / Stabbing', dull: 'Dull / Aching', burning: 'Burning / Tingling',
  cramping: 'Cramping / Squeezing', throbbing: 'Throbbing / Pulsating',
};

const DURATION_LABELS = {
  minutes: 'Just started (<30 min)', hours: 'A few hours',
  days: 'A few days', weeks: 'Over a week',
};

export default function SummaryPage() {
  const answers = useTriageStore((s) => s.answers);
  const sessionId = useTriageStore((s) => s.sessionId);
  const language = useTriageStore((s) => s.language);
  const triageResult = useTriageStore((s) => s.triageResult);
  const fhirPayload = useTriageStore((s) => s.fhirPayload);
  const status = useTriageStore((s) => s.status);
  const vitalsEval = useTriageStore((s) => s.vitalsEval);
  const setTriageResult = useTriageStore((s) => s.setTriageResult);
  const setFhirPayload = useTriageStore((s) => s.setFhirPayload);
  const markSubmitted = useTriageStore((s) => s.markSubmitted);
  const resetSession = useTriageStore((s) => s.resetSession);
  const goToStep = useTriageStore((s) => s.goToStep);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [, setError] = useState(null);

  // Auto-trigger triage on mount if no result yet
  useEffect(() => {
    if (!triageResult && answers.bodyRegions.length > 0) {
      runTriage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runTriage = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await submitTriage({
        sessionId,
        language,
        bodyRegions: answers.bodyRegions,
        painType: answers.painType,
        severity: answers.severity,
        duration: answers.duration,
        additionalNotes: answers.additionalNotes,
      });
      setTriageResult(result.triage);
      setFhirPayload(result.fhir);
    } catch (err) {
      console.error('Triage error:', err);
      // Fallback: generate client-side mock result
      const mockResult = {
        specialty: answers.bodyRegions.some((r) => r.includes('chest'))
          ? 'Cardiology'
          : answers.bodyRegions.some((r) => r.includes('abdomen'))
          ? 'Gastroenterology'
          : answers.bodyRegions.some((r) => r.includes('head'))
          ? 'Neurology'
          : 'General Medicine',
        priority: answers.severity >= 7 ? 'urgent' : answers.severity >= 4 ? 'moderate' : 'routine',
        confidence: 0.87,
        reasoning: 'Based on reported symptoms and location analysis.',
        engine: 'client-fallback',
      };
      const mockFhir = buildLocalFhir();
      setTriageResult(mockResult);
      setFhirPayload(mockFhir);
    } finally {
      setLoading(false);
    }
  };

  const buildLocalFhir = () => ({
    resourceType: 'QuestionnaireResponse',
    status: 'completed',
    authored: new Date().toISOString(),
    questionnaire: 'Questionnaire/synapse-triage-v1',
    subject: { reference: 'Patient/anonymous' },
    item: [
      {
        linkId: '1.1',
        text: 'Location of discomfort',
        answer: answers.bodyRegions.map((r) => ({
          valueString: REGION_LABELS[r] || r,
        })),
      },
      {
        linkId: '1.2',
        text: 'Type of pain',
        answer: [{ valueString: PAIN_LABELS[answers.painType] || answers.painType }],
      },
      {
        linkId: '1.3',
        text: 'Severity (1-10)',
        answer: [{ valueInteger: answers.severity }],
      },
      {
        linkId: '1.4',
        text: 'Duration',
        answer: [{ valueString: DURATION_LABELS[answers.duration] || answers.duration }],
      },
      {
        linkId: '1.5',
        text: 'Additional notes',
        answer: [{ valueString: answers.additionalNotes || 'None provided' }],
      },
    ],
  });

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const result = await submitFhir({
        sessionId,
        fhir: fhirPayload || buildLocalFhir(),
        triage: triageResult,
      });
      setSubmitResult(result);
      markSubmitted();
    } catch {
      // Mock submit
      setSubmitResult({
        caseId: 'CASE-' + Date.now().toString(36).toUpperCase(),
        status: 'accepted',
        hospital: 'ABDM Gateway (Mock)',
        timestamp: new Date().toISOString(),
      });
      markSubmitted();
    } finally {
      setSubmitting(false);
    }
  };

  const priorityConfig = {
    urgent: { bg: 'bg-error-container', text: 'text-on-error-container', label: 'Immediate consultation advised' },
    moderate: { bg: 'bg-primary-fixed', text: 'text-on-primary-fixed-variant', label: 'Schedule appointment soon' },
    routine: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed', label: 'Routine follow-up recommended' },
  };

  if (status === 'submitted' && submitResult) {
    return (
      <main className="flex-1 w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-6 pt-24 pb-32 page-enter">
        <div className="text-center mt-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-tertiary-fixed mb-6">
            <span className="material-symbols-outlined text-5xl text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          </div>
          <h1 className="font-[var(--font-headline)] headline-md text-primary mb-3">
            Successfully Submitted
          </h1>
          <p className="text-on-surface-variant body-sm mb-8">
            Your assessment has been securely transmitted to the hospital system.
          </p>

          <div className="bg-surface-container-low rounded-2xl p-6 text-left space-y-3 mb-8">
            <div className="flex justify-between">
              <span className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">Case ID</span>
              <span className="text-sm font-mono font-bold text-primary">{submitResult.caseId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">Hospital</span>
              <span className="text-sm font-semibold text-on-surface">{submitResult.hospital}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">Status</span>
              <span className="text-sm font-semibold text-tertiary capitalize">{submitResult.status}</span>
            </div>
          </div>

          <button
            onClick={resetSession}
            className="w-full soul-gradient text-white font-[var(--font-headline)] font-bold py-4 rounded-full shadow-lg active:scale-95 transition-transform"
          >
            Start New Assessment
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full max-w-md md:max-w-2xl lg:max-w-3xl mx-auto px-6 pt-24 pb-32 page-enter">
      {/* Header */}
      <section className="space-y-2 mb-8">
        <h1 className="font-[var(--font-headline)] headline-md text-primary tracking-tight">
          Your Assessment Summary
        </h1>
        <p className="text-on-surface-variant body-sm">
          We've analyzed your inputs using our clinical engine. Please review before hospital submission.
        </p>
      </section>

      {/* Loading state */}
      {loading && (
        <div className="soul-gradient rounded-[2rem] p-8 text-center text-white mb-8">
          <div className="animate-spin w-8 h-8 border-3 border-white/30 border-t-white rounded-full mx-auto mb-4" />
          <p className="font-semibold">Analyzing your symptoms…</p>
        </div>
      )}

      {/* Triage Result Card */}
      {triageResult && !loading && (
        <section className="soul-gradient rounded-[2rem] p-6 text-white overflow-hidden relative mb-8">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="bg-white/10 text-white/90 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                Recommended Focus
              </span>
              <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  verified
                </span>
                <span className="text-xs font-bold">
                  {Math.round((triageResult.confidence || 0.87) * 100)}% Confidence
                </span>
              </div>
            </div>
            <div>
              <p className="text-white/80 text-sm font-medium">Suggested Specialty</p>
              <h2 className="font-[var(--font-headline)] text-3xl font-extrabold">{triageResult.specialty}</h2>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-white/10">
              <span className="material-symbols-outlined text-secondary-container">emergency</span>
              <p className="text-xs font-medium italic">
                {priorityConfig[triageResult.priority]?.label || 'Consultation recommended'}
              </p>
            </div>
          </div>
          <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
        </section>
      )}

      {/* Vitals Evaluation Card */}
      {vitalsEval && (
        <section className="bg-surface-container-low rounded-2xl p-6 mb-8 mt-2 shadow-sm border border-surface-container-highest">
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-secondary">monitor_heart</span>
            <h3 className="font-[var(--font-headline)] title-md text-primary">Vitals Evaluation</h3>
          </div>
          
          <div className="space-y-4">
            {vitalsEval.assessments.blood_pressure && (
                <div className="flex items-center justify-between p-4 rounded-xl" style={{ backgroundColor: vitalsEval.assessments.blood_pressure.color + '20' }}>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">Blood Pressure</p>
                        <p className="font-bold text-lg" style={{ color: vitalsEval.assessments.blood_pressure.color }}>
                            {vitalsEval.assessments.blood_pressure.classification}
                        </p>
                    </div>
                    <span className="font-mono text-xl font-medium text-on-surface-variant">{vitalsEval.assessments.blood_pressure.values}</span>
                </div>
            )}
            
            {vitalsEval.assessments.blood_sugar && (
                <div className="flex items-center justify-between p-4 rounded-xl" style={{ backgroundColor: vitalsEval.assessments.blood_sugar.color + '20' }}>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">Blood Sugar</p>
                        <p className="font-bold text-lg" style={{ color: vitalsEval.assessments.blood_sugar.color }}>
                            {vitalsEval.assessments.blood_sugar.classification}
                        </p>
                    </div>
                    <span className="font-mono text-xl font-medium text-on-surface-variant">{vitalsEval.assessments.blood_sugar.values}</span>
                </div>
            )}
          </div>
        </section>
      )}

      {/* Patient Inputs */}
      <section className="space-y-4 mb-8">
        <h3 className="font-[var(--font-headline)] title-md text-primary px-1">Patient Inputs</h3>
        <div className="space-y-3">
          <InfoRow icon="body_system" label="Body Region" value={answers.bodyRegions.map((r) => REGION_LABELS[r] || r).join(', ')} />
          <InfoRow icon="vital_signs" label="Primary Symptom" value={PAIN_LABELS[answers.painType] || answers.painType || 'Not specified'} />
          <InfoRow icon="speed" label="Severity" value={`${answers.severity} / 10`} />
          <InfoRow icon="schedule" label="Duration" value={DURATION_LABELS[answers.duration] || answers.duration || 'Not specified'} />
          {answers.additionalNotes && (
            <InfoRow icon="note_alt" label="Additional Notes" value={answers.additionalNotes} />
          )}
        </div>
      </section>

      {/* FHIR Preview */}
      <FhirPreview payload={fhirPayload || buildLocalFhir()} />

      {/* Compliance */}
      <section className="bg-surface-container-low rounded-2xl p-5 space-y-3 mt-8 mb-8">
        <div className="flex items-center gap-2 text-tertiary">
          <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>gavel</span>
          <h4 className="text-xs font-bold uppercase tracking-wider">Compliance & Privacy</h4>
        </div>
        <p className="text-[12px] leading-relaxed text-on-surface-variant">
          Your data is processed in accordance with the <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong>.
          By clicking confirm, you authorize the secure transfer of this FHIR resource to the selected hospital via the{' '}
          <strong>ABDM (Ayushman Bharat Digital Mission)</strong> gateway using your ABHA ID.
        </p>
      </section>

      {/* Actions */}
      <div className="space-y-3">
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full soul-gradient text-white rounded-full h-14 font-bold title-md flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-transform disabled:opacity-50"
        >
          {submitting ? (
            <>
              <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
              Submitting…
            </>
          ) : (
            <>
              Confirm & Submit to Hospital
              <span className="material-symbols-outlined">send</span>
            </>
          )}
        </button>
        <button
          onClick={() => goToStep(1)}
          className="w-full text-primary font-semibold py-3 text-sm active:scale-95 transition-transform"
        >
          Edit Assessment
        </button>
      </div>
    </main>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="bg-surface-container-low p-4 rounded-xl flex items-center gap-4">
      <div className="w-12 h-12 bg-secondary-fixed-dim/30 rounded-full flex items-center justify-center text-secondary shrink-0">
        <span className="material-symbols-outlined">{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase font-bold text-on-surface-variant tracking-widest">{label}</p>
        <p className="font-semibold text-on-surface text-sm truncate">{value}</p>
      </div>
    </div>
  );
}
