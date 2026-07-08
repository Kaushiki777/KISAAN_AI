/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFarmContext } from "../context/FarmContext";

export const useGroundwater = () => {
  const { groundwater, loadingState } = useFarmContext();
  return {
    groundwaterDepth: groundwater,
    loading: loadingState.groundwater
  };
};
