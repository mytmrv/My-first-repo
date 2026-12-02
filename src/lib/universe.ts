import type { Region } from "./types";

export interface UniverseTicker {
  symbol: string;
  name: string;
  exchange: string;
  region: Region;
  /** Twelve Data / Finnhub-friendly symbol */
  providerSymbol: string;
  /** Approximate float in millions (seed; overwritten by live stats when available) */
  floatMillionsHint: number;
}

/** Liquid US + international universe for scanning */
export const UNIVERSE: UniverseTicker[] = [
  // United States
  { symbol: "AAPL", name: "Apple", exchange: "NASDAQ", region: "US", providerSymbol: "AAPL", floatMillionsHint: 14500 },
  { symbol: "MSFT", name: "Microsoft", exchange: "NASDAQ", region: "US", providerSymbol: "MSFT", floatMillionsHint: 7430 },
  { symbol: "NVDA", name: "NVIDIA", exchange: "NASDAQ", region: "US", providerSymbol: "NVDA", floatMillionsHint: 24400 },
  { symbol: "AMZN", name: "Amazon", exchange: "NASDAQ", region: "US", providerSymbol: "AMZN", floatMillionsHint: 9760 },
  { symbol: "GOOGL", name: "Alphabet", exchange: "NASDAQ", region: "US", providerSymbol: "GOOGL", floatMillionsHint: 10900 },
  { symbol: "META", name: "Meta Platforms", exchange: "NASDAQ", region: "US", providerSymbol: "META", floatMillionsHint: 2180 },
  { symbol: "TSLA", name: "Tesla", exchange: "NASDAQ", region: "US", providerSymbol: "TSLA", floatMillionsHint: 2800 },
  { symbol: "AMD", name: "Advanced Micro Devices", exchange: "NASDAQ", region: "US", providerSymbol: "AMD", floatMillionsHint: 1610 },
  { symbol: "SMCI", name: "Super Micro Computer", exchange: "NASDAQ", region: "US", providerSymbol: "SMCI", floatMillionsHint: 52 },
  { symbol: "PLTR", name: "Palantir", exchange: "NYSE", region: "US", providerSymbol: "PLTR", floatMillionsHint: 2100 },
  { symbol: "SOFI", name: "SoFi Technologies", exchange: "NASDAQ", region: "US", providerSymbol: "SOFI", floatMillionsHint: 1180 },
  { symbol: "MARA", name: "Marathon Digital", exchange: "NASDAQ", region: "US", providerSymbol: "MARA", floatMillionsHint: 280 },
  { symbol: "RIOT", name: "Riot Platforms", exchange: "NASDAQ", region: "US", providerSymbol: "RIOT", floatMillionsHint: 290 },
  { symbol: "IONQ", name: "IonQ", exchange: "NYSE", region: "US", providerSymbol: "IONQ", floatMillionsHint: 190 },
  { symbol: "RKLB", name: "Rocket Lab", exchange: "NASDAQ", region: "US", providerSymbol: "RKLB", floatMillionsHint: 420 },
  { symbol: "ASTS", name: "AST SpaceMobile", exchange: "NASDAQ", region: "US", providerSymbol: "ASTS", floatMillionsHint: 95 },
  { symbol: "HIMS", name: "Hims & Hers", exchange: "NYSE", region: "US", providerSymbol: "HIMS", floatMillionsHint: 180 },
  { symbol: "UPST", name: "Upstart", exchange: "NASDAQ", region: "US", providerSymbol: "UPST", floatMillionsHint: 78 },
  { symbol: "AFRM", name: "Affirm", exchange: "NASDAQ", region: "US", providerSymbol: "AFRM", floatMillionsHint: 250 },
  { symbol: "CVNA", name: "Carvana", exchange: "NYSE", region: "US", providerSymbol: "CVNA", floatMillionsHint: 110 },
  { symbol: "GME", name: "GameStop", exchange: "NYSE", region: "US", providerSymbol: "GME", floatMillionsHint: 346 },
  { symbol: "AMC", name: "AMC Entertainment", exchange: "NYSE", region: "US", providerSymbol: "AMC", floatMillionsHint: 380 },
  { symbol: "SOUN", name: "SoundHound AI", exchange: "NASDAQ", region: "US", providerSymbol: "SOUN", floatMillionsHint: 280 },
  { symbol: "BBAI", name: "BigBear.ai", exchange: "NYSE", region: "US", providerSymbol: "BBAI", floatMillionsHint: 200 },
  { symbol: "OPEN", name: "Opendoor", exchange: "NASDAQ", region: "US", providerSymbol: "OPEN", floatMillionsHint: 620 },
  { symbol: "SNAP", name: "Snap", exchange: "NYSE", region: "US", providerSymbol: "SNAP", floatMillionsHint: 1120 },
  { symbol: "RIVN", name: "Rivian", exchange: "NASDAQ", region: "US", providerSymbol: "RIVN", floatMillionsHint: 780 },
  { symbol: "LCID", name: "Lucid Group", exchange: "NASDAQ", region: "US", providerSymbol: "LCID", floatMillionsHint: 2300 },
  { symbol: "NIO", name: "NIO", exchange: "NYSE", region: "US", providerSymbol: "NIO", floatMillionsHint: 1500 },
  { symbol: "XPEV", name: "XPeng", exchange: "NYSE", region: "US", providerSymbol: "XPEV", floatMillionsHint: 750 },
  { symbol: "LI", name: "Li Auto", exchange: "NASDAQ", region: "US", providerSymbol: "LI", floatMillionsHint: 820 },
  { symbol: "BABA", name: "Alibaba", exchange: "NYSE", region: "US", providerSymbol: "BABA", floatMillionsHint: 1900 },
  { symbol: "JD", name: "JD.com", exchange: "NASDAQ", region: "US", providerSymbol: "JD", floatMillionsHint: 1400 },
  { symbol: "PDD", name: "PDD Holdings", exchange: "NASDAQ", region: "US", providerSymbol: "PDD", floatMillionsHint: 1200 },
  { symbol: "MU", name: "Micron", exchange: "NASDAQ", region: "US", providerSymbol: "MU", floatMillionsHint: 1100 },
  { symbol: "AVGO", name: "Broadcom", exchange: "NASDAQ", region: "US", providerSymbol: "AVGO", floatMillionsHint: 4600 },
  { symbol: "ARM", name: "Arm Holdings", exchange: "NASDAQ", region: "US", providerSymbol: "ARM", floatMillionsHint: 150 },
  { symbol: "CRWD", name: "CrowdStrike", exchange: "NASDAQ", region: "US", providerSymbol: "CRWD", floatMillionsHint: 230 },
  { symbol: "SNOW", name: "Snowflake", exchange: "NYSE", region: "US", providerSymbol: "SNOW", floatMillionsHint: 320 },
  { symbol: "NET", name: "Cloudflare", exchange: "NYSE", region: "US", providerSymbol: "NET", floatMillionsHint: 300 },
  { symbol: "COIN", name: "Coinbase", exchange: "NASDAQ", region: "US", providerSymbol: "COIN", floatMillionsHint: 190 },
  { symbol: "HOOD", name: "Robinhood", exchange: "NASDAQ", region: "US", providerSymbol: "HOOD", floatMillionsHint: 740 },
  { symbol: "DKNG", name: "DraftKings", exchange: "NASDAQ", region: "US", providerSymbol: "DKNG", floatMillionsHint: 460 },
  { symbol: "UAL", name: "United Airlines", exchange: "NASDAQ", region: "US", providerSymbol: "UAL", floatMillionsHint: 328 },
  { symbol: "BA", name: "Boeing", exchange: "NYSE", region: "US", providerSymbol: "BA", floatMillionsHint: 600 },
  { symbol: "SPY", name: "SPDR S&P 500 ETF", exchange: "NYSEARCA", region: "US", providerSymbol: "SPY", floatMillionsHint: 900 },
  { symbol: "QQQ", name: "Invesco QQQ", exchange: "NASDAQ", region: "US", providerSymbol: "QQQ", floatMillionsHint: 400 },
  { symbol: "IWM", name: "iShares Russell 2000", exchange: "NYSEARCA", region: "US", providerSymbol: "IWM", floatMillionsHint: 300 },

  // Canada
  { symbol: "SHOP.TO", name: "Shopify", exchange: "TSX", region: "CA", providerSymbol: "SHOP:TSX", floatMillionsHint: 1210 },
  { symbol: "RY.TO", name: "Royal Bank of Canada", exchange: "TSX", region: "CA", providerSymbol: "RY:TSX", floatMillionsHint: 1410 },
  { symbol: "TD.TO", name: "Toronto-Dominion", exchange: "TSX", region: "CA", providerSymbol: "TD:TSX", floatMillionsHint: 1750 },
  { symbol: "CNQ.TO", name: "Canadian Natural Resources", exchange: "TSX", region: "CA", providerSymbol: "CNQ:TSX", floatMillionsHint: 2100 },
  { symbol: "ENB.TO", name: "Enbridge", exchange: "TSX", region: "CA", providerSymbol: "ENB:TSX", floatMillionsHint: 2130 },

  // United Kingdom
  { symbol: "SHEL.L", name: "Shell", exchange: "LSE", region: "UK", providerSymbol: "SHEL:LSE", floatMillionsHint: 6400 },
  { symbol: "AZN.L", name: "AstraZeneca", exchange: "LSE", region: "UK", providerSymbol: "AZN:LSE", floatMillionsHint: 1540 },
  { symbol: "HSBA.L", name: "HSBC", exchange: "LSE", region: "UK", providerSymbol: "HSBA:LSE", floatMillionsHint: 18400 },
  { symbol: "BP.L", name: "BP", exchange: "LSE", region: "UK", providerSymbol: "BP:LSE", floatMillionsHint: 16600 },
  { symbol: "RIO.L", name: "Rio Tinto", exchange: "LSE", region: "UK", providerSymbol: "RIO:LSE", floatMillionsHint: 1250 },
  { symbol: "VOD.L", name: "Vodafone", exchange: "LSE", region: "UK", providerSymbol: "VOD:LSE", floatMillionsHint: 27000 },

  // Europe
  { symbol: "SAP.DE", name: "SAP", exchange: "XETRA", region: "EU", providerSymbol: "SAP:XETR", floatMillionsHint: 1050 },
  { symbol: "SIE.DE", name: "Siemens", exchange: "XETRA", region: "EU", providerSymbol: "SIE:XETR", floatMillionsHint: 780 },
  { symbol: "BMW.DE", name: "BMW", exchange: "XETRA", region: "EU", providerSymbol: "BMW:XETR", floatMillionsHint: 570 },
  { symbol: "AIR.PA", name: "Airbus", exchange: "EPA", region: "EU", providerSymbol: "AIR:EURONEXT", floatMillionsHint: 590 },
  { symbol: "MC.PA", name: "LVMH", exchange: "EPA", region: "EU", providerSymbol: "MC:EURONEXT", floatMillionsHint: 500 },
  { symbol: "OR.PA", name: "L'Oréal", exchange: "EPA", region: "EU", providerSymbol: "OR:EURONEXT", floatMillionsHint: 535 },
  { symbol: "ASML.AS", name: "ASML", exchange: "AMS", region: "EU", providerSymbol: "ASML:EURONEXT", floatMillionsHint: 390 },
  { symbol: "INGA.AS", name: "ING Groep", exchange: "AMS", region: "EU", providerSymbol: "INGA:EURONEXT", floatMillionsHint: 3200 },
  { symbol: "NESN.SW", name: "Nestlé", exchange: "SWX", region: "EU", providerSymbol: "NESN:SIX", floatMillionsHint: 2600 },
  { symbol: "NOVN.SW", name: "Novartis", exchange: "SWX", region: "EU", providerSymbol: "NOVN:SIX", floatMillionsHint: 2100 },

  // Japan
  { symbol: "7203.T", name: "Toyota", exchange: "TSE", region: "JP", providerSymbol: "7203:JPX", floatMillionsHint: 13100 },
  { symbol: "6758.T", name: "Sony Group", exchange: "TSE", region: "JP", providerSymbol: "6758:JPX", floatMillionsHint: 1220 },
  { symbol: "9984.T", name: "SoftBank Group", exchange: "TSE", region: "JP", providerSymbol: "9984:JPX", floatMillionsHint: 1300 },
  { symbol: "6861.T", name: "Keyence", exchange: "TSE", region: "JP", providerSymbol: "6861:JPX", floatMillionsHint: 220 },
  { symbol: "8306.T", name: "Mitsubishi UFJ", exchange: "TSE", region: "JP", providerSymbol: "8306:JPX", floatMillionsHint: 12000 },
  { symbol: "7974.T", name: "Nintendo", exchange: "TSE", region: "JP", providerSymbol: "7974:JPX", floatMillionsHint: 1160 },

  // Hong Kong
  { symbol: "0700.HK", name: "Tencent", exchange: "HKEX", region: "HK", providerSymbol: "0700:HKEX", floatMillionsHint: 8200 },
  { symbol: "9988.HK", name: "Alibaba HK", exchange: "HKEX", region: "HK", providerSymbol: "9988:HKEX", floatMillionsHint: 17000 },
  { symbol: "3690.HK", name: "Meituan", exchange: "HKEX", region: "HK", providerSymbol: "3690:HKEX", floatMillionsHint: 4800 },
  { symbol: "1810.HK", name: "Xiaomi", exchange: "HKEX", region: "HK", providerSymbol: "1810:HKEX", floatMillionsHint: 17800 },
  { symbol: "9626.HK", name: "Bilibili", exchange: "HKEX", region: "HK", providerSymbol: "9626:HKEX", floatMillionsHint: 280 },
  { symbol: "9868.HK", name: "XPeng HK", exchange: "HKEX", region: "HK", providerSymbol: "9868:HKEX", floatMillionsHint: 420 },
  { symbol: "2259.HK", name: "Zijin Gold Intl", exchange: "HKEX", region: "HK", providerSymbol: "2259:HKEX", floatMillionsHint: 48 },
  { symbol: "4385.T", name: "Mercari", exchange: "TSE", region: "JP", providerSymbol: "4385:JPX", floatMillionsHint: 62 },
  { symbol: "9618.HK", name: "JD.com HK", exchange: "HKEX", region: "HK", providerSymbol: "9618:HKEX", floatMillionsHint: 2400 },

  // Australia
  { symbol: "BHP.AX", name: "BHP Group", exchange: "ASX", region: "AU", providerSymbol: "BHP:ASX", floatMillionsHint: 5070 },
  { symbol: "CBA.AX", name: "Commonwealth Bank", exchange: "ASX", region: "AU", providerSymbol: "CBA:ASX", floatMillionsHint: 1670 },
  { symbol: "CSL.AX", name: "CSL", exchange: "ASX", region: "AU", providerSymbol: "CSL:ASX", floatMillionsHint: 480 },
  { symbol: "WBC.AX", name: "Westpac", exchange: "ASX", region: "AU", providerSymbol: "WBC:ASX", floatMillionsHint: 3450 },
  { symbol: "NAB.AX", name: "National Australia Bank", exchange: "ASX", region: "AU", providerSymbol: "NAB:ASX", floatMillionsHint: 3100 },
];

export function getUniverseMap(): Map<string, UniverseTicker> {
  return new Map(UNIVERSE.map((t) => [t.symbol.toUpperCase(), t]));
}
