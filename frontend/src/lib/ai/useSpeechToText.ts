"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useI18n, type Locale } from "@/lib/i18n";
import { AI_LIMITS } from "./config";
import { getAiStrings } from "./strings";

// TypeScript declarations for Web Speech API
interface SpeechRecognitionEventLike extends Event {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const BCP47_LOCALE_MAP: Record<Locale, string> = {
  en: "en-IN",
  kn: "kn-IN",
  hi: "hi-IN",
};

export interface UseSpeechToTextOptions {
  onTranscript?: (text: string) => void;
  onError?: (error: string) => void;
}

export function useSpeechToText(options: UseSpeechToTextOptions = {}) {
  const { onTranscript, onError } = options;
  const { locale } = useI18n();
  const strings = getAiStrings(locale);

  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setErrorState] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timeoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasResultRef = useRef<boolean>(false);

  const reportError = useCallback(
    (msg: string) => {
      setErrorState(msg);
      onError?.(msg);
    },
    [onError]
  );

  const clearError = useCallback(() => {
    setErrorState(null);
  }, []);

  const cleanupStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const clearTimeouts = useCallback(() => {
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    clearTimeouts();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore errors if recognition was already stopped
      }
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore errors on recorder stop
      }
    }

    setIsListening(false);
  }, [clearTimeouts]);

  const startMediaRecorderFallback = useCallback(async () => {
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      reportError(strings.voiceUnsupported);
      setIsListening(false);
      return;
    }

    clearError();
    audioChunksRef.current = [];

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
    } catch (err: unknown) {
      setIsListening(false);
      const errName = err instanceof Error ? err.name : "";
      if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
        reportError(strings.voicePermissionDenied);
      } else if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
        reportError(strings.voiceNoMic);
      } else {
        reportError(strings.voiceGenericError);
      }
      return;
    }

    const mimeTypes = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/ogg",
    ];
    let selectedMime = "audio/webm";
    if (typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function") {
      for (const m of mimeTypes) {
        if (MediaRecorder.isTypeSupported(m)) {
          selectedMime = m;
          break;
        }
      }
    }

    try {
      const recorder = new MediaRecorder(stream, { mimeType: selectedMime });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        setIsListening(false);
        cleanupStream();

        const chunks = audioChunksRef.current;
        if (!chunks.length) {
          reportError(strings.voiceNoSpeech);
          return;
        }

        const audioBlob = new Blob(chunks, { type: selectedMime });
        if (audioBlob.size < 400) {
          reportError(strings.voiceNoSpeech);
          return;
        }

        setIsTranscribing(true);
        try {
          const reader = new FileReader();
          const base64Promise = new Promise<string>((resolve, reject) => {
            reader.onloadend = () => {
              const res = reader.result as string;
              const base64 = res.split(",")[1] || "";
              resolve(base64);
            };
            reader.onerror = reject;
          });
          reader.readAsDataURL(audioBlob);
          const base64Data = await base64Promise;

          const res = await fetch("/api/ai/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              audioBase64: base64Data,
              mimeType: selectedMime,
              locale,
            }),
          });

          const data = await res.json();
          if (res.ok && data.ok && data.text) {
            onTranscript?.(data.text);
          } else if (res.ok && data.ok && !data.text) {
            reportError(strings.voiceNoSpeech);
          } else {
            reportError(data.error || strings.voiceGenericError);
          }
        } catch {
          reportError(strings.voiceNetworkError);
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start(250);
      setIsListening(true);

      // Auto-stop after 30 seconds limit
      timeoutTimerRef.current = setTimeout(() => {
        stopListening();
      }, AI_LIMITS.audioMaxSeconds * 1000);
    } catch {
      cleanupStream();
      setIsListening(false);
      reportError(strings.voiceGenericError);
    }
  }, [
    clearError,
    cleanupStream,
    locale,
    onTranscript,
    reportError,
    stopListening,
    strings,
  ]);

  const startListening = useCallback(async () => {
    if (typeof window === "undefined") return;

    clearError();
    hasResultRef.current = false;

    // Check for browser SpeechRecognition
    const windowWithSpeech = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognitionClass =
      windowWithSpeech.SpeechRecognition ||
      windowWithSpeech.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      // Fallback to MediaRecorder + Gemini Transcribe API
      await startMediaRecorderFallback();
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognitionRef.current = recognition;

      recognition.lang = BCP47_LOCALE_MAP[locale] || "kn-IN";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        hasResultRef.current = true;
        const transcript =
          event.results?.[0]?.[0]?.transcript?.trim() || "";
        if (transcript) {
          onTranscript?.(transcript);
        } else {
          reportError(strings.voiceNoSpeech);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        const errType = event.error;
        if (errType === "not-allowed" || errType === "service-not-allowed") {
          reportError(strings.voicePermissionDenied);
        } else if (errType === "audio-capture") {
          reportError(strings.voiceNoMic);
        } else if (errType === "no-speech") {
          reportError(strings.voiceNoSpeech);
        } else if (errType === "network") {
          // If browser speech recognition failed due to network, try MediaRecorder fallback
          startMediaRecorderFallback();
          return;
        } else {
          reportError(strings.voiceGenericError);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        clearTimeouts();
        if (!hasResultRef.current && !error) {
          // Ended with no results and no explicit error
        }
      };

      recognition.start();
      setIsListening(true);

      // Auto-stop after max seconds
      timeoutTimerRef.current = setTimeout(() => {
        stopListening();
      }, AI_LIMITS.audioMaxSeconds * 1000);
    } catch {
      // If SpeechRecognition failed to instantiate or start, fallback
      await startMediaRecorderFallback();
    }
  }, [
    clearError,
    clearTimeouts,
    error,
    locale,
    onTranscript,
    reportError,
    startMediaRecorderFallback,
    stopListening,
    strings,
  ]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      clearTimeouts();
      cleanupStream();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }
    };
  }, [cleanupStream, clearTimeouts]);

  return {
    isListening,
    isTranscribing,
    error,
    clearError,
    startListening,
    stopListening,
  };
}
