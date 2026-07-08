/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useFarmContext } from "../context/FarmContext";

export const useMarket = () => {
  const { marketPrices, marketRec, loadingState } = useFarmContext();
  return {
    marketPrices,
    marketRec,
    loading: loadingState.market
  };
};
