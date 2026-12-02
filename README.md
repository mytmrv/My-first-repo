# Pulseboard

Global stock scanner with filters for:

- **Float** (min / max shares outstanding in the public float)
- **% gain** across **pre-market**, **regular**, and **after-hours**
- **Relative volume** (current volume ÷ average volume)
- **US + international** tickers (CA, UK, EU, JP, HK, AU)

## Live data

Set one of these secrets / env vars:

1. **`TWELVE_DATA_API_KEY`** (preferred) — quotes with extended-hours fields + statistics float
2. **`FINNHUB_API_KEY`** — broader free quote throughput; weaker dedicated pre/AH split

Without a key, Pulseboard runs on a labeled **sample tape** so filters and alerts still work.

Optional tuning:

- `SCAN_SYMBOL_LIMIT` — how many universe symbols to refresh (default `48`)
- `FLOAT_ENRICH_LIMIT` — how many top movers get live float enrichment (default `6`)

## Develop

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Alerts

Alert rules, filters, sound, and browser notifications persist in `localStorage`. Arm a rule, then enable notifications in the browser when prompted.
