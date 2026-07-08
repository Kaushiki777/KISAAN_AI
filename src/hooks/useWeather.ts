/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFarmContext } from "../context/FarmContext";

export const useWeather = () => {
  const { weather, currentWeather, loadingState } = useFarmContext();
  return {
    forecasts: weather,
    currentWeather,
    loading: loadingState.weather
  };
};
