/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../lib/appContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Mic, 
  MicOff, 
  Send, 
  Volume2, 
  VolumeX, 
  HelpCircle,
  Sparkles,
  Loader2
} from "lucide-react";
import { speak, cancelSpeech } from "../services/ttsService";

interface ChatMessage {
  sender: "farmer" | "assistant";
  text: string;
}

export const VoiceAssistantSheet: React.FC = () => {
  const { language, voiceOpen, setVoiceOpen, showToast } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingStatus, setLoadingStatus] = useState<string>("Gemini is analyzing...");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Web Speech API Ref
  const recognitionRef = useRef<any>(null);

  // Keep SpeechSynthesisUtterance references to prevent garbage collection
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Silence timeout reference for continuous speech auto-submission
  const silenceTimeoutRef = useRef<any>(null);

  // Reference to hold pending text to submit once the SpeechRecognition engine has closed the microphone
  const pendingSubmitTextRef = useRef<string | null>(null);

  // Unlock Speech Synthesis in modern browsers during direct user gestures
  const unlockSpeech = () => {
    if ("speechSynthesis" in window) {
      try {
        const utterance = new SpeechSynthesisUtterance("");
        utterance.volume = 0;
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.info("Failed to unlock speech synthesis:", e);
      }
    }
  };

  useEffect(() => {
    if (voiceOpen && messages.length === 0) {
      // Seed welcome message based on language
      const welcomeText = language === "hi" 
        ? "नमस्ते! मैं आपका किसान सहायक हूं। आप मुझसे सिंचाई, मंडी भाव या फसल चयन के बारे में पूछ सकते हैं।"
        : language === "mr"
          ? "नमस्कार! मी तुमचा शेतकरी सहाय्यक आहे. हवामान, पिके किंवा सिंचनाबद्दल विचारू शकता."
          : language === "te"
            ? "నమస్కారం! నేను మీ కిసాన్ సహాయకుడిని. వాతావరణం, నీటిపారుదల లేదా పంటల ధరల గురించి నన్ను అడగండి."
            : language === "ta"
              ? "வணக்கம்! நான் உங்கள் கிசான் உதவியாளர். வானிலை, பாசனம் அல்லது பயிர் விலைகள் பற்றி என்னிடம் கேளுங்கள்."
              : language === "pa"
                ? "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਕਿਸਾਨ ਸਹਾਇਕ ਹਾਂ। ਤੁਸੀਂ ਮੇਰੇ ਕੋਲੋਂ ਮੌਸਮ, ਸਿੰਚਾਈ ਜਾਂ ਫਸਲ ਦੀ ਕੀਮਤ ਬਾਰੇ ਪੁੱਛ ਸਕਦੇ ਹੋ।"
                : language === "gu"
                  ? "નમસ્તે! હું તમારો કિસાન સહાયક છું. તમે મને હવામાન, સિંચાઈ અથવા પાકના ભાવો વિશે પૂછી શકો છો।"
                  : language === "bn"
                    ? "নমস্কার! আমি আপনার কিষাণ সহকারী। আপনি আমাকে আবহাওয়া, সেচ বা ফসলের দাম সম্পর্কে জিজ্ঞাসা করতে পারেন।"
                    : "Hello! I am your Kisan Alert assistant. Ask me about weather, irrigation scheduling, or mandi prices.";
      setMessages([{ sender: "assistant", text: welcomeText }]);
      speakText(welcomeText);
    }
  }, [voiceOpen, language]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Robust cleanup of Speech synthesis, recognition, and timers on component unmount
  useEffect(() => {
    return () => {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
      if (recognitionRef.current) {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {}
      }
    };
  }, []);

  // Handle Text/Audio Response Synthesis
  const speakText = (text: string) => {
    speak({
      text,
      language,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (err) => {
        setIsSpeaking(false);
        showToast(err?.message || "Error playing speech audio", "error");
      }
    });
  };

  const handleStopSpeaking = () => {
    cancelSpeech();
    setIsSpeaking(false);
  };

  // Initialize browser speech recognition for Indian speech-to-text
  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const unsupportedMsg = language === "hi"
        ? "इस ब्राउज़र में आवाज़ पहचानना समर्थित नहीं है। कृपया कीबोर्ड का उपयोग करें।"
        : "Speech recognition is not supported in this browser. Please use keyboard input.";
      showToast(unsupportedMsg, "error");
      return;
    }

    if (isListening) {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      
      // Store current text so it gets submitted once onend triggers (and the mic is fully released)
      if (inputText.trim()) {
        pendingSubmitTextRef.current = inputText;
      }
      
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    // Direct user gesture: unlock Speech
    unlockSpeech();

    // Reset any previous pending submissions
    pendingSubmitTextRef.current = null;

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = false; // Disable partial guesses to allow the native engine to run full phrase language modeling correction
    rec.maxAlternatives = 1;
    rec.lang = language === "hi" 
      ? "hi-IN" 
      : language === "mr" 
        ? "mr-IN" 
        : language === "te" 
          ? "te-IN" 
          : language === "ta" 
            ? "ta-IN" 
            : language === "pa"
              ? "pa-IN"
              : language === "gu"
                ? "gu-IN"
                : language === "bn"
                  ? "bn-IN"
                  : "en-IN";

    rec.onstart = () => {
      setIsListening(true);
      handleStopSpeaking();
    };

    rec.onresult = (event: any) => {
      let fullTranscript = "";
      for (let i = 0; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          fullTranscript += event.results[i][0].transcript + " ";
        }
      }

      const trimmed = fullTranscript.trim();
      if (trimmed) {
        setInputText(trimmed);
        pendingSubmitTextRef.current = trimmed;

        // Clear existing silence auto-submit timer
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
        }

        // Restart silence auto-submit timer
        // If the user doesn't say anything for 2.0 seconds after completing a phrase, we stop recording and auto-submit
        silenceTimeoutRef.current = setTimeout(() => {
          rec.stop();
          setIsListening(false);
        }, 2000);
      }
    };

    rec.onerror = (e: any) => {
      if (e.error === "aborted") {
        console.info("Speech recognition session ended normally (aborted by system/user request).");
        return;
      }
      console.info("Speech recognition error:", e.error, e);
      setIsListening(false);
      pendingSubmitTextRef.current = null;
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      
      let friendlyError = "Speech recognition error.";
      if (e.error === "not-allowed") {
        friendlyError = language === "hi"
          ? "माइक्रोफ़ोन एक्सेस अस्वीकार कर दिया गया है। कृपया सेटिंग्स में अनुमति दें।"
          : language === "mr"
            ? "मायक्रोफोन प्रवेश नाकारला गेला आहे. कृपया परवानगी द्या."
            : "Microphone access denied. Please allow microphone permissions in your browser settings.";
      } else if (e.error === "no-speech") {
        // If they already spoke something, don't show an error
        if (inputText.trim()) return;
        friendlyError = language === "hi"
          ? "कोई आवाज़ नहीं सुनाई दी। कृपया दोबारा प्रयास करें।"
          : language === "mr"
            ? "आवाज ऐकू आला नाही. कृपया पुन्हा प्रयत्न करा."
            : "No speech detected. Please try again.";
      } else if (e.error === "network") {
        friendlyError = "Network error during speech recognition.";
      } else {
        return; // Ignore other standard aborted/etc issues silently
      }
      
      showToast(friendlyError, "error");
    };

    rec.onend = () => {
      setIsListening(false);
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      
      // Once the microphone is fully closed and browser released the resource, trigger the submission
      if (pendingSubmitTextRef.current) {
        const textToSubmit = pendingSubmitTextRef.current;
        pendingSubmitTextRef.current = null;
        handleSubmitText(textToSubmit);
      }
    };

    recognitionRef.current = rec;
    rec.start();
  };

  const handleSubmitText = async (customText?: string) => {
    const query = customText || inputText;
    if (!query.trim()) return;

    // Direct user gesture: unlock Speech
    unlockSpeech();

    // Preserve current history for backend to ensure proper conversational context/memory
    const currentHistory = [...messages];

    setMessages(prev => [...prev, { sender: "farmer", text: query }]);
    setInputText("");
    setLoading(true);
    setLoadingStatus("Gemini is analyzing...");

    try {
      const response = await fetch("/api/voice-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farmId: "farm_saraswati",
          text: query,
          language,
          history: currentHistory
        })
      });

      if (!response.ok) {
        throw new Error("HTTP error " + response.status);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");

      if (!reader) {
        throw new Error("Response body is not readable");
      }

      let buffer = "";
      let responseText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || ""; // keep unfinished line in buffer

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            if (data.status) {
              setLoadingStatus(data.status);
            }
            if (data.responseText) {
              responseText = data.responseText;
            }
          } catch (e) {
            console.warn("Failed to parse stream line:", line, e);
          }
        }
      }

      // Handle leftover buffer
      if (buffer.trim()) {
        try {
          const data = JSON.parse(buffer);
          if (data.status) {
            setLoadingStatus(data.status);
          }
          if (data.responseText) {
            responseText = data.responseText;
          }
        } catch (e) {}
      }

      if (responseText) {
        setMessages(prev => [...prev, { sender: "assistant", text: responseText }]);
        speakText(responseText);
      } else {
        throw new Error("No response text received");
      }

    } catch (err) {
      console.info("Assistant reply failed:", err);
      const errorMsg = language === "hi"
        ? "कनेक्शन की समस्या।"
        : "Network connection error.";
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
      setLoadingStatus("");
    }
  };

  // Pre-configured suggestions
  const suggestions = language === "hi" 
    ? ["क्या कल बारिश होगी?", "गेहूं का भाव क्या है?", "सिंचाई कब करें?"]
    : language === "mr"
      ? ["उद्या पाऊस पडेल का?", "गव्हाचा दर सांगा", "पाणी कधी द्यायचे?"]
      : language === "te"
        ? ["రేపు వర్షం పడుతుందా?", "గోధుమల ధర ఎంత?", "నీటిపారుదల ఎప్పుడు చేయాలి?"]
        : language === "ta"
          ? ["நாளை மழை பெய்யுமா?", "கோதுமை விலை என்ன?", "எப்போது பாசனம் செய்ய வேண்டும்?"]
          : language === "pa"
            ? ["ਕੀ ਕੱਲ੍ਹ ਮੀਂਹ ਪਵੇਗਾ?", "ਕਣक ਦਾ ਕੀ ਰੇਟ ਹੈ?", "ਸਿੰਚਾਈ ਕਦੋਂ ਕਰੀਏ?"]
            : language === "gu"
              ? ["શું આવતીકાલે વરસાદ પડશે?", "ઘઉંનો ભાવ શું છે?", "સિંચાઈ ક્યારે કરવી?"]
              : language === "bn"
                ? ["কাল কি বৃষ্টি হবে?", "গমের দাম কত?", "কখন সেচ দেব?"]
                : ["Will it rain tomorrow?", "Show mandi prices", "When to irrigate?"];

  if (!voiceOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
        <motion.div
          id="voice_sheet_container"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 24, stiffness: 220 }}
          className="w-full max-w-lg glass-panel-4 rounded-t-[2.5rem] h-[85vh] flex flex-col justify-between overflow-hidden shadow-2xl relative"
        >
          {/* Decorative bar */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-primary" />

          {/* Sheet Header */}
          <div className="p-5 flex items-center justify-between border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-brand-primary-container text-brand-primary rounded-lg animate-pulse">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-black text-gray-900 dark:text-white flex items-center gap-2">
                <span>Kisan AI Assistant</span>
                <span className="text-[10px] bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  {language === "hi" 
                    ? "हिन्दी" 
                    : language === "mr" 
                      ? "मराठी" 
                      : language === "te" 
                        ? "తెలుగు" 
                        : language === "ta" 
                          ? "தமிழ்" 
                          : language === "pa"
                            ? "ਪੰਜਾਬੀ"
                            : language === "gu"
                              ? "ગુજરાતી"
                              : language === "bn"
                                ? "বাংলা"
                                : "English"}
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-1">
              {isSpeaking && (
                <button
                  onClick={handleStopSpeaking}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-status-danger"
                  title="Stop speaking"
                >
                  <VolumeX className="w-5 h-5 animate-bounce" />
                </button>
              )}
              <button
                onClick={() => {
                  handleStopSpeaking();
                  setVoiceOpen(false);
                }}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Chat/Voice turns scroll */}
          <div 
            ref={scrollRef} 
            className="flex-1 p-5 overflow-y-auto space-y-4 bg-gray-50/50 dark:bg-gray-900/30"
          >
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex ${msg.sender === "farmer" ? "justify-end animate-slide-in-right" : "justify-start animate-slide-in-left"}`}
              >
                <div 
                  className={`max-w-[85%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                    msg.sender === "farmer"
                      ? "bg-brand-primary text-white rounded-br-none"
                      : "bg-white/80 dark:bg-gray-800/80 text-gray-900 dark:text-white border border-gray-100 dark:border-gray-700 rounded-bl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/80 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-750 p-4 rounded-2xl rounded-bl-none flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-primary" />
                  <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{loadingStatus}</span>
                </div>
              </div>
            )}
          </div>

          {/* Interactive footer: Mic trigger & keyboard override */}
          <div className="p-5 border-t border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-950/20 space-y-4">
            {/* Suggestion Chips */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSubmitText(s)}
                  className="px-4 py-2 bg-white/80 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 hover:border-brand-primary text-xs font-bold rounded-full text-gray-700 dark:text-gray-300 whitespace-nowrap active:scale-95 transition"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Input Form Controls */}
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmitText()}
                placeholder={
                  language === "hi" 
                    ? "सहायक से सवाल पूछें..." 
                    : language === "te" 
                      ? "సహాయకుడిని అడగండి..." 
                      : language === "ta" 
                        ? "உதவியாளரிடம் கேளுங்கள்..." 
                        : language === "pa"
                          ? "ਸਹਾਇਕ ਨੂੰ ਪੁੱਛੋ..."
                          : language === "gu"
                            ? "સહાયકને પૂછો..."
                            : language === "bn"
                              ? "সহকারীকে জিজ্ঞাসা করুন..."
                              : "Type or speak crop issues..."
                }
                className="flex-1 p-3.5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white/90 dark:bg-gray-900/90 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary dark:text-white"
              />

              {/* Speech Microphone with visual rings pulsing when listening */}
              <div className="relative">
                {isListening && (
                  <div className="absolute inset-0 bg-brand-primary/30 rounded-full animate-ping scale-150" />
                )}
                <button
                  onClick={startSpeechRecognition}
                  className={`p-4 rounded-full text-white transition shadow-lg ${
                    isListening 
                      ? "bg-status-danger hover:bg-status-danger/95 shadow-red-500/20" 
                      : "bg-brand-primary hover:bg-brand-primary/95 shadow-brand-primary/20"
                  }`}
                  title="Speak now"
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
              </div>

              {inputText.trim() && (
                <button
                  onClick={() => handleSubmitText()}
                  className="p-4 rounded-full bg-brand-secondary hover:bg-brand-secondary/95 text-white shadow-lg shadow-brand-secondary/20 transition"
                >
                  <Send className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
