/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { AppProvider, useApp } from "./lib/appContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { OnboardingOverlay } from "./components/OnboardingOverlay";
import { LoginPage } from "./components/auth/LoginPage";
import { DashboardTab } from "./components/DashboardTab";
import { AdvisorTab } from "./components/AdvisorTab";
import { LocationTab } from "./components/LocationTab";
import { IrrigationTab } from "./components/IrrigationTab";
import { MarketTab } from "./components/MarketTab";
import { AlertsTab } from "./components/AlertsTab";
import { ProfileTab } from "./components/ProfileTab";
import { NewsTab } from "./components/NewsTab";
import { VoiceAssistantSheet } from "./components/VoiceAssistantSheet";
import { 
  Home, 
  Sprout, 
  Droplet, 
  TrendingUp, 
  User, 
  Mic, 
  Sparkles,
  Info,
  CheckCircle,
  XCircle,
  Sun,
  Moon,
  Compass,
  Newspaper,
  Loader2
} from "lucide-react";

const AppContent: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    setVoiceOpen, 
    toast, 
    hideToast, 
    isDark, 
    setIsDark,
    language
  } = useApp();

  const { currentUser, loading } = useAuth();

  // Map tab identifiers to matching views
  const renderTab = () => {
    switch (activeTab) {
      case "home":
        return <DashboardTab />;
      case "advisor":
        return <AdvisorTab />;
      case "news":
        return <NewsTab />;
      case "location":
        return <LocationTab />;
      case "irrigation":
        return <IrrigationTab />;
      case "market":
        return <MarketTab />;
      case "alerts":
        return <AlertsTab />;
      case "profile":
        return <ProfileTab />;
      default:
        return <DashboardTab />;
    }
  };

  // Bottom Navigation helper translation labels
  const navLabels: any = {
    hi: { home: "होम", advisor: "सलाहकार", news: "पत्रिका", location: "नक्शा", market: "मंडी", profile: "प्रोफ़ाइल" },
    mr: { home: "होम", advisor: "सल्लागार", news: "पत्रिका", location: "नकाशा", market: "मंडी", profile: "प्रोफाइल" },
    te: { home: "హోమ్", advisor: "సలహాదారు", news: "పత్రిక", location: "మ్యాప్", market: "మార్కెట్", profile: "ప్రొఫైల్" },
    ta: { home: "முகப்பு", advisor: "ஆலோசகர்", news: "பத்திரிகை", location: "வரைபடம்", market: "சந்தை", profile: "சுயவிவரம்" },
    pa: { home: "ਹੋਮ", advisor: "ਸਲਾਹਕਾਰ", news: "ਪੱਤ੍ਰਿਕਾ", location: "ਨਕਸ਼ਾ", market: "ਮੰਡੀ", profile: "ਪ੍ਰੋਫਾਈल" },
    gu: { home: "હોમ", advisor: "સલાહકાર", news: "પત્રિકา", location: "નકશો", market: "બજાર", profile: "પ્રોફાઇલ" },
    bn: { home: "হোম", advisor: "উপদেষ্টা", news: "পত্রিকা", location: "মানচিত্র", market: "বাজার", profile: "প্রোফাইল" },
    en: { home: "Home", advisor: "Advisor", news: "Patrika", location: "Map", market: "Market", profile: "Profile" }
  };

  const nav = navLabels[language as keyof typeof navLabels] || navLabels.en;

  if (loading) {
    return (
      <div className="min-h-screen bg-dawn dark:bg-gray-950 flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin mb-4" />
        <p className="text-sm font-bold text-gray-500">Retrieving Farmer Identity...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-dawn dark:bg-gray-950 flex flex-col items-center justify-center p-5">
        <main className="w-full max-w-md">
          <LoginPage />
        </main>
        {toast && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-sm glass-panel-3 rounded-2xl p-4 flex items-center gap-3 animate-slide-up shadow-xl border border-white/20">
            {toast.type === "success" && <CheckCircle className="w-5 h-5 text-status-success shrink-0" />}
            {toast.type === "error" && <XCircle className="w-5 h-5 text-status-danger shrink-0" />}
            {toast.type === "info" && <Info className="w-5 h-5 text-status-info shrink-0" />}
            <p className="text-xs font-bold text-gray-800 dark:text-white flex-1">{toast.message}</p>
            <button onClick={hideToast} className="text-xs text-gray-400 uppercase tracking-widest hover:text-black dark:hover:text-white font-black">
              Dismiss
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div id="app_viewport" className="min-h-screen bg-dawn dark:bg-gray-950 font-sans text-gray-900 dark:text-gray-100 transition duration-300 relative flex flex-col items-center">
      
      {/* Decorative top header line */}
      <div className="w-full h-1 bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-tertiary" />

      {/* Main app container container (width-limited for elegant fluid rendering on wide screens) */}
      <main id="app_container" className="w-full max-w-lg min-h-screen flex flex-col p-5 md:p-6 pb-28 relative">
        
        {/* Active Tab View */}
        <div className="flex-1 mt-2">
          {renderTab()}
        </div>

        {/* Global Toast Alerts */}
        {toast && (
          <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-sm glass-panel-3 rounded-2xl p-4 flex items-center gap-3 animate-slide-up shadow-xl border border-white/20">
            {toast.type === "success" && <CheckCircle className="w-5 h-5 text-status-success shrink-0" />}
            {toast.type === "error" && <XCircle className="w-5 h-5 text-status-danger shrink-0" />}
            {toast.type === "info" && <Info className="w-5 h-5 text-status-info shrink-0" />}
            <p className="text-xs font-bold text-gray-800 dark:text-white flex-1">{toast.message}</p>
            <button onClick={hideToast} className="text-xs text-gray-400 uppercase tracking-widest hover:text-black dark:hover:text-white font-black">
              Dismiss
            </button>
          </div>
        )}

        {/* Bottom Localized Floating Navigation Bar (Volume 2 spec) */}
        <nav id="app_bottom_nav" className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-40 w-[96%] max-w-[430px] glass-panel-3 rounded-full py-1.5 px-2 flex items-center justify-between shadow-2xl border border-white/40">
          {/* Tab: Home */}
          <button
            onClick={() => setActiveTab("home")}
            className={`flex flex-col items-center flex-1 py-1 transition ${activeTab === "home" ? "text-brand-primary scale-110" : "text-gray-400"}`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">{nav.home}</span>
          </button>

          {/* Tab: Advisor */}
          <button
            onClick={() => setActiveTab("advisor")}
            className={`flex flex-col items-center flex-1 py-1 transition ${activeTab === "advisor" ? "text-brand-primary scale-110" : "text-gray-400"}`}
          >
            <Sprout className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">{nav.advisor}</span>
          </button>

          {/* Tab: News/Patrika */}
          <button
            onClick={() => setActiveTab("news")}
            className={`flex flex-col items-center flex-1 py-1 transition ${activeTab === "news" ? "text-brand-primary scale-110" : "text-gray-400"}`}
          >
            <Newspaper className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">{nav.news}</span>
          </button>

          {/* Centered Voice Assistant Trigger Trigger Button */}
          <div className="relative -top-5 shrink-0 px-1">
            <div className="absolute inset-0 bg-brand-primary/25 rounded-full blur-md" />
            <button
              onClick={() => {
                if ("speechSynthesis" in window) {
                  try {
                    const u = new SpeechSynthesisUtterance("");
                    u.volume = 0;
                    window.speechSynthesis.speak(u);
                  } catch (e) {}
                }
                setVoiceOpen(true);
              }}
              className="relative p-3 rounded-full bg-brand-primary hover:bg-brand-primary/95 text-white shadow-lg shadow-brand-primary/40 active:scale-95 transition"
              title="Open localized AI Voice assistant"
            >
              <Mic className="w-5.5 h-5.5 animate-pulse" />
            </button>
          </div>

          {/* Tab: Market */}
          <button
            onClick={() => setActiveTab("market")}
            className={`flex flex-col items-center flex-1 py-1 transition ${activeTab === "market" ? "text-brand-tertiary scale-110" : "text-gray-400"}`}
          >
            <TrendingUp className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">{nav.market}</span>
          </button>

          {/* Tab: Location Map */}
          <button
            onClick={() => setActiveTab("location")}
            className={`flex flex-col items-center flex-1 py-1 transition ${activeTab === "location" ? "text-brand-primary scale-110" : "text-gray-400"}`}
          >
            <Compass className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">{nav.location}</span>
          </button>

          {/* Tab: Profile */}
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center flex-1 py-1 transition ${activeTab === "profile" ? "text-brand-primary scale-110" : "text-gray-400"}`}
          >
            <User className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">{nav.profile}</span>
          </button>
        </nav>

        {/* Global Localized Sheets/Overlays */}
        <VoiceAssistantSheet />
        <OnboardingOverlay />
      </main>
    </div>
  );
};

import { FarmProvider } from "./context/FarmContext";

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <FarmProvider>
          <AppContent />
        </FarmProvider>
      </AuthProvider>
    </AppProvider>
  );
}
