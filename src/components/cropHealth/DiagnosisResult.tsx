/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CropDiagnosis, SeverityLevel } from "../../types/disease";
import { 
  ShieldCheck, 
  FlaskConical, 
  Leaf, 
  AlertTriangle, 
  Thermometer, 
  CloudRain, 
  HelpCircle,
  CheckCircle2,
  ChevronDown,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DiagnosisResultProps {
  diagnosis: CropDiagnosis;
  language: string;
}

export const DiagnosisResult: React.FC<DiagnosisResultProps> = ({ diagnosis, language }) => {
  const [activeTreatmentTab, setActiveTreatmentTab] = useState<"organic" | "chemical" | "preventive">("organic");
  const [openSection, setOpenSection] = useState<"symptoms" | "causes" | null>("symptoms");

  const labels: Record<string, any> = {
    en: {
      scientific: "Scientific Name",
      confidence: "AI Confidence",
      severity: "Infection Severity",
      low: "Low Damage",
      medium: "Moderate Damage",
      high: "Critical Action Required",
      symptomsTitle: "Visual Symptoms",
      causesTitle: "Primary Causes & Vectors",
      treatmentTitle: "Agronomic Treatment Plan",
      tabOrganic: "Organic & Biocontrols",
      tabChemical: "Chemical Remedy",
      tabPreventive: "Preventive Actions",
      weatherTitle: "Weather Risk Correlation",
      humidity: "Humidity Risk",
      temp: "Temp Risk",
      advisory: "Farming Advisory"
    },
    hi: {
      scientific: "वैज्ञानिक नाम",
      confidence: "एआई सटीकता (कॉन्फिडेंस)",
      severity: "संक्रमण की गंभीरता",
      low: "हल्का नुकसान (Low)",
      medium: "मध्यम नुकसान (Medium)",
      high: "गंभीर - तत्काल कार्रवाई करें!",
      symptomsTitle: "बीमारी के लक्षण",
      causesTitle: "मुख्य कारण और वाहक",
      treatmentTitle: "कृषि उपचार योजना",
      tabOrganic: "जैविक और प्राकृतिक उपाय",
      tabChemical: "रासायनिक उपचार",
      tabPreventive: "बचाव के तरीके",
      weatherTitle: "मौसम जोखिम सहसंबंध",
      humidity: "आर्द्रता (नमी) जोखिम",
      temp: "तापमान जोखिम",
      advisory: "कृषि मौसम सलाह"
    },
    mr: {
      scientific: "वैज्ञानिक नाव",
      confidence: "एआय अचूकता",
      severity: "संक्रमणाची तीव्रता",
      low: "कमी नुकसान",
      medium: "मध्यम प्रादुर्भाव",
      high: "गंभीर - त्वरित उपाय करा!",
      symptomsTitle: "रोगाची लक्षणे",
      causesTitle: "मुख्य कारणे",
      treatmentTitle: "पीक उपचार योजना",
      tabOrganic: "सेंद्रिय व जैविक उपाय",
      tabChemical: "रासायनिक फवारणी",
      tabPreventive: "प्रतिबंधात्मक उपाय",
      weatherTitle: "हवामान वाढीचा धोका",
      humidity: "हवेतील ओलसरपणा",
      temp: "तापमान धोका",
      advisory: "हवामान सल्ला"
    }
  };

  const t = labels[language] || labels.en;

  const getSeverityStyles = (lvl: SeverityLevel) => {
    switch (lvl) {
      case "low":
        return {
          bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 dark:text-emerald-400",
          barColor: "bg-emerald-500",
          text: t.low,
          indicatorPos: "left-[15%]"
        };
      case "medium":
        return {
          bg: "bg-amber-500/10 border-amber-500/20 text-amber-500 dark:text-amber-400",
          barColor: "bg-amber-500",
          text: t.medium,
          indicatorPos: "left-[50%]"
        };
      case "high":
        return {
          bg: "bg-rose-500/10 border-rose-500/20 text-rose-500 dark:text-rose-400",
          barColor: "bg-rose-500",
          text: t.high,
          indicatorPos: "left-[85%]"
        };
    }
  };

  const sStyles = getSeverityStyles(diagnosis.severity);

  return (
    <div className="space-y-6">
      {/* Clinician Overview Panel */}
      <div className="glass-panel-2 rounded-[2.5rem] p-6 relative overflow-hidden border border-white/10 shadow-xl">
        <div className="absolute top-0 right-0 w-36 h-36 bg-brand-primary/10 rounded-full blur-3xl" />
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Crop Captured Thumbnail */}
          {diagnosis.fullImageUri && (
            <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-md border border-white/20 flex-shrink-0 relative">
              <img 
                src={diagnosis.fullImageUri} 
                alt="Captured sample" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          )}

          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-primary-container text-brand-primary">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified Diagnosis
            </span>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-tight">
              {diagnosis.diseaseName}
            </h2>
            <p className="text-xs italic text-gray-400 font-mono">
              {t.scientific}: {diagnosis.scientificName}
            </p>
          </div>
        </div>

        {/* Confidence Progress Bar */}
        <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800/40 grid grid-cols-2 gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
              {t.confidence}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-lg font-black text-brand-primary font-mono leading-none">
                {Math.round(diagnosis.confidence * 100)}%
              </span>
              <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-primary transition-all duration-1000" 
                  style={{ width: `${diagnosis.confidence * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
              Scan Date
            </span>
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mt-1">
              {new Date(diagnosis.timestamp).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit"
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Disease Description */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900/30 rounded-2xl border border-gray-100 dark:border-gray-800 flex gap-3 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
        <Info className="w-4 h-4 text-brand-primary flex-shrink-0 mt-0.5" />
        <span>{diagnosis.description}</span>
      </div>

      {/* Visual Severity Gauge */}
      <div className="glass-panel-2 rounded-[2rem] p-5 border border-white/10 shadow-lg space-y-4">
        <div>
          <h3 className="font-bold text-gray-800 dark:text-white text-sm">
            {t.severity}
          </h3>
          <p className="text-xs text-gray-400">Biological visual damage indexing scale</p>
        </div>

        <div className="relative pt-6 pb-2">
          {/* Gauge Bar */}
          <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800 flex overflow-hidden">
            <div className="h-full w-1/3 bg-emerald-500/40" />
            <div className="h-full w-1/3 bg-amber-500/40" />
            <div className="h-full w-1/3 bg-rose-500/40" />
          </div>

          {/* Glowing Indicator pointer */}
          <div 
            className={`absolute top-0 w-4 h-4 rounded-full border-2 border-white shadow-md transition-all duration-1000 -translate-x-1/2 ${sStyles.barColor}`}
            style={{ left: diagnosis.severity === "low" ? "16.66%" : diagnosis.severity === "medium" ? "50%" : "83.33%" }}
          >
            <div className="absolute inset-0 rounded-full animate-ping bg-current opacity-30" />
          </div>

          <div className="flex justify-between text-[10px] font-black tracking-wider text-gray-400 mt-2">
            <span>LOW</span>
            <span>MEDIUM</span>
            <span>HIGH</span>
          </div>
        </div>

        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${sStyles.bg}`}>
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <div className="text-xs font-semibold">
            {sStyles.text}
          </div>
        </div>
      </div>

      {/* Symptoms & Causes Accordion Grid */}
      <div className="space-y-2">
        {/* Symptoms Accordion */}
        <div className="border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden bg-white/40 dark:bg-gray-900/20">
          <button
            onClick={() => setOpenSection(openSection === "symptoms" ? null : "symptoms")}
            className="w-full flex items-center justify-between p-4 text-left font-bold text-sm text-gray-800 dark:text-gray-100 hover:bg-gray-50/50 dark:hover:bg-gray-800/25 transition"
          >
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">🍂</span>
              {t.symptomsTitle}
            </span>
            <ChevronDown className={`w-4 h-4 transition ${openSection === "symptoms" ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence initial={false}>
            {openSection === "symptoms" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <ul className="p-4 pt-0 space-y-2 text-xs text-gray-600 dark:text-gray-300 border-t border-gray-100 dark:border-gray-800/40">
                  {diagnosis.symptoms.map((symptom, idx) => (
                    <li key={idx} className="flex gap-2 items-start pl-1">
                      <span className="text-emerald-500 font-bold mt-0.5">•</span>
                      <span>{symptom}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Causes Accordion */}
        <div className="border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden bg-white/40 dark:bg-gray-900/20">
          <button
            onClick={() => setOpenSection(openSection === "causes" ? null : "causes")}
            className="w-full flex items-center justify-between p-4 text-left font-bold text-sm text-gray-800 dark:text-gray-100 hover:bg-gray-50/50 dark:hover:bg-gray-800/25 transition"
          >
            <span className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">🔍</span>
              {t.causesTitle}
            </span>
            <ChevronDown className={`w-4 h-4 transition ${openSection === "causes" ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence initial={false}>
            {openSection === "causes" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <ul className="p-4 pt-0 space-y-2 text-xs text-gray-600 dark:text-gray-300 border-t border-gray-100 dark:border-gray-800/40">
                  {diagnosis.causes.map((cause, idx) => (
                    <li key={idx} className="flex gap-2 items-start pl-1">
                      <span className="text-indigo-500 font-bold mt-0.5">•</span>
                      <span>{cause}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Holistic Treatment Plans (Parallel Tabs) */}
      <div className="glass-panel-2 rounded-[2rem] p-5 border border-white/10 shadow-lg space-y-4">
        <div>
          <h3 className="font-bold text-gray-800 dark:text-white text-sm">
            {t.treatmentTitle}
          </h3>
          <p className="text-xs text-gray-400">Step-by-step agronomist remediation guidelines</p>
        </div>

        {/* Tab switcher */}
        <div className="grid grid-cols-3 gap-1 bg-gray-100 dark:bg-gray-950 p-1 rounded-2xl text-[10px] font-bold">
          <button
            onClick={() => setActiveTreatmentTab("organic")}
            className={`py-2 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 transition ${
              activeTreatmentTab === "organic"
                ? "bg-white dark:bg-gray-800 text-brand-primary shadow-sm border border-gray-200/50 dark:border-white/5"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            <Leaf className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="hidden sm:inline">Organic</span>
            <span className="sm:hidden">Bio</span>
          </button>

          <button
            onClick={() => setActiveTreatmentTab("chemical")}
            className={`py-2 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 transition ${
              activeTreatmentTab === "chemical"
                ? "bg-white dark:bg-gray-800 text-rose-500 shadow-sm border border-gray-200/50 dark:border-white/5"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="hidden sm:inline">Chemical</span>
            <span className="sm:hidden">Chem</span>
          </button>

          <button
            onClick={() => setActiveTreatmentTab("preventive")}
            className={`py-2 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 transition ${
              activeTreatmentTab === "preventive"
                ? "bg-white dark:bg-gray-800 text-indigo-500 shadow-sm border border-gray-200/50 dark:border-white/5"
                : "text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Prevent</span>
          </button>
        </div>

        {/* Tab display */}
        <div className="p-4 bg-white/50 dark:bg-gray-950/30 rounded-2xl border border-gray-100 dark:border-gray-800/40 min-h-[140px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTreatmentTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-3"
            >
              <h4 className="text-xs font-black uppercase tracking-wider text-gray-400">
                {activeTreatmentTab === "organic" && t.tabOrganic}
                {activeTreatmentTab === "chemical" && t.tabChemical}
                {activeTreatmentTab === "preventive" && t.tabPreventive}
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-700 dark:text-gray-200 leading-relaxed">
                {(diagnosis.treatments[activeTreatmentTab] || []).map((step, idx) => (
                  <li key={idx} className="flex gap-2 items-start">
                    <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                      activeTreatmentTab === "organic" ? "text-emerald-500" :
                      activeTreatmentTab === "chemical" ? "text-rose-500" : "text-indigo-500"
                    }`} />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Real-time Weather Risk Correlation */}
      <div className="glass-panel-2 rounded-[2rem] p-5 border border-white/10 shadow-md space-y-4">
        <div>
          <h3 className="font-bold text-gray-800 dark:text-white text-sm flex items-center gap-2">
            <CloudRain className="w-4 h-4 text-brand-secondary" />
            {t.weatherTitle}
          </h3>
          <p className="text-xs text-gray-400">Correlation with current predictive local forecast</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-4 bg-gray-50 dark:bg-gray-950/30 border border-gray-100 dark:border-gray-800/40 rounded-2xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-gray-400 font-bold uppercase block">{t.humidity}</span>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                {diagnosis.weatherRisk.humidityRisk}
              </span>
            </div>
            <CloudRain className={`w-6 h-6 ${
              diagnosis.weatherRisk.humidityRisk === "high" ? "text-rose-500 animate-bounce" :
              diagnosis.weatherRisk.humidityRisk === "medium" ? "text-amber-500" : "text-emerald-500"
            }`} />
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-950/30 border border-gray-100 dark:border-gray-800/40 rounded-2xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-gray-400 font-bold uppercase block">{t.temp}</span>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                {diagnosis.weatherRisk.tempRisk}
              </span>
            </div>
            <Thermometer className={`w-6 h-6 ${
              diagnosis.weatherRisk.tempRisk === "high" ? "text-rose-500" :
              diagnosis.weatherRisk.tempRisk === "medium" ? "text-amber-500 animate-pulse" : "text-emerald-500"
            }`} />
          </div>
        </div>

        <div className="p-4 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/40 dark:border-amber-900/20 text-xs text-amber-800 dark:text-amber-400 rounded-2xl flex items-start gap-2.5 leading-relaxed">
          <HelpCircle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block mb-0.5">{t.advisory}</span>
            <span>{diagnosis.weatherRisk.advisory}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
