/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface UserProfile {
  uid: string;
  phoneNumber: string;
  displayName: string;
  preferredLanguage: "hi" | "mr" | "te" | "ta" | "bn" | "gu" | "pa" | "en";
  createdAt: string; // ISO string for portability
  farms: string[];   // farmId references
  fcmTokens: string[];
  notificationPrefs: {
    rainfallAlerts: boolean;
    marketAlerts: boolean;
    irrigationReminders: boolean;
  };
  unitsPreference: "acres" | "hectares";
}

export interface Farm {
  farmId: string;
  ownerUid: string;
  name: string;
  location: LatLng;
  boundaryPolygon: LatLng[];
  sizeAcres: number;
  soilType: string;
  currentCrop: string | null;
  cropHistory: { crop: string; season: string; year: number }[];
  createdAt: string; // ISO string
}

export interface SensorReading {
  readingId?: string;
  timestamp: string; // ISO string
  soilMoisturePct: number;
  ndviIndex: number | null; // -1 to 1, null if stale
  groundwaterDepthM: number;
  source: "earth_engine" | "cgwb" | "iot_sensor" | "earth_engine_stale" | "smap_satellite";
}

export interface WeatherForecast {
  date: string; // "YYYY-MM-DD"
  rainProbabilityPct: number;
  rainfallMm: number;
  tempMinC: number;
  tempMaxC: number;
  fetchedAt: string; // ISO string
  source: "openweather" | "imd";
}

export interface Recommendation {
  recId: string;
  type: "irrigation" | "crop" | "market" | "alert";
  generatedAt: string; // ISO string
  geminiModel: "gemini-2.5-pro" | "gemini-2.5-flash" | "gemini-3.5-flash";
  title: string;
  body: string;
  severity: "info" | "warning" | "danger";
  actionTaken: boolean;
  actionTakenAt: string | null; // ISO string
  sourceDataRefs: string[]; // references
  confidence?: number;
}

export interface MarketPrice {
  mandiId: string;
  mandiName: string;
  cropId: string;
  cropName: string;
  date: string; // "YYYY-MM-DD"
  modalPriceRs: number;
  minPriceRs: number;
  maxPriceRs: number;
  distanceFromFarmKm: number | null;
}

export interface CropReference {
  cropId: string;
  name: {
    en: string;
    hi: string;
    mr: string;
    te: string;
    ta: string;
    bn: string;
    gu: string;
    pa: string;
  };
  iconUrl: string;
  waterRequirementMmPerSeason: number;
  suitableSoilTypes: string[];
  growingSeasons: ("kharif" | "rabi" | "zaid")[];
}

export interface VoiceTurn {
  role: "farmer" | "gemini";
  text: string;
  language: string;
  audioUrl: string | null;
  timestamp: string; // ISO string
}

export interface VoiceSession {
  sessionId: string;
  userId: string;
  farmId: string;
  startedAt: string; // ISO string
  turns: VoiceTurn[];
}
