import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const generateSessionId = () =>
  'sess_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);

const INITIAL_STATE = {
  sessionId: generateSessionId(),
  language: 'en',
  currentStep: 0,
  answers: {
    bodyRegions: [],
    painType: null,
    severity: 5,
    duration: null,
    additionalNotes: '',
  },
  voiceTranscript: '',
  vitals: {
    age: '',
    sex: '',
    bp_sys: '',
    bp_dia: '',
    sugar_val: '',
    sugar_context: 'random',
  },
  vitalsEval: null,
  triageResult: null,
  fhirPayload: null,
  status: 'idle', // idle | in_progress | triage_pending | completed | submitted
};

export const useTriageStore = create(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      // ── Language ──
      setLanguage: (lang) => set({ language: lang }),

      // ── Navigation ──
      startAssessment: () =>
        set({
          currentStep: 1,
          status: 'in_progress',
          sessionId: get().sessionId || generateSessionId(),
        }),

      nextStep: () => {
        const { currentStep } = get();
        if (currentStep < 7) {
          set({ currentStep: currentStep + 1 });
        }
      },

      prevStep: () => {
        const { currentStep } = get();
        if (currentStep > 1) {
          set({ currentStep: currentStep - 1 });
        }
      },

      goToStep: (step) => {
        if (step >= 0 && step <= 7) {
          set({ currentStep: step });
        }
      },

      // ── Answers ──
      toggleBodyRegion: (regionId) => {
        const { answers } = get();
        const regions = answers.bodyRegions.includes(regionId)
          ? answers.bodyRegions.filter((r) => r !== regionId)
          : [...answers.bodyRegions, regionId];
        set({ answers: { ...answers, bodyRegions: regions } });
      },

      setPainType: (type) => {
        const { answers } = get();
        set({ answers: { ...answers, painType: type } });
      },

      setSeverity: (val) => {
        const { answers } = get();
        set({ answers: { ...answers, severity: val } });
      },

      setDuration: (dur) => {
        const { answers } = get();
        set({ answers: { ...answers, duration: dur } });
      },

      setAdditionalNotes: (notes) => {
        const { answers } = get();
        set({ answers: { ...answers, additionalNotes: notes } });
      },

      // ── Voice ──
      setVoiceTranscript: (text) => set({ voiceTranscript: text }),

      // ── Vitals ──
      setVitals: (field, value) => {
        const { vitals } = get();
        set({ vitals: { ...vitals, [field]: value } });
      },
      setVitalsEval: (evaluation) => set({ vitalsEval: evaluation }),

      // ── Triage ──
      setTriageResult: (result) =>
        set({ triageResult: result, status: 'completed' }),

      setFhirPayload: (payload) => set({ fhirPayload: payload }),

      markSubmitted: () => set({ status: 'submitted' }),

      // ── Reset ──
      resetSession: () =>
        set({
          ...INITIAL_STATE,
          sessionId: generateSessionId(),
        }),

      // ── Session recovery check ──
      hasIncompleteSession: () => {
        const { status, currentStep } = get();
        return status === 'in_progress' && currentStep > 0;
      },
    }),
    {
      name: 'synapse-triage-session',
      partialize: (state) => ({
        sessionId: state.sessionId,
        language: state.language,
        currentStep: state.currentStep,
        answers: state.answers,
        vitals: state.vitals,
        vitalsEval: state.vitalsEval,
        voiceTranscript: state.voiceTranscript,
        triageResult: state.triageResult,
        fhirPayload: state.fhirPayload,
        status: state.status,
      }),
    }
  )
);
