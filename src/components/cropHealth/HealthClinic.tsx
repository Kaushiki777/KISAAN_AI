/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { CropDiagnosis, ChatMessage } from "../../types/disease";
import { LeafScanner } from "./LeafScanner";
import { DiagnosisResult } from "./DiagnosisResult";
import { ExpertAssistanceCard } from "./ExpertAssistanceCard";
import { SimilarityMatches } from "./SimilarityMatches";
import { AgronomistChat } from "./AgronomistChat";
import { ScanHistory } from "./ScanHistory";
import { 
  Sprout, 
  ArrowLeft, 
  Sparkles, 
  AlertOctagon, 
  AlertCircle, 
  Loader, 
  RefreshCw,
  Camera
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HealthClinicProps {
  language: string;
}

const MILESTONES = [
  "Uploading leaf specimen to secure cloud...",
  "Running optical noise & lighting validation...",
  "Checking leaf specimen density filters...",
  "Applying Gemini vision agronomist networks...",
  "Cross-referencing global crop disease database...",
  "Retrieving custom treatments & weather risk profiles..."
];

export const HealthClinic: React.FC<HealthClinicProps> = ({ language }) => {
  const [history, setHistory] = useState<CropDiagnosis[]>([]);
  const [activeDiagnosis, setActiveDiagnosis] = useState<CropDiagnosis | null>(null);
  
  // Image parsing & progress loading states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [milestoneIndex, setMilestoneIndex] = useState(0);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedCropCategory, setSelectedCropCategory] = useState<string>("Rice");

  // Error/validation states
  const [validationError, setValidationError] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);

  // Chat conversation states
  const [isSendingChat, setIsSendingChat] = useState(false);

  const labels: Record<string, any> = {
    en: {
      title: "Leaf Diagnostic Clinic",
      subtitle: "Instant botanical disease scanning backed by Gemini 3.5 Agronomy models",
      cropSelect: "Choose Crop for Context",
      scanNew: "Scan New Crop",
      historyTitle: "Diagnostic Archives",
      backBtn: "Exit Diagnosis",
      errorHeader: "Invalid Crop Specimen",
      tryAgain: "Take Another Photo",
      errorGeneral: "Could not analyze leaf. Please verify internet connection or try a different image.",
      loadingTitle: "Analyzing Crop Leaf"
    },
    hi: {
      title: "पत्ती रोग निदान क्लिनिक",
      subtitle: "जेमिनी 3.5 कृषि मॉडल द्वारा संचालित त्वरित पत्ती रोग स्कैन",
      cropSelect: "फसल प्रकार का चयन करें",
      scanNew: "नया स्कैन करें",
      historyTitle: "निदान रिपोर्ट इतिहास",
      backBtn: "वापस जाएं",
      errorHeader: "अमान्य पत्ती / फोटो",
      tryAgain: "दूसरी फ़ोटो खींचें",
      errorGeneral: "पत्ती का विश्लेषण करने में त्रुटि। कृपया इंटरनेट जांचें या कोई दूसरी फोटो चुनें।",
      loadingTitle: "पत्ती का विश्लेषण किया जा रहा है"
    },
    mr: {
      title: "लीफ डायग्नोस्टिक क्लिनिक",
      subtitle: "जेमिनी ३.५ कृषी मॉडेलद्वारे संचलित पान रोग स्कॅनर",
      cropSelect: "पिकाचा प्रकार निवडा",
      scanNew: "नवीन स्कॅन",
      historyTitle: "जुने रेकॉर्ड्स",
      backBtn: "मागे जा",
      errorHeader: "अयोग्य पान / फोटो",
      tryAgain: "पुन्हा प्रयत्न करा",
      errorGeneral: "विश्लेषण अयशस्वी. कृपया इंटरनेट तपासा किंवा दुसरी फाईल निवडा.",
      loadingTitle: "पानाचे विश्लेषण सुरू आहे"
    }
  };

  const t = labels[language] || labels.en;

  // Load and merge history from LocalStorage & Firestore (if provisioned)
  const loadHistory = async () => {
    try {
      // 1. Client-side local persistence fallback
      const localData = localStorage.getItem("crop_health_history");
      let parsedLocal: CropDiagnosis[] = [];
      if (localData) {
        parsedLocal = JSON.parse(localData);
      }

      setHistory(parsedLocal);
    } catch (err) {
      console.warn("Could not retrieve history logs:", err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // Sync historical changes back to LocalStorage
  const saveToHistory = (newDiag: CropDiagnosis) => {
    const updated = [newDiag, ...history.filter(h => h.id !== newDiag.id)];
    setHistory(updated);
    try {
      localStorage.setItem("crop_health_history", JSON.stringify(updated));
    } catch (err) {
      console.warn("LocalStorage save error:", err);
    }
  };

  // Run dynamic milestones when analyzing images
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAnalyzing) {
      setMilestoneIndex(0);
      timer = setInterval(() => {
        setMilestoneIndex((prev) => {
          if (prev < MILESTONES.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 2000);
    }
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  // Analyze Image
  const handleScanCapture = async (base64Image: string) => {
    setCapturedImage(base64Image);
    setIsAnalyzing(true);
    setValidationError(null);
    setGeneralError(null);

    console.log("[Scanner] Calling Gemini Vision...");

    try {
      const response = await fetch("/api/crop-health/diagnose", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image: base64Image,
          cropName: selectedCropCategory,
          language: language
        })
      });

      console.log(`[Scanner] HTTP Status: ${response.status}`);

      if (!response.ok) {
        let errorMsg = "Diagnosis API responded with an error";
        try {
          const errData = await response.json();
          errorMsg = errData.message || errData.error || errorMsg;
        } catch (e) {
          errorMsg = `HTTP Error ${response.status}`;
        }
        throw new Error(errorMsg);
      }

      console.log("[Scanner] AI Response received");
      console.log("[Scanner] Parsing diagnosis");

      const result: CropDiagnosis = await response.json();

      // Check if Gemini validation failed
      if (result.isCropOrAgriculturalLeaf === false) {
        console.warn("[Scanner] Image validation failed:", result.validationError);
        setValidationError(result.validationError || t.errorHeader);
        setIsAnalyzing(false);
        return;
      }

      // Add full image to result locally so the thumbnail shows the real image captured
      const enrichedResult = {
        ...result,
        fullImageUri: base64Image
      };

      console.log("[Scanner] Diagnosis complete");
      setActiveDiagnosis(enrichedResult);
      saveToHistory(enrichedResult);

    } catch (err: any) {
      console.error("[Scanner] Error in image analysis pipeline:", err);
      setGeneralError(err.message || t.errorGeneral);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle Ask AI chat messages
  const handleSendChatMessage = async (text: string) => {
    if (!activeDiagnosis) return;

    const userMessage: ChatMessage = {
      id: `chat_${Date.now()}_user`,
      sender: "farmer",
      text,
      timestamp: new Date().toISOString()
    };

    // Update active diagnosis instantly with optimistic chat
    const updatedChat = [...(activeDiagnosis.chatHistory || []), userMessage];
    const diagWithOptimisticChat = {
      ...activeDiagnosis,
      chatHistory: updatedChat
    };

    setActiveDiagnosis(diagWithOptimisticChat);
    setIsSendingChat(true);

    try {
      const response = await fetch("/api/crop-health/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          diagnosisId: activeDiagnosis.id,
          chatHistory: activeDiagnosis.chatHistory,
          message: text,
          language: language
        })
      });

      if (!response.ok) {
        throw new Error("Chat response failure");
      }

      const replyData = await response.json();

      const systemMessage: ChatMessage = {
        id: `chat_${Date.now()}_ai`,
        sender: "ai",
        text: replyData.responseText,
        timestamp: new Date().toISOString()
      };

      const finalDiag = {
        ...diagWithOptimisticChat,
        chatHistory: [...updatedChat, systemMessage]
      };

      setActiveDiagnosis(finalDiag);
      saveToHistory(finalDiag);

    } catch (err) {
      console.error(err);
      const errMessage: ChatMessage = {
        id: `chat_${Date.now()}_err`,
        sender: "ai",
        text: "My apologies. I encountered a signal block while consulting the agronomy base. Please verify connection and retry.",
        timestamp: new Date().toISOString()
      };
      setActiveDiagnosis({
        ...diagWithOptimisticChat,
        chatHistory: [...updatedChat, errMessage]
      });
    } finally {
      setIsSendingChat(false);
    }
  };

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: PROGRESS LOADING PANEL */}
        {isAnalyzing && (
          <motion.div
            key="analyzing-state"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="glass-panel-2 rounded-[2.5rem] p-8 border border-white/10 flex flex-col items-center justify-center text-center space-y-6 shadow-2xl py-16 max-w-xl mx-auto min-h-[400px]"
          >
            {/* Captured Leaf with Overlay scanning line */}
            {capturedImage && (
              <div className="w-32 h-32 rounded-3xl overflow-hidden relative border border-white/20 shadow-md">
                <img 
                  src={capturedImage} 
                  alt="Analyzing leaf" 
                  className="w-full h-full object-cover grayscale opacity-60"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                <div className="absolute top-0 inset-x-0 h-1 bg-brand-primary/80 animate-[scanSweep_2s_ease-in-out_infinite] shadow-[0_0_10px_rgba(34,197,94,1)]" />
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-lg font-black text-gray-800 dark:text-white flex items-center justify-center gap-2">
                <Loader className="w-5 h-5 text-brand-primary animate-spin" />
                {t.loadingTitle}...
              </h3>
              <p className="text-xs text-gray-400 font-bold tracking-wide uppercase">
                Agronomic Deep Learning
              </p>
            </div>

            {/* Dynamic Step Milestones */}
            <div className="w-full max-w-xs space-y-2 bg-gray-50 dark:bg-gray-950/40 p-4 border border-gray-100 dark:border-gray-800/60 rounded-2xl">
              <span className="text-[10px] text-brand-primary font-black uppercase tracking-wider block">
                Analysis Stage {milestoneIndex + 1} of {MILESTONES.length}
              </span>
              <p className="text-xs text-gray-600 dark:text-gray-300 font-semibold leading-relaxed animate-pulse">
                {MILESTONES[milestoneIndex]}
              </p>
            </div>
          </motion.div>
        )}

        {/* VIEW 2: IMAGE VALIDATION ERROR */}
        {!isAnalyzing && validationError && (
          <motion.div
            key="validation-error-state"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass-panel-2 rounded-[2.5rem] p-8 border border-rose-500/20 text-center space-y-5 shadow-2xl py-12 max-w-xl mx-auto"
          >
            <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 text-3xl mx-auto">
              <AlertOctagon className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-rose-600 dark:text-rose-400">
                {t.errorHeader}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">
                Image Quality Warning
              </p>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed max-w-xs mx-auto bg-gray-50 dark:bg-gray-950/30 p-4 rounded-2xl border border-gray-100 dark:border-gray-800/40">
              {validationError}
            </p>

            <button
              onClick={() => {
                setValidationError(null);
                setCapturedImage(null);
              }}
              className="px-6 py-3 bg-brand-primary text-white font-bold text-sm rounded-2xl hover:bg-brand-primary/95 shadow-lg shadow-brand-primary/20 active:scale-95 transition mx-auto"
            >
              {t.tryAgain}
            </button>
          </motion.div>
        )}

        {/* VIEW 3: ACTIVE DIAGNOSIS CLINIC DASHBOARD */}
        {!isAnalyzing && !validationError && activeDiagnosis && (
          <motion.div
            key="active-diagnosis-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6 max-w-4xl mx-auto"
          >
            {/* Back action bar */}
            <div className="flex justify-between items-center">
              <button
                onClick={() => {
                  setActiveDiagnosis(null);
                  setCapturedImage(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/70 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 hover:border-brand-primary rounded-2xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-brand-primary transition shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {t.backBtn}
              </button>

              <button
                onClick={() => {
                  setActiveDiagnosis(null);
                  setCapturedImage(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-primary text-white rounded-2xl text-xs font-bold hover:bg-brand-primary/95 shadow-md shadow-brand-primary/10 transition"
              >
                <Camera className="w-4 h-4" />
                {t.scanNew}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Diagnostics Card & treatments */}
              <div className="lg:col-span-7 space-y-6">
                <DiagnosisResult diagnosis={activeDiagnosis} language={language} />
                <ExpertAssistanceCard 
                  confidence={activeDiagnosis.confidence} 
                  severity={activeDiagnosis.severity} 
                  language={language} 
                />
              </div>

              {/* Right Column: Google Lens & interactive Chat */}
              <div className="lg:col-span-5 space-y-6">
                <SimilarityMatches matches={activeDiagnosis.similarityMatches} language={language} />
                <hr className="border-gray-100 dark:border-gray-800" />
                <AgronomistChat
                  diagnosisId={activeDiagnosis.id}
                  chatHistory={activeDiagnosis.chatHistory || []}
                  diseaseName={activeDiagnosis.diseaseName}
                  language={language}
                  onSendMessage={handleSendChatMessage}
                  isSending={isSendingChat}
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 4: DEFAULT SCANNER & ARCHIVE LIST VIEW */}
        {!isAnalyzing && !validationError && !activeDiagnosis && (
          <motion.div
            key="default-scanner-history-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            {/* Header description */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-gradient-to-r from-brand-primary-container/20 to-transparent border border-brand-primary/10 rounded-3xl">
              <div className="space-y-1">
                <h3 className="text-base font-black text-gray-800 dark:text-white flex items-center gap-1.5">
                  <Sprout className="w-5 h-5 text-brand-primary" />
                  {t.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t.subtitle}
                </p>
              </div>

              {/* Context Picker */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{t.cropSelect}:</span>
                <select
                  value={selectedCropCategory}
                  onChange={(e) => setSelectedCropCategory(e.target.value)}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-700 dark:text-gray-200 focus:outline-none focus:border-brand-primary"
                >
                  <option value="Rice">🌾 Rice (धान)</option>
                  <option value="Wheat">🍞 Wheat (गेहूं)</option>
                  <option value="Maize">🌽 Maize (मक्का)</option>
                  <option value="Cotton">☁️ Cotton (कपास)</option>
                </select>
              </div>
            </div>

            {/* Live Camera Scanner */}
            <LeafScanner onCapture={handleScanCapture} language={language} />

            <hr className="border-gray-100 dark:border-gray-800" />

            {/* Diagnostic Archives history logs */}
            <ScanHistory 
              historyList={history} 
              onSelect={setActiveDiagnosis} 
              language={language} 
            />
          </motion.div>
        )}

      </AnimatePresence>

      {/* General backend connectivity issues warnings */}
      {generalError && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 rounded-2xl flex items-start gap-3 text-xs leading-relaxed max-w-xl mx-auto shadow-sm">
          <AlertCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold block">Signal / Connection Error</span>
            <span>{generalError}</span>
          </div>
        </div>
      )}
    </div>
  );
};
