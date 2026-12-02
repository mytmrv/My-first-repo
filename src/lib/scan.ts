import { buildSampleQuotes } from "./sample-data";
import { scanWithFinnhub } from "./providers/finnhub";
import { scanWithTwelveData } from "./providers/twelve-data";
import type { ScanResponse } from "./types";
import { UNIVERSE } from "./universe";

export async function runScan(): Promise<ScanResponse> {
  const twelveKey = process.env.TWELVE_DATA_API_KEY?.trim() ?? "";
  const finnhubKey = process.env.FINNHUB_API_KEY?.trim() ?? "";
  const generatedAt = new Date().toISOString();

  if (twelveKey) {
    try {
      const live = await scanWithTwelveData(twelveKey);
      if (live.quotes.length > 0) {
        return {
          quotes: live.quotes,
          source: "live",
          provider: "Twelve Data",
          generatedAt,
          message: live.message,
          universeSize: UNIVERSE.length,
        };
      }
      return {
        quotes: buildSampleQuotes(),
        source: "sample",
        provider: "sample",
        generatedAt,
        message:
          live.message ||
          "Twelve Data returned no rows — showing sample tape. Check plan limits or symbol coverage.",
        universeSize: UNIVERSE.length,
      };
    } catch (err) {
      return {
        quotes: buildSampleQuotes(),
        source: "sample",
        provider: "sample",
        generatedAt,
        message: `Twelve Data error: ${err instanceof Error ? err.message : "unknown"} — sample tape loaded.`,
        universeSize: UNIVERSE.length,
      };
    }
  }

  if (finnhubKey) {
    try {
      const live = await scanWithFinnhub(finnhubKey);
      if (live.quotes.length > 0) {
        return {
          quotes: live.quotes,
          source: "live",
          provider: "Finnhub",
          generatedAt,
          message: live.message,
          universeSize: UNIVERSE.length,
        };
      }
    } catch (err) {
      return {
        quotes: buildSampleQuotes(),
        source: "sample",
        provider: "sample",
        generatedAt,
        message: `Finnhub error: ${err instanceof Error ? err.message : "unknown"} — sample tape loaded.`,
        universeSize: UNIVERSE.length,
      };
    }
  }

  return {
    quotes: buildSampleQuotes(),
    source: "sample",
    provider: "sample",
    generatedAt,
    message:
      "Sample market tape. Add TWELVE_DATA_API_KEY (preferred for pre/AH) or FINNHUB_API_KEY for live global quotes.",
    universeSize: UNIVERSE.length,
  };
}
