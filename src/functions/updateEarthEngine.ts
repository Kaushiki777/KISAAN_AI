/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { EarthEngineService } from "../services/earthEngineService";

export async function updateEarthEngine(farmId: string): Promise<{ ndvi: number; moisture: number }> {
  return await EarthEngineService.fetchSensorTelemetry(farmId);
}
