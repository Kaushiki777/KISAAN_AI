/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GovernmentScheme {
  id: string;
  title: string;
  summary: string;
  benefits: string[];
  eligibility: string[];
  documents: string[];
  deadline?: string;
  applicationUrl: string;
  state: string[];
  category: "subsidy" | "insurance" | "loan" | "general" | "irrigation" | "solar";
  imageUrl?: string;
  publishedAt: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: "pib" | "ministry" | "icar" | "general" | "weather" | "policy";
  state: string[];
  language: string;
  crop?: string;
  source: string;
  publishedAt: string;
  priority?: "high" | "normal";
}

export interface MarketPrediction {
  id: string;
  cropId: string;
  cropName: string;
  currentPrice: number;
  expectedTrend: "increase" | "decrease" | "stable";
  confidence: number;
  reasons: string[];
  recommendation: string;
  caveat: string;
  publishedAt: string;
}
