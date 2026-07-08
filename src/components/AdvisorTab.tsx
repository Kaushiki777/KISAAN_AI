/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useApp } from "../lib/appContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sprout, 
  Droplet, 
  Sparkles, 
  ChevronRight, 
  Compass, 
  Gauge, 
  Calendar,
  X,
  Camera,
  Activity
} from "lucide-react";

interface CropRecommendation {
  cropId: string;
  name: string;
  suitabilityScore: number;
  expectedYieldKgPerAcre: number;
  waterRequirementMm: number;
  rationale: string;
}

import { useFarm } from "../hooks/useFarm";
import { HealthClinic } from "./cropHealth/HealthClinic";

export const AdvisorTab: React.FC = () => {
  const { language } = useApp();
  const { farm } = useFarm();
  const [activeSubTab, setActiveSubTab] = useState<"recommendations" | "clinic">("clinic");
  const [crops, setCrops] = useState<CropRecommendation[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedCrop, setSelectedCrop] = useState<CropRecommendation | null>(null);
  const [soilType, setSoilType] = useState<string>("clay-loam");

  // Sync soil type with the active farm when location changes
  useEffect(() => {
    if (farm?.soilType) {
      setSoilType(farm.soilType);
    }
  }, [farm]);

  const fetchCrops = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/crop-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          farmId: farm?.farmId || "farm_saraswati", 
          language, 
          soilType 
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setCrops(data.crops || []);
      }
    } catch (err) {
      console.info(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, [language, soilType, farm?.location?.latitude, farm?.location?.longitude]);

  const labels: any = {
    hi: {
      title: "फसल चयन सलाहकार",
      subtitle: "आपकी मिट्टी और जलवायु के अनुकूल फसलों की खोज करें",
      soilSelect: "मिट्टी का प्रकार चुनें",
      suitability: "अनुकूलता",
      yield: "अपेक्षित उपज",
      water: "पानी की आवश्यकता",
      detailsTitle: "विस्तृत कृषि सलाह",
      loadingText: "अनुकूल फसलों की खोज की जा रही है...",
      tabRecommend: "🌾 फसल चयन (Crops)",
      tabClinic: "🏥 एआई लीफ क्लीनिक (AI Health Clinic)"
    },
    mr: {
      title: "पीक निवड सल्लागार",
      subtitle: "तुमच्या मातीसाठी सर्वोत्तम पिके शोधा",
      soilSelect: "मातीचा प्रकार निवडा",
      suitability: "अनुकूलता",
      yield: "अपेक्षित उत्पन्न",
      water: "पाण्याची गरज",
      detailsTitle: "तपशीलवार पीक सल्ला",
      loadingText: "योग्य पिकांचा शोध घेत आहे...",
      tabRecommend: "🌾 पीक निवड (Crops)",
      tabClinic: "🏥 एआय लीफ क्लीनिक (AI Health Clinic)"
    },
    te: {
      title: "పంట సలహాదారు",
      subtitle: "మీ నేల మరియు కాలానుగుణ అంచనాకు సరిపోయే పంటలను కనుగొనండి",
      soilSelect: "నేల రకం ఆధారంగా ఫిల్టర్ చేయండి",
      suitability: "అనుకూలత",
      yield: "ఆశించిన దిగుబడి",
      water: "నీటి అవసరం",
      detailsTitle: "AI వ్యవసాయ శాస్త్రవేత్త వివరణ",
      loadingText: "వ్యవసాయ సంబంధిత వివరాలను లెక్కిస్తోంది...",
      tabRecommend: "🌾 పంటల సలహా (Crops)",
      tabClinic: "🏥 తెగులు క్లినిక్ (AI Health Clinic)"
    },
    ta: {
      title: "பயிர் ஆலோசகர்",
      subtitle: "உங்கள் மண் மற்றும் பருவகால முன்னறிவிப்புக்கு ஏற்ற பயிர்களைக் கண்டறியவும்",
      soilSelect: "மண் வகையின்படி வடிகட்டவும்",
      suitability: "பொருத்தம்",
      yield: "எதிர்பார்க்கப்படும் மகசூல்",
      water: "நீர் தேவை",
      detailsTitle: "AI வேளாண் வல்லுநர் விளக்கம்",
      loadingText: "பொருத்தமான பயிர் குறியீடுகளை கணக்கிடுகிறது...",
      tabRecommend: "🌾 பயிர் தேர்வு (Crops)",
      tabClinic: "🏥 தாவர கிளினிக் (AI Health Clinic)"
    },
    pa: {
      title: "ਫਸਲ ਸਲਾਹਕਾਰ",
      subtitle: "ਆਪਣੀ ਮਿੱਟੀ ਅਤੇ ਮੌਸਮੀ ਭਵਿੱਬਾਣੀ ਨਾਲ ਮੇल ਖਾਂਦੀਆਂ ਫਸਲਾਂ ਦੀ ਖੋਜ ਕਰੋ",
      soilSelect: "ਮਿੱਟੀ ਦੀ ਕਿਸਮ ਅਨੁਸਾਰ ਫਿਲਟਰ ਕਰੋ",
      suitability: "ਅਨੁਕੂਲਤਾ",
      yield: "ਸੰਭਾਵਿਤ ਉਪਜ",
      water: "ਪਾਣੀ ਦੀ ਲੋੜ",
      detailsTitle: "AI ਖੇਤੀਬਾੜੀ ਮਾਹਰ ਦੀ ਵਿਆਖਿਆ",
      loadingText: "ਖੇਤੀਬਾੜੀ ਸੂਚਕਾਂ ਦੀ ਗਣਨਾ ਕੀਤੀ ਜਾ ਰਹੀ ਹੈ...",
      tabRecommend: "🌾 ਫਸਲ ਚੋਣ (Crops)",
      tabClinic: "🏥 ਪੌਦਾ ਕਲੀਨਿਕ (AI Health Clinic)"
    },
    gu: {
      title: "પાક સલાહકાર",
      subtitle: "તમારી જમીન અને મોસમી આગાહીને અનુરૂપ પાક શોધો",
      soilSelect: "જમીનના પ્રકાર દ્વારા ફિલ્ટર કરો",
      suitability: "અનુકૂળતા",
      yield: "અપેક્ષિત ઉપજ",
      water: "પાણીની જરૂરિયાત",
      detailsTitle: "AI કૃષિ નિષ્ણાતની સમજૂती",
      loadingText: "પાક યોગ્યતાના આંકડાઓની ગણતરી ચાલુ છે...",
      tabRecommend: "🌾 પાક પસંદગી (Crops)",
      tabClinic: "🏥 પ્લાન્ટ ક્લિનિક (AI Health Clinic)"
    },
    bn: {
      title: "ফসল উপদেষ্টা",
      subtitle: "আপনার মাটি এবং ঋতুভিত্তিক পূর্বাভাসের সাথে মিল রেখে ফসল আবিষ্কার করুন",
      soilSelect: "মাটির ধরন অনুযায়ী ফিল্টার করুন",
      suitability: "উপযোগিতা",
      yield: "প্রত্যাশিত ফলন",
      water: "পানির চাহিদা",
      detailsTitle: "AI কৃষিবিদ ব্যাখ্যা",
      loadingText: "উপযুক্ত ফসলের সূচক হিসাব করা হচ্ছে...",
      tabRecommend: "🌾 ফসল নির্বাচন (Crops)",
      tabClinic: "🏥 উদ্ভিদ ক্লিনিক (AI Health Clinic)"
    },
    en: {
      title: "Crop Advisor",
      subtitle: "Discover crops perfectly matching your soil & seasonal forecast",
      soilSelect: "Filter by Soil Type",
      suitability: "Suitability",
      yield: "Expected Yield",
      water: "Water Demand",
      detailsTitle: "AI Agronomist Explanation",
      loadingText: "Calculating matching agronomic matrices...",
      tabRecommend: "🌾 Crop Matchmaker",
      tabClinic: "🏥 AI Leaf Clinic"
    }
  };

  const t = labels[language as keyof typeof labels] || labels.en;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6 pb-24"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-primary flex items-center gap-1">
            <Sprout className="w-4 h-4" />
            Agronomy Intelligence
          </span>
          <h1 id="advisor_title" className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{t.title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
        </div>

        {/* Dynamic Glassmorphic Tab Selector */}
        <div className="flex bg-gray-100 dark:bg-gray-900/60 p-1 rounded-2xl border border-gray-200/50 dark:border-white/5 self-start">
          <button
            id="subtab_recommend_btn"
            onClick={() => setActiveSubTab("recommendations")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeSubTab === "recommendations"
                ? "bg-white dark:bg-gray-800 text-brand-primary shadow-lg border border-gray-200/40 dark:border-white/5"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            {t.tabRecommend}
          </button>
          <button
            id="subtab_clinic_btn"
            onClick={() => setActiveSubTab("clinic")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeSubTab === "clinic"
                ? "bg-white dark:bg-gray-800 text-brand-primary shadow-lg border border-gray-200/40 dark:border-white/5"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            {t.tabClinic}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === "clinic" ? (
          <motion.div
            key="clinic-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <HealthClinic language={language} />
          </motion.div>
        ) : (
          <motion.div
            key="recommendations-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Soil Type Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">{t.soilSelect}:</span>
              {["clay-loam", "black-cotton", "loam"].map((type) => (
                <button
                  key={type}
                  onClick={() => setSoilType(type)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                    soilType === type
                      ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20"
                      : "bg-white/70 dark:bg-gray-800/70 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-brand-primary"
                  }`}
                >
                  {type === "clay-loam" && "दोमट मिट्टी (Clay Loam)"}
                  {type === "black-cotton" && "काली मिट्टी (Black Cotton)"}
                  {type === "loam" && "चिकनी मिट्टी (Loam)"}
                </button>
              ))}
            </div>

            {/* Main List */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Sprout className="w-12 h-12 text-brand-primary animate-bounce" />
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 animate-pulse">{t.loadingText}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {crops.map((crop) => (
                  <div
                    key={crop.cropId}
                    onClick={() => setSelectedCrop(crop)}
                    className="glass-panel-2 rounded-3xl p-5 hover:border-brand-primary transition cursor-pointer flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-brand-primary-container text-2xl flex items-center justify-center rounded-2xl shadow-inner group-hover:scale-110 transition">
                        {crop.cropId === "rice" ? "🌾" : crop.cropId === "wheat" ? "🍞" : crop.cropId === "cotton" ? "☁️" : "🌱"}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">{crop.name}</h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                            Rabi Season
                          </span>
                          <span className="flex items-center gap-1">
                            <Droplet className="w-3.5 h-3.5 text-brand-secondary" />
                            {crop.waterRequirementMm}mm
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Ring / Score */}
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="block text-[10px] text-gray-400 uppercase font-black">{t.suitability}</span>
                        <span className="text-base font-black text-brand-primary tabular-nums">{crop.suitabilityScore}%</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-brand-primary group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Bottom Sheet Drawer */}
      <AnimatePresence>
        {selectedCrop && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-lg glass-panel-3 rounded-t-[2.5rem] p-6 text-gray-900 dark:text-white shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-primary-container text-xl flex items-center justify-center rounded-xl">
                    {selectedCrop.cropId === "rice" ? "🌾" : selectedCrop.cropId === "wheat" ? "🍞" : "🌱"}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{selectedCrop.name}</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Crop Suitability Specification</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCrop(null)}
                  className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-500 dark:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <hr className="border-gray-100 dark:border-gray-800" />

              {/* Specification Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-brand-primary-container/25 dark:bg-brand-primary-container/10 rounded-2xl">
                  <span className="text-xs text-gray-400 uppercase font-bold">{t.yield}</span>
                  <p className="text-lg font-black text-brand-primary tabular-nums mt-1">
                    {selectedCrop.expectedYieldKgPerAcre} Kg <span className="text-xs font-normal">/ Acre</span>
                  </p>
                </div>

                <div className="p-4 bg-brand-secondary-container/25 dark:bg-brand-secondary-container/10 rounded-2xl">
                  <span className="text-xs text-gray-400 uppercase font-bold">{t.water}</span>
                  <p className="text-lg font-black text-brand-secondary tabular-nums mt-1">
                    {selectedCrop.waterRequirementMm} mm
                  </p>
                </div>
              </div>

              {/* AI Rationale Block */}
              <div className="space-y-2">
                <span className="text-xs text-gray-400 uppercase font-bold flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-brand-primary" />
                  {t.detailsTitle}
                </span>
                <p className="text-sm text-gray-600 dark:text-gray-300 bg-white/50 dark:bg-gray-800/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 leading-relaxed">
                  {selectedCrop.rationale}
                </p>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setSelectedCrop(null)}
                className="w-full py-3.5 rounded-2xl bg-brand-primary hover:bg-brand-primary/95 text-white font-semibold shadow-lg shadow-brand-primary/20 transition duration-200"
              >
                समझ गया (Okay, Got It)
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
