/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MarketService } from "../services/marketService";

export async function updateMarket(farmId: string, cropId: string, language: string): Promise<any> {
  return await MarketService.fetchMarketAnalysis(farmId, cropId, language);
}
