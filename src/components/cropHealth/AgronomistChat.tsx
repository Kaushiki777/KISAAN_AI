/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../../types/disease";
import { Send, Sparkles, Volume2, VolumeX, MessageSquare, ArrowRight, Loader } from "lucide-react";

interface AgronomistChatProps {
  diagnosisId: string;
  chatHistory: ChatMessage[];
  diseaseName: string;
  language: string;
  onSendMessage: (text: string) => Promise<void>;
  isSending: boolean;
}

export const AgronomistChat: React.FC<AgronomistChatProps> = ({
  diagnosisId,
  chatHistory,
  diseaseName,
  language,
  onSendMessage,
  isSending
}) => {
  const [inputText, setInputText] = useState("");
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const labels: Record<string, any> = {
    en: {
      title: "Ask AI Agronomist",
      subtitle: `Expert advice on ${diseaseName}`,
      placeholder: "Ask about organic remedies, spray timings...",
      presets: [
        "Is it safe to consume this crop?",
        "When is the best time of day to spray?",
        "What are organic ways to prevent this next season?"
      ],
      listen: "Listen",
      stop: "Stop",
      thinking: "Agronomist is writing..."
    },
    hi: {
      title: "AI डॉक्टर से पूछें",
      subtitle: `${diseaseName} के उपचार पर विशेष सलाह`,
      placeholder: "जैविक उपचार, छिड़काव के समय के बारे में पूछें...",
      presets: [
        "क्या इस फसल का उपयोग करना सुरक्षित है?",
        "दवा छिड़कने का सबसे सही समय क्या है?",
        "अगले सीजन में इससे बचने के जैविक तरीके क्या हैं?"
      ],
      listen: "सुनें",
      stop: "रोकें",
      thinking: "डॉक्टर लिख रहे हैं..."
    },
    mr: {
      title: "AI शास्त्रज्ञाला विचारा",
      subtitle: `${diseaseName} वर मार्गदर्शन`,
      placeholder: "औषध फवारणी किंवा खतांबद्दल विचारा...",
      presets: [
        "हे धान्य खाण्यासाठी सुरक्षित आहे का?",
        "फवारणीसाठी दिवसाची कोणती वेळ सर्वोत्तम आहे?",
        "पुढील हंगामात रोग टाळण्यासाठी काय करावे?"
      ],
      listen: "ऐका",
      stop: "थांबवा",
      thinking: "उत्तर तयार होत आहे..."
    }
  };

  const t = labels[language] || labels.en;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isSending]);

  // Handle Text-to-Speech playback using TTS proxy
  const handlePlayTTS = async (text: string, msgId: string) => {
    if (playingAudioId === msgId) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingAudioId(null);
      return;
    }

    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }

      // Map preferred language to TTS language tags
      let ttsLang = "en-US";
      if (language === "hi") ttsLang = "hi-IN";
      else if (language === "mr") ttsLang = "mr-IN";
      else if (language === "te") ttsLang = "te-IN";
      else if (language === "ta") ttsLang = "ta-IN";
      else if (language === "bn") ttsLang = "bn-IN";

      const url = `/api/tts?lang=${ttsLang}&text=${encodeURIComponent(text)}`;
      const audio = new Audio(url);
      audioRef.current = audio;
      setPlayingAudioId(msgId);

      audio.onended = () => {
        setPlayingAudioId(null);
      };

      await audio.play();
    } catch (err) {
      console.warn("TTS Playback failed:", err);
      setPlayingAudioId(null);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isSending) return;
    const msg = inputText;
    setInputText("");
    await onSendMessage(msg);
  };

  const handlePresetClick = async (preset: string) => {
    if (isSending) return;
    await onSendMessage(preset);
  };

  return (
    <div className="glass-panel-2 rounded-[2rem] border border-white/10 shadow-xl flex flex-col overflow-hidden h-[440px]">
      {/* Header */}
      <div className="p-4 bg-white/40 dark:bg-gray-900/40 border-b border-gray-100 dark:border-gray-800/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-brand-primary-container text-brand-primary flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800 dark:text-white text-xs">
              {t.title}
            </h3>
            <p className="text-[10px] text-gray-400">{t.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Chat Messages viewport */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
            <div className="w-12 h-12 rounded-full bg-gray-50 dark:bg-gray-950 flex items-center justify-center text-gray-300">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              Agronomy consultation active
            </p>
            <p className="text-[10px] text-gray-400 max-w-[200px]">
              Tap a preset below or type a custom question about treatments.
            </p>
          </div>
        ) : (
          chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${
                msg.sender === "farmer" ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              <div
                className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  msg.sender === "farmer"
                    ? "bg-brand-primary text-white rounded-br-none"
                    : "bg-gray-100 dark:bg-gray-950 text-gray-800 dark:text-gray-100 rounded-bl-none border border-gray-200/40 dark:border-white/5"
                }`}
              >
                {msg.text}
              </div>

              {/* TTS Read Audio button (Only for AI replies) */}
              {msg.sender === "ai" && (
                <button
                  onClick={() => handlePlayTTS(msg.text, msg.id)}
                  className="mt-1 flex items-center gap-1 text-[9px] font-bold text-brand-primary hover:text-brand-primary/80 transition"
                >
                  {playingAudioId === msg.id ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>{t.stop}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t.listen}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ))
        )}

        {isSending && (
          <div className="flex items-center gap-2 mr-auto bg-gray-50 dark:bg-gray-950 px-3 py-2.5 rounded-2xl rounded-bl-none border border-gray-200/30 dark:border-white/5">
            <Loader className="w-3.5 h-3.5 text-brand-primary animate-spin" />
            <span className="text-[10px] font-medium text-gray-400 animate-pulse">
              {t.thinking}
            </span>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Preset Suggestions Bar */}
      {chatHistory.length === 0 && (
        <div className="p-3 border-t border-gray-100 dark:border-gray-800/20 bg-gray-50/50 dark:bg-gray-900/10 flex flex-col gap-1.5">
          {t.presets.map((preset: string, idx: number) => (
            <button
              key={idx}
              onClick={() => handlePresetClick(preset)}
              className="px-3 py-2 text-left bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 hover:border-brand-primary text-[11px] font-semibold text-gray-600 dark:text-gray-300 rounded-xl flex items-center justify-between group transition duration-150"
            >
              <span className="line-clamp-1">{preset}</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-primary group-hover:translate-x-0.5 transition flex-shrink-0" />
            </button>
          ))}
        </div>
      )}

      {/* TextInput controller */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-800/40 bg-white/40 dark:bg-gray-900/20 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder={t.placeholder}
          className="flex-1 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl px-3 text-xs text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:border-brand-primary"
          disabled={isSending}
        />
        <button
          id="send_chat_msg_btn"
          onClick={handleSend}
          className="p-3 bg-brand-primary hover:bg-brand-primary/95 text-white rounded-2xl shadow-md active:scale-95 transition flex-shrink-0"
          disabled={isSending || !inputText.trim()}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
