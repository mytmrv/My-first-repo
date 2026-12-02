import { detectUsSession } from "./session";
import type { ScanQuote } from "./types";
import { UNIVERSE } from "./universe";

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function seeded(seed: string, min: number, max: number): number {
  return min + hash(seed) * (max - min);
}

/** Forced demo movers so filters/alerts always have something interesting to show */
const DEMO_BIAS: Record<
  string,
  { regular: number; pre: number; ah: number; rel: number; price: number }
> = {
  SMCI: { regular: 12.4, pre: 6.2, ah: 3.1, rel: 4.8, price: 48 },
  UPST: { regular: 9.7, pre: 11.2, ah: 2.4, rel: 5.6, price: 42 },
  ASTS: { regular: 8.1, pre: 14.5, ah: 4.2, rel: 7.1, price: 18 },
  IONQ: { regular: 7.3, pre: 5.4, ah: 9.8, rel: 3.9, price: 22 },
  SOUN: { regular: 15.2, pre: 8.6, ah: 3.3, rel: 6.4, price: 9.4 },
  BBAI: { regular: 11.8, pre: 4.1, ah: 12.6, rel: 8.2, price: 3.8 },
  MARA: { regular: 6.5, pre: 9.1, ah: 1.8, rel: 3.2, price: 17 },
  "1810.HK": { regular: 5.4, pre: 2.1, ah: 1.2, rel: 2.8, price: 18 },
  "9626.HK": { regular: 9.8, pre: 6.4, ah: 3.2, rel: 4.1, price: 120 },
  "9868.HK": { regular: 7.2, pre: 4.8, ah: 2.6, rel: 3.4, price: 48 },
  "2259.HK": { regular: 11.4, pre: 8.2, ah: 3.7, rel: 5.2, price: 22 },
  "4385.T": { regular: 9.1, pre: 6.7, ah: 2.8, rel: 4.4, price: 2100 },
  "7203.T": { regular: 3.2, pre: 1.4, ah: 0.8, rel: 1.9, price: 3120 },
  "9984.T": { regular: 8.6, pre: 5.1, ah: 2.9, rel: 3.7, price: 9200 },
  "SAP.DE": { regular: 4.6, pre: 2.7, ah: 1.1, rel: 2.4, price: 210 },
  "BMW.DE": { regular: 6.3, pre: 3.8, ah: 1.9, rel: 2.9, price: 88 },
  "SHEL.L": { regular: 2.8, pre: 1.6, ah: 0.7, rel: 1.7, price: 2680 },
  "VOD.L": { regular: 4.9, pre: 2.2, ah: 1.4, rel: 2.3, price: 74 },
  "SHOP.TO": { regular: 6.9, pre: 3.5, ah: 2.2, rel: 3.1, price: 118 },
  "CNQ.TO": { regular: 5.5, pre: 2.8, ah: 1.6, rel: 2.5, price: 46 },
  "BHP.AX": { regular: 3.7, pre: 1.9, ah: 0.9, rel: 2.1, price: 42 },
  "CSL.AX": { regular: 4.4, pre: 2.5, ah: 1.3, rel: 2.2, price: 280 },
  "ASML.AS": { regular: 5.1, pre: 2.4, ah: 1.5, rel: 2.6, price: 690 },
  OPEN: { regular: 18.4, pre: 12.1, ah: 5.5, rel: 9.4, price: 2.1 },
  GME: { regular: 10.2, pre: 7.8, ah: 4.4, rel: 5.1, price: 28 },
};

function currencyFor(region: string, exchange: string): string {
  if (region === "UK") return "GBp";
  if (region === "JP") return "JPY";
  if (region === "HK") return "HKD";
  if (region === "AU") return "AUD";
  if (region === "CA") return "CAD";
  if (region === "EU") return exchange === "SWX" ? "CHF" : "EUR";
  return "USD";
}

/** Deterministic-but-lively sample tape for demos when no API key is set */
export function buildSampleQuotes(now = new Date()): ScanQuote[] {
  const session = detectUsSession(now);
  const bucket = Math.floor(now.getTime() / 60_000);

  return UNIVERSE.map((t) => {
    const bias = DEMO_BIAS[t.symbol];
    const jitter = (seeded(`${t.symbol}-j-${bucket}`, -0.35, 0.35));
    const base =
      bias?.price ??
      seeded(`${t.symbol}-px`, 2, t.region === "US" ? 420 : 180);

    const regularGain = bias
      ? bias.regular + jitter
      : seeded(`${t.symbol}-rg-${bucket}`, -6, 8) - 2;
    const preGain = bias
      ? bias.pre + jitter * 0.8
      : seeded(`${t.symbol}-pre-${bucket}`, -4, 6) - 1;
    const ahGain = bias
      ? bias.ah + jitter * 0.6
      : seeded(`${t.symbol}-ah-${bucket}`, -3, 5) - 1;

    const avgVol = Math.round(seeded(`${t.symbol}-avg`, 1.2e6, 45e6));
    const rel = bias
      ? Math.max(0.2, bias.rel + jitter * 0.4)
      : session === "regular"
        ? seeded(`${t.symbol}-rv-${bucket}`, 0.4, 2.8)
        : seeded(`${t.symbol}-rvx-${bucket}`, 0.2, 2.2);
    const volume = Math.round(avgVol * rel);

    const activeGain =
      session === "pre" ? preGain : session === "after" ? ahGain : regularGain;
    const price = base * (1 + activeGain / 100);
    const previousClose = base;

    return {
      symbol: t.symbol,
      name: t.name,
      exchange: t.exchange,
      region: t.region,
      currency: currencyFor(t.region, t.exchange),
      price: Number(price.toFixed(price > 100 ? 2 : 3)),
      previousClose: Number(previousClose.toFixed(2)),
      regularGainPct: Number(regularGain.toFixed(2)),
      preMarketGainPct: Number(preGain.toFixed(2)),
      afterHoursGainPct: Number(ahGain.toFixed(2)),
      sessionGainPct: Number(activeGain.toFixed(2)),
      activeSession: session,
      volume,
      avgVolume: avgVol,
      relativeVolume: Number(rel.toFixed(2)),
      floatShares: Math.round(t.floatMillionsHint * 1_000_000),
      floatMillions: t.floatMillionsHint,
      marketCap: Math.round(price * t.floatMillionsHint * 1_000_000),
      updatedAt: now.toISOString(),
    };
  });
}
