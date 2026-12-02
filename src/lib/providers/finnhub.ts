import { detectUsSession } from "../session";
import type { ScanQuote } from "../types";
import { UNIVERSE, type UniverseTicker } from "../universe";

interface FinnhubQuote {
  c: number;
  d: number;
  dp: number;
  h: number;
  l: number;
  o: number;
  pc: number;
  t: number;
}

interface FinnhubMetric {
  metric?: {
    floatSharesOutstanding?: number;
    marketCapitalization?: number;
    "10DayAverageTradingVolume"?: number;
    "3MonthAverageTradingVolume"?: number;
  };
}

function finnhubSymbol(ticker: UniverseTicker): string {
  // Finnhub uses exchange suffixes differently; US symbols are bare.
  if (ticker.region === "US") return ticker.symbol;
  // Best-effort mapping for international
  if (ticker.symbol.endsWith(".L")) return `${ticker.symbol.replace(".L", "")}.L`;
  if (ticker.symbol.endsWith(".DE")) return `${ticker.symbol.replace(".DE", "")}.DE`;
  if (ticker.symbol.endsWith(".PA")) return `${ticker.symbol.replace(".PA", "")}.PA`;
  if (ticker.symbol.endsWith(".AS")) return `${ticker.symbol.replace(".AS", "")}.AS`;
  if (ticker.symbol.endsWith(".SW")) return `${ticker.symbol.replace(".SW", "")}.SW`;
  if (ticker.symbol.endsWith(".T")) return ticker.symbol;
  if (ticker.symbol.endsWith(".HK")) return ticker.symbol;
  if (ticker.symbol.endsWith(".AX")) return ticker.symbol;
  if (ticker.symbol.endsWith(".TO")) return ticker.symbol;
  return ticker.symbol;
}

async function getQuote(symbol: string, apiKey: string): Promise<FinnhubQuote | null> {
  const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) return null;
  const data = (await res.json()) as FinnhubQuote;
  if (!data || !data.c || data.c === 0) return null;
  return data;
}

async function getMetric(symbol: string, apiKey: string): Promise<FinnhubMetric["metric"] | null> {
  const url = `https://finnhub.io/api/v1/stock/metric?symbol=${encodeURIComponent(symbol)}&metric=all&token=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) return null;
  const data = (await res.json()) as FinnhubMetric;
  return data.metric ?? null;
}

/**
 * Finnhub free tier: solid quotes + float metrics.
 * Extended-hours % is not split on the free quote endpoint — we mirror
 * regular % into the active session field and leave pre/AH null when unknown.
 */
export async function scanWithFinnhub(apiKey: string): Promise<{
  quotes: ScanQuote[];
  message?: string;
}> {
  const now = new Date();
  const session = detectUsSession(now);
  const limit = Number(process.env.SCAN_SYMBOL_LIMIT || "40");
  const slice = [
    ...UNIVERSE.filter((t) => t.region === "US"),
    ...UNIVERSE.filter((t) => t.region !== "US"),
  ].slice(0, Math.max(8, limit));

  const quotes: ScanQuote[] = [];

  for (const ticker of slice) {
    const symbol = finnhubSymbol(ticker);
    try {
      const q = await getQuote(symbol, apiKey);
      if (!q) continue;

      let floatShares: number | null = ticker.floatMillionsHint * 1_000_000;
      let marketCap: number | null = null;
      let avgVolume = 0;

      // Enrich a portion with metrics (float / avg volume)
      if (quotes.length < Number(process.env.FLOAT_ENRICH_LIMIT || "12")) {
        const metric = await getMetric(symbol, apiKey);
        if (metric?.floatSharesOutstanding) {
          // Finnhub often reports float in millions
          const raw = metric.floatSharesOutstanding;
          floatShares = raw > 1_000_000 ? raw : raw * 1_000_000;
        }
        if (metric?.marketCapitalization) {
          marketCap = metric.marketCapitalization * 1_000_000;
        }
        const avg =
          metric?.["10DayAverageTradingVolume"] ??
          metric?.["3MonthAverageTradingVolume"];
        if (avg) avgVolume = avg * 1_000_000;
      }

      const regularGainPct = q.dp ?? ((q.c - q.pc) / q.pc) * 100;
      const activeSession = session;
      const volume = 0; // free quote has no cumulative volume
      const relativeVolume = avgVolume > 0 ? 1 : 0;

      quotes.push({
        symbol: ticker.symbol,
        name: ticker.name,
        exchange: ticker.exchange,
        region: ticker.region,
        currency: "USD",
        price: q.c,
        previousClose: q.pc,
        regularGainPct: Number(regularGainPct.toFixed(2)),
        preMarketGainPct: session === "pre" ? Number(regularGainPct.toFixed(2)) : null,
        afterHoursGainPct: session === "after" ? Number(regularGainPct.toFixed(2)) : null,
        sessionGainPct: Number(regularGainPct.toFixed(2)),
        activeSession,
        volume,
        avgVolume,
        relativeVolume,
        floatShares,
        floatMillions: floatShares != null ? Number((floatShares / 1_000_000).toFixed(2)) : null,
        marketCap,
        updatedAt: now.toISOString(),
      });
    } catch {
      // skip ticker
    }
  }

  return {
    quotes,
    message:
      "Live Finnhub quotes. Free plan maps the active session move; dedicated pre/AH splits need Twelve Data.",
  };
}
