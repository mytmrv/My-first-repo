import { detectUsSession } from "../session";
import type { ScanQuote } from "../types";
import { UNIVERSE, type UniverseTicker } from "../universe";

const BASE = "https://api.twelvedata.com";

interface TwelveQuote {
  symbol?: string;
  name?: string;
  exchange?: string;
  currency?: string;
  close?: string;
  previous_close?: string;
  percent_change?: string;
  volume?: string;
  average_volume?: string;
  is_market_open?: boolean;
  extended_price?: string;
  extended_percent_change?: string;
  code?: number;
  message?: string;
  status?: string;
}

interface TwelveStats {
  statistics?: {
    stock_statistics?: {
      float_shares?: number;
      avg_90_volume?: number;
    };
    valuations_metrics?: {
      market_capitalization?: number;
    };
  };
  code?: number;
  status?: string;
}

function num(v: string | number | undefined | null): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) {
    throw new Error(`Twelve Data HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

async function fetchQuotesBatch(
  symbols: string[],
  apiKey: string,
): Promise<Record<string, TwelveQuote>> {
  const url = `${BASE}/quote?symbol=${encodeURIComponent(symbols.join(","))}&prepost=true&apikey=${encodeURIComponent(apiKey)}`;
  const data = await fetchJson<Record<string, TwelveQuote> | TwelveQuote>(url);

  // Single-symbol responses are flat objects
  if ("close" in data || "percent_change" in data) {
    const q = data as TwelveQuote;
    const key = symbols[0];
    return { [key]: q };
  }
  return data as Record<string, TwelveQuote>;
}

async function fetchFloat(
  symbol: string,
  apiKey: string,
): Promise<{ floatShares: number | null; marketCap: number | null; avgVol: number | null }> {
  try {
    const url = `${BASE}/statistics?symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(apiKey)}`;
    const data = await fetchJson<TwelveStats>(url);
    if (data.status === "error" || data.code) {
      return { floatShares: null, marketCap: null, avgVol: null };
    }
    return {
      floatShares: data.statistics?.stock_statistics?.float_shares ?? null,
      marketCap: data.statistics?.valuations_metrics?.market_capitalization ?? null,
      avgVol: data.statistics?.stock_statistics?.avg_90_volume ?? null,
    };
  } catch {
    return { floatShares: null, marketCap: null, avgVol: null };
  }
}

function mapQuote(
  ticker: UniverseTicker,
  q: TwelveQuote,
  extras: { floatShares: number | null; marketCap: number | null },
  now: Date,
): ScanQuote | null {
  const price = num(q.extended_price) ?? num(q.close);
  const previousClose = num(q.previous_close);
  if (price == null || previousClose == null || previousClose === 0) return null;

  const regularGainPct = num(q.percent_change) ?? ((price - previousClose) / previousClose) * 100;
  const extendedPct = num(q.extended_percent_change);
  const session = detectUsSession(now);
  const marketOpen = q.is_market_open === true;

  let preMarketGainPct: number | null = null;
  let afterHoursGainPct: number | null = null;

  if (!marketOpen && extendedPct != null) {
    if (session === "pre") preMarketGainPct = extendedPct;
    else afterHoursGainPct = extendedPct;
  }

  // When market is open, extended fields are usually absent; session = regular
  const activeSession: ScanQuote["activeSession"] = marketOpen
    ? "regular"
    : session === "pre"
      ? "pre"
      : "after";

  const sessionGainPct =
    activeSession === "pre"
      ? (preMarketGainPct ?? regularGainPct)
      : activeSession === "after"
        ? (afterHoursGainPct ?? regularGainPct)
        : regularGainPct;

  const volume = num(q.volume) ?? 0;
  const avgVolume = num(q.average_volume) ?? 0;
  const relativeVolume = avgVolume > 0 ? volume / avgVolume : 0;
  const floatShares =
    extras.floatShares ??
    (ticker.floatMillionsHint > 0 ? ticker.floatMillionsHint * 1_000_000 : null);

  return {
    symbol: ticker.symbol,
    name: q.name || ticker.name,
    exchange: q.exchange || ticker.exchange,
    region: ticker.region,
    currency: q.currency || "USD",
    price,
    previousClose,
    regularGainPct: Number(regularGainPct.toFixed(2)),
    preMarketGainPct:
      preMarketGainPct != null ? Number(preMarketGainPct.toFixed(2)) : null,
    afterHoursGainPct:
      afterHoursGainPct != null ? Number(afterHoursGainPct.toFixed(2)) : null,
    sessionGainPct: Number(sessionGainPct.toFixed(2)),
    activeSession,
    volume,
    avgVolume,
    relativeVolume: Number(relativeVolume.toFixed(2)),
    floatShares,
    floatMillions: floatShares != null ? Number((floatShares / 1_000_000).toFixed(2)) : null,
    marketCap: extras.marketCap,
    updatedAt: now.toISOString(),
  };
}

/**
 * Live scan via Twelve Data.
 * Free keys are rate-limited — we batch quotes and only enrich float for a subset.
 */
export async function scanWithTwelveData(apiKey: string): Promise<{
  quotes: ScanQuote[];
  message?: string;
}> {
  const now = new Date();
  const batchSize = 8;
  const quotes: ScanQuote[] = [];
  const errors: string[] = [];

  // Prefer US movers first, then international — stay within free-tier budgets
  const ordered = [
    ...UNIVERSE.filter((t) => t.region === "US"),
    ...UNIVERSE.filter((t) => t.region !== "US"),
  ];

  // Cap symbols per refresh for free plans; paid keys can raise via env
  const limit = Number(process.env.SCAN_SYMBOL_LIMIT || "48");
  const slice = ordered.slice(0, Math.max(8, limit));

  for (const group of chunk(slice, batchSize)) {
    try {
      const byProvider = await fetchQuotesBatch(
        group.map((g) => g.providerSymbol),
        apiKey,
      );

      for (const ticker of group) {
        const raw =
          byProvider[ticker.providerSymbol] ||
          byProvider[ticker.symbol] ||
          Object.values(byProvider).find(
            (v) =>
              v &&
              typeof v === "object" &&
              "symbol" in v &&
              String((v as TwelveQuote).symbol).toUpperCase() ===
                ticker.symbol.split(".")[0].toUpperCase(),
          );

        if (!raw || raw.status === "error" || raw.code) {
          continue;
        }

        const mapped = mapQuote(
          ticker,
          raw,
          {
            floatShares: ticker.floatMillionsHint * 1_000_000,
            marketCap: null,
          },
          now,
        );
        if (mapped) quotes.push(mapped);
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : "batch failed");
    }

    // Gentle pacing for free-tier credit budgets
    await new Promise((r) => setTimeout(r, 250));
  }

  // Enrich float for top absolute movers (costs extra credits)
  const enrichCount = Number(process.env.FLOAT_ENRICH_LIMIT || "6");
  const toEnrich = [...quotes]
    .sort((a, b) => Math.abs(b.sessionGainPct) - Math.abs(a.sessionGainPct))
    .slice(0, enrichCount);

  for (const q of toEnrich) {
    const ticker = slice.find((t) => t.symbol === q.symbol);
    if (!ticker) continue;
    const stats = await fetchFloat(ticker.providerSymbol, apiKey);
    if (stats.floatShares != null) {
      q.floatShares = stats.floatShares;
      q.floatMillions = Number((stats.floatShares / 1_000_000).toFixed(2));
    }
    if (stats.marketCap != null) q.marketCap = stats.marketCap;
    if (stats.avgVol != null && stats.avgVol > 0) {
      q.avgVolume = stats.avgVol;
      q.relativeVolume = Number((q.volume / stats.avgVol).toFixed(2));
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  return {
    quotes,
    message:
      quotes.length === 0
        ? errors[0] || "Twelve Data returned no quotes for this key/plan."
        : `Live quotes for ${quotes.length} tickers. Float seeded from universe; top movers enriched via statistics.`,
  };
}
