/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../lib/appContext";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sprout, 
  MapPin, 
  Globe, 
  ShieldCheck, 
  Loader2, 
  User, 
  Settings, 
  ChevronRight, 
  ArrowLeft,
  Navigation,
  CheckCircle
} from "lucide-react";
import { LocationService } from "../services/locationService";

const LANGUAGES = [
  { code: "hi", name: "हिन्दी", sub: "Hindi" },
  { code: "mr", name: "मराठी", sub: "Marathi" },
  { code: "te", name: "తెలుగు", sub: "Telugu" },
  { code: "ta", name: "தமிழ்", sub: "Tamil" },
  { code: "bn", name: "বাংলা", sub: "Bengali" },
  { code: "gu", name: "ગુજરાતી", sub: "Gujarati" },
  { code: "pa", name: "ਪੰਜਾਬੀ", sub: "Punjabi" },
  { code: "en", name: "English", sub: "English" },
];

const ONBOARDING_T: Record<string, any> = {
  hi: {
    title: "किसान पंजीकरण विवरण",
    subtitle: "मौसम, अलर्ट और कृषि सलाह को निजीकृत करने के लिए अपना विवरण भरें।",
    langTitle: "अपनी भाषा चुनें",
    langSubtitle: "व्यक्तिगत अलर्ट और कृषि विज्ञान के लिए अपनी पसंदीदा भाषा चुनें।",
    locationTitle: "स्थान विवरण",
    locationSubtitle: "सटीक स्थानीय मौसम और कृषि मंडी दरों के लिए अपना स्थान निर्दिष्ट करें।",
    farmTitle: "कृषि विवरण",
    farmSubtitle: "उपग्रह डेटा के साथ सिंक करने के लिए मिट्टी और फसलों के साथ अपने फार्म को कॉन्फ़िगर करें।",
    fullName: "आपका पूरा नाम",
    state: "राज्य",
    district: "जिला",
    village: "गांव",
    soilType: "मिट्टी का प्रकार",
    soilTypes: {
      clayLoam: "दोमट मिट्टी (Clay Loam)",
      blackCotton: "काली मिट्टी (Black Cotton)",
      sandy: "रेतीली मिट्टी (Sandy Soil)",
      alluvialLoam: "चिकनी दोमट मिट्टी (Alluvial Loam)"
    },
    farmSize: "खेत का आकार (Acres)",
    currentCrop: "वर्तमान फसल",
    crops: {
      wheat: "गेहूं (Wheat)",
      rice: "चावल (Rice/Paddy)",
      cotton: "कपास (Cotton)",
      groundnut: "मूंगफली (Groundnut)"
    },
    back: "पिछला",
    next: "आगे बढ़ें",
    launch: "शुरू करें",
    connecting: "कनेक्ट किया जा रहा है..."
  },
  mr: {
    title: "शेतकरी नोंदणी तपशील",
    subtitle: "हवामान, इशारे आणि कृषी सल्ला वैयक्तिकृत करण्यासाठी आपले तपशील भरा.",
    langTitle: "तुमची भाषा निवडा",
    langSubtitle: "वैयक्तिकृत सूचना आणि कृषी सल्ल्यासाठी तुमची पसंतीची भाषा निवडा.",
    locationTitle: "स्थान तपशील",
    locationSubtitle: "अचूक स्थानिक हवामान आणि कृषी बाजार दरांसाठी आपले स्थान सांगा.",
    farmTitle: "कृषी तपशील",
    farmSubtitle: "सॅटेलाइट डेटासह सिंक करण्यासाठी माती आणि पिकांसह आपले फार्म कॉन्फिगर करा.",
    fullName: "तुमचे पूर्ण नाव",
    state: "राज्य",
    district: "जिल्हा",
    village: "गाव",
    soilType: "मातीचा प्रकार",
    soilTypes: {
      clayLoam: "चिकण माती दोमट (Clay Loam)",
      blackCotton: "काळी कापूस माती (Black Cotton)",
      sandy: "रेताड माती (Sandy Soil)",
      alluvialLoam: "गाळाची दोमट माती (Alluvial Loam)"
    },
    farmSize: "शेत आकार (Acres)",
    currentCrop: "चालू पीक",
    crops: {
      wheat: "गहू (Wheat)",
      rice: "भात/तांदूळ (Rice/Paddy)",
      cotton: "कापूस (Cotton)",
      groundnut: "भुईमूग (Groundnut)"
    },
    back: "मागे",
    next: "पुढे",
    launch: "सुरू करा",
    connecting: "कनेक्ट करत आहे..."
  },
  en: {
    title: "Farmer Registration Specs",
    subtitle: "Complete your profile details to dynamically personalize satellite analytics, advisory, and weather alerts.",
    langTitle: "Select Your Language",
    langSubtitle: "Select your preferred language for personalized alerts & agronomy.",
    locationTitle: "Location Credentials",
    locationSubtitle: "Specify your farming address to track precise weather & Agmarknet market mandis.",
    farmTitle: "Farm Specification",
    farmSubtitle: "Configure your agronomic farm with soil & crops to sync with Copernicus satellite data.",
    fullName: "Farmer Full Name",
    state: "State",
    district: "District / Region",
    village: "Village / Town",
    soilType: "Soil Type",
    soilTypes: {
      clayLoam: "Clay Loam Soil",
      blackCotton: "Black Cotton Soil",
      sandy: "Sandy Soil",
      alluvialLoam: "Alluvial Loam"
    },
    farmSize: "Farm Size (Acres)",
    currentCrop: "Primary Crop",
    crops: {
      wheat: "Wheat",
      rice: "Rice/Paddy",
      cotton: "Cotton",
      groundnut: "Groundnut"
    },
    back: "Back",
    next: "Continue",
    launch: "Launch App",
    connecting: "Setting up..."
  }
};

const INDIAN_STATES = [
  "Haryana",
  "Maharashtra",
  "Punjab",
  "Telangana",
  "Tamil Nadu",
  "Gujarat",
  "Uttar Pradesh",
  "Rajasthan",
  "Madhya Pradesh",
  "Andhra Pradesh",
  "West Bengal"
];

export const OnboardingOverlay: React.FC = () => {
  const { currentUser, profile, updateProfile } = useAuth();
  const { language, setLanguage, showToast, refreshData } = useApp();

  // Onboarding is active only if the logged-in user exists but has no complete state/district configured yet
  const isProfileIncomplete = currentUser && (
    !profile || 
    profile.profileCompleted === false || 
    (!profile.profileCompleted && (!profile.state || !profile.district))
  );
  
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState<string>("");
  const [state, setState] = useState<string>("Haryana");
  const [district, setDistrict] = useState<string>("");
  const [village, setVillage] = useState<string>("");
  const [soilType, setSoilType] = useState<string>("clay-loam");
  const [sizeAcres, setSizeAcres] = useState<number>(4.5);
  const [currentCrop, setCurrentCrop] = useState<string>("wheat");
  const [seeding, setSeeding] = useState<boolean>(false);

  // New location-related states for Onboarding GPS flow
  const [locationMode, setLocationMode] = useState<"gps" | "manual">("gps");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationSynced, setLocationSynced] = useState<boolean>(false);
  const [gpsDetecting, setGpsDetecting] = useState<boolean>(false);
  const [gpsStatusText, setGpsStatusText] = useState<string>("");

  // Prepopulate if partial values exist in profile
  React.useEffect(() => {
    if (profile) {
      if (profile.name) setName(profile.name);
      if (profile.state) setState(profile.state);
      if (profile.district) setDistrict(profile.district);
      if (profile.village) setVillage(profile.village);
      if (profile.farmSize) setSizeAcres(profile.farmSize);
      if (profile.primaryCrop) setCurrentCrop(profile.primaryCrop);
      if (profile.latitude) setLatitude(profile.latitude);
      if (profile.longitude) setLongitude(profile.longitude);
      if (profile.locationSynced) setLocationSynced(profile.locationSynced);
    }
  }, [profile]);

  const handleSyncGPS = async () => {
    setGpsDetecting(true);
    setGpsStatusText("📍 Detecting your location...");
    setLocationSynced(false);
    
    try {
      // 1. Get coordinates using browser Geolocation API via LocationService
      const coords = await LocationService.getCurrentPosition();
      setLatitude(coords.latitude);
      setLongitude(coords.longitude);
      setGpsStatusText(`✓ GPS Coordinates Found: [${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}]`);
      
      // Artificial short delay for visual progression feedback
      await new Promise(r => setTimeout(r, 600));
      
      setGpsStatusText("📍 Geocoding address...");
      
      // 2. Reverse geocode coordinates via LocationService
      const details = await LocationService.reverseGeocode(coords.latitude, coords.longitude);
      
      setState(details.state);
      setDistrict(details.district);
      setVillage(details.village || details.name);
      
      setGpsStatusText(`✓ Geocoded: ${details.village || details.name}, ${details.district}, ${details.state}`);
      
      await new Promise(r => setTimeout(r, 400));
      setLocationSynced(true);
      setGpsStatusText("✓ GPS Connected");
    } catch (err: any) {
      console.error(err);
      setGpsStatusText(`❌ ${err.message || "Failed to detect location."}`);
      showToast(err.message || "Could not access hardware location.", "error");
    } finally {
      setGpsDetecting(false);
    }
  };

  if (!isProfileIncomplete) return null;

  const t = ONBOARDING_T[language as keyof typeof ONBOARDING_T] || ONBOARDING_T.en;

  const handleLanguageSelect = (code: string) => {
    setLanguage(code);
    setStep(2);
  };

  const handleCompleteOnboarding = async () => {
    if (!name || !district || !village) {
      showToast("Please fill out all profile fields.", "error");
      return;
    }

    setSeeding(true);
    try {
      // 1. Seed the dynamic agricultural twin on our express server API
      // This will set up Firestore data models (or local simulated records) under our UID!
      const res = await fetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farmId: `farm_${currentUser.uid}`,
          ownerUid: currentUser.uid,
          preferredLanguage: language,
          soilType,
          sizeAcres,
          currentCrop,
          name,
          state,
          district,
          village,
          latitude: latitude || 29.6857,
          longitude: longitude || 76.9907,
          locationSynced: locationSynced || false
        })
      });

      if (!res.ok) {
        throw new Error("Failed to seed farmer database");
      }

      // 2. Update the user profile document in AuthContext (persists to DB or localStorage)
      await updateProfile({
        name,
        preferredLanguage: language as any,
        state,
        district,
        village,
        farmSize: sizeAcres,
        primaryCrop: currentCrop,
        phoneVerified: !!currentUser.phoneNumber,
        emailVerified: !!currentUser.emailVerified,
        profileCompleted: true,
        latitude: latitude || 29.6857,
        longitude: longitude || 76.9907,
        locationSynced: locationSynced || false
      });

      // 3. Mark app state as configured
      localStorage.setItem("kisan_onboarded", "true");
      localStorage.setItem("kisan_language", language);
      localStorage.setItem("kisan_soilType", soilType);
      localStorage.setItem("kisan_sizeAcres", sizeAcres.toString());
      localStorage.setItem("kisan_currentCrop", currentCrop);

      showToast(
        language === "hi" 
          ? "किसान खाता और कृषि जुड़वां सफलतापूर्वक कॉन्फ़िगर किए गए!" 
          : language === "mr"
          ? "शेतकरी खाते आणि शेतीचे जुळे यशस्वीरित्या कॉन्फिगर केले!"
          : "Farmer profile & twin configured successfully!", 
        "success"
      );

      // Force context and layout refresh
      await refreshData();
      
      // Reload page to force immediate live coordinates re-generation
      window.location.reload();
    } catch (err) {
      console.error(err);
      showToast("Failed to sync farmer twin profile. Please retry.", "error");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div id="onboarding_root" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <AnimatePresence mode="wait">
        {/* STEP 1: Language selection */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl p-6 text-center shadow-2xl border-2 border-brand-primary/20 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-primary" />
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-brand-primary/10 text-brand-primary rounded-full">
                <Globe className="w-8 h-8" />
              </div>
            </div>
            
            <h2 id="onboarding_lang_title" className="text-2xl font-black text-gray-950 dark:text-white mb-2">
              अपनी भाषा चुनें / Select Language
            </h2>
            <p className="text-gray-500 font-bold mb-6 text-xs leading-relaxed">
              Select your preferred language for personalized alerts & agronomy.
            </p>

            <div className="grid grid-cols-2 gap-2.5 mb-6">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  id={`lang_btn_${lang.code}`}
                  onClick={() => handleLanguageSelect(lang.code)}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition ${
                    language === lang.code
                      ? "border-brand-primary bg-brand-primary/5"
                      : "border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/50 hover:border-brand-primary/60"
                  }`}
                >
                  <span className="text-base font-black text-gray-950 dark:text-white">{lang.name}</span>
                  <span className="text-[10px] font-bold text-gray-400 mt-0.5">{lang.sub}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 2: Farmer Profile & Address */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-2xl border-2 border-brand-primary/20 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-primary" />
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-brand-secondary/10 text-brand-secondary rounded-full">
                <User className="w-8 h-8" />
              </div>
            </div>

            <h2 id="onboarding_loc_title" className="text-2xl font-black text-gray-950 dark:text-white mb-2 text-center">
              {t.locationTitle}
            </h2>
            <p className="text-gray-500 font-bold mb-6 text-center text-xs leading-relaxed">
              {t.locationSubtitle}
            </p>

            {/* Location Method Selection Tab */}
            <div className="flex bg-gray-100 dark:bg-gray-800 p-1.5 rounded-2xl gap-1 mb-6 border border-gray-200/50 dark:border-gray-700/50">
              <button
                type="button"
                onClick={() => setLocationMode("gps")}
                className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  locationMode === "gps"
                    ? "bg-white dark:bg-gray-900 text-brand-primary shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-950 dark:hover:text-white"
                }`}
              >
                <Navigation className="w-3.5 h-3.5" />
                🛰 Sync GPS
              </button>
              <button
                type="button"
                onClick={() => setLocationMode("manual")}
                className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  locationMode === "manual"
                    ? "bg-white dark:bg-gray-900 text-brand-primary shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-950 dark:hover:text-white"
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                ✍ Enter Manually
              </button>
            </div>

            {locationMode === "gps" ? (
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">{t.fullName}</label>
                  <input
                    type="text"
                    placeholder="Ramkrishna Hegde"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-primary"
                    required
                  />
                </div>

                <div className="p-5 rounded-2xl bg-brand-primary/5 border-2 border-dashed border-brand-primary/30 flex flex-col items-center justify-center text-center">
                  <MapPin className="w-10 h-10 text-brand-primary mb-3 animate-bounce" />
                  <h3 className="font-black text-sm text-gray-950 dark:text-white mb-1">🛰 Farm Location via GPS</h3>
                  <p className="text-gray-400 font-bold text-[10px] mb-4">Automatically detect coordinates, address, and local environment.</p>
                  
                  <button
                    type="button"
                    onClick={handleSyncGPS}
                    disabled={gpsDetecting}
                    className="py-2.5 px-6 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white font-black text-xs transition uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-brand-primary/10 cursor-pointer"
                  >
                    {gpsDetecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                    {gpsDetecting ? "Detecting..." : "Sync GPS"}
                  </button>

                  {gpsStatusText && (
                    <div className="mt-4 p-2.5 w-full bg-white dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50 text-[10px] font-mono text-left text-gray-600 dark:text-gray-300 flex flex-col gap-1">
                      <span className="font-bold text-brand-primary">{gpsStatusText}</span>
                    </div>
                  )}
                </div>

                {locationSynced && (
                  <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                    <span className="text-[10px] uppercase font-black tracking-wider text-emerald-500 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Detected Details (Review)
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="block text-[10px] text-gray-400 font-bold uppercase">State</span>
                        <span className="font-black text-gray-950 dark:text-white">{state}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-gray-400 font-bold uppercase">District</span>
                        <span className="font-black text-gray-950 dark:text-white">{district}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="block text-[10px] text-gray-400 font-bold uppercase">Village</span>
                        <span className="font-black text-gray-950 dark:text-white">{village}</span>
                      </div>
                      {latitude && longitude && (
                        <div className="col-span-2">
                          <span className="block text-[10px] text-gray-400 font-bold uppercase">Coordinates</span>
                          <span className="font-bold text-gray-500 font-mono">[{latitude.toFixed(6)}, {longitude.toFixed(6)}]</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">{t.fullName}</label>
                  <input
                    type="text"
                    placeholder="Ramkrishna Hegde"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-primary"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">{t.state}</label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-primary cursor-pointer"
                    >
                      {INDIAN_STATES.map(s => (
                        <option key={s} value={s} className="text-gray-950 bg-white">{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">{t.district}</label>
                    <input
                      type="text"
                      placeholder="Karnal"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-primary"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">{t.village}</label>
                  <input
                    type="text"
                    placeholder="Karnal local"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-primary"
                    required
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                {t.back}
              </button>
              <button
                onClick={() => {
                  if (!name) {
                    showToast("Please enter your name.", "error");
                    return;
                  }
                  if (locationMode === "gps" && !locationSynced) {
                    showToast("Please sync your GPS location first, or choose manual entry.", "error");
                    return;
                  }
                  if (!district || !village) {
                    showToast("Please specify district and village.", "error");
                    return;
                  }
                  setStep(3);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white font-black transition flex items-center justify-center gap-1 shadow-lg shadow-brand-primary/10 text-xs uppercase tracking-wider cursor-pointer"
              >
                {t.next}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: Farm details & Crops */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-2xl border-2 border-brand-primary/20 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-primary" />
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-brand-tertiary/10 text-brand-tertiary rounded-full">
                <Sprout className="w-8 h-8" />
              </div>
            </div>

            <h2 id="onboarding_farm_title" className="text-2xl font-black text-gray-950 dark:text-white mb-2 text-center">
              {t.farmTitle}
            </h2>
            <p className="text-gray-500 font-bold mb-6 text-center text-xs leading-relaxed">
              {t.farmSubtitle}
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                  {t.soilType}
                </label>
                <select
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-primary cursor-pointer"
                >
                  <option value="clay-loam" className="text-gray-950 bg-white">{t.soilTypes.clayLoam}</option>
                  <option value="black-cotton" className="text-gray-950 bg-white">{t.soilTypes.blackCotton}</option>
                  <option value="sandy" className="text-gray-950 bg-white">{t.soilTypes.sandy}</option>
                  <option value="loam" className="text-gray-950 bg-white">{t.soilTypes.alluvialLoam}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                  {t.farmSize}
                </label>
                <div className="flex items-center gap-4 bg-gray-50 dark:bg-gray-800 p-3 rounded-2xl border border-gray-200 dark:border-gray-800">
                  <input
                    type="range"
                    min="0.5"
                    max="50"
                    step="0.5"
                    value={sizeAcres}
                    onChange={(e) => setSizeAcres(parseFloat(e.target.value))}
                    className="flex-1 accent-brand-primary h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="font-black text-base text-brand-primary tabular-nums w-16 text-right shrink-0">
                    {sizeAcres} Ac
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                  {t.currentCrop}
                </label>
                <select
                  value={currentCrop}
                  onChange={(e) => setCurrentCrop(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 text-gray-950 dark:text-white font-bold text-sm focus:outline-none focus:border-brand-primary cursor-pointer"
                >
                  <option value="wheat" className="text-gray-950 bg-white">{t.crops.wheat}</option>
                  <option value="rice" className="text-gray-950 bg-white">{t.crops.rice}</option>
                  <option value="cotton" className="text-gray-950 bg-white">{t.crops.cotton}</option>
                  <option value="groundnut" className="text-gray-950 bg-white">{t.crops.groundnut}</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                {t.back}
              </button>
              <button
                onClick={handleCompleteOnboarding}
                disabled={seeding}
                className="flex-1 py-3 px-4 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white font-black transition flex items-center justify-center gap-2 shadow-lg shadow-brand-primary/20 text-xs uppercase tracking-wider cursor-pointer"
              >
                {seeding ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t.connecting}
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    {t.launch}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
