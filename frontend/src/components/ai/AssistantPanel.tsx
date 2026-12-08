"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  Bot,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { useAi } from "./AiProvider";
import { VoiceInput } from "./VoiceInput";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export function AssistantPanel() {
  const { isOpen, setIsOpen, locale, strings } = useAi();

  const msgIdCounter = useRef(0);
  const getNextId = (prefix: string) => `${prefix}-${++msgIdCounter.current}`;

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome-init",
      role: "assistant",
      content: strings.welcomeMessage,
      timestamp: "",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLoading]);

  useEffect(() => {
    if (!isOpen && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [isOpen]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  }, []);

  const handleReadAloud = useCallback(
    (messageId: string, text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }

      if (speakingMessageId === messageId) {
        stopSpeaking();
        return;
      }

      stopSpeaking();

      const plainText = text
        .replace(/[*#_`~>]/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .trim();

      const utterance = new SpeechSynthesisUtterance(plainText);
      utteranceRef.current = utterance;

      const langMap: Record<string, string> = {
        en: "en-IN",
        kn: "kn-IN",
        hi: "hi-IN",
      };
      utterance.lang = langMap[locale] || "en-IN";
      utterance.rate = 0.95;

      utterance.onend = () => {
        setSpeakingMessageId(null);
      };
      utterance.onerror = () => {
        setSpeakingMessageId(null);
      };

      setSpeakingMessageId(messageId);
      window.speechSynthesis.speak(utterance);
    },
    [locale, speakingMessageId, stopSpeaking]
  );

  const handleSend = async (textToSend?: string) => {
    const raw = textToSend !== undefined ? textToSend : inputText;
    const trimmed = raw.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: getNextId("u"),
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputText("");
    setIsLoading(true);

    try {
      const turns = newHistory.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: turns,
          locale,
        }),
      });

      const data = await res.json();

      if (res.ok && data.ok && data.message) {
        const assistantMsg: ChatMessage = {
          id: getNextId("a"),
          role: "assistant",
          content: data.message,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        const fallbackMsg: ChatMessage = {
          id: getNextId("err"),
          role: "assistant",
          content: data.error || strings.unavailable,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      }
    } catch {
      const fallbackMsg: ChatMessage = {
        id: getNextId("err"),
        role: "assistant",
        content: strings.unavailable,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    stopSpeaking();
    setMessages([
      {
        id: getNextId("welcome"),
        role: "assistant",
        content: strings.welcomeMessage,
        timestamp: "",
      },
    ]);
  };

  if (!isOpen) {
    return null;
  }

  const sampleChips = [
    { label: strings.sampleChipListing, query: strings.sampleChipListing },
    { label: strings.sampleChipGrades, query: strings.sampleChipGrades },
    { label: strings.sampleChipPhone, query: strings.sampleChipPhone },
    { label: strings.sampleChipMandi, query: strings.sampleChipMandi },
  ];

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={strings.assistantName}
      className="khai-panel fixed bottom-20 right-4 sm:right-6 z-50 pointer-events-auto w-[calc(100vw-2rem)] sm:w-[410px] max-h-[640px] h-[75vh] flex flex-col rounded-3xl bg-white border border-stone-200/90 shadow-2xl shadow-emerald-950/20 overflow-hidden text-[var(--earth-charcoal,#1e293b)] animate-in fade-in slide-in-from-bottom-5 duration-200"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[var(--forest-900,#112616)] text-white select-none border-b border-emerald-900">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[var(--forest-700,#1b5e20)] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm tracking-tight">{strings.assistantName}</span>
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse motion-reduce:animate-none" />
            </div>
            <p className="text-[11px] text-emerald-200/90 font-medium leading-none">
              {strings.assistantTagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleReset}
            title={strings.clearChat}
            aria-label={strings.clearChat}
            className="p-1.5 text-emerald-200 hover:text-white hover:bg-emerald-800/60 rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            title={strings.closeAssistant}
            aria-label={strings.closeAssistant}
            className="p-1.5 text-emerald-200 hover:text-white hover:bg-emerald-800/60 rounded-lg transition-colors"
          >
            <ChevronDown className="w-5 h-5 sm:hidden" />
            <X className="w-4 h-4 hidden sm:block" />
          </button>
        </div>
      </div>

      {/* Message List */}
      <div
        data-lenis-prevent
        className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-stone-50/60"
      >
        {messages.map((m) => {
          const isUser = m.role === "user";
          const isSpeaking = speakingMessageId === m.id;

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                  isUser
                    ? "bg-[var(--forest-700,#1b5e20)] text-white rounded-br-xs"
                    : "bg-white text-stone-800 border border-stone-200/80 rounded-bl-xs"
                }`}
              >
                {!isUser && (
                  <div className="flex items-center justify-between gap-3 mb-1 pb-1 border-b border-stone-100 text-[10px] text-stone-600 font-semibold uppercase tracking-wider">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[var(--forest-700,#1b5e20)]" />
                      {strings.assistantName}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleReadAloud(m.id, m.content)}
                      aria-label={isSpeaking ? strings.stopSpeaking : strings.readAloud}
                      title={isSpeaking ? strings.stopSpeaking : strings.readAloud}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors text-[10px] font-medium lowercase ${
                        isSpeaking
                          ? "bg-emerald-100 text-emerald-800 font-semibold"
                          : "hover:bg-stone-100 text-stone-700"
                      }`}
                    >
                      {isSpeaking ? (
                        <>
                          <VolumeX className="w-3 h-3" />
                          <span>{strings.stopSpeaking}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>{strings.readAloud}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                <div className="whitespace-pre-wrap">{m.content}</div>

                {m.timestamp && (
                  <div
                    className={`mt-1 text-[10px] ${
                      isUser ? "text-emerald-100 text-right" : "text-stone-600 text-left"
                    }`}
                  >
                    {m.timestamp}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center gap-2 p-3 text-xs text-stone-500 bg-white border border-stone-200 rounded-2xl w-fit">
            <span className="w-2 h-2 rounded-full bg-[var(--forest-700,#1b5e20)] animate-ping motion-reduce:animate-none" />
            <span>{strings.thinking}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Chips */}
      {messages.length <= 2 && !isLoading && (
        <div
          data-lenis-prevent
          className="px-3.5 py-2 bg-stone-100/80 border-t border-stone-200 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap"
        >
          {sampleChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(chip.query)}
              className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white text-stone-700 border border-stone-300 hover:border-emerald-700 hover:text-emerald-800 transition-colors shrink-0"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Form with VoiceInput wrapper (always typeable while loading) */}
      <div className="p-3 bg-white border-t border-stone-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <div className="flex-1 min-w-0">
            <VoiceInput
              mode="append"
              buttonPlacement="beside"
              onTranscript={(t) => {
                setInputText((prev) => (prev.trim() ? `${prev.trim()} ${t}` : t));
              }}
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={strings.placeholder}
                className="w-full h-10 px-3.5 text-xs sm:text-sm rounded-xl border border-stone-300 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 outline-none transition-all placeholder:text-stone-400"
              />
            </VoiceInput>
          </div>

          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            aria-label={strings.send}
            title={strings.send}
            className="h-10 w-10 flex items-center justify-center rounded-xl bg-[var(--forest-700,#1b5e20)] text-white hover:brightness-110 disabled:opacity-40 transition-all shrink-0 shadow-xs"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </form>

        <div className="mt-1.5 flex items-center justify-center gap-1 text-[10px] text-stone-400 select-none">
          <ShieldCheck className="w-3 h-3 text-emerald-600" />
          <span>{strings.phonePrivacyNote}</span>
        </div>
      </div>
    </div>
  );
}
