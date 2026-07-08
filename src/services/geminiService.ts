/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class GeminiService {
  static async generateCropRecommendations(farmId: string, language: string): Promise<any> {
    try {
      const response = await fetch("/api/crop-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farmId, language })
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.error("GeminiService crop recommendations failed:", e);
    }
    return null;
  }

  static async generateIrrigationAdvice(farmId: string, language: string): Promise<any> {
    try {
      const response = await fetch("/api/irrigation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farmId, language })
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.error("GeminiService irrigation advice failed:", e);
    }
    return null;
  }
}
