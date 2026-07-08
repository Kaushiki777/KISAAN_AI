/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FarmSyncOrchestrator } from "../services/farmSyncOrchestrator";

export async function syncFarm(
  latitude: number,
  longitude: number,
  language: string,
  onSuccess: (data: any) => void,
  onFailure: (err: any) => void
): Promise<void> {
  await FarmSyncOrchestrator.synchronizeFarmLocation(latitude, longitude, language, onSuccess, onFailure);
}
