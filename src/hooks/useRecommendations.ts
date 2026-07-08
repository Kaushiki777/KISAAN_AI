/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFarmContext } from "../context/FarmContext";

export const useRecommendations = () => {
  const { recommendations, loadingState } = useFarmContext();
  return {
    recommendations,
    loading: loadingState.recommendations
  };
};
