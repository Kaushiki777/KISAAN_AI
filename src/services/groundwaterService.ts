/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class GroundwaterService {
  static async fetchGroundwaterDepth(farmId: string): Promise<number> {
    try {
      const response = await fetch(`/api/farm-status`);
      if (response.ok) {
        const data = await response.json();
        return data.groundwaterDepthM ?? 14.5;
      }
    } catch (e) {
      console.error("GroundwaterService failed:", e);
    }
    return 14.5;
  }
}
