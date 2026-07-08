/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFarmContext } from "../context/FarmContext";

export const useEarthEngine = () => {
  const { ndvi, moisture, loadingState } = useFarmContext();
  return {
    ndviIndex: ndvi,
    soilMoisturePct: moisture,
    loading: loadingState.earthEngine
  };
};
