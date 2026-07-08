/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFarmContext } from "../context/FarmContext";

export const useFarm = () => {
  const { farm, loadingState, updateLocation, syncStatus, refreshData } = useFarmContext();
  return {
    farm,
    loading: loadingState.weather || loadingState.earthEngine,
    updateLocation,
    syncStatus,
    refreshData
  };
};
