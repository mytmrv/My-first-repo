export type MarketSession = "pre" | "regular" | "after" | "any";

export type Region =
  | "US"
  | "CA"
  | "EU"
  | "UK"
  | "JP"
  | "HK"
  | "AU"
  | "OTHER";

export interface ScanQuote {
  symbol: string;
  name: string;
  exchange: string;
  region: Region;
  currency: string;
  price: number;
  previousClose: number;
  /** Regular session % change vs previous close */
  regularGainPct: number;
  /** Pre-market % change vs previous close (null if unavailable) */
  preMarketGainPct: number | null;
  /** After-hours % change vs regular close (null if unavailable) */
  afterHoursGainPct: number | null;
  /**
   * Best available session move for alerting:
   * pre when pre-market, regular when open, after when AH.
   */
  sessionGainPct: number;
  activeSession: MarketSession;
  volume: number;
  avgVolume: number;
  /** volume / avgVolume */
  relativeVolume: number;
  /** Shares in public float */
  floatShares: number | null;
  /** Float in millions for display/filters */
  floatMillions: number | null;
  marketCap: number | null;
  updatedAt: string;
}

export interface ScanFilters {
  minFloatM: number | null;
  maxFloatM: number | null;
  minGainPct: number;
  gainSession: MarketSession;
  minRelVolume: number;
  minPrice: number | null;
  maxPrice: number | null;
  regions: Region[];
  query: string;
  /** Only show names that currently match alert thresholds */
  alertsOnly: boolean;
}

export interface AlertRule {
  id: string;
  name: string;
  enabled: boolean;
  minGainPct: number;
  gainSession: MarketSession;
  minRelVolume: number;
  maxFloatM: number | null;
  minFloatM: number | null;
}

export interface ScanResponse {
  quotes: ScanQuote[];
  source: "live" | "sample";
  provider: string;
  generatedAt: string;
  message?: string;
  universeSize: number;
}
