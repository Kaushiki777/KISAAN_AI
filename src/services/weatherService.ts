/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class WeatherService {
  static async fetchWeather(latitude: number, longitude: number): Promise<any[]> {
    try {
      const response = await fetch(`/api/farm-status`);
      if (response.ok) {
        const data = await response.json();
        return data.forecasts || [];
      }
    } catch (e) {
      console.error("WeatherService failed:", e);
    }
    return [];
  }
}
