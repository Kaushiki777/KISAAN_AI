/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useApp } from "../lib/appContext";
import { motion } from "motion/react";
import { 
  Droplet, 
  CloudRain, 
  Check, 
  Sparkles, 
  AlertTriangle,
  Flame,
  Clock,
  Navigation,
  Thermometer,
  Wind,
  Eye,
  Sun,
  Cloud,
  CloudLightning,
  Brain,
  ChevronRight,
  Compass,
  Activity
} from "lucide-react";

interface IrrigationAdvice {
  recommendation: string;
  title: string;
  body: string;
  severity: string;
  confidence: number;
}

import { useFarm } from "../hooks/useFarm";
import { useWeather } from "../hooks/useWeather";
import { useGroundwater } from "../hooks/useGroundwater";
import { useEarthEngine } from "../hooks/useEarthEngine";

export const IrrigationTab: React.FC = () => {
  const { language, showToast } = useApp();
  const { farm } = useFarm();
  const { forecasts, currentWeather } = useWeather();
  const { ndviIndex: ndvi, soilMoisturePct: moisture } = useEarthEngine();
  const { groundwaterDepth: groundwater } = useGroundwater();
  const [advice, setAdvice] = useState<IrrigationAdvice | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [actionDone, setActionDone] = useState<boolean>(false);

  const fetchIrrigationAdvice = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/irrigation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          farmId: farm?.farmId || "farm_saraswati", 
          language 
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setAdvice(data);
      }
    } catch (err) {
      console.info(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIrrigationAdvice();
  }, [language, farm?.location?.latitude, farm?.location?.longitude]);

  const handleMarkAction = () => {
    setActionDone(true);
    showToast("सिंचाई टालने का निर्णय दर्ज किया गया! (Action logged)", "success");
  };

  const labels: any = {
    hi: {
      title: "सिंचाई नियंत्रण केंद्र",
      subtitle: "मिट्टी की नमी और मौसम की जानकारी के आधार पर स्मार्ट पानी प्रबंधन",
      moistureLevel: "मिट्टी का नमी स्तर",
      targetMoisture: "गेहूं के लिए आवश्यक नमी: 45%",
      nextRain: "अगली बारिश: कल (12.5mm)",
      confidence: "एआई आत्मविश्वास स्तर",
      btnAction: "सिंचाई टाली गई (Mark as Skipped)",
      btnUndo: "कार्रवाई वापस लें",
      historicalChart: "7-दिन सिंचाई इतिहास",
      loadingText: "सिंचाई सलाह अपडेट की जा रही है..."
    },
    mr: {
      title: "सिंचन नियंत्रण केंद्र",
      subtitle: "मातीच्या ओलाव्या आणि हवामानावर आधारित पाणी व्यवस्थापन",
      moistureLevel: "मातीची पातळी",
      targetMoisture: "गव्हासाठी आवश्यक ओलावा: 45%",
      nextRain: "पुढील पाऊस: उद्या (12.5mm)",
      confidence: "एआय विश्वास पातळी",
      btnAction: "सिंचन पुढे ढकलले (Mark Skipped)",
      btnUndo: "कृती रद्द करा",
      historicalChart: "7-दिवस सिंचन इतिहास",
      loadingText: "सिंचन सल्ला अपडेट करत आहे..."
    },
    te: {
      title: "నీటిపారుదల నియంత్రణ కేంద్రం",
      subtitle: "నిజ-సమయ నేల తేమ మరియు వాతావరణ ఆధారంగా స్మార్ట్ నీటి నిర్వహణ",
      moistureLevel: "నేల తేమ స్థాయి",
      targetMoisture: "గోధుమలకు అవసరమైన తేమ: >45%",
      nextRain: "తదుపరి వర్షం: రేపు (12.5 మి.మీ)",
      confidence: "AI విశ్వసనీయత స్కోరు",
      btnAction: "నిలిపివేసినట్లు గుర్తించు (AIని అనుసరించు)",
      btnUndo: "చర్యను రద్దు చేయి",
      historicalChart: "7-రోజుల నీటిపారుదల చరిత్ర",
      loadingText: "వాతావరణ మరియు నేల తేమ వివరాలను సమకాలీకరిస్తోంది..."
    },
    ta: {
      title: "பாசன கட்டுப்பாட்டு மையம்",
      subtitle: "மண் ஈப்பதம் மற்றும் வானிலை தரவுகளின் அடிப்படையில் ஸ்மார்ட் நீர் மேலாண்மை",
      moistureLevel: "மண் ஈப்பத நிலை",
      targetMoisture: "கோதுமைக்கான இலக்கு: >45%",
      nextRain: "அடுத்த மழை: நாளை (12.5 மிமீ)",
      confidence: "AI நம்பிக்கை மதிப்பெண்",
      btnAction: "தவிர்க்கப்பட்டது எனக் குறிக்கவும் (AI ஐப் பின்பற்றவும்)",
      btnUndo: "செயலை ரத்துசெய்",
      historicalChart: "7-நாள் பாசன வரலாறு",
      loadingText: "வானிலை மற்றும் மண் தரவுகளை ஒத்திசைக்கிறது..."
    },
    pa: {
      title: "ਸਿੰਚਾਈ ਕੰਟਰੋਲ ਕੇਂਦਰ",
      subtitle: "ਮਿੱਟੀ ਦੀ ਨਮੀ ਅਤੇ ਮੌਸਮ ਦੇ ਅਧਾਰ ਤੇ ਸਮਾਰਟ ਪਾਣੀ ਪ੍ਰਬੰਧਨ",
      moistureLevel: "ਮਿੱਟੀ ਦੀ ਨਮੀ ਦਾ ਪੱਧਰ",
      targetMoisture: "ਕਣਕ ਲਈ ਟੀਚਾ: >45%",
      nextRain: "ਅਗਲਾ ਮੀਂਹ: ਕੱਲ੍ਹ (12.5 ਮਿਲੀਮੀਟਰ)",
      confidence: "AI ਭਰੋਸੇਯੋਗਤਾ ਸਕੋਰ",
      btnAction: "ਛੱਡਿਆ ਵਜੋਂ ਮਾਰਕ ਕਰੋ (AI ਦੀ ਪਾਲਣਾ ਕਰੋ)",
      btnUndo: "ਕਾਰਵਾਈ ਵਾਪਸ ਲਓ",
      historicalChart: "7-ਦਿਨ ਦਾ ਸਿੰਚਾਈ ਇਤਿਹਾਸ",
      loadingText: "ਮੌਸਮ ਅਤੇ ਮਿੱਟੀ ਦੇ ਅੰਕੜਿਆਂ ਨੂੰ ਸਿੰਕ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ..."
    },
    gu: {
      title: "સિંચાઈ નિયંત્રણ કેન્દ્ર",
      subtitle: "રીઅલ-ટાઇમ જમીનની ભેજ અને હવામાનના આધારે સ્માર્ટ વોટર મેનેજમેન્ટ",
      moistureLevel: "જમીનની ભેજનું સ્તર",
      targetMoisture: "ઘઉં માટે લક્ષ્ય: >45%",
      nextRain: "આગામી વરસાદ: આવતીકાલે (12.5 મીમી)",
      confidence: "AI આત્મવિશ્વાસ સ્કોર",
      btnAction: "રદ કરેલ તરીકે ચિહ્નિત કરો (AI ને અનુસરો)",
      btnUndo: "પગલું પાછું ખેંચો",
      historicalChart: "7-દિવસનો સિંચાઈ ઇતિહાસ",
      loadingText: "હવામાન અને જમીનના રીડિંગ્સ સિંક થઈ રહ્યા છે..."
    },
    bn: {
      title: "সেচ নিয়ন্ত্রণ কেন্দ্র",
      subtitle: "রিয়েল-টাইম মাটির আর্দ্রতা এবং আবহাওয়ার উপর ভিত্তি করে স্মার্ট জল ব্যবস্থাপনা",
      moistureLevel: "মাটির আর্দ্রতার স্তর",
      targetMoisture: "গমের জন্য লক্ষ্য: >৪৫%",
      nextRain: "পরবর্তী বৃষ্টি: আগামীকাল (১২.৫ মিমি)",
      confidence: "AI আত্মবিশ্বাস স্কোর",
      btnAction: "এড়িয়ে গেছে চিহ্নিত করুন (AI অনুসরণ করুন)",
      btnUndo: "পূর্বাবস্থায় ফেরান",
      historicalChart: "৭-দিনের সেচের ইতিহাস",
      loadingText: "আবহাওয়া এবং মাটির রিডিং সিঙ্ক হচ্ছে..."
    },
    en: {
      title: "Irrigation Advisor",
      subtitle: "Smart irrigation scheduling based on real-time soil & weather matrices",
      moistureLevel: "Soil Moisture Level",
      targetMoisture: "Target for Wheat: >45%",
      nextRain: "Next Rain: Tomorrow (12.5mm)",
      confidence: "AI Confidence Score",
      btnAction: "Mark as Skipped (Follow AI)",
      btnUndo: "Undo Action",
      historicalChart: "7-Day Irrigation History",
      loadingText: "Syncing weather indices & soil readings..."
    }
  };

  const t = labels[language as keyof typeof labels] || labels.en;

  const getNextRainText = () => {
    if (forecasts.length === 0) {
      return t.nextRain;
    }
    const rainDay = forecasts.find(f => f.rainfallMm > 0 || f.rainProbabilityPct > 30);
    if (!rainDay) {
      return language === "hi" ? "अगली बारिश: कोई वर्षा नहीं" : "Next Rain: No Rain Expected";
    }
    const dateObj = new Date(rainDay.date);
    const dayName = dateObj.toLocaleDateString(language === "en" ? "en-US" : language, { weekday: "long" });
    
    if (language === "hi") {
      return `अगली बारिश: ${dayName} (${rainDay.rainfallMm}mm)`;
    } else if (language === "mr") {
      return `पुढील पाऊस: ${dayName} (${rainDay.rainfallMm}mm)`;
    } else {
      return `Next Rain: ${dayName} (${rainDay.rainfallMm}mm)`;
    }
  };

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

  const getChartData = () => {
    const list = forecasts.length > 0 ? forecasts.slice(0, 7) : generateDynamicForecasts();
    return list.map((f, idx) => {
      const dateObj = new Date(f.date);
      const dayLabel = dateObj.toLocaleDateString(language === "en" ? "en-US" : language, { weekday: "short" });
      
      const isRainy = f.rainfallMm > 0;
      const simulatedMoisture = isRainy 
        ? Math.min(85, (moisture || 34) + f.rainfallMm * 2) 
        : Math.max(25, (moisture || 34) - idx * 2);
      
      return {
        day: dayLabel,
        moisture: Math.round(simulatedMoisture),
        irr: isRainy ? 0 : (simulatedMoisture < 40 ? 12 : 0)
      };
    });
  };

  // Weather Analytics dynamic localization helper
  const wLabels: any = {
    hi: {
      weatherAnalytics: "मौसम विश्लेषिकी",
      currTemp: "वर्तमान तापमान",
      feelsLike: "महसूस होता है",
      highLow: "अधिकतम / न्यूनतम",
      humidity: "आर्द्रता",
      dewPoint: "ओस बिंदु",
      comfortLevel: "आराम का स्तर",
      precipWind: "वर्षा और हवा",
      rainProb: "बारिश की संभावना",
      expRain: "अपेक्षित वर्षा",
      windSpeed: "हवा की गति",
      windDir: "हवा की दिशा",
      pressure: "सतह का दबाव",
      visibility: "दृश्यता",
      uvIndex: "यूवी सूचकांक",
      sunrise: "सूर्योदय",
      sunset: "सूर्यास्त",
      sevenDayTrend: "7-दिवसीय मौसम रुझान (तापमान और वर्षा)",
      fiveDayForecast: "5-दिवसीय मौसम पूर्वानुमान",
      aiSummary: "एआई मौसम सारांश (Gemini AI)",
      irrExplanation: "सिंचाई निर्णय कारक",
      soilMoistureLabel: "मिट्टी की नमी",
      rainProbLabel: "वर्षा की संभावना",
      expectedRainfallLabel: "अपेक्षित वर्षा",
      upcomingForecastLabel: "मौसम का पूर्वानुमान",
      highHumid: "अत्यधिक आर्द्रता",
      optimalHumid: "सामान्य आर्द्रता",
      lowHumid: "कम आर्द्रता / शुष्क"
    },
    mr: {
      weatherAnalytics: "हवामान विश्लेषण",
      currTemp: "सध्याचे तापमान",
      feelsLike: "जाणवणारे तापमान",
      highLow: "कमाल / किमान",
      humidity: "आर्द्रता",
      dewPoint: "दव बिंदू",
      comfortLevel: "आराम पातळी",
      precipWind: "पाऊस आणि वारा",
      rainProb: "पावसाची शक्यता",
      expRain: "अपेक्षित पाऊस",
      windSpeed: "वाऱ्याचा वेग",
      windDir: "वाऱ्याची दिशा",
      pressure: "हवेचा दाब",
      visibility: "दृश्यता",
      uvIndex: "यूव्ही निर्देशांक",
      sunrise: "सूर्योदय",
      sunset: "सूर्यास्त",
      sevenDayTrend: "7-दिवसीय हवामान कल (तापमान आणि पाऊस)",
      fiveDayForecast: "5-दिवसीय हवामान अंदाज",
      aiSummary: "एआय हवामान सारांश (Gemini AI)",
      irrExplanation: "सिंचन निर्णय घटक",
      soilMoistureLabel: "मातीचा ओलावा",
      rainProbLabel: "पावसाची शक्यता",
      expectedRainfallLabel: "अपेक्षित पाऊस",
      upcomingForecastLabel: "हवामानाचा अंदाज",
      highHumid: "जास्त आर्द्रता",
      optimalHumid: "योग्य आर्द्रता",
      lowHumid: "कमी आर्द्रता / कोरडे"
    },
    en: {
      weatherAnalytics: "Weather Analytics",
      currTemp: "Current Temperature",
      feelsLike: "Feels Like",
      highLow: "High / Low",
      humidity: "Humidity",
      dewPoint: "Dew Point",
      comfortLevel: "Comfort Level",
      precipWind: "Precipitation & Wind",
      rainProb: "Rain Probability",
      expRain: "Expected Rainfall",
      windSpeed: "Wind Speed",
      windDir: "Wind Direction",
      pressure: "Surface Pressure",
      visibility: "Visibility",
      uvIndex: "UV Index",
      sunrise: "Sunrise",
      sunset: "Sunset",
      sevenDayTrend: "7-Day Weather Trend (Temp & Rain)",
      fiveDayForecast: "5-Day Forecast",
      aiSummary: "AI Weather Summary (Gemini AI)",
      irrExplanation: "Irrigation Explanation",
      soilMoistureLabel: "Soil Moisture",
      rainProbLabel: "Rain Probability",
      expectedRainfallLabel: "Expected Rainfall",
      upcomingForecastLabel: "Upcoming Forecast",
      highHumid: "High Humidity",
      optimalHumid: "Optimal Humidity",
      lowHumid: "Dry Air"
    }
  };

  const wl = wLabels[language as keyof typeof wLabels] || wLabels.en;

  const generateDynamicHistory = () => {
    const today = new Date();
    const history = [];
    for (let idx = 7; idx > 0; idx--) {
      const d = new Date();
      d.setDate(today.getDate() - idx);
      const dateStr = d.toISOString().split("T")[0];
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
      history.push({
        date: dateStr,
        day: dayName,
        tempMaxC: 30 + Math.round(Math.sin(idx) * 3),
        tempMinC: 22 + Math.round(Math.cos(idx) * 2),
        rainfallMm: idx % 4 === 0 ? 8.5 : 0.0,
        humidity: 65 + Math.round(Math.sin(idx) * 5)
      });
    }
    return history;
  };

  // Fully fallback-safe current and historical weather fields
  const weatherData = currentWeather || {
    temperature: 31,
    feelsLike: 34,
    humidity: 78,
    dewPoint: 26,
    pressure: 1009,
    visibility: 8.5,
    uvIndex: 6,
    windSpeed: 11,
    windDirection: 210,
    sunrise: "05:25",
    sunset: "19:10",
    rainProbability: 80,
    rainfall: 12.5,
    forecasts: forecasts.length > 0 ? forecasts : generateDynamicForecasts(),
    history: generateDynamicHistory()
  };

  const getComfortLevel = (humidity: number) => {
    if (humidity > 70) return { text: wl.highHumid, color: "text-orange-400 bg-orange-500/10 border-orange-500/20" };
    if (humidity < 35) return { text: wl.lowHumid, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" };
    return { text: wl.optimalHumid, color: "text-green-400 bg-green-500/10 border-green-500/20" };
  };

  const renderTrendChart = () => {
    const historyData = weatherData.history || [];
    if (historyData.length === 0) return null;

    const width = 600;
    const height = 160;
    const paddingLeft = 40;
    const paddingRight = 40;
    const paddingTop = 25;
    const paddingBottom = 25;

    const maxTemp = Math.max(...historyData.map(h => h.tempMaxC), 35);
    const minTemp = Math.min(...historyData.map(h => h.tempMinC), 15);
    const tempRange = maxTemp - minTemp || 1;

    const maxRain = Math.max(...historyData.map(h => h.rainfallMm), 10);

    const getX = (index: number) => paddingLeft + (index * (width - paddingLeft - paddingRight)) / 6;
    const getY = (temp: number) => height - paddingBottom - ((temp - minTemp) * (height - paddingTop - paddingBottom)) / tempRange;

    const maxPath = historyData.map((h, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(h.tempMaxC)}`).join(" ");
    const minPath = historyData.map((h, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(h.tempMinC)}`).join(" ");

    return (
      <div className="w-full overflow-x-auto scrollbar-none">
        <div className="min-w-[600px] h-[180px] relative">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full text-gray-500 select-none">
            {/* Grid Lines */}
            {[0, 1, 2, 3, 4].map((v, idx) => {
              const yVal = paddingTop + (idx * (height - paddingTop - paddingBottom)) / 4;
              const tempVal = Math.round(maxTemp - (idx * tempRange) / 4);
              return (
                <g key={idx}>
                  <line x1={paddingLeft} y1={yVal} x2={width - paddingRight} y2={yVal} className="stroke-gray-100 dark:stroke-gray-800/80" strokeWidth="1" strokeDasharray="4 4" />
                  <text x={paddingLeft - 8} y={yVal + 3} className="text-[9px] fill-gray-400 font-mono text-right" textAnchor="end">{tempVal}°</text>
                </g>
              );
            })}

            {/* Rainfall Bars on the background */}
            {historyData.map((h, i) => {
              if (h.rainfallMm === 0) return null;
              const barHeight = Math.min(80, (h.rainfallMm / maxRain) * 80);
              const x = getX(i) - 8;
              const y = height - paddingBottom - barHeight;
              return (
                <g key={i} className="group">
                  <rect x={x} y={y} width="16" height={barHeight} className="fill-brand-secondary/20 hover:fill-brand-secondary/45 transition-colors cursor-pointer" rx="3" />
                  <text x={getX(i)} y={y - 4} className="text-[8px] fill-brand-secondary font-semibold font-mono text-center" textAnchor="middle">{h.rainfallMm}mm</text>
                </g>
              );
            })}

            {/* Max Temp Curve */}
            <path d={maxPath} className="stroke-orange-500 fill-none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {/* Min Temp Curve */}
            <path d={minPath} className="stroke-blue-400 fill-none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Dots & Labels */}
            {historyData.map((h, i) => (
              <g key={i}>
                <circle cx={getX(i)} cy={getY(h.tempMaxC)} r="4.5" className="fill-orange-500 stroke-gray-900" strokeWidth="2" />
                <circle cx={getX(i)} cy={getY(h.tempMinC)} r="4" className="fill-blue-400 stroke-gray-900" strokeWidth="2" />
                <text x={getX(i)} y={height - 6} className="text-[10px] fill-gray-400 dark:fill-gray-300 font-bold" textAnchor="middle">{h.day}</text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6 pb-24"
    >
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-brand-secondary flex items-center gap-1">
          <Droplet className="w-4 h-4 animate-bounce" />
          Water Optimization Module
        </span>
        <h1 id="irrigation_title" className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
      </div>

      {/* Hero Circular Moisture Indicator + Rain Probability */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Giant Circular dial */}
        <div className="glass-panel-2 rounded-3xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-3 left-3 text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            Live Sensors
          </div>
          
          <div className="relative w-44 h-44 my-2">
            {/* SVG Ring Dial */}
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="88" cy="88" r="76" className="stroke-gray-100 dark:stroke-gray-800 fill-none" strokeWidth="12" />
              <circle cx="88" cy="88" r="76" className="stroke-brand-secondary fill-none" strokeWidth="12" strokeDasharray="477" strokeDashoffset={477 - (477 * moisture) / 100} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black text-gray-900 dark:text-white tabular-nums">{moisture}%</span>
              <span className="text-xs font-bold text-brand-secondary uppercase mt-1 tracking-wider">{t.moistureLevel}</span>
            </div>
          </div>

          <div className="text-xs font-semibold text-gray-500 dark:text-gray-300 mt-2 space-y-1">
            <p>{t.targetMoisture}</p>
            <p className="text-brand-secondary font-bold flex items-center gap-1 justify-center">
              <CloudRain className="w-4 h-4" />
              {getNextRainText()}
            </p>
          </div>
        </div>

        {/* Dynamic Recommendation warning box */}
        <div className="flex flex-col justify-between h-full">
          {loading ? (
            <div className="glass-panel-2 rounded-3xl p-6 flex flex-col items-center justify-center flex-1 min-h-[220px]">
              <Droplet className="w-10 h-10 text-brand-secondary animate-ping" />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">{t.loadingText}</p>
            </div>
          ) : advice ? (
            <div className={`glass-panel-2 rounded-3xl p-6 flex-1 flex flex-col justify-between border-l-4 ${
              advice.severity === "danger" ? "border-l-status-danger" : "border-l-brand-secondary"
            }`}>
              <div>
                <div className="flex items-center gap-2 text-status-danger font-bold text-sm mb-2">
                  <AlertTriangle className="w-4 h-4 animate-pulse" />
                  <span className="uppercase tracking-wide">Weather Advisories</span>
                </div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2">{advice.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{advice.body}</p>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between mb-4 text-xs font-semibold text-gray-400">
                  <span>{t.confidence}</span>
                  <span className="text-brand-primary tabular-nums">{(advice.confidence * 100).toFixed(0)}%</span>
                </div>

                {actionDone ? (
                  <div className="flex items-center justify-between p-3 bg-brand-primary-container text-brand-primary rounded-xl font-bold text-sm animate-fade-in">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      सिंचाई रोकी गई (Skipped Today)
                    </span>
                    <button onClick={() => setActionDone(false)} className="text-xs hover:underline uppercase tracking-wider font-black text-gray-500">
                      {t.btnUndo}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleMarkAction}
                    className="w-full py-3 rounded-xl bg-status-danger hover:bg-status-danger/95 text-white font-bold transition flex items-center justify-center gap-2 shadow-lg hover:shadow-red-500/20"
                  >
                    <Check className="w-4 h-4" />
                    {t.btnAction}
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Redesigned Lower Section: Weather Analytics Dashboard */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <Activity className="w-5 h-5 text-brand-secondary" />
            {wl.weatherAnalytics}
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-800 px-2 py-0.5 rounded-full">
            LIVE OPEN-METEO
          </span>
        </div>

        {/* Three Live Weather Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Temperature */}
          <div className="glass-panel-2 rounded-2xl p-5 space-y-3 relative overflow-hidden group hover:border-gray-700 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{wl.currTemp}</span>
              <Thermometer className="w-5 h-5 text-orange-500" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-black text-gray-900 dark:text-white tabular-nums">
                {Math.round(weatherData.temperature)}°C
              </p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{wl.feelsLike}: <b className="text-gray-200">{Math.round(weatherData.feelsLike)}°C</b></span>
                <span className="font-mono text-[10px] bg-orange-500/10 text-orange-400 px-1.5 py-0.5 rounded">
                  H:{Math.round(weatherData.forecasts[0]?.tempMaxC ?? 33)}° L:{Math.round(weatherData.forecasts[0]?.tempMinC ?? 24)}°
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Humidity */}
          <div className="glass-panel-2 rounded-2xl p-5 space-y-3 relative overflow-hidden group hover:border-gray-700 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{wl.humidity}</span>
              <Droplet className="w-5 h-5 text-blue-400" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-black text-gray-900 dark:text-white tabular-nums">
                {weatherData.humidity}%
              </p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{wl.dewPoint}: <b className="text-gray-200">{Math.round(weatherData.dewPoint)}°C</b></span>
                <span className={`font-mono text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${getComfortLevel(weatherData.humidity).color}`}>
                  {getComfortLevel(weatherData.humidity).text}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Precipitation & Wind */}
          <div className="glass-panel-2 rounded-2xl p-5 space-y-3 relative overflow-hidden group hover:border-gray-700 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{wl.precipWind}</span>
              <CloudRain className="w-5 h-5 text-brand-secondary animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-black text-gray-900 dark:text-white tabular-nums">
                {weatherData.rainProbability}%
              </p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{wl.expRain}: <b className="text-gray-200">{weatherData.rainfall} mm</b></span>
                <span className="font-mono text-[10px] text-gray-300 flex items-center gap-0.5">
                  <Wind className="w-3.5 h-3.5 text-teal-400" />
                  {weatherData.windSpeed} km/h
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Weather Trend Graphic */}
        <div className="glass-panel-2 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-orange-500" />
              {wl.sevenDayTrend}
            </h3>
            {/* Color keys */}
            <div className="flex gap-4 text-[9px] font-bold uppercase tracking-wider text-gray-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> Max Temp</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400" /> Min Temp</span>
              <span className="flex items-center gap-1"><span className="w-3 h-1.5 rounded-sm bg-brand-secondary/40" /> Rain Sum</span>
            </div>
          </div>
          {renderTrendChart()}
        </div>

        {/* 5-Day Forecast Strip */}
        <div className="space-y-3">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-400" />
            {wl.fiveDayForecast}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {weatherData.forecasts.slice(0, 5).map((f, i) => {
              const dateObj = new Date(f.date);
              const dayLabel = dateObj.toLocaleDateString(language === "en" ? "en-US" : language, { weekday: "short" });
              const isToday = i === 0;

              return (
                <div key={i} className={`glass-panel-2 rounded-2xl p-4 flex flex-col items-center text-center space-y-2 border ${
                  isToday ? "border-brand-secondary bg-brand-secondary/5" : "border-transparent"
                }`}>
                  <span className="text-xs font-black text-gray-400">
                    {isToday ? (language === "hi" ? "आज" : language === "mr" ? "आज" : "Today") : dayLabel}
                  </span>
                  {f.rainfallMm > 15 ? (
                    <CloudLightning className="w-7 h-7 text-yellow-400 animate-bounce" />
                  ) : f.rainfallMm > 0 ? (
                    <CloudRain className="w-7 h-7 text-blue-400 animate-pulse" />
                  ) : f.rainProbabilityPct > 40 ? (
                    <Cloud className="w-7 h-7 text-gray-400" />
                  ) : (
                    <Sun className="w-7 h-7 text-orange-400 animate-spin-slow" />
                  )}
                  <div className="text-xs font-black text-gray-900 dark:text-white tabular-nums">
                    {f.tempMaxC}°C / {f.tempMinC}°C
                  </div>
                  {f.rainProbabilityPct > 0 && (
                    <span className="text-[9px] font-mono font-black text-brand-secondary bg-brand-secondary/10 px-2 py-0.5 rounded-full">
                      🌧 {f.rainProbabilityPct}%
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Weather Summary */}
        <div className="glass-panel-2 rounded-3xl p-5 border-l-4 border-l-brand-primary space-y-3 relative overflow-hidden bg-gradient-to-r from-brand-primary/5 to-transparent">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-brand-primary animate-pulse" />
            <h3 className="text-xs font-black text-gray-300 uppercase tracking-widest">{wl.aiSummary}</h3>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed font-medium">
            {advice?.aiWeatherSummary || (
              language === "hi" 
                ? "मौसम विश्लेषिकी डेटा का विश्लेषण किया जा रहा है..." 
                : language === "mr"
                ? "हवामान डेटाचे विश्लेषण केले जात आहे..."
                : "Analyzing weather trends and agricultural implications..."
            )}
          </p>
        </div>

        {/* Irrigation Explanation factors detail list */}
        <div className="glass-panel-2 rounded-3xl p-5 space-y-4">
          <div className="border-b border-gray-800 pb-3">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              {wl.irrExplanation} ({advice?.recommendation || "DECISION"})
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Factor 1: Soil Moisture */}
            <div className="flex gap-3 items-start p-3 bg-gray-900/30 rounded-xl hover:bg-gray-900/50 transition">
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg shrink-0 mt-0.5">
                <Droplet className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider">{wl.soilMoistureLabel}</span>
                <p className="text-xs font-medium text-gray-300 leading-relaxed">
                  {advice?.irrigationExplanation?.soilMoisture || (
                    language === "hi" 
                      ? `मिट्टी की नमी वर्तमान में ${moisture}% पर है।` 
                      : language === "mr"
                      ? `मातीचा ओलावा सध्या ${moisture}% वर आहे.`
                      : `Soil moisture level is currently recorded at ${moisture}%.`
                  )}
                </p>
              </div>
            </div>

            {/* Factor 2: Rain Probability */}
            <div className="flex gap-3 items-start p-3 bg-gray-900/30 rounded-xl hover:bg-gray-900/50 transition">
              <div className="p-2 bg-teal-500/10 text-teal-400 rounded-lg shrink-0 mt-0.5">
                <Compass className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider">{wl.rainProbabilityLabel}</span>
                <p className="text-xs font-medium text-gray-300 leading-relaxed">
                  {advice?.irrigationExplanation?.rainProbability || (
                    language === "hi" 
                      ? `आज वर्षा की संभावना ${weatherData.rainProbability}% है।` 
                      : language === "mr"
                      ? `आज पावसाची शक्यता ${weatherData.rainProbability}% आहे.`
                      : `Probability of natural precipitation is ${weatherData.rainProbability}%.`
                  )}
                </p>
              </div>
            </div>

            {/* Factor 3: Expected Rainfall */}
            <div className="flex gap-3 items-start p-3 bg-gray-900/30 rounded-xl hover:bg-gray-900/50 transition">
              <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg shrink-0 mt-0.5">
                <CloudRain className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider">{wl.expectedRainfallLabel}</span>
                <p className="text-xs font-medium text-gray-300 leading-relaxed">
                  {advice?.irrigationExplanation?.expectedRainfall || (
                    language === "hi" 
                      ? `अपेक्षित संचयी वर्षा लगभग ${weatherData.rainfall} मिमी है।` 
                      : language === "mr"
                      ? `अपेक्षित पाऊस साधारणपणे ${weatherData.rainfall} मिमी आहे.`
                      : `Expected rainfall contribution is ${weatherData.rainfall} mm.`
                  )}
                </p>
              </div>
            </div>

            {/* Factor 4: Upcoming Forecast */}
            <div className="flex gap-3 items-start p-3 bg-gray-900/30 rounded-xl hover:bg-gray-900/50 transition">
              <div className="p-2 bg-orange-500/10 text-orange-400 rounded-lg shrink-0 mt-0.5">
                <Clock className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-black text-gray-400 uppercase tracking-wider">{wl.upcomingForecastLabel}</span>
                <p className="text-xs font-medium text-gray-300 leading-relaxed">
                  {advice?.irrigationExplanation?.upcomingForecast || (
                    language === "hi" 
                      ? "आने वाले दिनों का 5-दिवसीय मौसम पूर्वानुमान संतुलित है।" 
                      : language === "mr"
                      ? "पुढील दिवसांचा ५-दिवसीय हवामान अंदाज अनुकूल आहे."
                      : "The incoming 5-day weather indicators show stable moisture retention."
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
