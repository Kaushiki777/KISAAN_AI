/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SeverityLevel = "low" | "medium" | "high";

export interface TreatmentPlan {
  organic: string[];
  chemical: string[];
  preventive: string[];
}

export interface WeatherRiskAnalysis {
  humidityRisk: SeverityLevel;
  tempRisk: SeverityLevel;
  advisory: string;
}

export interface SimilarityMatch {
  id: string;
  imageUri: string;
  title: string;
  scientificName?: string;
  matchScore: number;
}

export interface ChatMessage {
  id: string;
  sender: "farmer" | "ai";
  text: string;
  timestamp: string; // ISO string
}

export interface CropDiagnosis {
  id: string;
  userId: string;
  farmId: string;
  timestamp: string; // ISO string
  cropName: string;
  imageUri: string;
  diseaseName: string;
  scientificName: string;
  confidence: number; // 0.0 to 1.0
  severity: SeverityLevel;
  description: string;
  symptoms: string[];
  causes: string[];
  treatments: TreatmentPlan;
  weatherRisk: WeatherRiskAnalysis;
  similarityMatches: SimilarityMatch[];
  chatHistory: ChatMessage[];
  isCropOrAgriculturalLeaf?: boolean;
  validationError?: string;
  fullImageUri?: string;
}
