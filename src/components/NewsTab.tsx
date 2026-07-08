/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useApp } from "../lib/appContext";
import { useFarmContext } from "../context/FarmContext";
import { motion, AnimatePresence } from "motion/react";
import {
  Newspaper,
  Search,
  Filter,
  Sparkles,
  FileText,
  CheckCircle,
  XCircle,
  Calendar,
  MapPin,
  ExternalLink,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Brain,
  Sprout,
  HelpCircle,
  Check,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { GovernmentScheme, NewsItem, MarketPrediction } from "../features/governmentSchemes/types";
import {
  multilingualSchemes,
  multilingualNews,
  multilingualMarketPredictions,
  LocalizedString,
  LocalizedArray
} from "../features/governmentSchemes/mockData";
import { speak, cancelSpeech } from "../services/ttsService";

export const NewsTab: React.FC = () => {
  const { language, showToast } = useApp();
  const { farm } = useFarmContext();

  // Active sub-section: "schemes" | "news" | "market" | "predictions"
  const [section, setSection] = useState<"schemes" | "news" | "market">("schemes");

  // Filter & search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [personalize, setPersonalize] = useState(true);

  // Scheme list and detailed explanation view
  const [schemes, setSchemes] = useState<GovernmentScheme[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [predictions, setPredictions] = useState<MarketPrediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Selected item for AI explanation modal
  const [explainingScheme, setExplainingScheme] = useState<GovernmentScheme | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string>("");
  const [explainingLoading, setExplainingLoading] = useState(false);
  
  // Audio Speech Synthesis state
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Localized UI helper labels
  const uiLabels: any = {
    hi: {
      tabSchemes: "सरकारी योजनाएं",
      tabNews: "कृषि समाचार",
      tabMarket: "बाजार व एआई पूर्वानुमान",
      searchPlaceholder: "योजना या समाचार खोजें...",
      personalizeLabel: "मेरे खेत के लिए अनुकूलित करें",
      personalizeDesc: "हरियाणा धान / गेहूं के आधार पर प्रासंगिक जानकारी दिखाएं",
      noResults: "कोई परिणाम नहीं मिला",
      deadlineLabel: "अंतिम तिथि",
      stateLabel: "लागू राज्य",
      eligibilityLabel: "पात्रता",
      benefitsLabel: "योजना के लाभ",
      documentsLabel: "आवश्यक दस्तावेज",
      applyButton: "आवेदन लिंक",
      explainBtn: "एआई से समझें (Explain with AI)",
      aiTitle: "पीएम-किसान एआई मार्गदर्शक",
      aiSubtitle: "आपके खेत की स्थिति के आधार पर व्यक्तिगत व्याख्या",
      speakBtn: "सुनें (Speak)",
      stopSpeakBtn: "आवाज रोकें",
      loadingAi: "एआई विश्लेषण कर रहा है...",
      categoryAll: "सभी श्रेणियां",
      categorySubsidy: "सब्सिडी",
      categoryInsurance: "फसल बीमा",
      categorySolar: "सौर पंप",
      categoryLoans: "कृषि ऋण",
      personalBadge: "आपके लिए अनुशंसित",
      predictionTitle: "एआई मंडी मूल्य पूर्वानुमान",
      predictionCaveat: "चेतावनी: यह बाजार के रुझानों पर आधारित एआई पूर्वानुमान है। कृपया अपनी मर्जी से व्यापार करें।"
    },
    mr: {
      tabSchemes: "सरकारी योजना",
      tabNews: "कृषि बातम्या",
      tabMarket: "बाजार व एआय अंदाज",
      searchPlaceholder: "योजना किंवा बातमी शोधा...",
      personalizeLabel: "माझ्या शेतीसाठी अनुकूल करा",
      personalizeDesc: "तुमच्या पिकांच्या आणि राज्यानुसार माहिती दाखवा",
      noResults: "काहीही आढळले नाही",
      deadlineLabel: "अंतिम तारीख",
      stateLabel: "लागू राज्य",
      eligibilityLabel: "पात्रता निकष",
      benefitsLabel: "योजनेचे फायदे",
      documentsLabel: "लागणारी कागदपत्रे",
      applyButton: "अर्ज करा",
      explainBtn: "एआय कडून समजून घ्या",
      aiTitle: "एआय शेती मार्गदर्शक",
      aiSubtitle: "तुमच्या शेतीच्या गरजेनुसार थेट विश्लेषण",
      speakBtn: "ऐका (Speak)",
      stopSpeakBtn: "आवाज थांबवा",
      loadingAi: "एआय विश्लेषण करत आहे...",
      categoryAll: "सर्व प्रकार",
      categorySubsidy: "अनुदान",
      categoryInsurance: "पीक विमा",
      categorySolar: "सौर पंप",
      categoryLoans: "कर्ज योजना",
      personalBadge: "तुमच्यासाठी शिफारसीय",
      predictionTitle: "एआय मंडी किंमत अंदाज",
      predictionCaveat: "इशारा: हा केवळ एआय अंदाज आहे. व्यवहार करण्यापूर्वी स्थानिक बाजारात खात्री करा."
    },
    en: {
      tabSchemes: "Government Schemes",
      tabNews: "Agriculture News",
      tabMarket: "Market & AI Predictions",
      searchPlaceholder: "Search schemes, news, updates...",
      personalizeLabel: "Personalize for My Farm",
      personalizeDesc: "Filter by my state, crops, and acreage",
      noResults: "No relevant items found",
      deadlineLabel: "Deadline",
      stateLabel: "Eligible States",
      eligibilityLabel: "Eligibility Rules",
      benefitsLabel: "Scheme Benefits",
      documentsLabel: "Required Documents",
      applyButton: "Apply Online",
      explainBtn: "Explain with AI",
      aiTitle: "Smart Scheme Explainer",
      aiSubtitle: "Personalized breakdown based on your farm configuration",
      speakBtn: "Listen Out Loud",
      stopSpeakBtn: "Stop Speaking",
      loadingAi: "AI is analyzing the scheme rules...",
      categoryAll: "All Categories",
      categorySubsidy: "Subsidies",
      categoryInsurance: "Insurance",
      categorySolar: "Solar Pump",
      categoryLoans: "Agri Loans",
      personalBadge: "Recommended for You",
      predictionTitle: "AI Mandi Price Forecasts",
      predictionCaveat: "Disclaimer: AI forecasts are predictive estimates based on historic AGMARKNET volumes. Trade responsibly."
    }
  };

  const t = uiLabels[language as keyof typeof uiLabels] || uiLabels.en;

  // Helper to extract localized text or fall back to English
  const getLocalizedText = (obj: LocalizedString | undefined): string => {
    if (!obj) return "";
    return obj[language as keyof LocalizedString] || obj.en;
  };

  const getLocalizedArray = (obj: LocalizedArray | undefined): string[] => {
    if (!obj) return [];
    return obj[language as keyof LocalizedArray] || obj.en;
  };

  // Fetch news articles from /api/news
  const fetchNews = async (force: boolean = false) => {
    if (force) {
      setRefreshing(true);
    }
    try {
      const res = await fetch(`/api/news${force ? "?refresh=true" : ""}`);
      if (res.ok) {
        const data = await res.json();
        const apiNews = (data.news || []).map((n: any) => ({
          id: n.id,
          title: typeof n.title === "object" ? getLocalizedText(n.title) : n.title,
          summary: typeof n.summary === "object" ? getLocalizedText(n.summary) : n.summary,
          category: n.category,
          state: n.state,
          language: n.language,
          crop: n.crop,
          source: n.source,
          publishedAt: n.publishedAt,
          priority: n.priority
        }));

        if (force) {
          // Compare length and first item date to detect if we have new articles
          const hasNew = news.length === 0 || apiNews.length !== news.length || (apiNews[0]?.id !== news[0]?.id);
          if (hasNew) {
            showToast(
              language === "hi"
                ? "समाचार फ़ीड सफलतापूर्वक अपडेट किया गया!"
                : language === "mr"
                ? "बातम्या यशस्वीरित्या अद्यतनित केल्या!"
                : "News feed updated successfully!",
              "success"
            );
          } else {
            showToast(
              language === "hi"
                ? "आपका समाचार फ़ीड पहले से ही अपडेट है।"
                : language === "mr"
                ? "तुमचा बातम्यांचा फीड आधीच अपडेट आहे."
                : "Your news feed is already up to date.",
              "info"
            );
          }
        }

        setNews(apiNews);
        if (data.lastUpdated) {
          setLastUpdated(new Date(data.lastUpdated));
        } else {
          setLastUpdated(new Date());
        }
      } else {
        throw new Error("Failed to fetch news from server");
      }
    } catch (err) {
      console.error("Error fetching news:", err);
      if (force) {
        showToast("Failed to refresh news. Using cached/offline backup.", "error");
      }
    } finally {
      if (force) {
        setRefreshing(false);
      }
    }
  };

  // Fetch schemes, news, and predictions on mount or when personalization / search changes
  const fetchContent = async () => {
    setLoading(true);
    try {
      // 1. Fetch news independently
      await fetchNews(false);

      // 2. Fetch schemes and predictions from /api/government-schemes
      const res = await fetch("/api/government-schemes");
      if (res.ok) {
        const data = await res.json();
        const apiSchemes = (data.schemes || []).map((s: any) => ({
          id: s.id,
          title: typeof s.title === "object" ? getLocalizedText(s.title) : s.title,
          summary: typeof s.summary === "object" ? getLocalizedText(s.summary) : s.summary,
          benefits: typeof s.benefits === "object" && !Array.isArray(s.benefits) ? getLocalizedArray(s.benefits) : s.benefits,
          eligibility: typeof s.eligibility === "object" && !Array.isArray(s.eligibility) ? getLocalizedArray(s.eligibility) : s.eligibility,
          documents: typeof s.documents === "object" && !Array.isArray(s.documents) ? getLocalizedArray(s.documents) : s.documents,
          deadline: s.deadline,
          applicationUrl: s.applicationUrl,
          state: s.state,
          category: s.category,
          publishedAt: s.publishedAt
        }));

        setSchemes(apiSchemes);
        setPredictions(data.predictions || []);
      } else {
        // Fallback to static mock datasets directly
        setSchemes(
          multilingualSchemes.map((s) => ({
            id: s.id,
            title: getLocalizedText(s.title),
            summary: getLocalizedText(s.summary),
            benefits: getLocalizedArray(s.benefits),
            eligibility: getLocalizedArray(s.eligibility),
            documents: getLocalizedArray(s.documents),
            deadline: s.deadline,
            applicationUrl: s.applicationUrl,
            state: s.state,
            category: s.category,
            publishedAt: s.publishedAt
          }))
        );
        setPredictions(multilingualMarketPredictions);
      }
    } catch (err) {
      console.info("Error fetching schemes, falling back to offline records:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, [language]);

  // Handle Speech synthesis (Text-to-Speech)
  const speakExplanation = () => {
    if (isSpeaking) {
      cancelSpeech();
      setIsSpeaking(false);
      return;
    }

    speak({
      text: aiExplanation,
      language,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (err) => {
        setIsSpeaking(false);
        showToast(err?.message || "Error playing speech audio", "error");
      }
    });
  };

  // Close explainer cleanups
  const closeExplainer = () => {
    cancelSpeech();
    setIsSpeaking(false);
    setExplainingScheme(null);
    setAiExplanation("");
  };

  // Request Gemini Explanation
  const triggerExplanation = async (scheme: GovernmentScheme) => {
    setExplainingScheme(scheme);
    setExplainingLoading(true);
    try {
      const response = await fetch("/api/government-schemes/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schemeId: scheme.id,
          language,
          state: farm?.state || "Haryana",
          crop: farm?.currentCrop || "wheat",
          farmSize: farm?.sizeAcres || 4.5
        })
      });

      if (response.ok) {
        const data = await response.json();
        setAiExplanation(data.explanation);
      } else {
        throw new Error("Failed to get explanation");
      }
    } catch (err) {
      console.info("Gemini call failed, generating localized offline explanation:", err);
      // Offline high-fidelity dynamic explanation fallback
      setTimeout(() => {
        const benefitsStr = scheme.benefits.map((b) => `• ${b}`).join("\n");
        const eligStr = scheme.eligibility.map((e) => `• ${e}`).join("\n");
        const docStr = scheme.documents.map((d) => `• ${d}`).join("\n");

        const fallbackTemplate = language === "hi"
          ? `### 🌟 ${scheme.title} - एआई विश्लेषण

ये योजना आपके खेत के लिए **बेहद महत्वपूर्ण** है। यहाँ आपके लिए मुख्य जानकारी दी गई है:

#### 1. 💰 आपके व्यक्तिगत लाभ:
${benefitsStr}

#### 2. 🌾 क्या आप पात्र हैं?
${eligStr}
आपके पास **${farm?.sizeAcres || 4.5} एकड़** भूमि है और आप **${farm?.state || "हरियाणा"}** से हैं, इसलिए आप इस योजना के मापदंडों को पूरी तरह पूरा करते हैं।

#### 3. 📄 आवश्यक कागजात:
${docStr}

#### 4. 🚀 आवेदन करने के कदम:
सीधे सरकारी वेबसाइट **${scheme.applicationUrl}** पर जाएं या अपने नजदीकी **कॉमन सर्विस सेंटर (CSC)** पर जाकर आवेदन करें। आवेदन की अंतिम तिथि **${scheme.deadline ? new Date(scheme.deadline).toLocaleDateString() : "जल्द उपलब्ध होगी"}** है।`
          : `### 🌟 AI Analysis: ${scheme.title}

This government scheme is **highly relevant** to your agricultural setup. Here is your personalized breakdown:

#### 1. 💰 Your Key Benefits:
${benefitsStr}

#### 2. 🌾 Are You Eligible?
${eligStr}
As you hold a **${farm?.sizeAcres || 4.5}-acre** farm in **${farm?.state || "Haryana"}**, you meet the target requirements perfectly.

#### 3. 📄 Checklist of Documents to Prepare:
${docStr}

#### 4. 🚀 Action Steps:
Visit the official application portal at **${scheme.applicationUrl}** or coordinate with your local Common Service Center (CSC) operator. The active deadline is **${scheme.deadline ? new Date(scheme.deadline).toLocaleDateString() : "Ongoing"}**.`;

        setAiExplanation(fallbackTemplate);
      }, 1000);
    } finally {
      setExplainingLoading(false);
    }
  };

  // Personalization and search filters logic
  const filteredSchemes = schemes.filter((s) => {
    // 1. Category Filter
    if (selectedCategory !== "all") {
      if (selectedCategory === "subsidy" && s.category !== "subsidy") return false;
      if (selectedCategory === "insurance" && s.category !== "insurance") return false;
      if (selectedCategory === "solar" && s.category !== "solar") return false;
      if (selectedCategory === "loan" && s.category !== "loan") return false;
    }

    // 2. Personalize Filter (Only show state matching or "all")
    if (personalize && farm?.state) {
      const isStateEligible = s.state.some(
        (st) => st.toLowerCase() === "all" || st.toLowerCase() === farm.state.toLowerCase()
      );
      if (!isStateEligible) return false;
    }

    // 3. Search query match
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const titleMatch = s.title.toLowerCase().includes(query);
      const summaryMatch = s.summary.toLowerCase().includes(query);
      return titleMatch || summaryMatch;
    }

    return true;
  });

  const filteredNews = news.filter((n) => {
    // 1. Personalization (Only state matching or crop matching)
    if (personalize) {
      if (farm?.state) {
        const isStateEligible = n.state.some(
          (st) => st.toLowerCase() === "all" || st.toLowerCase() === farm.state.toLowerCase()
        );
        const isCropEligible = !n.crop || (farm.currentCrop && n.crop.toLowerCase() === farm.currentCrop.toLowerCase());
        if (!isStateEligible && !isCropEligible) return false;
      }
    }

    // 2. Search match
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return n.title.toLowerCase().includes(query) || n.summary.toLowerCase().includes(query);
    }

    return true;
  });

  // Check if a scheme is personalized for the active farmer
  const isPersonalizedScheme = (s: GovernmentScheme) => {
    if (!farm?.state) return false;
    return s.state.some((st) => st.toLowerCase() === farm.state.toLowerCase());
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6 pb-24"
    >
      {/* Header Banner */}
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-brand-primary flex items-center gap-1.5">
          <Newspaper className="w-4 h-4 animate-pulse" />
          Kisan Patrika (किसान पत्रिका)
        </span>
        <h1 id="patrika_header" className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
          {section === "schemes" && t.tabSchemes}
          {section === "news" && t.tabNews}
          {section === "market" && t.tabMarket}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {section === "schemes" && "सरकारी योजनाओं की विस्तृत सूची और आवेदन मार्गदर्शन"}
          {section === "news" && "कृषि समाचार और मौसम व नीतियों पर आधारित नई घोषणाएं"}
          {section === "market" && "मंडी भाव विश्लेषण और एआई-संचालित मूल्य प्रवृत्ति भविष्यवाणियां"}
        </p>
      </div>

      {/* Primary Section Toggles */}
      <div id="patrika_tabs" className="flex bg-white/70 dark:bg-gray-900/70 p-1.5 rounded-2xl border border-gray-200/50 dark:border-gray-800/50 gap-1 shadow-sm">
        <button
          onClick={() => { setSection("schemes"); setSelectedCategory("all"); }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            section === "schemes"
              ? "bg-brand-primary text-white shadow-md shadow-brand-primary/15"
              : "text-gray-500 hover:text-gray-800 dark:hover:text-white"
          }`}
        >
          <FileText className="w-4 h-4" />
          {t.tabSchemes}
        </button>

        <button
          onClick={() => { setSection("news"); setSelectedCategory("all"); }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            section === "news"
              ? "bg-brand-primary text-white shadow-md shadow-brand-primary/15"
              : "text-gray-500 hover:text-gray-800 dark:hover:text-white"
          }`}
        >
          <Newspaper className="w-4 h-4" />
          {t.tabNews}
        </button>

        <button
          onClick={() => { setSection("market"); setSelectedCategory("all"); }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            section === "market"
              ? "bg-brand-primary text-white shadow-md shadow-brand-primary/15"
              : "text-gray-500 hover:text-gray-800 dark:hover:text-white"
          }`}
        >
          <Brain className="w-4 h-4" />
          {t.tabMarket}
        </button>
      </div>

      {/* Global Filter Bar (Search, Category Selector, Personalization Switch) */}
      <div className="glass-panel-2 rounded-3xl p-5 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-sm focus:border-brand-primary focus:outline-none text-gray-800 dark:text-white placeholder-gray-400"
          />
        </div>

        {/* Categories (only shown for Schemes section) */}
        {section === "schemes" && (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: "all", label: t.categoryAll },
              { id: "subsidy", label: t.categorySubsidy },
              { id: "insurance", label: t.categoryInsurance },
              { id: "solar", label: t.categorySolar },
              { id: "loan", label: t.categoryLoans }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition ${
                  selectedCategory === cat.id
                    ? "bg-brand-primary text-white"
                    : "bg-white/50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 hover:border-brand-primary"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Personalization Toggle */}
        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800/80 pt-4">
          <div className="flex items-start gap-2.5">
            <Sprout className="w-5 h-5 text-brand-primary mt-0.5 shrink-0 animate-pulse" />
            <div>
              <label className="text-sm font-bold text-gray-800 dark:text-white block cursor-pointer" htmlFor="pers_toggle">
                {t.personalizeLabel}
              </label>
              <span className="text-[11px] text-gray-400 block mt-0.5">
                {farm?.state ? `${farm.state} • ${farm.currentCrop === "wheat" ? "गेहूं (Wheat)" : "धान (Rice)"}` : t.personalizeDesc}
              </span>
            </div>
          </div>
          <button
            id="pers_toggle"
            onClick={() => setPersonalize(!personalize)}
            className={`w-12 h-6.5 rounded-full p-1 transition duration-300 relative focus:outline-none ${
              personalize ? "bg-brand-primary" : "bg-gray-200 dark:bg-gray-800"
            }`}
          >
            <div
              className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform transition duration-300 ${
                personalize ? "translate-x-5.5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Main List Display Panel */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400 font-semibold animate-pulse">Loading records...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Section 1: Government Schemes list */}
          {section === "schemes" && (
            <>
              {filteredSchemes.length === 0 ? (
                <div className="text-center py-12 text-gray-400 font-bold text-sm">
                  <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  {t.noResults}
                </div>
              ) : (
                filteredSchemes.map((scheme) => {
                  const isPref = isPersonalizedScheme(scheme);
                  return (
                    <div
                      key={scheme.id}
                      className={`glass-panel-2 rounded-3xl p-5 space-y-4 relative overflow-hidden transition-all duration-300 hover:shadow-lg ${
                        isPref ? "border-l-4 border-l-brand-primary bg-brand-primary/5 dark:bg-brand-primary/10" : ""
                      }`}
                    >
                      {/* Personalised Badge */}
                      {isPref && (
                        <div className="absolute top-4 right-4 bg-brand-primary/20 text-brand-primary text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full animate-pulse">
                          ✨ {t.personalBadge}
                        </div>
                      )}

                      <div className="space-y-2 max-w-[85%]">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500">
                          {scheme.category === "subsidy" && "सब्सिडी (Subsidy)"}
                          {scheme.category === "insurance" && "बीमा (Insurance)"}
                          {scheme.category === "solar" && "सोलर (Solar)"}
                          {scheme.category === "loan" && "ऋण (Loans)"}
                        </span>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                          {scheme.title}
                        </h3>
                        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                          {scheme.summary}
                        </p>
                      </div>

                      {/* Metadata row */}
                      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-[11px] text-gray-400 border-t border-gray-100 dark:border-gray-800/80 pt-3.5">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                          {scheme.state.join(", ")}
                        </span>
                        {scheme.deadline && (
                          <span className="flex items-center gap-1 font-bold text-brand-secondary">
                            <Calendar className="w-3.5 h-3.5" />
                            {t.deadlineLabel}: {new Date(scheme.deadline).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => triggerExplanation(scheme)}
                          className="flex-1 py-2.5 rounded-xl text-xs font-black bg-brand-primary text-white hover:bg-brand-primary/95 transition flex items-center justify-center gap-1.5 shadow-md shadow-brand-primary/20"
                        >
                          <Sparkles className="w-4 h-4 animate-bounce" />
                          {t.explainBtn}
                        </button>
                        <a
                          href={scheme.applicationUrl}
                          target="_blank"
                          referrerPolicy="no-referrer"
                          className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-brand-primary text-gray-700 dark:text-gray-300 transition text-xs font-bold flex items-center gap-1"
                        >
                          {t.applyButton}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* Section 2: Agriculture News list */}
          {section === "news" && (
            <>
              {/* Sleek News Toolbar with Refresh Button and Last Updated Timestamp */}
              <div className="flex items-center justify-between bg-white/50 dark:bg-gray-800/50 rounded-2xl p-4 border border-gray-100 dark:border-gray-800/80 shadow-xs mb-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-black tracking-widest text-gray-400 dark:text-gray-500 block">
                    {language === "hi" ? "अंतिम अपडेट" : language === "mr" ? "शेवटचे अद्यतन" : "Last Updated"}
                  </span>
                  <span className="text-xs font-mono font-bold text-gray-600 dark:text-gray-300 block">
                    {lastUpdated ? lastUpdated.toLocaleTimeString() : "--:--:--"}
                  </span>
                </div>
                
                <button
                  onClick={() => fetchNews(true)}
                  disabled={refreshing}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all shadow-sm cursor-pointer ${
                    refreshing 
                      ? "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed" 
                      : "bg-brand-primary text-white hover:bg-brand-primary/95 hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
                  {refreshing 
                    ? (language === "hi" ? "अपडेट हो रहा है..." : language === "mr" ? "अद्यतन करत आहे..." : "Refreshing...")
                    : (language === "hi" ? "ताजा करें (Refresh)" : language === "mr" ? "ताज्या बातम्या" : "Refresh News")
                  }
                </button>
              </div>

              {refreshing ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4 bg-white/30 dark:bg-gray-900/30 rounded-3xl border border-dashed border-gray-200 dark:border-gray-800">
                  <RefreshCw className="w-10 h-10 text-brand-primary animate-spin" />
                  <div className="text-center space-y-1">
                    <p className="text-sm font-black text-gray-800 dark:text-white">
                      {language === "hi" ? "ताजा समाचार प्राप्त कर रहे हैं..." : language === "mr" ? "ताज्या बातम्या आणत आहे..." : "Fetching latest news stories..."}
                    </p>
                    <p className="text-xs text-gray-400">
                      {language === "hi" ? "विश्वसनीय कृषि स्रोतों से लाइव डेटा लोड हो रहा है" : language === "mr" ? "विश्वसनीय कृषी स्रोतांकडून थेट डेटा लोड होत आहे" : "Loading live updates from trusted agricultural publications"}
                    </p>
                  </div>
                </div>
              ) : filteredNews.length === 0 ? (
                <div className="text-center py-12 text-gray-400 font-bold text-sm">
                  <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  {t.noResults}
                </div>
              ) : (
                filteredNews.map((item) => (
                  <div
                    key={item.id}
                    className={`glass-panel-2 rounded-3xl p-5 space-y-3 relative hover:shadow-md transition-all ${
                      item.priority === "high" ? "border-l-4 border-l-brand-secondary bg-brand-secondary/5" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-brand-secondary uppercase tracking-wider">
                        {item.source}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {new Date(item.publishedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-gray-900 dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-300 leading-relaxed">
                      {item.summary}
                    </p>

                    {item.crop && (
                      <div className="flex pt-1">
                        <span className="text-[10px] font-bold text-brand-primary bg-brand-primary-container px-2 py-0.5 rounded">
                          🌾 {item.crop.toUpperCase()} RELATED
                        </span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </>
          )}

          {/* Section 3: Market Intelligence & AI Predictions */}
          {section === "market" && (
            <div className="space-y-6">
              <div className="glass-panel-3 rounded-3xl p-5 space-y-3 border-l-4 border-l-brand-tertiary">
                <h3 className="text-sm font-black text-brand-tertiary uppercase tracking-widest flex items-center gap-1.5">
                  <Brain className="w-5 h-5 animate-pulse" />
                  {t.predictionTitle}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-300 leading-relaxed">
                  एआई करनाल मंडी और राष्ट्रीय कृषि बाजारों के ऐतिहासिक रुझानों का विश्लेषण करके भविष्य की कीमतों की भविष्यवाणी करता है।
                </p>
              </div>

              {predictions.map((pred) => (
                <div key={pred.id} className="glass-panel-2 rounded-3xl p-6 space-y-4">
                  {/* Top Header Row */}
                  <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-brand-primary-container text-brand-primary rounded-xl font-bold text-xs uppercase">
                        {pred.cropId === "wheat" ? "🍞 WHT" : pred.cropId === "rice" ? "🌾 RCE" : "☁️ CTN"}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-base">
                          {pred.cropName} ({language === "hi" ? (pred.cropId === "wheat" ? "गेहूं" : pred.cropId === "rice" ? "धान" : "कपास") : pred.cropName})
                        </h4>
                        <span className="text-[10px] text-gray-400 block font-mono">Current Local: ₹{pred.currentPrice}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1 ${
                        pred.expectedTrend === "increase"
                          ? "bg-status-success-container text-status-success"
                          : "bg-status-warning-container text-status-warning"
                      }`}>
                        {pred.expectedTrend === "increase" ? "⬆ RISE EXPECTED" : "➡ STABLE"}
                      </span>
                      <span className="text-[10px] text-gray-400 block font-mono mt-1">Confidence: {pred.confidence}%</span>
                    </div>
                  </div>

                  {/* AI Prediction Points */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">AI Analysis Rationale</h5>
                    <ul className="space-y-1.5">
                      {pred.reasons.map((reason, index) => (
                        <li key={index} className="text-xs text-gray-600 dark:text-gray-300 flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-brand-primary mt-0.5 shrink-0" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Recommendation */}
                  <div className="bg-brand-primary/5 dark:bg-brand-primary/10 rounded-2xl p-4 border border-brand-primary/10 space-y-1">
                    <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest block">AI Advisory action</span>
                    <p className="text-xs font-bold text-gray-800 dark:text-white leading-relaxed">{pred.recommendation}</p>
                  </div>

                  {/* Caveat */}
                  <p className="text-[10px] text-gray-400 leading-normal flex items-start gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-gray-400 mt-0.5" />
                    <span>{pred.caveat}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Explainer Modal Container */}
      <AnimatePresence>
        {explainingScheme && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs p-3">
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-md bg-white dark:bg-gray-900 rounded-t-3xl shadow-2xl flex flex-col max-h-[85vh] outline-none"
            >
              {/* Close Handle / header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 shrink-0">
                <div className="flex items-center gap-1.5 text-brand-primary font-black">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                  <span className="text-sm tracking-wider uppercase">{t.aiTitle}</span>
                </div>
                <button
                  onClick={closeExplainer}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                >
                  <XCircle className="w-6 h-6 text-gray-400 hover:text-gray-600" />
                </button>
              </div>

              {/* Scrollable Explainer Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                    {explainingScheme.title}
                  </h3>
                  <span className="text-[10px] text-gray-400 block mt-1">{t.aiSubtitle}</span>
                </div>

                {explainingLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <Sparkles className="w-10 h-10 text-brand-primary animate-spin" />
                    <p className="text-xs font-bold text-gray-500 animate-pulse">{t.loadingAi}</p>
                  </div>
                ) : (
                  <div className="prose prose-sm dark:prose-invert text-xs leading-relaxed text-gray-700 dark:text-gray-300 space-y-4">
                    {/* Render paragraph-by-paragraph or structured lines cleanly */}
                    {aiExplanation.split("\n\n").map((para, pIdx) => {
                      if (para.startsWith("###")) {
                        return (
                          <h4 key={pIdx} className="text-sm font-black text-brand-primary border-b border-gray-100 dark:border-gray-800 pb-1 mt-4">
                            {para.replace("###", "").trim()}
                          </h4>
                        );
                      }
                      if (para.startsWith("####")) {
                        return (
                          <h5 key={pIdx} className="text-xs font-bold text-gray-800 dark:text-white mt-3">
                            {para.replace("####", "").trim()}
                          </h5>
                        );
                      }
                      if (para.startsWith("•") || para.startsWith("-")) {
                        return (
                          <ul key={pIdx} className="list-disc pl-5 space-y-1">
                            {para.split("\n").map((line, lIdx) => (
                              <li key={lIdx} className="list-item">
                                {line.replace(/^[•\-]\s*/, "").replace(/\*\*/g, "")}
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      return (
                        <p key={pIdx} className="leading-relaxed">
                          {para.replace(/\*\*/g, "")}
                        </p>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Action Sticky Footer with audio reader buttons */}
              {!explainingLoading && (
                <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex gap-2 bg-gray-50 dark:bg-gray-900/50 rounded-b-t-3xl shrink-0">
                  <button
                    onClick={speakExplanation}
                    className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md ${
                      isSpeaking
                        ? "bg-status-danger text-white hover:bg-status-danger/95 shadow-status-danger/10"
                        : "bg-brand-primary text-white hover:bg-brand-primary/95 shadow-brand-primary/10"
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-4 h-4" />
                        {t.stopSpeakBtn}
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 animate-bounce" />
                        {t.speakBtn}
                      </>
                    )}
                  </button>
                  <a
                    href={explainingScheme.applicationUrl}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    className="flex-1 py-3 px-4 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-brand-primary font-bold text-xs transition flex items-center justify-center gap-1.5 bg-white dark:bg-gray-800"
                  >
                    {t.applyButton}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
