/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useApp } from "../lib/appContext";
import { useAlerts } from "../hooks/useAlerts";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bell, 
  CloudRain, 
  AlertTriangle, 
  TrendingUp, 
  Check, 
  Trash2,
  Info,
  BadgeAlert
} from "lucide-react";

interface Alert {
  id: string;
  type: "weather" | "irrigation" | "market" | "soil";
  severity: "danger" | "warning" | "info";
  time: string;
  title: string;
  body: string;
}

export const AlertsTab: React.FC = () => {
  const { language } = useApp();
  const { alerts: liveAlerts, loading } = useAlerts();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const alerts = (liveAlerts || []).filter(
    (a) => !dismissedIds.includes(a.id || a.recId)
  );

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => [...prev, id]);
  };

  const labels: any = {
    hi: {
      title: "अलर्ट और सूचनाएं",
      subtitle: "मौसम, सिंचाई और बाजार की ताजा महत्वपूर्ण चेतावनियां",
      dismiss: "खारिज करें",
      emptyState: "कोई नया अलर्ट नहीं है। आपकी फसल सुरक्षित है!"
    },
    mr: {
      title: "चेतावण्या व सूचना",
      subtitle: "हवामान, सिंचन आणि बाजार दरांच्या त्वरित चेतावण्या",
      dismiss: "काढून टाका",
      emptyState: "कोणतीही नवीन चेतावणी नाही. तुमचे शेत सुरक्षित आहे!"
    },
    te: {
      title: "కీలక హెచ్చరికలు",
      subtitle: "నిజ-సమయ వ్యవసాయ హెచ్చరికలు, మార్కెట్ మార్పులు మరియు తీవ్రమైన వాతావరణ సూచికలు",
      dismiss: "తీసివేయి",
      emptyState: "యాక్టివ్ హెచ్చరికలు ఏవీ లేవు. మీ పొలం పూర్తిగా సురక్షితంగా ఉంది!"
    },
    ta: {
      title: "முக்கிய விழிப்பூட்டல்கள்",
      subtitle: "நிகழ்நேர விவசாய விழிப்பூட்டல்கள், சந்தை மாற்றங்கள் மற்றும் கடுமையான வானிலை குறிகாட்டிகள்",
      dismiss: "நீக்கு",
      emptyState: "செயலில் உள்ள விழிப்பூட்டல்கள் எதுவும் இல்லை. உங்கள் பண்ணை முற்றிலும் பாதுகாப்பானது!"
    },
    pa: {
      title: "ਮਹੱਤਵਪੂਰਨ ਚੇਤਾਵਨੀਆਂ",
      subtitle: "ਰੀਅਲ-ਟਾਈਮ ਖੇਤੀ ਚੇਤਾਵਨੀਆਂ, ਮੰਡੀ ਦੇ ਬਦਲਾਅ ਅਤੇ ਖਰਾਬ ਮੌਸਮ ਦੇ ਸੂਚਕ",
      dismiss: "ਹਟਾਓ",
      emptyState: "ਕੋਈ ਸਰਗਰਮ ਚੇਤਾਵਨੀ ਨਹੀਂ ਹੈ। ਤੁਹਾਡਾ ਫਾਰਮ ਬਿਲਕੁਲ ਸੁਰੱਖਿਅਤ ਹੈ!"
    },
    gu: {
      title: "મહત્વપૂર્ણ ચેતવણીઓ",
      subtitle: "રીઅલ-ટાઇમ કૃષિ ચેતવણીઓ, બજારના ફેરફારો અને પ્રતિકૂળ હવામાન સંકેતો",
      dismiss: "દૂર કરો",
      emptyState: "કોઈ સક્રિય ચેતવણીઓ નથી. તમારું ખેતર સંપૂર્ણપણે સુરક્ષિત છે!"
    },
    bn: {
      title: "গুরুত্বপূর্ণ সতর্কতা",
      subtitle: "রিয়েল-টাইম কৃষি সতর্কতা, বাজার পরিবর্তন এবং তীব্র আবহাওয়া সূচক",
      dismiss: "বাতিল করুন",
      emptyState: "কোনো সক্রিয় সতর্কতা নেই। আপনার খামার সম্পূর্ণ নিরাপদ!"
    },
    en: {
      title: "Critical Alerts",
      subtitle: "Real-time agronomic alerts, market fluctuations, and severe weather indicators",
      dismiss: "Dismiss",
      emptyState: "No active critical alerts. Your farm is perfectly safe!"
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
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-status-danger flex items-center gap-1">
          <BadgeAlert className="w-4 h-4 animate-pulse" />
          Kisan Alert Broadcast System
        </span>
        <h1 id="alerts_title" className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{t.title}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t.subtitle}</p>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {alerts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel-2 rounded-3xl p-10 text-center text-gray-400 font-semibold"
            >
              <Check className="w-12 h-12 text-status-success mx-auto mb-3" />
              <p>{t.emptyState}</p>
            </motion.div>
          ) : (
            alerts.map((alert) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, x: -50 }}
                className={`glass-panel-2 rounded-3xl p-5 border-l-4 relative overflow-hidden shadow-md transition ${
                  alert.severity === "danger" 
                    ? "border-l-status-danger" 
                    : alert.severity === "warning"
                      ? "border-l-status-warning"
                      : "border-l-status-info"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-xl mt-0.5 ${
                      alert.severity === "danger"
                        ? "bg-red-100 text-status-danger dark:bg-red-950/40"
                        : alert.severity === "warning"
                          ? "bg-orange-100 text-status-warning dark:bg-orange-950/40"
                          : "bg-blue-100 text-status-info dark:bg-blue-950/40"
                    }`}>
                      {alert.type === "weather" && <CloudRain className="w-5 h-5" />}
                      {alert.type === "irrigation" && <AlertTriangle className="w-5 h-5" />}
                      {alert.type === "market" && <TrendingUp className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight">
                        {alert.title}
                      </h3>
                      <span className="text-[10px] font-semibold text-gray-400 block mt-1 uppercase tracking-wider">
                        {alert.time}
                      </span>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                        {alert.body}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDismiss(alert.id)}
                    className="p-2 text-gray-400 hover:text-status-danger rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
