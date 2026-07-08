/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class EarthEngineService {
  static async fetchSensorTelemetry(farmId: string): Promise<{ ndvi: number; moisture: number }> {
    try {
      const response = await fetch(`/api/farm-status`);
      if (response.ok) {
        const data = await response.json();
        return {
          ndvi: data.ndviIndex ?? 0.68,
          moisture: data.soilMoisturePct ?? 34
        };
      }
    } catch (e) {
      console.error("EarthEngineService failed:", e);
    }
    return { ndvi: 0.68, moisture: 34 };
  }
}
