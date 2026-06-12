import { useVoiceInput } from '../hooks/useVoiceInput';
import { useTriageStore } from '../store/triageStore';

export default function VoiceInput({ onTranscript }) {
  const language = useTriageStore((s) => s.language);
  const {
    isListening,
    transcript,
    interimTranscript,
    error,
    mode,
    toggleListening,
    clearTranscript,
  } = useVoiceInput(language);

  const handleToggle = () => {
    if (isListening) {
      // Stopping — commit transcript
      toggleListening();
      if (transcript && onTranscript) {
        onTranscript(transcript);
      }
    } else {
      toggleListening();
    }
  };

  // Auto-commit when transcript is finalized and not listening
  const displayText = transcript || interimTranscript;

  return (
    <div className="bg-surface-container-low rounded-3xl p-6 flex flex-col items-center text-center">
      <p className="text-on-surface-variant font-medium mb-4 text-sm">
        Or describe it in your own words
      </p>

      {/* Mic Button */}
      <button
        onClick={handleToggle}
        className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-300 mb-3 ${
          isListening
            ? 'bg-error voice-active'
            : 'soul-gradient active:scale-90'
        }`}
        aria-label={isListening ? 'Stop recording' : 'Start recording'}
      >
        <span
          className="material-symbols-outlined text-3xl"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {isListening ? 'stop' : 'mic'}
        </span>
      </button>

      <span className="text-primary font-bold text-[10px] uppercase tracking-widest mb-3">
        {isListening
          ? mode === 'whisper'
            ? 'Recording… (Whisper)'
            : 'Listening…'
          : 'Tap to Speak'}
      </span>

      {/* Live transcript */}
      {displayText && (
        <div className="w-full mt-2 bg-surface-container-lowest rounded-xl p-4 text-left relative">
          <p className="text-on-surface text-sm leading-relaxed">
            {transcript}
            {interimTranscript && (
              <span className="text-on-surface-variant opacity-60">
                {' '}{interimTranscript}
              </span>
            )}
          </p>
          <button
            onClick={() => {
              clearTranscript();
              if (onTranscript) onTranscript('');
            }}
            className="absolute top-2 right-2 text-on-surface-variant hover:text-error transition-colors"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              close
            </span>
          </button>
        </div>
      )}

      {/* Error display */}
      {error && error !== 'low-confidence' && (
        <p className="text-error text-xs mt-2">
          {error === 'mic-denied'
            ? 'Microphone access was denied. Please allow mic access.'
            : error === 'whisper-failed'
            ? 'Voice processing failed. Please try again.'
            : `Voice error: ${error}`}
        </p>
      )}
    </div>
  );
}
