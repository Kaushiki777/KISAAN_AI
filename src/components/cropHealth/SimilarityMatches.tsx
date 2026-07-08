/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { SimilarityMatch } from "../../types/disease";
import { Layers, CheckCircle } from "lucide-react";

interface SimilarityMatchesProps {
  matches: SimilarityMatch[];
  language: string;
}

export const SimilarityMatches: React.FC<SimilarityMatchesProps> = ({ matches, language }) => {
  const labels: Record<string, any> = {
    en: {
      title: "Visual Reference Matches",
      subtitle: "Google Lens similarity contrast comparisons",
      matchScore: "Lens Match"
    },
    hi: {
      title: "दृश्य तुलना संदर्भ",
      subtitle: "गूगल लेंस-शैली रोग मिलान तुलनाएं",
      matchScore: "मैच स्कोर"
    },
    mr: {
      title: "दृष्य संदर्भ साम्य",
      subtitle: "गुगल लेन्स संदर्भ चित्रे",
      matchScore: "साम्यता"
    }
  };

  const t = labels[language] || labels.en;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="p-2 rounded-xl bg-brand-primary/10 text-brand-primary">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-gray-800 dark:text-white text-sm">
            {t.title}
          </h3>
          <p className="text-xs text-gray-400">{t.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {matches.map((match) => (
          <div 
            key={match.id}
            className="group relative overflow-hidden rounded-3xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800/60 shadow-md hover:border-brand-primary/40 transition flex flex-col"
          >
            {/* Image */}
            <div className="aspect-[4/3] w-full relative overflow-hidden bg-gray-200 dark:bg-gray-900">
              <img 
                src={match.imageUri} 
                alt={match.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                referrerPolicy="no-referrer"
              />
              {/* Score Overlay */}
              <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg text-[9px] font-black text-brand-primary tracking-wider flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                <span>{Math.round(match.matchScore * 100)}% {t.matchScore}</span>
              </div>
            </div>

            {/* Label details */}
            <div className="p-3 flex-1 flex flex-col justify-between space-y-1">
              <h4 className="font-bold text-[11px] text-gray-800 dark:text-gray-200 leading-snug line-clamp-2">
                {match.title}
              </h4>
              {match.scientificName && (
                <p className="text-[10px] text-gray-400 italic font-mono leading-none">
                  {match.scientificName}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
