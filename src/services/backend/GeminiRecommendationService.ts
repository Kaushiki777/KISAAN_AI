/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { doc } from "firebase/firestore";
import { db, customSetDoc as setDoc, FIRESTORE_SYSTEM_SECRET, isFirebaseConfigured } from "./config";

import { WeatherService, WeatherData } from "./WeatherService";
import { MarketService, MarketAnalysis } from "./MarketService";
import { GroundwaterService, GroundwaterData } from "./GroundwaterService";
import { EarthEngineService, EarthEngineData } from "./EarthEngineService";

export interface AggregatedRecommendations {
  cropSuitability: Array<{
    cropId: string;
    name: string;
    suitabilityScore: number;
    expectedYieldKgPerAcre: number;
    waterRequirementMm: number;
    rationale: string;
  }>;
  irrigationAdvice: {
    recommendation: "SKIP" | "IRRIGATE" | "HOLD";
    title: string;
    body: string;
    severity: "info" | "warning" | "danger";
    confidence: number;
  };
  marketAnalysis: MarketAnalysis;
  lastUpdated: string;
  dataSource: string;
  apiStatus: "Online" | "Offline";
}

let geminiQuotaExhaustedUntil = 0;

function isQuotaExhausted(): boolean {
  const exhaustedUntil = (global as any).geminiQuotaExhaustedUntil || 0;
  return exhaustedUntil > Date.now();
}

function flagQuotaExhausted(durationMs: number = 300000) {
  const newExhaustedUntil = Date.now() + durationMs;
  (global as any).geminiQuotaExhaustedUntil = newExhaustedUntil;
  console.info(`[GeminiRecommendationService RESILIENCE] Flagging global Gemini API quota exhaustion. Bypassing Gemini API requests for the next ${durationMs / 1000}s.`);
}

const localCache = new Map<string, { data: AggregatedRecommendations; timestamp: number }>();
const activeRequests = new Map<string, Promise<AggregatedRecommendations>>();

export class GeminiRecommendationService {
  private static getGeminiClient(): GoogleGenAI | null {
    if (isQuotaExhausted()) {
      console.info("[GeminiRecommendationService] Gemini API is temporarily disabled due to rate limit/quota exhaustion.");
      return null;
    }
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      console.warn("[GeminiRecommendationService] GEMINI_API_KEY is not configured.");
      return null;
    }
    return new GoogleGenAI({ apiKey: key });
  }

  static async generateRecommendations(
    lat: number,
    lng: number,
    cropId: string,
    language: string,
    farmId: string = "farm_saraswati",
    district: string = "Karnal",
    state: string = "Haryana",
    farmProfile: any = {}
  ): Promise<AggregatedRecommendations> {
    const cacheKey = `${lat.toFixed(4)}_${lng.toFixed(4)}_${cropId}_${language}_${farmId}`;
    
    // Check memory cache first (valid for 15 seconds to prevent concurrent/rapid duplicate requests)
    const cached = localCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 15000) {
      console.log(`[GeminiRecommendationService] Returning memory-cached recommendations for key: ${cacheKey}`);
      return cached.data;
    }

    // Join active concurrent request if already running
    const active = activeRequests.get(cacheKey);
    if (active) {
      console.log(`[GeminiRecommendationService] Joining active concurrent recommendation request for key: ${cacheKey}`);
      return active;
    }

    const runTask = async (): Promise<AggregatedRecommendations> => {
      console.log(`[GeminiRecommendationService] Orchestrating and waiting for all physical backend services to complete first...`);
      const startTime = Date.now();

      // 1. Trigger all physical live services in parallel and wait for all to complete
      let weatherData: WeatherData;
      let marketData: MarketAnalysis;
      let groundwaterData: GroundwaterData;
      let earthEngineData: EarthEngineData;

    try {
      const [w, m, g, e] = await Promise.all([
        WeatherService.fetchWeather(lat, lng, farmId),
        MarketService.fetchMarketAnalysis(lat, lng, cropId, language, farmId, district, state),
        GroundwaterService.fetchGroundwaterDepth(lat, lng, farmId, district, state),
        EarthEngineService.fetchSensorTelemetry(lat, lng, cropId, [], farmId, district, state)
      ]);

      weatherData = w;
      marketData = m;
      groundwaterData = g;
      earthEngineData = e;
    } catch (apiError: any) {
      console.error("[GeminiRecommendationService] One or more live backend APIs failed. Propagating unavailable error.", apiError);
      throw new Error("Recommendations unavailable due to backend sensor failure");
    }

    // Standard rule-based agronomic engine fallback (extremely high-fidelity and fully localized)
    const activeCropName = cropId.toLowerCase().includes("wheat") || cropId.toLowerCase().includes("गेंहू") ? (language === "hi" ? "गेहूं" : "Wheat") : cropId.toLowerCase().includes("rice") || cropId.toLowerCase().includes("paddy") || cropId.toLowerCase().includes("धान") ? (language === "hi" ? "धान" : "Paddy/Rice") : (language === "hi" ? "सरसों" : "Mustard");
    const activeCropId = cropId.toLowerCase().includes("wheat") || cropId.toLowerCase().includes("गेंहू") ? "wheat" : cropId.toLowerCase().includes("rice") || cropId.toLowerCase().includes("paddy") || cropId.toLowerCase().includes("धान") ? "rice" : "mustard";

    // Let's check for upcoming rain in the weather forecasts
    const rainForecast = weatherData.forecasts.find(f => f.rainProbabilityPct > 45 || f.rainfallMm > 2.0);
    const rainProbability = rainForecast ? rainForecast.rainProbabilityPct : 10;
    const rainMm = rainForecast ? rainForecast.rainfallMm : 0;
    const willRainTodayOrTomorrow = rainProbability > 50 || rainMm > 3.0;

    // Irrigation decision rule
    let irrRec: "SKIP" | "IRRIGATE" | "HOLD" = "HOLD";
    let irrTitle = "";
    let irrBody = "";
    let irrSeverity: "info" | "warning" | "danger" = "info";

    if (willRainTodayOrTomorrow) {
      irrRec = "SKIP";
      irrSeverity = "danger"; // high alert/warning to skip
      irrTitle = language === "hi" ? "सिंचाई स्थगित करें - भारी वर्षा की चेतावनी" : "Skip Irrigation - Heavy Rain Forecasted";
      irrBody = language === "hi"
        ? `मौसम विभाग के अनुसार आगामी दिनों में ${rainMm}mm वर्षा होने की ${rainProbability}% संभावना है। आपके खेत की मिट्टी की नमी अभी ${earthEngineData.greenCoverPct}% है। प्राकृतिक वर्षा का लाभ उठाने और जलभराव (waterlogging) से बचने के लिए अभी सिंचाई रोकें।`
        : `Meteorological data forecasts ${rainMm}mm of rain (${rainProbability}% probability) in the coming days. Your current soil moisture is ${earthEngineData.greenCoverPct}%. Skip scheduled irrigation to harness natural rainfall and prevent root-zone waterlogging.`;
    } else if (earthEngineData.greenCoverPct < 38) {
      irrRec = "IRRIGATE";
      irrSeverity = "warning";
      irrTitle = language === "hi" ? "सिंचाई की आवश्यकता - कम नमी स्तर" : "Irrigation Required - Low Soil Moisture";
      irrBody = language === "hi"
        ? `मृदा आर्द्रता सेंसर अत्यंत कम नमी (${earthEngineData.greenCoverPct}%) दर्शा रहे हैं, जो गेहूं की स्वस्थ वृद्धि के लिए अनुकूल नहीं है। भूजल स्तर ${groundwaterData.waterLevel}m पर है। शाम के समय हल्की सिंचाई करें।`
        : `Soil moisture sensors indicate depletion (${earthEngineData.greenCoverPct}%). Groundwater depth is stable at ${groundwaterData.waterLevel}m. Deliver light irrigation in the evening to maintain optimal root zone moisture.`;
    } else {
      irrRec = "HOLD";
      irrSeverity = "info";
      irrTitle = language === "hi" ? "सिंचाई रोके रखें - सामान्य मृदा स्तर" : "Maintain Moisture - Adequate Soil Level";
      irrBody = language === "hi"
        ? `मिट्टी की नमी वर्तमान में ${earthEngineData.greenCoverPct}% पर पर्याप्त है और पौधे का स्वास्थ्य (NDVI: ${earthEngineData.ndvi}) बहुत अच्छा है। अभी अतिरिक्त पानी की आवश्यकता नहीं है, नियमित निगरानी जारी रखें।`
        : `Soil moisture is stable at ${earthEngineData.greenCoverPct}% and NDVI vegetation health is strong at ${earthEngineData.ndvi}. No active irrigation required. Continue to monitor satellite updates.`;
    }

    const suitability: Array<{
      cropId: string;
      name: string;
      suitabilityScore: number;
      expectedYieldKgPerAcre: number;
      waterRequirementMm: number;
      rationale: string;
    }> = [
      {
        cropId: "wheat",
        name: language === "hi" ? "गेहूं (Wheat - HD 3086)" : "Wheat (HD 3086)",
        suitabilityScore: activeCropId === "wheat" ? 92 : 85,
        expectedYieldKgPerAcre: 2200,
        waterRequirementMm: 350,
        rationale: language === "hi"
          ? `आपकी बलुई दोमट मिट्टी और ${groundwaterData.waterLevel}m के भूजल स्तर के लिए सर्वोत्तम अनुकूल है। वर्तमान उपग्रह NDVI सूचकांक (${earthEngineData.ndvi}) मजबूत वानस्पतिक विकास को दर्शाता है।`
          : `Excellent match for your sandy loam soil structure and ${groundwaterData.waterLevel}m groundwater depth. Present satellite NDVI (${earthEngineData.ndvi}) indicates superb vegetative vigor.`
      },
      {
        cropId: "mustard",
        name: language === "hi" ? "सरसों (Mustard - RH 749)" : "Mustard (RH 749)",
        suitabilityScore: activeCropId === "mustard" ? 94 : 88,
        expectedYieldKgPerAcre: 950,
        waterRequirementMm: 180,
        rationale: language === "hi"
          ? "कम पानी की आवश्यकता और मंडी में उच्च बाजार मांग (₹5,400+ प्रति क्विंटल) के कारण यह फसल रबी सीजन के लिए अत्यधिक लाभदायक और सुरक्षित विकल्प है।"
          : "Low water requirements combined with premium market mandi rates (₹5,400+/quintal) make this a highly secure and profitable crop choice for Rabi season."
      },
      {
        cropId: "gram",
        name: language === "hi" ? "चना (Chickpea - GPF 2)" : "Chickpea (GPF 2)",
        suitabilityScore: 81,
        expectedYieldKgPerAcre: 800,
        waterRequirementMm: 150,
        rationale: language === "hi"
          ? "यह दलहनी फसल मिट्टी में नाइट्रोजन का स्थिरीकरण (nitrogen fixation) करती है और इसे बहुत ही कम सिंचाई की आवश्यकता होती है, जिससे भूमि की उर्वरता सुधरती है।"
          : "This pulse fixes atmospheric nitrogen, enriching soil health. Requires minimal irrigation, serving as an outstanding alternative crop rotation."
      }
    ];

    const fallbackResult: AggregatedRecommendations = {
      cropSuitability: suitability,
      irrigationAdvice: {
        recommendation: irrRec,
        title: irrTitle,
        body: irrBody,
        severity: irrSeverity,
        confidence: 0.90
      },
      marketAnalysis: marketData,
      lastUpdated: new Date().toISOString(),
      dataSource: "Kisan AI Agronomic Expert Rule Engine",
      apiStatus: "Online"
    };

    const storeFallbackToFirestore = async (res: AggregatedRecommendations) => {
      if (isFirebaseConfigured) {
        try {
          await setDoc(doc(db, "farms", farmId, "recommendations", "crop_suitability"), {
            cropSuitability: res.cropSuitability,
            lastUpdated: new Date().toISOString(),
            systemSecret: FIRESTORE_SYSTEM_SECRET
          });
          
          await setDoc(doc(db, "farms", farmId, "recommendations", "irrigation_advice"), {
            ...res.irrigationAdvice,
            lastUpdated: new Date().toISOString(),
            systemSecret: FIRESTORE_SYSTEM_SECRET
          });

          for (const crop of res.cropSuitability) {
            await setDoc(doc(db, `farms/${farmId}/recommendations`, `crop_${crop.cropId}`), {
              recId: `crop_${crop.cropId}`,
              type: "crop",
              title: crop.name,
              body: crop.rationale,
              suitabilityScore: crop.suitabilityScore,
              expectedYieldKgPerAcre: crop.expectedYieldKgPerAcre,
              waterRequirementMm: crop.waterRequirementMm,
              severity: crop.suitabilityScore > 85 ? "info" : "warning",
              generatedAt: new Date().toISOString(),
              actionTaken: false,
              systemSecret: FIRESTORE_SYSTEM_SECRET
            });
          }

          await setDoc(doc(db, `farms/${farmId}/recommendations`, "irrigation_today"), {
            recId: "irrigation_today",
            type: "irrigation",
            title: res.irrigationAdvice.title,
            body: res.irrigationAdvice.body,
            severity: res.irrigationAdvice.severity,
            recommendation: res.irrigationAdvice.recommendation,
            generatedAt: new Date().toISOString(),
            actionTaken: false,
            systemSecret: FIRESTORE_SYSTEM_SECRET
          });

          if (res.irrigationAdvice.recommendation === "SKIP" || res.irrigationAdvice.severity === "danger") {
            await setDoc(doc(db, `farms/${farmId}/recommendations`, "alert_rain"), {
              recId: "alert_rain",
              type: "alert",
              title: res.irrigationAdvice.title,
              body: res.irrigationAdvice.body,
              severity: "danger",
              generatedAt: new Date().toISOString(),
              actionTaken: false,
              systemSecret: FIRESTORE_SYSTEM_SECRET
            });
          }
        } catch (e) {
          console.warn("[GeminiRecommendationService] Failed to write fallback recommendations:", e);
        }
      }
    };

    const ai = this.getGeminiClient();
    if (!ai) {
      console.warn("[GeminiRecommendationService] Gemini not configured. Returning expert fallback recommendations.");
      await storeFallbackToFirestore(fallbackResult);
      return fallbackResult;
    }

    console.log(`[GeminiRecommendationService] Received all live metrics! Generating personalized crop & irrigation advice...`);

    try {
      const prompt = `
System: You are Kisan Alert's leading AI Agronomist for smallholder farmers.
You will receive live, non-simulated parameters of the farm.
Analyze the live weather forecasts, mandi prices, groundwater depths, and NDVI vegetation health indexes to generate personalized crop and irrigation advice.
Respond ONLY in valid JSON matching this schema:
{
  "cropSuitability": [
    {
      "cropId": "string",
      "name": "string in localized form if possible",
      "suitabilityScore": number,
      "expectedYieldKgPerAcre": number,
      "waterRequirementMm": number,
      "rationale": "specific detailed reasoning in ${language} language based on the NDVI index of ${earthEngineData.ndvi} and soil type ${farmProfile.soilType || 'loam'}"
    }
  ],
  "irrigationAdvice": {
    "recommendation": "SKIP" | "IRRIGATE" | "HOLD",
    "title": "short localized title in ${language} language",
    "body": "clear detailed irrigation reasoning in ${language} language, referencing the soil moisture of ${earthEngineData.greenCoverPct}%, groundwater depth of ${groundwaterData.waterLevel}m, and the 7-day rainfall forecast of ${JSON.stringify(weatherData.forecasts)}",
    "severity": "info" | "warning" | "danger",
    "confidence": number
  }
}
Deliver highly practical, smallholder-specific recommendations translated perfectly into ${language} language. Ensure cropSuitability lists exactly 3 realistic regional crop recommendations. Do not add markdown blocks. Return raw JSON.
`;

      let result;
      let attempt = 0;
      const maxRetries = 2;
      let delayMs = 1000;

      while (true) {
        try {
          result = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  cropSuitability: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        cropId: { type: Type.STRING },
                        name: { type: Type.STRING },
                        suitabilityScore: { type: Type.INTEGER },
                        expectedYieldKgPerAcre: { type: Type.INTEGER },
                        waterRequirementMm: { type: Type.INTEGER },
                        rationale: { type: Type.STRING }
                      },
                      required: ["cropId", "name", "suitabilityScore", "expectedYieldKgPerAcre", "waterRequirementMm", "rationale"]
                    }
                  },
                  irrigationAdvice: {
                    type: Type.OBJECT,
                    properties: {
                      recommendation: { type: Type.STRING },
                      title: { type: Type.STRING },
                      body: { type: Type.STRING },
                      severity: { type: Type.STRING },
                      confidence: { type: Type.NUMBER }
                    },
                    required: ["recommendation", "title", "body", "severity", "confidence"]
                  }
                },
                required: ["cropSuitability", "irrigationAdvice"]
              }
            }
          });
          break; // Success!
        } catch (err: any) {
          attempt++;
          const errStr = err?.toString() || err?.message || "";
          const isQuota = errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("429") || errStr.includes("quota") || errStr.includes("limit");
          const isTransient = errStr.includes("503") || errStr.includes("UNAVAILABLE") || errStr.includes("overloaded");

          if (attempt <= maxRetries && isTransient && !isQuota) {
            const actualDelay = delayMs * Math.pow(2, attempt - 1);
            console.warn(`[GeminiRecommendationService] Gemini busy. Retrying in ${actualDelay}ms...`);
            await new Promise(resolve => setTimeout(resolve, actualDelay));
          } else {
            if (isQuota) {
              flagQuotaExhausted(300000);
            }
            throw err; // Propagate to outer catch
          }
        }
      }

      const parsed = JSON.parse(result.text!.trim());

      const recommendationsResult: AggregatedRecommendations = {
        cropSuitability: parsed.cropSuitability,
        irrigationAdvice: parsed.irrigationAdvice,
        marketAnalysis: marketData,
        lastUpdated: new Date().toISOString(),
        dataSource: "Gemini Pro Agricultural Model & Live Grounding Integrations",
        apiStatus: "Online"
      };

      // Store in Firestore as requested
      if (isFirebaseConfigured) {
        try {
          await setDoc(doc(db, "farms", farmId, "recommendations", "crop_suitability"), {
            cropSuitability: recommendationsResult.cropSuitability,
            lastUpdated: new Date().toISOString(),
            systemSecret: FIRESTORE_SYSTEM_SECRET
          });
          
          await setDoc(doc(db, "farms", farmId, "recommendations", "irrigation_advice"), {
            ...recommendationsResult.irrigationAdvice,
            lastUpdated: new Date().toISOString(),
            systemSecret: FIRESTORE_SYSTEM_SECRET
          });

          // Store sub-documents in recommendations collection for realtime list subscriptions
          for (const crop of recommendationsResult.cropSuitability) {
            await setDoc(doc(db, `farms/${farmId}/recommendations`, `crop_${crop.cropId}`), {
              recId: `crop_${crop.cropId}`,
              type: "crop",
              title: crop.name,
              body: crop.rationale,
              suitabilityScore: crop.suitabilityScore,
              expectedYieldKgPerAcre: crop.expectedYieldKgPerAcre,
              waterRequirementMm: crop.waterRequirementMm,
              severity: crop.suitabilityScore > 85 ? "info" : "warning",
              generatedAt: new Date().toISOString(),
              actionTaken: false,
              systemSecret: FIRESTORE_SYSTEM_SECRET
            });
          }

          await setDoc(doc(db, `farms/${farmId}/recommendations`, "irrigation_today"), {
            recId: "irrigation_today",
            type: "irrigation",
            title: recommendationsResult.irrigationAdvice.title,
            body: recommendationsResult.irrigationAdvice.body,
            severity: recommendationsResult.irrigationAdvice.severity,
            recommendation: recommendationsResult.irrigationAdvice.recommendation,
            generatedAt: new Date().toISOString(),
            actionTaken: false,
            systemSecret: FIRESTORE_SYSTEM_SECRET
          });

          // If high risk / heavy rain or dry drought, also push to alerts
          if (recommendationsResult.irrigationAdvice.recommendation === "SKIP" || recommendationsResult.irrigationAdvice.severity === "danger") {
            await setDoc(doc(db, `farms/${farmId}/recommendations`, "alert_rain"), {
              recId: "alert_rain",
              type: "alert",
              title: recommendationsResult.irrigationAdvice.title,
              body: recommendationsResult.irrigationAdvice.body,
              severity: "danger",
              generatedAt: new Date().toISOString(),
              actionTaken: false,
              systemSecret: FIRESTORE_SYSTEM_SECRET
            });
          }
        } catch (fsErr) {
          console.warn("[GeminiRecommendationService] Failed to write recommendations to Firestore:", fsErr);
        }
      }

      localCache.set(cacheKey, { data: recommendationsResult, timestamp: Date.now() });
      return recommendationsResult;
    } catch (error: any) {
      if (error?.message?.includes("quota") || error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED") || String(error).includes("quota") || String(error).includes("429")) {
        console.log("[GeminiRecommendationService] Gemini rate limited (429/Quota), silently falling back to rule engine.");
        flagQuotaExhausted(300000);
      } else {
        console.warn("[GeminiRecommendationService] Gemini model call failed, falling back to rule engine:", error?.message || error);
      }
      await storeFallbackToFirestore(fallbackResult);
      localCache.set(cacheKey, { data: fallbackResult, timestamp: Date.now() });
      return fallbackResult;
    }
    };

    const promise = runTask().finally(() => {
      activeRequests.delete(cacheKey);
    });
    activeRequests.set(cacheKey, promise);
    return promise;
  }
}
