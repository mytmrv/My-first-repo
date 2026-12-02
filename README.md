# Pulseboard

Global stock scanner with filters for float, relative volume, and % gain across pre-market, regular, and after-hours sessions. Covers US + international tickers (CA, UK, EU, JP, HK, AU).

## Run on your computer

```bash
git clone https://github.com/mytmrv/My-first-repo.git
cd My-first-repo
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Live market data

Set one of these environment variables:

1. `TWELVE_DATA_API_KEY` (preferred) — extended-hours quotes + float statistics  
2. `FINNHUB_API_KEY` — solid free quotes; weaker dedicated pre/AH split  

Without a key, Pulseboard uses a labeled sample tape so filters and alerts still work.

Optional:

- `SCAN_SYMBOL_LIMIT` (default `48`)
- `FLOAT_ENRICH_LIMIT` (default `6`)

## Production build

```bash
npm run build
npm run start
```
