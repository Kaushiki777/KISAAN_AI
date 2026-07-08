/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GroundwaterService } from "../services/groundwaterService";

export async function updateGroundwater(farmId: string): Promise<number> {
  return await GroundwaterService.fetchGroundwaterDepth(farmId);
}
