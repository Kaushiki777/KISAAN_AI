/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class FarmSyncOrchestrator {
  private static isSyncing = false;

  static async synchronizeFarmLocation(
    latitude: number,
    longitude: number,
    language: string,
    onSuccess: (data: any) => void,
    onFailure: (error: any) => void
  ): Promise<void> {
    if (this.isSyncing) {
      console.info("Synchronization already in progress. Ignoring duplicate request.");
      return;
    }

    this.isSyncing = true;
    try {
      const response = await fetch("/api/update-location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude, longitude, language })
      });

      if (response.ok) {
        const data = await response.json();
        onSuccess(data);
      } else {
        throw new Error("Orchestrator sync responded with error status");
      }
    } catch (err) {
      onFailure(err);
    } finally {
      this.isSyncing = false;
    }
  }
}
