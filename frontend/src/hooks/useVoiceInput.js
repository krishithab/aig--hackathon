import { useState, useRef, useCallback, useEffect } from 'react';
import { transcribeVoice } from '../utils/api';

const LANG_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

export function useVoiceInput(language = 'en') {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [mode, setMode] = useState(null); // 'speech-api' | 'whisper'

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const silenceTimerRef = useRef(null);

  // Check for Web Speech API support
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const stopListening = useCallback(() => {
    setIsListening(false);
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  // ── Web Speech API path ──
  const startSpeechAPI = useCallback(() => {
    if (!SpeechRecognition) return false;

    const recognition = new SpeechRecognition();
    recognition.lang = LANG_MAP[language] || 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setMode('speech-api');
      setError(null);
    };

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
          // If confidence is low, trigger Whisper fallback on next attempt
          if (result[0].confidence < 0.6) {
            setError('low-confidence');
          }
        } else {
          interim += result[0].transcript;
        }
      }
      if (final) {
        setTranscript((prev) => (prev ? prev + ' ' + final : final));
        setInterimTranscript('');
      } else {
        setInterimTranscript(interim);
      }

      // Reset silence timer
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        stopListening();
      }, 5000);
    };

    recognition.onerror = (event) => {
      console.warn('Speech API error:', event.error);
      setError(event.error);
      stopListening();
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    return true;
  }, [SpeechRecognition, language, stopListening]);

  // ── Whisper fallback path ──
  const startWhisperRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm',
      });

      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (blob.size > 0) {
          try {
            const result = await transcribeVoice(blob, language);
            if (result.transcript) {
              setTranscript((prev) =>
                prev ? prev + ' ' + result.transcript : result.transcript
              );
            }
          } catch (err) {
            setError('whisper-failed');
            console.error('Whisper transcription failed:', err);
          }
        }
        setIsListening(false);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsListening(true);
      setMode('whisper');
      setError(null);

      // Auto-stop after 15 seconds
      silenceTimerRef.current = setTimeout(() => {
        stopListening();
      }, 15000);
    } catch (err) {
      setError('mic-denied');
      console.error('Microphone access denied:', err);
    }
  }, [language, stopListening]);

  // ── Main toggle ──
  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
      return;
    }

    setTranscript('');
    setInterimTranscript('');

    // Try Web Speech API first, fall back to Whisper
    if (error === 'low-confidence' || !SpeechRecognition) {
      startWhisperRecording();
    } else {
      const started = startSpeechAPI();
      if (!started) startWhisperRecording();
    }
  }, [isListening, error, SpeechRecognition, startSpeechAPI, startWhisperRecording, stopListening]);

  const clearTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isListening,
    transcript,
    interimTranscript,
    error,
    mode,
    toggleListening,
    stopListening,
    clearTranscript,
  };
}
