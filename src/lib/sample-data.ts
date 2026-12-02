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

/** Deterministic-but-lively sample tape for demos when no API key is set */
export function buildSampleQuotes(now = new Date()): ScanQuote[] {
  const session = detectUsSession(now);
  const bucket = Math.floor(now.getTime() / 60_000); // refresh flavor each minute

  return UNIVERSE.map((t) => {
    const base = seeded(`${t.symbol}-px`, 2, t.region === "US" ? 420 : 180);
    const regularGain = seeded(`${t.symbol}-rg-${bucket}`, -8, 28) - 6;
    const preGain = seeded(`${t.symbol}-pre-${bucket}`, -5, 22) - 3;
    const ahGain = seeded(`${t.symbol}-ah-${bucket}`, -4, 18) - 2;
    const avgVol = Math.round(seeded(`${t.symbol}-avg`, 1.2e6, 45e6));
    const rel =
      session === "regular"
        ? seeded(`${t.symbol}-rv-${bucket}`, 0.4, 9.5)
        : seeded(`${t.symbol}-rvx-${bucket}`, 0.2, 14);
    const volume = Math.round(avgVol * rel);
    const price =
      base *
      (1 +
        (session === "pre"
          ? preGain
          : session === "after"
            ? regularGain + ahGain
            : regularGain) /
          100);
    const previousClose = base;
    const sessionGainPct =
      session === "pre" ? preGain : session === "after" ? ahGain : regularGain;

    return {
      symbol: t.symbol,
      name: t.name,
      exchange: t.exchange,
      region: t.region,
      currency:
        t.region === "UK"
          ? "GBp"
          : t.region === "JP"
            ? "JPY"
            : t.region === "HK"
              ? "HKD"
              : t.region === "AU"
                ? "AUD"
                : t.region === "CA"
                  ? "CAD"
                  : t.region === "EU"
                    ? t.exchange === "SWX"
                      ? "CHF"
                      : "EUR"
                    : "USD",
      price: Number(price.toFixed(price > 100 ? 2 : 3)),
      previousClose: Number(previousClose.toFixed(2)),
      regularGainPct: Number(regularGain.toFixed(2)),
      preMarketGainPct: Number(preGain.toFixed(2)),
      afterHoursGainPct: Number(ahGain.toFixed(2)),
      sessionGainPct: Number(sessionGainPct.toFixed(2)),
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
