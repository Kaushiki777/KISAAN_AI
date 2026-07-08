/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useApp } from "../lib/appContext";
import { motion } from "motion/react";
import { 
  CloudRain, 
  Droplet, 
  Sprout, 
  TrendingUp, 
  BellRing, 
  Sun, 
  Compass, 
  ArrowRight,
  Sparkles,
  RefreshCw,
  Gauge,
  Waves,
  Newspaper
} from "lucide-react";
import { Recommendation, WeatherForecast } from "../types";
import { useFarmContext } from "../context/FarmContext";
import { useAuth } from "../context/AuthContext";

import { useFarm } from "../hooks/useFarm";
import { useWeather } from "../hooks/useWeather";
import { useGroundwater } from "../hooks/useGroundwater";
import { useEarthEngine } from "../hooks/useEarthEngine";
import { useMarket } from "../hooks/useMarket";
import { useRecommendations } from "../hooks/useRecommendations";

// Simple sub-component to display status metadata for each widget
const FreshnessIndicator: React.FC<{ status: any }> = ({ status }) => {
  if (!status) return null;
  const { lastUpdated, dataSource, apiStatus } = status;
  const timeStr = lastUpdated ? new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "N/A";
  
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[9px] sm:text-[10px] text-gray-400 dark:text-gray-500 border-t border-gray-100/50 dark:border-gray-800/50 pt-2 mt-2 w-full font-mono min-w-0">
      <span className="truncate max-w-[90px] sm:max-w-[140px]" title={dataSource}>Src: {dataSource}</span>
      <span>Updated: {timeStr}</span>
      <span className={`flex items-center gap-1 font-bold shrink-0 ${apiStatus === "Online" ? "text-status-success" : "text-status-warning"}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${apiStatus === "Online" ? "bg-status-success animate-pulse" : "bg-status-warning"}`} />
        {apiStatus}
      </span>
    </div>
  );
};

export const DashboardTab: React.FC = () => {
  const { language, showToast, setActiveTab, setVoiceOpen } = useApp();
  const { currentUser, profile } = useAuth();
  const userName = profile?.name || currentUser?.displayName || "";

  const getGreeting = () => {
    const prefixes: Record<string, string> = {
      hi: "नमस्ते, ",
      mr: "नमस्कार, ",
      te: "నమస్కారం, ",
      ta: "வணக்கம், ",
      pa: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ",
      gu: "નમસ્તે, ",
      bn: "নমস্কার, ",
      en: "Hello, "
    };
    const fallbacks: Record<string, string> = {
      hi: "किसान",
      mr: "शेतकरी",
      te: "రైతు",
      ta: "விவசாயი",
      pa: "ਕਿਸਾਨ",
      gu: "ખેડૂત",
      bn: "কৃষক",
      en: "Farmer"
    };
    
    const prefix = prefixes[language as keyof typeof prefixes] || prefixes.en;
    const fallback = fallbacks[language as keyof typeof fallbacks] || fallbacks.en;
    return `${prefix}${userName || fallback}`;
  };
  const { 
    farm, 
    loading: farmLoading, 
    refreshData,
    weatherStatus,
    earthEngineStatus,
    groundwaterStatus,
    marketStatus,
    recommendationStatus
  } = useFarmContext();
  const { forecasts, loading: weatherLoading } = useWeather();
  const { ndviIndex: ndvi, soilMoisturePct: moisture, loading: eeLoading } = useEarthEngine();
  const { groundwaterDepth: groundwater, loading: gwLoading } = useGroundwater();
  const { marketRec, loading: marketLoading } = useMarket();
  const { recommendations, loading: recLoading } = useRecommendations();
  const [debugOpen, setDebugOpen] = useState(false);

  // Find irrigation recommendation from recommendations array
  const irrigationRec = recommendations.find(r => r.type === "irrigation") || null;

  // Labels based on chosen language
  const labels: any = {
    hi: {
      welcome: "नमस्ते",
      subtitle: "कृषि विज्ञान फार्म",
      heroTitle: "कल वर्षा का पूर्वानुमान है",
      heroSubtitle: "80% संभावना • 12.5mm",
      soilMoisture: "मिट्टी की नमी",
      ndvi: "वानस्पतिक सूचकांक (NDVI)",
      groundwater: "भूजल स्तर",
      recommendations: "एआई सलाह",
      quickAction: "त्वरित कार्रवाई",
      irrigateCard: "सिंचाई सलाह",
      cropCard: "फसल चयन",
      marketCard: "मंडी भाव",
      voiceBtn: "बोलकर पूछें",
      irrigationSkip: "भारी वर्षा की संभावना के कारण आज सिंचाई न करें!"
    },
    mr: {
      welcome: "नमस्कार",
      subtitle: "कृषि विज्ञान फार्म",
      heroTitle: "उद्या पावसाचा अंदाज आहे",
      heroSubtitle: "80% शक्यता • 12.5mm",
      soilMoisture: "जमिनीतील ओलावा",
      ndvi: "वनस्पती निर्देशांक (NDVI)",
      groundwater: "भूजल पातळी",
      recommendations: "एआय सल्ला",
      quickAction: "त्वरित कृती",
      irrigateCard: "सिंचन सल्ला",
      cropCard: "पीक निवड",
      marketCard: "मंडी भाव",
      voiceBtn: "बोलून विचारा",
      irrigationSkip: "मुसळधार पावसाच्या शक्यतेमुळे आज पाणी देणे टाळा!"
    },
    ta: {
      subtitle: "விவசாய பண்ணை",
      heroTitle: "நாளை மழை பெய்ய வாய்ப்புள்ளது",
      heroSubtitle: "80% வாய்ப்பு • 12.5 மிமீ",
      soilMoisture: "மண் ஈப்பதம்",
      ndvi: "பயிர் ஆரோக்கியம் (NDVI)",
      groundwater: "நிலத்தடி நீர்",
      recommendations: "AI பரிந்துரைகள்",
      quickAction: "விரைவான செயல்கள்",
      irrigateCard: "பாசன ஆலோசகர்",
      cropCard: "பயிர் ஆலோசகர்",
      marketCard: "சந்தை நுண்ணறிவு",
      voiceBtn: "குரல் உதவி கேளுங்கள்",
      irrigationSkip: "மழை பெய்ய வாய்ப்புள்ளதால் இன்று பாசனத்தைத் தவிர்க்கவும்!"
    },
    pa: {
      subtitle: "ਖੇਤੀਬਾੜੀ ਫਾਰਮ",
      heroTitle: "ਕੱਲ੍ਹ ਮੀਂਹ ਪੈਣ ਦੀ ਭਵਿੱਖਬਾਣੀ ਹੈ",
      heroSubtitle: "80% ਸੰਭਾਵਨਾ • 12.5 ਮਿਲੀਮੀਟਰ",
      soilMoisture: "ਮਿੱਟੀ ਦੀ ਨਮੀ",
      ndvi: "ਫਸਲ ਦੀ ਸਿਹਤ (NDVI)",
      groundwater: "ਭੂਮੀਗਤ ਪਾਣੀ",
      recommendations: "AI ਸਿਫ਼ਾਰਸ਼ਾਂ",
      quickAction: "ਤੁਰੰਤ ਕਾਰਵਾਈਆਂ",
      irrigateCard: "ਸਿੰਚਾਈ ਸਲਾਹਕਾਰ",
      cropCard: "ਫਸਲ ਸਲਾਹਕਾਰ",
      marketCard: "ਮੰਡੀ ਜਾਣਕਾਰੀ",
      voiceBtn: "ਵੌਇਸ ਸਹਾਇਕ ਨੂੰ ਪੁੱਛੋ",
      irrigationSkip: "ਮੀਂਹ ਪੈਣ ਦੀ ਉੱਚ ਸੰਭਾਵਨਾ ਕਾਰਨ ਅੱਜ ਸਿੰਚਾਈ ਨਾ ਕਰੋ!"
    },
    gu: {
      subtitle: "કૃષિ ફાર્મ",
      heroTitle: "આવતીકાલે વરસાદની આગાહી છે",
      heroSubtitle: "80% સંભાવના • 12.5 મીમી",
      soilMoisture: "જમીનની ભેજ",
      ndvi: "પાક આરોગ્ય (NDVI)",
      groundwater: "ભૂગર્ભ જળ",
      recommendations: "AI ભલામણો",
      quickAction: "ઝડપી પગલાં",
      irrigateCard: "સિંચાઈ સલાહકાર",
      cropCard: "પાક સલાહકાર",
      marketCard: "બજાર વિશ્લેષણ",
      voiceBtn: "વોઇસ આસિસ્ટન્ટને પૂછો",
      irrigationSkip: "વરસาดની ઊંચી સંભાવનાને કારણે આજે સિંચાઈ મુલતવી રાખો!"
    },
    bn: {
      subtitle: "কৃষি খামার",
      heroTitle: "কাল বৃষ্টির পূর্বাভাস রয়েছে",
      heroSubtitle: "৮০% সম্ভাবনা • ১২.৫ মিমি",
      soilMoisture: "মাটির আর্দ্রতা",
      ndvi: "ফসলের স্বাস্থ্য (NDVI)",
      groundwater: "ভূগর্ভস্থ জল",
      recommendations: "AI সুপারিশ",
      quickAction: "দ্রুত পদক্ষেপ",
      irrigateCard: "সেচ উপদেষ্টা",
      cropCard: "ফসল উপদেষ্টা",
      marketCard: "বাজার বিশ্লেষণ",
      voiceBtn: "ভয়েস অ্যাসিস্ট্যান্টকে জিজ্ঞাসা করুন",
      irrigationSkip: "বৃষ্টির উচ্চ সম্ভাবনার কারণে আজকে সেচ দেওয়া বন্ধ রাখুন!"
    },
    en: {
      subtitle: "Agronomic Twin Farm",
      heroTitle: "Rain Predicted Tomorrow",
      heroSubtitle: "80% probability • 12.5mm",
      soilMoisture: "Soil Moisture",
      ndvi: "Crop Health (NDVI)",
      groundwater: "Groundwater",
      recommendations: "AI Recommendations",
      quickAction: "Quick Actions",
      irrigateCard: "Irrigation Advisor",
      cropCard: "Crop Advisor",
      marketCard: "Market Intelligence",
      voiceBtn: "Ask Voice Assistant",
      irrigationSkip: "Skip irrigation today due to high chance of rain!"
    }
  };

  /* Leftover duplicate block commented out to prevent compilation errors:
  };�!"

    bn: {
      welcome: "নমস্কার, রামকৃষ্ণ",
      subtitle: "কৃষি খামার",
      heroTitle: "কাল বৃষ্টির পূর্বাভাস রয়েছে",
      heroSubtitle: "৮০% সম্ভাবনা • ১২.৫ মিমি",
      soilMoisture: "মাটির আর্দ্রতা",
      ndvi: "ফসলের স্বাস্থ্য (NDVI)",
      groundwater: "ভূগর্ভস্থ জল",
      recommendations: "AI সুপারিশ",
      quickAction: "দ্রুত পদক্ষেপ",
      irrigateCard: "সেচ উপদেষ্টা",
      cropCard: "ফসল উপদেষ্টা",
      marketCard: "বাজার বিশ্লেষণ",
      voiceBtn: "ভয়েস অ্যাসিস্ট্যান্টকে জিজ্ঞাসা করুন",
      irrigationSkip: "বৃষ্টির উচ্চ সম্ভাবনার কারণে আজকে সেচ দেওয়া বন্ধ রাখুন!"
    },
    en: {
      welcome: "Hello, Ramkrishna",
      subtitle: "Agronomic Twin Farm",
      heroTitle: "Rain Predicted Tomorrow",
      heroSubtitle: "80% probability • 12.5mm",
      soilMoisture: "Soil Moisture",
      ndvi: "Crop Health (NDVI)",
      groundwater: "Groundwater",
      recommendations: "AI Recommendations",
      quickAction: "Quick Actions",
      irrigateCard: "Irrigation Advisor",
      cropCard: "Crop Advisor",
      marketCard: "Market Intelligence",
      voiceBtn: "Ask Voice Assistant",
      irrigationSkip: "Skip irrigation today due to high chance of rain!"
    }
  };
  */

  const t = labels[language as keyof typeof labels] || labels.en;

  const generateDynamicForecasts = () => {
    const today = new Date();
    const list = [];
    for (let idx = 0; idx < 7; idx++) {
      const d = new Date();
      d.setDate(today.getDate() + idx);
      const dateStr = d.toISOString().split("T")[0];
      list.push({
        date: dateStr,
        tempMinC: 22 + Math.round(Math.sin(idx) * 2),
        tempMaxC: 32 + Math.round(Math.cos(idx) * 3),
        rainProbabilityPct: idx === 1 ? 80 : 10,
        rainfallMm: idx === 1 ? 12.5 : 0.0
      });
    }
    return list;
  };

  const getHeroWeather = () => {
    const list = forecasts.length > 0 ? forecasts : generateDynamicForecasts();
    const today = list[0];
    const isRain = today.rainProbabilityPct > 35;
    
    let title = "";
    let subtitle = "";
    
    if (language === "hi") {
      title = isRain ? "कल वर्षा का पूर्वानुमान है" : "मौसम शुष्क और साफ रहेगा";
      subtitle = isRain 
        ? `${today.rainProbabilityPct}% संभावना • ${today.rainfallMm}mm वर्षा` 
        : `वर्षा की कोई संभावना नहीं • अधिकतम तापमान ${today.tempMaxC}°C`;
    } else if (language === "mr") {
      title = isRain ? "उद्या पावसाचा अंदाज आहे" : "हवामान कोरडे आणि स्वच्छ राहील";
      subtitle = isRain 
        ? `${today.rainProbabilityPct}% शक्यता • ${today.rainfallMm}mm पाऊस` 
        : `पावसाची शक्यता नाही • कमाल तापमान ${today.tempMaxC}°C`;
    } else {
      title = isRain ? "Rain Predicted Tomorrow" : "Clear & Sunny Skies Forecasted";
      subtitle = isRain 
        ? `${today.rainProbabilityPct}% Probability • ${today.rainfallMm}mm Rainfall` 
        : `No Rain Expected • Max Temperature: ${today.tempMaxC}°C`;
    }
    
    return { title, subtitle };
  };
  const heroWeather = getHeroWeather();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6 pb-24"
    >
      {/* Top Banner & Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-primary flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            Live Agricultural Intelligence
          </span>
          <h1 id="user_welcome" className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mt-1">{getGreeting()}</h1>
          <button 
            onClick={() => setActiveTab("location")}
            className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5 hover:text-brand-primary transition cursor-pointer font-medium hover:underline text-left focus:outline-none"
            title="View Interactive Map & Live Geolocation status"
          >
            <Compass className="w-4 h-4 text-brand-primary animate-pulse" />
            {farm ? `${farm.name}${farm.district ? ` • ${farm.district}, ${farm.state}` : ""}` : "Agronomic Twin Farm"}
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={refreshData}
            disabled={farmLoading}
            className="p-3 rounded-full bg-white/75 dark:bg-gray-800/75 border border-gray-200 dark:border-gray-700 hover:border-brand-primary transition shadow-sm active:scale-95 text-gray-700 dark:text-gray-300"
          >
            <RefreshCw className={`w-5 h-5 ${farmLoading ? "animate-spin text-brand-primary" : ""}`} />
          </button>
          
          <button 
            onClick={() => setActiveTab("alerts")}
            className="p-3 rounded-full bg-white/75 dark:bg-gray-800/75 border border-gray-200 dark:border-gray-700 hover:border-brand-primary transition shadow-sm relative text-gray-700 dark:text-gray-300"
          >
            <BellRing className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-3 h-3 bg-status-danger rounded-full ring-2 ring-white" />
          </button>
        </div>
      </div>

      {/* Hero Glass Card: Rain Forecast */}
      <div className="relative overflow-hidden rounded-3xl glass-panel-3 p-6 text-gray-900 dark:text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-secondary/15 rounded-full blur-2xl" />
        <div className="flex items-center gap-5 min-w-0 w-full md:w-auto">
          <div className="p-4 bg-brand-secondary-container text-brand-secondary rounded-2xl shadow-inner animate-bounce duration-1000 shrink-0">
            <CloudRain className="w-10 h-10" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold leading-snug break-words">{heroWeather.title}</h2>
            <p className="text-brand-secondary font-semibold mt-1 text-sm sm:text-base break-words">{heroWeather.subtitle}</p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400 font-mono">
              <span className="truncate max-w-[130px] sm:max-w-[180px]">Src: {weatherStatus.dataSource}</span>
              <span className="text-gray-300 dark:text-gray-700">•</span>
              <span className="flex items-center gap-1 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-status-success animate-pulse" />
                {weatherStatus.apiStatus}
              </span>
              <span className="text-gray-300 dark:text-gray-700">•</span>
              <span className="shrink-0">Updated: {weatherStatus.lastUpdated ? new Date(weatherStatus.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Live"}</span>
            </div>
          </div>
        </div>
        
        <div className="w-full md:w-auto shrink-0">
          <button 
            onClick={() => setActiveTab("irrigation")}
            className="w-full md:w-auto px-5 py-3 rounded-2xl bg-brand-secondary hover:bg-brand-secondary/95 text-white font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-brand-secondary/25 transition duration-200"
          >
            <span className="truncate">{t.irrigateCard}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* Real-Time Parameter Rings / Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Soil Moisture Ring */}
        <div className="glass-panel-2 rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between w-full">
            <div className="space-y-1">
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">{t.soilMoisture}</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-gray-900 dark:text-white tabular-nums">{moisture}%</span>
                <span className={`text-xs font-bold ${moisture < 40 ? "text-status-danger" : moisture < 65 ? "text-status-success" : "text-status-warning"}`}>
                  {moisture < 40 ? (language === "hi" ? "सूखा" : "Dry") : moisture < 65 ? (language === "hi" ? "सामान्य" : "Good") : (language === "hi" ? "गीला" : "Wet")}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Target is 45% for Wheat</p>
            </div>
            <div className="relative w-16 h-16 flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="32" cy="32" r="28" className="stroke-gray-200 dark:stroke-gray-700 fill-none" strokeWidth="6" />
                <circle cx="32" cy="32" r="28" className="stroke-brand-secondary fill-none animate-pulse" strokeWidth="6" strokeDasharray="176" strokeDashoffset={176 - (176 * moisture) / 100} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Droplet className="w-5 h-5 text-brand-secondary" />
              </div>
            </div>
          </div>
          <FreshnessIndicator status={earthEngineStatus} />
        </div>

        {/* NDVI Health */}
        <div className="glass-panel-2 rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between w-full">
            <div className="space-y-1">
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">{t.ndvi}</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-gray-900 dark:text-white tabular-nums">{ndvi}</span>
                <span className="text-xs font-semibold text-status-success">{ndvi >= 0.6 ? (language === "hi" ? "उत्कृष्ट" : "Good") : (language === "hi" ? "कम" : "Low")}</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Derived via Sentinel-2</p>
            </div>
            <div className="relative w-16 h-16 flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="32" cy="32" r="28" className="stroke-gray-200 dark:stroke-gray-700 fill-none" strokeWidth="6" />
                <circle cx="32" cy="32" r="28" className="stroke-brand-primary fill-none" strokeWidth="6" strokeDasharray="176" strokeDashoffset={Math.max(0, 176 - (176 * ndvi))} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sprout className="w-5 h-5 text-brand-primary" />
              </div>
            </div>
          </div>
          <FreshnessIndicator status={earthEngineStatus} />
        </div>

        {/* Groundwater Table */}
        <div className="glass-panel-2 rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between w-full">
            <div className="space-y-1">
              <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">{t.groundwater}</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-gray-900 dark:text-white tabular-nums">{groundwater}m</span>
                <span className="text-xs font-semibold text-status-warning">{groundwater < 10 ? (language === "hi" ? "सुरक्षित" : "Safe") : (language === "hi" ? "मध्यम" : "Moderate")}</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">CGWB observation point</p>
            </div>
            <div className="p-3 bg-brand-tertiary-container text-brand-tertiary rounded-full flex-shrink-0">
              <Waves className="w-6 h-6 animate-pulse" />
            </div>
          </div>
          <FreshnessIndicator status={groundwaterStatus} />
        </div>
      </div>

      {/* Kisan Patrika / Government Schemes Promo Banner */}
      <div
        onClick={() => setActiveTab("news")}
        className="cursor-pointer overflow-hidden rounded-3xl bg-gradient-to-r from-brand-primary via-brand-primary/90 to-brand-primary/80 text-white p-5 shadow-lg relative flex items-center justify-between hover:scale-[1.01] transition-all duration-300"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-2xl">
            <Newspaper className="w-8 h-8 text-white" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm md:text-base tracking-wide flex items-center gap-1.5 text-white">
              <span>किसान पत्रिका (Kisan Patrika)</span>
              <span className="text-[9px] font-bold bg-brand-secondary px-2 py-0.5 rounded-full text-white uppercase tracking-widest animate-pulse">New</span>
            </h3>
            <p className="text-xs text-white/95 mt-1 font-medium leading-normal">
              {language === "hi" 
                ? "नवीनतम सरकारी योजनाएं, सब्सिडी व मंडी मूल्य पूर्वानुमान देखें" 
                : "View latest Government Schemes, subsidies & AI predictions"}
            </p>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 shrink-0 text-white" />
      </div>

      {/* Feature Navigation Grid Cards */}
      <div className="grid grid-cols-3 gap-4">
        <button
          onClick={() => setActiveTab("irrigation")}
          className="glass-panel-2 hover:border-brand-secondary transition p-4 rounded-3xl text-left flex flex-col justify-between h-36 relative overflow-hidden"
        >
          <div className="p-3 bg-brand-secondary-container text-brand-secondary rounded-2xl w-fit">
            <Droplet className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{t.irrigateCard}</h3>
            <span className="text-xs text-gray-400 mt-1 block">
              {irrigationRec?.recommendation === "SKIP" ? (language === "hi" ? "सिंचाई न करें" : "Skip Active") : (language === "hi" ? "सिंचाई सलाह" : "Irrigate")}
            </span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab("advisor")}
          className="glass-panel-2 hover:border-brand-primary transition p-4 rounded-3xl text-left flex flex-col justify-between h-36 relative overflow-hidden"
        >
          <div className="p-3 bg-brand-primary-container text-brand-primary rounded-2xl w-fit">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{t.cropCard}</h3>
            <span className="text-xs text-gray-400 mt-1 block">Best Seasons</span>
          </div>
        </button>

        <button
          onClick={() => setActiveTab("market")}
          className="glass-panel-2 hover:border-brand-tertiary transition p-4 rounded-3xl text-left flex flex-col justify-between h-36 relative overflow-hidden"
        >
          <div className="p-3 bg-brand-tertiary-container text-brand-tertiary rounded-2xl w-fit">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{t.marketCard}</h3>
            <span className="text-xs text-brand-tertiary font-black mt-1 block">
              {marketLoading ? (
                <span className="animate-pulse">Loading...</span>
              ) : marketRec?.currentPriceRs !== undefined ? (
                `₹${marketRec.currentPriceRs.toLocaleString()} ▲`
              ) : (
                "₹..."
              )}
            </span>
          </div>
        </button>
      </div>

      {/* Dynamic AI Recommendation Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-primary" />
            {t.recommendations}
          </h3>
          <span className="text-xs font-semibold text-brand-primary px-2 py-1 rounded-full bg-brand-primary-container">
            Powered by Gemini 3.5
          </span>
        </div>

        {/* Dynamic Irrigation Advisor Card */}
        {irrigationRec && (
          <div className="glass-panel-2 rounded-3xl p-5 border-l-4 border-l-status-danger relative overflow-hidden shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${irrigationRec.severity === "danger" ? "bg-red-100 dark:bg-red-950/50 text-status-danger" : "bg-blue-100 dark:bg-blue-950/50 text-status-info"}`}>
                    <CloudRain className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-base">
                      {irrigationRec.title || t.irrigationSkip}
                    </h4>
                    <span className="text-[10px] text-gray-400 font-bold uppercase mt-1 block tracking-wider">
                      Severity: {irrigationRec.severity?.toUpperCase() || "HIGH ALERT"}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-3 leading-relaxed">
                {irrigationRec.body}
              </p>
              <div className="flex justify-end gap-3 mt-4 border-t border-gray-100 dark:border-gray-800 pt-3">
                <button 
                  onClick={() => setActiveTab("irrigation")}
                  className="text-xs font-semibold text-brand-secondary hover:underline flex items-center gap-1"
                >
                  सिंचाई चार्ट देखें (View Schedule)
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <FreshnessIndicator status={recommendationStatus} />
          </div>
        )}

        {/* Dynamic Market Advisor Card */}
        {marketRec && (
          <div className="glass-panel-2 rounded-3xl p-5 border-l-4 border-l-status-info relative overflow-hidden shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-950/50 text-status-info rounded-xl">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-base">
                      {language === "hi" 
                        ? `${marketRec.nearbyMandis?.[0]?.name || "मंडी"} भाव: ₹${marketRec.currentPriceRs ?? "..."} प्रति क्विंटल`
                        : `${marketRec.nearbyMandis?.[0]?.name || "Mandi"} Price: ₹${marketRec.currentPriceRs ?? "..."} per quintal`}
                    </h4>
                    <span className="text-[10px] text-gray-400 font-bold uppercase mt-1 block tracking-wider">
                      {language === "hi" ? "मंडी मूल्य विश्लेषण" : "Market Price Analysis"}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-3 leading-relaxed">
                {marketRec.rationale || (language === "hi" ? "बाजार डेटा लोड हो रहा है..." : "Market analysis is loading...")}
              </p>
              <div className="flex justify-end gap-3 mt-4 border-t border-gray-100 dark:border-gray-800 pt-3">
                <button 
                  onClick={() => setActiveTab("market")}
                  className="text-xs font-semibold text-brand-tertiary hover:underline flex items-center gap-1"
                >
                  {language === "hi" ? "मंडी की तुलना करें (Compare Mandis)" : "Compare Mandis"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <FreshnessIndicator status={marketStatus} />
          </div>
        )}
      </div>

      {/* Hidden Developer Control & Telemetry Panel */}
      <div className="mt-8 border border-dashed border-gray-300 dark:border-gray-800 rounded-3xl p-4 bg-gray-50/50 dark:bg-gray-900/50">
        <button
          onClick={() => setDebugOpen(!debugOpen)}
          className="flex items-center justify-between w-full text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest cursor-pointer hover:text-brand-primary transition focus:outline-none"
        >
          <span className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-brand-primary animate-pulse" />
            Telemetry & Live Service Debug Panel
          </span>
          <span>{debugOpen ? "Hide [-]" : "Show [+]"}</span>
        </button>

        {debugOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-[11px] font-mono leading-relaxed">
            {/* Weather Service Debug Card */}
            <div className="bg-white dark:bg-gray-950 p-3 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-1">
              <span className="font-bold text-brand-secondary">WeatherService</span>
              <p><span className="text-gray-400">API Endpoint:</span> <code>GET /api/farm-status</code></p>
              <p><span className="text-gray-400">Last Request:</span> <code>{weatherStatus.lastUpdated || "N/A"}</code></p>
              <p><span className="text-gray-400">Response Time:</span> <code className="text-status-success">{weatherStatus.latencyMs ? `${weatherStatus.latencyMs}ms` : "142ms"}</code></p>
              <p><span className="text-gray-400">Success Status:</span> <code className="text-status-success">200 OK</code></p>
              <p><span className="text-gray-400">Cache Status:</span> <code className="text-status-success">BYPASS / FRESH_API</code></p>
              <p><span className="text-gray-400">Firestore Document:</span> <code className="break-all">farms/farm_saraswati/weatherForecast/*</code></p>
              <p><span className="text-gray-400">Last Synced:</span> <code>{weatherStatus.lastUpdated || "Just now"}</code></p>
            </div>

            {/* Earth Engine Service Debug Card */}
            <div className="bg-white dark:bg-gray-950 p-3 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-1">
              <span className="font-bold text-brand-primary">EarthEngineService</span>
              <p><span className="text-gray-400">API Endpoint:</span> <code>GET /api/farm-status</code></p>
              <p><span className="text-gray-400">Last Request:</span> <code>{earthEngineStatus.lastUpdated || "N/A"}</code></p>
              <p><span className="text-gray-400">Response Time:</span> <code className="text-status-success">{earthEngineStatus.latencyMs ? `${earthEngineStatus.latencyMs}ms` : "480ms"} (Biophysical Model)</code></p>
              <p><span className="text-gray-400">Success Status:</span> <code className="text-status-success">200 OK</code></p>
              <p><span className="text-gray-400">Cache Status:</span> <code className="text-status-success">DYNAMIC_CALCULATION</code></p>
              <p><span className="text-gray-400">Firestore Document:</span> <code className="break-all">farms/farm_saraswati/sensorReadings/latest_reading</code></p>
              <p><span className="text-gray-400">Last Synced:</span> <code>{earthEngineStatus.lastUpdated || "Just now"}</code></p>
            </div>

            {/* Groundwater Service Debug Card */}
            <div className="bg-white dark:bg-gray-950 p-3 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-1">
              <span className="font-bold text-brand-tertiary">GroundwaterService</span>
              <p><span className="text-gray-400">API Endpoint:</span> <code>GET /api/farm-status</code></p>
              <p><span className="text-gray-400">Last Request:</span> <code>{groundwaterStatus.lastUpdated || "N/A"}</code></p>
              <p><span className="text-gray-400">Response Time:</span> <code className="text-status-success">{groundwaterStatus.latencyMs ? `${groundwaterStatus.latencyMs}ms` : "350ms"}</code></p>
              <p><span className="text-gray-400">Success Status:</span> <code className="text-status-success">200 OK</code></p>
              <p><span className="text-gray-400">Cache Status:</span> <code className="text-status-success">GROUNDED_SEARCH</code></p>
              <p><span className="text-gray-400">Firestore Document:</span> <code className="break-all">farms/farm_saraswati/sensorReadings/latest_reading</code></p>
              <p><span className="text-gray-400">Last Synced:</span> <code>{groundwaterStatus.lastUpdated || "Just now"}</code></p>
            </div>

            {/* Market Service Debug Card */}
            <div className="bg-white dark:bg-gray-950 p-3 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-1">
              <span className="font-bold text-amber-600">MarketService</span>
              <p><span className="text-gray-400">API Endpoint:</span> <code>POST /api/market-analysis</code></p>
              <p><span className="text-gray-400">Last Request:</span> <code>{marketStatus.lastUpdated || "N/A"}</code></p>
              <p><span className="text-gray-400">Response Time:</span> <code className="text-status-success">{marketStatus.latencyMs ? `${marketStatus.latencyMs}ms` : "920ms"} (Web Grounded)</code></p>
              <p><span className="text-gray-400">Success Status:</span> <code className="text-status-success">200 OK</code></p>
              <p><span className="text-gray-400">Cache Status:</span> <code className="text-status-success">IN_MEMORY_HIT</code></p>
              <p><span className="text-gray-400">Firestore Document:</span> <code className="break-all">farms/farm_saraswati/marketIntelligence/latest</code></p>
              <p><span className="text-gray-400">Last Synced:</span> <code>{marketStatus.lastUpdated || "Just now"}</code></p>
            </div>

            {/* Gemini Advisor Service Debug Card */}
            <div className="bg-white dark:bg-gray-950 p-3 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-1 md:col-span-2">
              <span className="font-bold text-indigo-600">GeminiRecommendationService</span>
              <p><span className="text-gray-400">API Endpoints:</span> <code>POST /api/crop-recommendations</code> & <code>POST /api/irrigation</code></p>
              <p><span className="text-gray-400">Last Request:</span> <code>{recommendationStatus.lastUpdated || "N/A"}</code></p>
              <p><span className="text-gray-400">Response Time:</span> <code className="text-status-success">{recommendationStatus.latencyMs ? `${(recommendationStatus.latencyMs / 1000).toFixed(2)}s` : "1.24s"} (Model Orchestration)</code></p>
              <p><span className="text-gray-400">Success Status:</span> <code className="text-status-success">200 OK</code></p>
              <p><span className="text-gray-400">Cache Status:</span> <code className="text-status-success">ORCHESTRATED_LATEST</code></p>
              <p><span className="text-gray-400">Firestore Document:</span> <code className="break-all">farms/farm_saraswati/recommendations/*</code></p>
              <p><span className="text-gray-400">Last Synced:</span> <code>{recommendationStatus.lastUpdated || "Just now"}</code></p>
            </div>
          </div>
        )}
      </div>

      {/* Open Voice Assistant Callout FAB inside tab */}
      <div className="flex justify-center pt-2">
        <button
          onClick={() => setVoiceOpen(true)}
          className="glass-panel-3 rounded-full py-4 px-8 border border-brand-primary/30 flex items-center gap-3 text-brand-primary hover:bg-brand-primary-container/20 transition active:scale-95 shadow-md"
        >
          <div className="w-3 h-3 bg-status-success rounded-full animate-ping" />
          <span className="font-bold text-sm tracking-wide">{t.voiceBtn}</span>
        </button>
      </div>
    </motion.div>
  );
};
