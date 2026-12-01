// Prices come straight from js/data.js — the same definitions the booking
// screen displays — so what the customer sees and what Stripe charges can't
// drift apart. Totals are still recomputed here from option keys rather than
// trusting any amount sent by the client.
import { EXTRA_OPTIONS, EXTEND_OPTION_KEY, PHOTOGRAPHER_PAYOUT_RATE, photographerPayoutFor } from '../../js/data.js';

export { EXTRA_OPTIONS, PHOTOGRAPHER_PAYOUT_RATE, photographerPayoutFor };

// keys：個数のないオプション（撮影延長のような perUnit のものは keys に入れても数えない）。
// extendCount：撮影延長の個数（呼び出し側で 0〜EXTEND_MAX_COUNT に確かめておく）。
export function optionsTotalFor(keys, extendCount = 0) {
  const selected = new Set(keys || []);
  const flat = EXTRA_OPTIONS.filter((o) => !o.perUnit && selected.has(o.key)).reduce((sum, o) => sum + o.price, 0);
  const extend = EXTRA_OPTIONS.find((o) => o.key === EXTEND_OPTION_KEY);
  return flat + (extend ? extend.price * extendCount : 0);
}
