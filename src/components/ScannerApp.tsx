"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_FILTERS,
  gainForSession,
  matchesAlert,
  matchesFilters,
  sortByGain,
} from "@/lib/filters";
import { fmtFloatM, fmtPct, fmtPrice, fmtRelVol, fmtVol } from "@/lib/format";
import { sessionLabel } from "@/lib/session";
import type {
  AlertRule,
  MarketSession,
  Region,
  ScanFilters,
  ScanQuote,
  ScanResponse,
} from "@/lib/types";

const REGIONS: Region[] = ["US", "CA", "UK", "EU", "JP", "HK", "AU", "OTHER"];
const SESSIONS: MarketSession[] = ["any", "pre", "regular", "after"];
const STORAGE_KEY = "pulseboard.alerts.v1";
const FILTER_KEY = "pulseboard.filters.v1";

const DEFAULT_ALERT: AlertRule = {
  id: "default",
  name: "Low-float surge",
  enabled: true,
  minGainPct: 8,
  gainSession: "any",
  minRelVolume: 3,
  maxFloatM: 100,
  minFloatM: null,
};

function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) } as T;
  } catch {
    return fallback;
  }
}

function gainClass(n: number | null | undefined): string {
  if (n == null) return "num muted";
  if (n > 0) return "num up";
  if (n < 0) return "num down";
  return "num";
}

export default function ScannerApp() {
  const [filters, setFilters] = useState<ScanFilters>(DEFAULT_FILTERS);
  const [alerts, setAlerts] = useState<AlertRule[]>([DEFAULT_ALERT]);
  const [data, setData] = useState<ScanResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshSec, setRefreshSec] = useState(45);
  const [notify, setNotify] = useState(false);
  const [sound, setSound] = useState(false);
  const [lastAlerted, setLastAlerted] = useState<Set<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    setFilters(loadJson(FILTER_KEY, DEFAULT_FILTERS));
    const savedAlerts = loadJson<{ rules: AlertRule[] }>(STORAGE_KEY, {
      rules: [DEFAULT_ALERT],
    });
    setAlerts(savedAlerts.rules?.length ? savedAlerts.rules : [DEFAULT_ALERT]);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(FILTER_KEY, JSON.stringify(filters));
  }, [filters, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ rules: alerts }));
  }, [alerts, hydrated]);

  const fetchScan = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/scan", { cache: "no-store" });
      if (!res.ok) throw new Error(`Scan failed (${res.status})`);
      const json = (await res.json()) as ScanResponse;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScan();
  }, [fetchScan]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(fetchScan, refreshSec * 1000);
    return () => clearInterval(id);
  }, [autoRefresh, refreshSec, fetchScan]);

  const filtered = useMemo(() => {
    const quotes = data?.quotes ?? [];
    const matched = quotes.filter((q) => matchesFilters(q, filters));
    return sortByGain(matched, filters.gainSession);
  }, [data, filters]);

  const alertHits = useMemo(() => {
    const quotes = data?.quotes ?? [];
    return quotes.filter((q) => alerts.some((rule) => matchesAlert(q, rule)));
  }, [data, alerts]);

  const displayRows = filters.alertsOnly ? alertHits : filtered;

  const playBeep = useCallback(() => {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      audioRef.current ??= new Ctx();
      const ctx = audioRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = 880;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch {
      // ignore audio failures
    }
  }, []);

  useEffect(() => {
    if (!alertHits.length) return;
    const fresh = alertHits
      .map((q) => q.symbol)
      .filter((s) => !lastAlerted.has(s));
    if (!fresh.length) return;

    if (sound) playBeep();
    if (notify && "Notification" in window && Notification.permission === "granted") {
      const top = alertHits[0];
      new Notification(`Pulseboard alert: ${top.symbol}`, {
        body: `${fmtPct(gainForSession(top, alerts[0]?.gainSession ?? "any"))} · RVol ${fmtRelVol(top.relativeVolume)} · Float ${fmtFloatM(top.floatMillions)}`,
      });
    }
    setLastAlerted(new Set(alertHits.map((q) => q.symbol)));
  }, [alertHits, lastAlerted, notify, sound, playBeep, alerts]);

  const enableNotifications = async () => {
    if (!("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setNotify(perm === "granted");
  };

  const toggleRegion = (region: Region) => {
    setFilters((f) => {
      const has = f.regions.includes(region);
      return {
        ...f,
        regions: has
          ? f.regions.filter((r) => r !== region)
          : [...f.regions, region],
      };
    });
  };

  const updateAlert = (patch: Partial<AlertRule>) => {
    setAlerts((rules) =>
      rules.map((r, i) => (i === 0 ? { ...r, ...patch } : r)),
    );
  };

  const primaryAlert = alerts[0] ?? DEFAULT_ALERT;

  return (
    <div className="shell">
      <header className="hero">
        <div className="hero-grid" aria-hidden />
        <div className="hero-inner">
          <div className="brand-block">
            <p className="eyebrow">Global equity tape</p>
            <h1 className="brand">Pulseboard</h1>
            <p className="lede">
              Scan US and international names by float, session % gain
              (pre-market, regular, after-hours), and relative volume — then
              alert when the tape hits your rules.
            </p>
          </div>
          <div className="hero-meta">
            <div className="meta-card">
              <span className="meta-label">Universe</span>
              <strong>{data?.universeSize ?? "—"}</strong>
              <span className="meta-sub">tickers · multi-market</span>
            </div>
            <div className="meta-card">
              <span className="meta-label">Feed</span>
              <strong className={data?.source === "live" ? "live" : "sample"}>
                {data?.source === "live" ? "Live" : "Sample"}
              </strong>
              <span className="meta-sub">{data?.provider ?? "…"}</span>
            </div>
            <div className="meta-card">
              <span className="meta-label">Alerts</span>
              <strong>{alertHits.length}</strong>
              <span className="meta-sub">matching now</span>
            </div>
          </div>
        </div>
      </header>

      {data?.source === "sample" && (
        <div className="banner sample-banner" role="status">
          <strong>Sample data</strong>
          <span>
            {data.message ||
              "Add a Twelve Data API key for live pre/AH quotes across global markets."}
          </span>
        </div>
      )}

      <section className="controls">
        <div className="panel filters">
          <div className="panel-head">
            <h2>Scan filters</h2>
            <button
              type="button"
              className="ghost"
              onClick={() => setFilters(DEFAULT_FILTERS)}
            >
              Reset
            </button>
          </div>

          <div className="field-grid">
            <label>
              <span>Min % gain</span>
              <input
                type="number"
                value={filters.minGainPct}
                step={0.5}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    minGainPct: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              <span>Gain session</span>
              <select
                value={filters.gainSession}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    gainSession: e.target.value as MarketSession,
                  }))
                }
              >
                {SESSIONS.map((s) => (
                  <option key={s} value={s}>
                    {sessionLabel(s)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Min relative volume</span>
              <input
                type="number"
                value={filters.minRelVolume}
                step={0.1}
                min={0}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    minRelVolume: Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              <span>Max float (M shares)</span>
              <input
                type="number"
                value={filters.maxFloatM ?? ""}
                placeholder="e.g. 20"
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    maxFloatM:
                      e.target.value === "" ? null : Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              <span>Min float (M shares)</span>
              <input
                type="number"
                value={filters.minFloatM ?? ""}
                placeholder="optional"
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    minFloatM:
                      e.target.value === "" ? null : Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              <span>Min price</span>
              <input
                type="number"
                value={filters.minPrice ?? ""}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    minPrice:
                      e.target.value === "" ? null : Number(e.target.value),
                  }))
                }
              />
            </label>
            <label>
              <span>Max price</span>
              <input
                type="number"
                value={filters.maxPrice ?? ""}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    maxPrice:
                      e.target.value === "" ? null : Number(e.target.value),
                  }))
                }
              />
            </label>
            <label className="wide">
              <span>Search ticker / name</span>
              <input
                type="search"
                value={filters.query}
                placeholder="NVDA, SoftBank, .HK…"
                onChange={(e) =>
                  setFilters((f) => ({ ...f, query: e.target.value }))
                }
              />
            </label>
          </div>

          <div className="region-row">
            <span className="region-label">Regions</span>
            <div className="chips">
              {REGIONS.map((region) => {
                const active =
                  filters.regions.length === 0 ||
                  filters.regions.includes(region);
                const selected = filters.regions.includes(region);
                return (
                  <button
                    key={region}
                    type="button"
                    className={`chip ${selected ? "on" : ""} ${filters.regions.length === 0 ? "all" : ""}`}
                    aria-pressed={selected}
                    onClick={() => toggleRegion(region)}
                    title={
                      filters.regions.length === 0
                        ? "All regions (click to narrow)"
                        : undefined
                    }
                  >
                    {region}
                    {!active ? "" : ""}
                  </button>
                );
              })}
              {filters.regions.length > 0 && (
                <button
                  type="button"
                  className="chip clear"
                  onClick={() => setFilters((f) => ({ ...f, regions: [] }))}
                >
                  All
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="panel alerts">
          <div className="panel-head">
            <h2>Alert rule</h2>
            <label className="switch">
              <input
                type="checkbox"
                checked={primaryAlert.enabled}
                onChange={(e) => updateAlert({ enabled: e.target.checked })}
              />
              <span>Armed</span>
            </label>
          </div>

          <div className="field-grid compact">
            <label>
              <span>Alert min % gain</span>
              <input
                type="number"
                value={primaryAlert.minGainPct}
                onChange={(e) =>
                  updateAlert({ minGainPct: Number(e.target.value) })
                }
              />
            </label>
            <label>
              <span>Session</span>
              <select
                value={primaryAlert.gainSession}
                onChange={(e) =>
                  updateAlert({
                    gainSession: e.target.value as MarketSession,
                  })
                }
              >
                {SESSIONS.map((s) => (
                  <option key={s} value={s}>
                    {sessionLabel(s)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Min RVol</span>
              <input
                type="number"
                value={primaryAlert.minRelVolume}
                step={0.1}
                onChange={(e) =>
                  updateAlert({ minRelVolume: Number(e.target.value) })
                }
              />
            </label>
            <label>
              <span>Max float (M)</span>
              <input
                type="number"
                value={primaryAlert.maxFloatM ?? ""}
                onChange={(e) =>
                  updateAlert({
                    maxFloatM:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
              />
            </label>
          </div>

          <div className="alert-actions">
            <label className="switch">
              <input
                type="checkbox"
                checked={filters.alertsOnly}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, alertsOnly: e.target.checked }))
                }
              />
              <span>Show alerts only</span>
            </label>
            <label className="switch">
              <input
                type="checkbox"
                checked={sound}
                onChange={(e) => setSound(e.target.checked)}
              />
              <span>Sound</span>
            </label>
            <button type="button" className="ghost" onClick={enableNotifications}>
              {notify ? "Notifications on" : "Enable notifications"}
            </button>
          </div>

          <div className="refresh-row">
            <label className="switch">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              <span>Auto-refresh</span>
            </label>
            <label className="inline">
              every
              <input
                type="number"
                min={15}
                max={300}
                value={refreshSec}
                onChange={(e) => setRefreshSec(Number(e.target.value) || 45)}
              />
              sec
            </label>
            <button type="button" className="primary" onClick={fetchScan}>
              {loading ? "Scanning…" : "Scan now"}
            </button>
          </div>
        </div>
      </section>

      <section className="results">
        <div className="results-head">
          <h2>
            {filters.alertsOnly ? "Alert hits" : "Scanner results"}
            <span className="count">{displayRows.length}</span>
          </h2>
          <p className="hint">
            Sorted by {sessionLabel(filters.gainSession).toLowerCase()} % gain ·
            includes pre-market & after-hours when the feed provides them
          </p>
        </div>

        {error && <div className="banner error-banner">{error}</div>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Name</th>
                <th>Region</th>
                <th>Price</th>
                <th>Session %</th>
                <th>Pre %</th>
                <th>Reg %</th>
                <th>AH %</th>
                <th>RVol</th>
                <th>Volume</th>
                <th>Float</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading && !data ? (
                <tr>
                  <td colSpan={12} className="empty">
                    Loading tape…
                  </td>
                </tr>
              ) : displayRows.length === 0 ? (
                <tr>
                  <td colSpan={12} className="empty">
                    No tickers match these filters. Loosen float, gain, or RVol.
                  </td>
                </tr>
              ) : (
                displayRows.map((q) => (
                  <ResultRow
                    key={q.symbol}
                    quote={q}
                    session={filters.gainSession}
                    alerting={alerts.some((rule) => matchesAlert(q, rule))}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="footer">
        <p>
          Pulseboard · US + CA + UK + EU + JP + HK + AU universe · filters
          persist in this browser
        </p>
      </footer>
    </div>
  );
}

function ResultRow({
  quote,
  session,
  alerting,
}: {
  quote: ScanQuote;
  session: MarketSession;
  alerting: boolean;
}) {
  const focus = gainForSession(quote, session);
  return (
    <tr className={alerting ? "alert-row" : undefined}>
      <td className="sym">
        <span>{quote.symbol}</span>
        <small>{quote.exchange}</small>
      </td>
      <td className="name">{quote.name}</td>
      <td>
        <span className="region-tag">{quote.region}</span>
      </td>
      <td className="num">{fmtPrice(quote.price, quote.currency)}</td>
      <td className={gainClass(focus)}>{fmtPct(focus)}</td>
      <td className={gainClass(quote.preMarketGainPct)}>
        {fmtPct(quote.preMarketGainPct)}
      </td>
      <td className={gainClass(quote.regularGainPct)}>
        {fmtPct(quote.regularGainPct)}
      </td>
      <td className={gainClass(quote.afterHoursGainPct)}>
        {fmtPct(quote.afterHoursGainPct)}
      </td>
      <td className="num">{fmtRelVol(quote.relativeVolume)}</td>
      <td className="num muted">{fmtVol(quote.volume)}</td>
      <td className="num">{fmtFloatM(quote.floatMillions)}</td>
      <td>
        {alerting ? <span className="alert-pill">ALERT</span> : null}
      </td>
    </tr>
  );
}
