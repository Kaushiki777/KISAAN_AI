/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class MarketService {
  static async fetchMarketAnalysis(farmId: string, cropId: string, language: string, bypassCache = false): Promise<any> {
    try {
      const response = await fetch("/api/market-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ farmId, cropId, language, bypassCache })
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.error("MarketService failed:", e);
    }
    return null;
  }
}
