/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WeatherService } from "../services/weatherService";

export async function updateWeather(latitude: number, longitude: number): Promise<any[]> {
  return await WeatherService.fetchWeather(latitude, longitude);
}
