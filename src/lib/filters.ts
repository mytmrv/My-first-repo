import type { AlertRule, MarketSession, ScanFilters, ScanQuote } from "./types";

export const DEFAULT_FILTERS: ScanFilters = {
  minFloatM: null,
  maxFloatM: null,
  minGainPct: 3,
  gainSession: "any",
  minRelVolume: 1.5,
  minPrice: 1,
  maxPrice: null,
  regions: [],
  query: "",
  alertsOnly: false,
};

export function gainForSession(
  quote: ScanQuote,
  session: MarketSession,
): number | null {
  switch (session) {
    case "pre":
      return quote.preMarketGainPct;
    case "regular":
      return quote.regularGainPct;
    case "after":
      return quote.afterHoursGainPct;
    case "any": {
      const values = [
        quote.regularGainPct,
        quote.preMarketGainPct,
        quote.afterHoursGainPct,
      ].filter((v): v is number => v != null);
      return values.length ? Math.max(...values) : quote.sessionGainPct;
    }
  }
}

export function matchesFilters(quote: ScanQuote, filters: ScanFilters): boolean {
  const gain = gainForSession(quote, filters.gainSession);
  if (gain == null || gain < filters.minGainPct) return false;
  if (quote.relativeVolume < filters.minRelVolume) return false;

  if (filters.minFloatM != null) {
    if (quote.floatMillions == null || quote.floatMillions < filters.minFloatM) {
      return false;
    }
  }
  if (filters.maxFloatM != null) {
    if (quote.floatMillions == null || quote.floatMillions > filters.maxFloatM) {
      return false;
    }
  }
  if (filters.minPrice != null && quote.price < filters.minPrice) return false;
  if (filters.maxPrice != null && quote.price > filters.maxPrice) return false;

  if (filters.regions.length > 0 && !filters.regions.includes(quote.region)) {
    return false;
  }

  const q = filters.query.trim().toLowerCase();
  if (q) {
    const hay = `${quote.symbol} ${quote.name} ${quote.exchange}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }

  return true;
}

export function matchesAlert(quote: ScanQuote, rule: AlertRule): boolean {
  if (!rule.enabled) return false;
  return matchesFilters(quote, {
    ...DEFAULT_FILTERS,
    minFloatM: rule.minFloatM,
    maxFloatM: rule.maxFloatM,
    minGainPct: rule.minGainPct,
    gainSession: rule.gainSession,
    minRelVolume: rule.minRelVolume,
    minPrice: null,
    maxPrice: null,
    regions: [],
    query: "",
    alertsOnly: false,
  });
}

export function sortByGain(
  quotes: ScanQuote[],
  session: MarketSession,
): ScanQuote[] {
  return [...quotes].sort((a, b) => {
    const ga = gainForSession(a, session) ?? -Infinity;
    const gb = gainForSession(b, session) ?? -Infinity;
    return gb - ga;
  });
}
