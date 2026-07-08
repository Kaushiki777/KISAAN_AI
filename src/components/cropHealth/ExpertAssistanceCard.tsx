/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { LocationService } from "../../services/locationService";
import { ExpertAssistanceService, AgriculturalCentre } from "../../services/expertAssistanceService";
import { 
  Phone, 
  MapPin, 
  Navigation, 
  AlertTriangle, 
  Sparkles, 
  Info,
  Loader2,
  HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ExpertAssistanceCardProps {
  confidence: number;
  severity: "low" | "medium" | "high";
  language: string;
}

export const ExpertAssistanceCard: React.FC<ExpertAssistanceCardProps> = ({ 
  confidence, 
  severity,
  language 
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [centre, setCentre] = useState<AgriculturalCentre | null>(null);
  const [locationName, setLocationName] = useState<{ village: string; district: string; state: string } | null>(null);

  // Localization labels
  const labels: Record<string, any> = {
    en: {
      title: "Expert Agricultural Assistance",
      subtitle: "Need help from a government agricultural expert?",
      warningConsult: "AI recommends consulting an agricultural expert for confirmation.",
      guidanceConsult: "Need additional guidance? Contact your nearest Rythu Seva Kendra.",
      nearestCentre: "Nearest Centre",
      distance: "Distance",
      btnCall: "Call Expert",
      btnNavigate: "Navigate",
      phoneUnavailable: "Phone number unavailable.",
      detectingLocation: "Finding nearby expert centers...",
      locationError: "Location services unavailable. Showing regional recommendations.",
      reloading: "Updating assistance options..."
    },
    hi: {
      title: "कृषि विशेषज्ञ सहायता",
      subtitle: "क्या आपको सरकारी कृषि विशेषज्ञ से सहायता चाहिए?",
      warningConsult: "एआई पुष्टि के लिए कृषि विशेषज्ञ से परामर्श करने की सलाह देता है।",
      guidanceConsult: "अतिरिक्त मार्गदर्शन चाहिए? अपने निकटतम रायथू सेवा केंद्र से संपर्क करें।",
      nearestCentre: "निकटतम केंद्र",
      distance: "दूरी",
      btnCall: "विशेषज्ञ को कॉल करें",
      btnNavigate: "नेविगेट करें",
      phoneUnavailable: "फ़ोन नंबर अनुपलब्ध है।",
      detectingLocation: "निकटतम विशेषज्ञ केंद्रों की खोज की जा रही है...",
      locationError: "स्थान सेवाएं अनुपलब्ध हैं। क्षेत्रीय सिफ़ारिशें दिखाई जा रही हैं।",
      reloading: "सहायता विकल्पों को अपडेट किया जा रहा है..."
    },
    mr: {
      title: "कृषी तज्ञ मदत केंद्र",
      subtitle: "शासकीय कृषी तज्ञांकडून मदत हवी आहे का?",
      warningConsult: "एआय खात्री करण्यासाठी कृषी तज्ञाचा सल्ला घेण्याची शिफारस करतो.",
      guidanceConsult: "अधिक मार्गदर्शनाची आवश्यकता आहे? आपल्या जवळच्या शासकीय कृषी कार्यालयाशी संपर्क साधा.",
      nearestCentre: "जवळचे केंद्र",
      distance: "अंतर",
      btnCall: "तज्ञांना कॉल करा",
      btnNavigate: "दिशादर्शन (Navigate)",
      phoneUnavailable: "फोन नंबर उपलब्ध नाही.",
      detectingLocation: "जवळपासचे कृषी मदत केंद्र शोधत आहे...",
      locationError: "स्थान सेवा अनुपलब्ध. प्रादेशिक केंद्र दाखवले जात आहे.",
      reloading: "मदत पर्याय अद्ययावत करत आहे..."
    }
  };

  const t = labels[language] || labels.en;

  // Determine whether to display the warning
  const shouldWarn = confidence < 0.8 || severity === "high";

  useEffect(() => {
    let active = true;

    async function fetchExpertCentres() {
      setLoading(true);
      setError(null);

      let lat = 16.3067; // Default Guntur lat
      let lng = 80.4365; // Default Guntur lng

      try {
        const coords = await LocationService.getCurrentPosition();
        lat = coords.latitude;
        lng = coords.longitude;
      } catch (err: any) {
        console.warn("Could not retrieve GPS coordinates, using default fallback (Guntur region)", err);
        // Do not crash, we fall back to default coordinates
      }

      if (!active) return;

      try {
        const data = await ExpertAssistanceService.getNearestCentres(lat, lng);
        if (active) {
          setCentre(data.nearestCentre);
          setLocationName({
            village: data.village,
            district: data.district,
            state: data.state
          });
          setLoading(false);
        }
      } catch (err: any) {
        console.error("Failed to load agricultural centres:", err);
        if (active) {
          setError(err?.message || "Error loading centers");
          setLoading(false);
        }
      }
    }

    fetchExpertCentres();

    return () => {
      active = false;
    };
  }, [confidence, severity]);

  const handleCall = () => {
    if (centre && centre.phone) {
      window.open(`tel:${centre.phone.replace(/\s+/g, "")}`, "_self");
    }
  };

  const handleNavigate = () => {
    if (centre) {
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${centre.lat},${centre.lng}`;
      window.open(mapsUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-panel-2 rounded-[2rem] p-6 border border-white/10 shadow-lg space-y-5 relative overflow-hidden"
    >
      {/* Decorative Blur Orbit */}
      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-brand-secondary/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 text-brand-primary" />
        </div>
        <div className="space-y-0.5">
          <h3 className="font-black text-gray-900 dark:text-white text-base leading-tight">
            {t.title}
          </h3>
          <p className="text-xs text-gray-400 font-medium leading-normal">
            {t.subtitle}
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-8 flex flex-col items-center justify-center gap-3 text-xs text-gray-500 font-medium"
          >
            <Loader2 className="w-6 h-6 text-brand-primary animate-spin" />
            <span>{t.detectingLocation}</span>
          </motion.div>
        ) : (
          <motion.div 
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Warning or Advisory banner */}
            {shouldWarn ? (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-xs font-semibold text-rose-600 dark:text-rose-400 rounded-2xl flex items-start gap-2.5 leading-relaxed">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-rose-500" />
                <span>{t.warningConsult}</span>
              </div>
            ) : (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-start gap-2.5 leading-relaxed">
                <Info className="w-4.5 h-4.5 shrink-0 mt-0.5 text-emerald-500" />
                <span>{t.guidanceConsult}</span>
              </div>
            )}

            {/* Centre display info card */}
            {centre && (
              <div className="p-4.5 bg-gray-50 dark:bg-gray-950/40 border border-gray-100 dark:border-gray-800/40 rounded-2.5xl space-y-3.5 relative">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-brand-primary tracking-wider flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {t.nearestCentre}
                    </span>
                    <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 leading-tight">
                      {centre.name}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-normal">
                      {centre.address}
                    </p>
                  </div>

                  {/* Distance display badge */}
                  <div className="bg-brand-primary-container text-brand-primary rounded-2xl px-3 py-1.5 shrink-0 text-center border border-brand-primary/15">
                    <span className="text-[9px] uppercase font-bold block tracking-wider opacity-85">{t.distance}</span>
                    <span className="text-sm font-black font-mono">{centre.distanceKm} km</span>
                  </div>
                </div>

                {/* Regional tag indicator */}
                {locationName && (
                  <div className="pt-2.5 border-t border-gray-100 dark:border-gray-800/40 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-gray-400 font-mono">
                    <span>Village: <strong>{locationName.village}</strong></span>
                    <span>District: <strong>{locationName.district}</strong></span>
                    <span>State: <strong>{locationName.state}</strong></span>
                  </div>
                )}

                {/* Call & Navigate Action Bar */}
                <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
                  <button
                    onClick={handleCall}
                    disabled={!centre.phone}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold shadow-sm transition-all ${
                      centre.phone 
                        ? "bg-brand-primary text-white hover:bg-brand-primary/95 hover:shadow-md" 
                        : "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>{centre.phone ? t.btnCall : t.phoneUnavailable}</span>
                  </button>

                  <button
                    onClick={handleNavigate}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-brand-primary hover:text-brand-primary text-gray-700 dark:text-gray-200 rounded-2xl text-xs font-bold shadow-sm hover:shadow transition-all"
                  >
                    <Navigation className="w-4 h-4 shrink-0 text-brand-secondary" />
                    <span>{t.btnNavigate}</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
