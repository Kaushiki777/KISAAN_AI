/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CropDiagnosis } from "../../types/disease";
import { History, Calendar, Heart, ShieldCheck, ChevronRight, CheckCircle2 } from "lucide-react";

interface ScanHistoryProps {
  historyList: CropDiagnosis[];
  onSelect: (diagnosis: CropDiagnosis) => void;
  language: string;
}

export const ScanHistory: React.FC<ScanHistoryProps> = ({ historyList, onSelect, language }) => {
  const labels: Record<string, any> = {
    en: {
      title: "Previous Scans",
      subtitle: "Historical clinical logs of crop leaf analyses",
      emptyState: "No scans found",
      emptyDesc: "Scan a crop leaf above to register a clinical health diagnostic log.",
      btnReload: "Open Record"
    },
    hi: {
      title: "पिछले स्कैन रिकॉर्ड",
      subtitle: "फसल स्वास्थ्य निदान का इतिहास और रिपोर्ट",
      emptyState: "कोई रिकॉर्ड नहीं मिला",
      emptyDesc: "ऊपर दी गई विधि से एक पत्ती स्कैन करें ताकि स्वास्थ्य रिपोर्ट यहाँ सहेजी जा सके।",
      btnReload: "रिपोर्ट देखें"
    },
    mr: {
      title: "मागील स्कॅन्स",
      subtitle: "रोगाचे जुने रेकॉर्ड्स आणि इतिहास",
      emptyState: "मागील रेकॉर्ड आढळले नाही",
      emptyDesc: "नवीन पान स्कॅन करून रोग निदान इतिहास सुरू करा.",
      btnReload: "रेकॉर्ड उघडा"
    }
  };

  const t = labels[language] || labels.en;

  if (historyList.length === 0) {
    return (
      <div className="glass-panel-2 rounded-[2rem] p-8 border border-white/10 text-center space-y-3 shadow-md max-w-xl mx-auto">
        <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-950 flex items-center justify-center text-gray-300 dark:text-gray-700 mx-auto">
          <History className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-gray-700 dark:text-gray-300 text-sm">
          {t.emptyState}
        </h4>
        <p className="text-xs text-gray-400 max-w-xs mx-auto leading-relaxed">
          {t.emptyDesc}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-xl bg-brand-primary/10 text-brand-primary">
          <History className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-gray-800 dark:text-white text-sm">
            {t.title}
          </h3>
          <p className="text-xs text-gray-400">{t.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {historyList.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelect(item)}
            className="glass-panel-2 rounded-[2rem] p-4 border border-white/5 hover:border-brand-primary cursor-pointer group flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition duration-200"
          >
            <div className="flex items-center gap-3 min-w-0">
              {/* Thumbnail */}
              {item.fullImageUri ? (
                <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 relative border border-white/10">
                  <img
                    src={item.fullImageUri}
                    alt={item.diseaseName}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-gray-400 flex-shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
              )}

              {/* Meta */}
              <div className="min-w-0 space-y-1">
                <h4 className="font-black text-xs text-gray-800 dark:text-gray-100 truncate">
                  {item.diseaseName}
                </h4>
                <p className="text-[10px] text-gray-400 font-medium capitalize flex items-center gap-1">
                  <span>{item.cropName}</span>
                  <span>•</span>
                  <span>{Math.round(item.confidence * 100)}% accuracy</span>
                </p>
                <p className="text-[9px] text-gray-400 flex items-center gap-1 font-mono">
                  <Calendar className="w-3 h-3 text-brand-primary" />
                  <span>{new Date(item.timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                </p>
              </div>
            </div>

            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-brand-primary group-hover:translate-x-0.5 transition flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
};
