/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeminiService } from "../services/geminiService";

export async function generateRecommendations(farmId: string, language: string): Promise<{ crops: any; irrigation: any }> {
  const crops = await GeminiService.generateCropRecommendations(farmId, language);
  const irrigation = await GeminiService.generateIrrigationAdvice(farmId, language);
  return { crops, irrigation };
}
