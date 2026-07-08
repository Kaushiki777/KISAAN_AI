/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFarmContext } from "../context/FarmContext";

export const useAlerts = () => {
  const { alerts, loadingState } = useFarmContext();
  return {
    alerts,
    loading: loadingState.alerts
  };
};
