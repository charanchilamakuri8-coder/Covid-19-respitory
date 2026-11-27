import { useMemo, useState } from 'react';
import { html } from '../utils/html.js';
import {
  formatCompact,
  formatNumber,
  formatPercent,
  formatShortDate,
} from '../utils/formatters.js';

/**
 * Interactive SVG Donut Chart for Global Active / Recovered / Deaths distribution.
 */
export function OutcomeDonutChart({ globalData, loading, available }) {
  const [hoveredSegment, setHoveredSegment] = useState(null);

  if (loading) {
    return html`<div className="skeleton" style=${{ height: '240px', borderRadius: '12px' }}></div>`;
  }

  if (!available || !globalData) {
    return html`
      <div className="alert-banner error" role="status">
        <div>
          <strong>Chart Unavailable</strong>
          <div style=${{ fontSize: '0.86rem' }}>
            Live global breakdown cannot be rendered because the API is currently unreachable.
          </div>
        </div>
      </div>
    `;
  }

  const active = typeof globalData.active === 'number' ? Math.max(0, globalData.active) : 0;
  const recovered = typeof globalData.recovered === 'number' ? Math.max(0, globalData.recovered) : 0;
  const deaths = typeof globalData.deaths === 'number' ? Math.max(0, globalData.deaths) : 0;
  const total = active + recovered + deaths;

  if (total <= 0) {
    return html`
      <div className="alert-banner warning" role="status">
        <span>Breakdown data is currently unavailable from the upstream feed.</span>
      </div>
    `;
  }

  const segments = [
    { id: 'recovered', label: 'Recovered', value: recovered, color: '#10b981' },
    { id: 'active', label: 'Active', value: active, color: '#f59e0b' },
    { id: 'deaths', label: 'Deaths', value: deaths, color: '#ef4444' },
  ];

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let accumulated = 0;

  const activeSeg = segments.find((s) => s.id === hoveredSegment);

  return html`
    <div style=${{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1.5rem' }}>
      <div style=${{ position: 'relative', width: '190px', height: '190px', flexShrink: 0 }}>
        <svg viewBox="0 0 180 180" width="190" height="190" role="img" aria-label="Global COVID-19 outcome breakdown chart">
          <circle
            cx="90"
            cy="90"
            r=${radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.14)"
            strokeWidth="22"
          />
          ${segments.map((seg) => {
            const fraction = seg.value / total;
            const dashLength = fraction * circumference;
            const dashOffset = -accumulated * circumference;
            accumulated += fraction;
            const isHovered = hoveredSegment === seg.id;

            return html`
              <circle
                key=${seg.id}
                cx="90"
                cy="90"
                r=${radius}
                fill="none"
                stroke=${seg.color}
                strokeWidth=${isHovered ? 26 : 22}
                strokeDasharray=${`${dashLength} ${circumference}`}
                strokeDashoffset=${dashOffset}
                transform="rotate(-90 90 90)"
                style=${{ transition: 'stroke-width 0.2s ease', cursor: 'pointer' }}
                onMouseEnter=${() => setHoveredSegment(seg.id)}
                onMouseLeave=${() => setHoveredSegment(null)}
              />
            `;
          })}
        </svg>
        <div
          style=${{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            pointerEvents: 'none',
            padding: '1rem',
          }}
        >
          <span style=${{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            ${activeSeg ? activeSeg.label : 'Total Sum'}
          </span>
          <span className="mono" style=${{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-bright)' }}>
            ${activeSeg ? formatPercent(activeSeg.value, total) : formatCompact(total)}
          </span>
        </div>
      </div>

      <div style=${{ flex: '1 1 200px', display: 'grid', gap: '0.65rem' }}>
        ${segments.map(
          (seg) => html`
            <button
              key=${seg.id}
              type="button"
              onMouseEnter=${() => setHoveredSegment(seg.id)}
              onMouseLeave=${() => setHoveredSegment(null)}
              onClick=${() => setHoveredSegment((prev) => (prev === seg.id ? null : seg.id))}
              style=${{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.55rem 0.75rem',
                borderRadius: '10px',
                border: `1px solid ${hoveredSegment === seg.id ? seg.color : 'var(--border-subtle)'}`,
                background: 'rgba(5, 11, 24, 0.7)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              <span style=${{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 600 }}>
                <span style=${{ width: '10px', height: '10px', borderRadius: '50%', background: seg.color }}></span>
                ${seg.label}
              </span>
              <span className="mono" style=${{ fontSize: '0.84rem', color: 'var(--text-bright)' }}>
                ${formatNumber(seg.value)} (${formatPercent(seg.value, total)})
              </span>
            </button>
          `
        )}
      </div>
    </div>
  `;
}

/**
 * Interactive Horizontal Bar Chart for Top Affected Countries.
 */
export function TopCountriesBarChart({ countries, loading, available, onSelectCountry }) {
  const [metric, setMetric] = useState('cases');

  const topCountries = useMemo(() => {
    if (!available || !Array.isArray(countries)) return [];
    return [...countries]
      .filter((c) => typeof c[metric] === 'number' && c[metric] > 0)
      .sort((a, b) => b[metric] - a[metric])
      .slice(0, 8);
  }, [countries, available, metric]);

  const metricMeta = {
    cases: { label: 'Total Cases', color: '#38bdf8' },
    active: { label: 'Active Cases', color: '#f59e0b' },
    deaths: { label: 'Total Deaths', color: '#ef4444' },
    todayCases: { label: 'Daily New', color: '#a855f7' },
  };

  return html`
    <div>
      <div className="card-header" style=${{ marginBottom: '0.85rem' }}>
        <div>
          <h3 className="card-title">Top Countries Comparison</h3>
          <div style=${{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Click any bar to inspect country history on the map
          </div>
        </div>
        <div className="chart-controls" role="group" aria-label="Bar chart metric">
          ${Object.entries(metricMeta).map(
            ([key, info]) => html`
              <button
                key=${key}
                type="button"
                className=${`chip-btn ${metric === key ? 'active' : ''}`}
                onClick=${() => setMetric(key)}
              >
                ${info.label}
              </button>
            `
          )}
        </div>
      </div>

      ${loading
        ? html`<div className="skeleton" style=${{ height: '240px', borderRadius: '12px' }}></div>`
        : !available
          ? html`<div className="alert-banner error"><span>Country comparison unavailable while live API is offline.</span></div>`
          : topCountries.length === 0
            ? html`<div className="alert-banner warning"><span>No non-zero ${metricMeta[metric].label.toLowerCase()} reported in the current feed.</span></div>`
            : html`
                <div style=${{ display: 'grid', gap: '0.62rem' }}>
                  ${topCountries.map((c) => {
                    const maxVal = topCountries[0][metric] || 1;
                    const pct = Math.max(4, (c[metric] / maxVal) * 100);
                    return html`
                      <button
                        key=${c.country}
                        type="button"
                        onClick=${() => onSelectCountry && onSelectCountry(c)}
                        style=${{
                          background: 'rgba(5, 11, 24, 0.65)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '10px',
                          padding: '0.5rem 0.75rem',
                          textAlign: 'left',
                          cursor: 'pointer',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <div style=${{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.32rem' }}>
                          <span style=${{ fontWeight: 600 }}>${c.country}</span>
                          <span className="mono" style=${{ color: 'var(--text-bright)' }}>${formatNumber(c[metric])}</span>
                        </div>
                        <div style=${{ height: '7px', borderRadius: '999px', background: 'rgba(148,163,184,0.14)', overflow: 'hidden' }}>
                          <div
                            style=${{
                              width: `${pct}%`,
                              height: '100%',
                              borderRadius: '999px',
                              background: metricMeta[metric].color,
                              transition: 'width 0.45s ease',
                            }}
                          ></div>
                        </div>
                      </button>
                    `;
                  })}
                </div>
              `}
    </div>
  `;
}

/**
 * Interactive SVG Multi-Series Line/Area Chart for Historical Cases & Recovery Trends.
 */
export function HistoricalTrendChart({
  historyState,
  lastDays,
  onChangeDays,
  onRetry,
  onResetCountry,
  hasSelectedCountry = false,
}) {
  const [hoverIndex, setHoverIndex] = useState(null);
  const [visibleSeries, setVisibleSeries] = useState({
    cases: true,
    recovered: true,
    deaths: true,
  });

  const series = historyState.series || [];

  const sampled = useMemo(() => {
    if (series.length <= 75) return series;
    const step = Math.ceil(series.length / 75);
    return series.filter((_, idx) => idx % step === 0 || idx === series.length - 1);
  }, [series]);

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const width = 760;
  const height = 290;
  const pad = { top: 20, right: 20, bottom: 38, left: 62 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const activeKeys = ['cases', 'recovered', 'deaths'].filter((k) => visibleSeries[k]);
  let maxVal = 0;
  for (const pt of sampled) {
    for (const k of activeKeys) {
      if (typeof pt[k] === 'number' && pt[k] > maxVal) {
        maxVal = pt[k];
      }
    }
  }
  if (maxVal <= 0) maxVal = 1;

  const xFor = (idx) =>
    sampled.length <= 1
      ? pad.left
      : pad.left + (idx / (sampled.length - 1)) * plotW;

  const yFor = (val) =>
    pad.top + plotH - (Math.max(0, val || 0) / maxVal) * plotH;

  const getValidPoints = (key) => {
    const valid = [];
    for (let idx = 0; idx < sampled.length; idx += 1) {
      const val = sampled[idx][key];
      if (typeof val === 'number') {
        valid.push({ idx, x: xFor(idx), y: yFor(val) });
      }
    }
    return valid;
  };

  const buildPath = (key) => {
    const pts = getValidPoints(key);
    if (pts.length === 0) return '';
    return pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
  };

  const buildArea = (key) => {
    const pts = getValidPoints(key);
    if (pts.length === 0) return '';
    const line = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
    const baseY = (pad.top + plotH).toFixed(1);
    const lastX = pts[pts.length - 1].x.toFixed(1);
    const firstX = pts[0].x.toFixed(1);
    return `${line} L${lastX},${baseY} L${firstX},${baseY} Z`;
  };

  const hoveredPoint = hoverIndex !== null ? sampled[hoverIndex] : null;
  const hasNonZeroRecovered = sampled.some(
    (pt) => typeof pt.recovered === 'number' && pt.recovered > 0
  );
  const seriesColors = {
    cases: { label: 'Confirmed Cases', color: '#38bdf8' },
    recovered: { label: 'Recovered', color: '#10b981' },
    deaths: { label: 'Deaths', color: '#ef4444' },
  };

  const dayOptions = [
    { label: '30 Days', value: 30 },
    { label: '90 Days', value: 90 },
    { label: '1 Year', value: 365 },
    { label: 'All Time', value: 'all' },
  ];

  return html`
    <div className="card" style=${{ marginTop: '1.5rem' }}>
      <div className="card-header">
        <div>
          <h3 className="card-title">
            Historical Cases &amp; Recovery Trends — ${historyState.countryName || 'Global Worldwide'}
          </h3>
          <div style=${{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Interactive timeline showing cumulative reported cases, recoveries, and deaths
          </div>
        </div>

        <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div className="chart-controls" role="group" aria-label="Time range">
            ${dayOptions.map(
              (opt) => html`
                <button
                  key=${String(opt.value)}
                  type="button"
                  className=${`chip-btn ${lastDays === opt.value ? 'active' : ''}`}
                  onClick=${() => onChangeDays(opt.value)}
                >
                  ${opt.label}
                </button>
              `
            )}
          </div>
        </div>
      </div>

      <div style=${{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
        <div className="chart-controls" role="group" aria-label="Toggle data series">
          ${Object.entries(seriesColors).map(
            ([key, meta]) => html`
              <button
                key=${key}
                type="button"
                aria-pressed=${visibleSeries[key]}
                className=${`chip-btn ${visibleSeries[key] ? 'active' : ''}`}
                onClick=${() => toggleSeries(key)}
              >
                <span style=${{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: meta.color, marginRight: '6px' }}></span>
                ${meta.label}
              </button>
            `
          )}
        </div>

        ${hoveredPoint &&
        html`
          <div className="mono" style=${{ fontSize: '0.8rem', color: 'var(--text-bright)' }}>
            <strong>${formatShortDate(hoveredPoint.date)}</strong>
            ${visibleSeries.cases ? ` | Cases: ${formatNumber(hoveredPoint.cases)}` : ''}
            ${visibleSeries.recovered ? ` | Recovered: ${formatNumber(hoveredPoint.recovered)}` : ''}
            ${visibleSeries.deaths ? ` | Deaths: ${formatNumber(hoveredPoint.deaths)}` : ''}
          </div>
        `}
      </div>

      ${historyState.loading
        ? html`<div className="skeleton" style=${{ height: '270px', borderRadius: '12px' }}></div>`
        : !historyState.ok || sampled.length === 0
          ? html`
              <div className="alert-banner error" role="status">
                <div>
                  <strong>Historical Data Unavailable</strong>
                  <div style=${{ fontSize: '0.86rem', marginTop: '0.2rem' }}>
                    ${historyState.error || 'Could not load historical time-series from the API.'}
                  </div>
                </div>
                <div style=${{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  ${onRetry &&
                  html`
                    <button type="button" className="btn btn-secondary btn-sm" onClick=${onRetry}>
                      Retry
                    </button>
                  `}
                  ${hasSelectedCountry && onResetCountry &&
                  html`
                    <button type="button" className="btn btn-danger btn-sm" onClick=${onResetCountry}>
                      View Global History
                    </button>
                  `}
                </div>
              </div>
            `
          : html`
              <div style=${{ width: '100%', overflowX: 'auto' }}>
                <svg
                  viewBox=${`0 0 ${width} ${height}`}
                  style=${{ width: '100%', minWidth: '520px', height: 'auto', display: 'block' }}
                  role="img"
                  aria-label="Historical COVID-19 cases and recovery trend chart"
                  onMouseLeave=${() => setHoverIndex(null)}
                >
                  <defs>
                    <linearGradient id="gradCases" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  ${[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const y = pad.top + plotH * (1 - t);
                    return html`
                      <g key=${t}>
                        <line
                          x1=${pad.left}
                          y1=${y}
                          x2=${width - pad.right}
                          y2=${y}
                          stroke="rgba(148, 163, 184, 0.14)"
                          strokeDasharray="3 4"
                        />
                        <text
                          x=${pad.left - 8}
                          y=${y + 4}
                          textAnchor="end"
                          fill="#94a3b8"
                          fontSize="11"
                          fontFamily="var(--font-mono)"
                        >
                          ${formatCompact(maxVal * t)}
                        </text>
                      </g>
                    `;
                  })}

                  ${visibleSeries.cases &&
                  html`<path d=${buildArea('cases')} fill="url(#gradCases)" />`}

                  ${['cases', 'recovered', 'deaths'].map((key) =>
                    visibleSeries[key]
                      ? html`
                          <path
                            key=${key}
                            d=${buildPath(key)}
                            fill="none"
                            stroke=${seriesColors[key].color}
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        `
                      : null
                  )}

                  ${[0, Math.floor((sampled.length - 1) / 2), sampled.length - 1]
                    .filter((v, i, arr) => v >= 0 && arr.indexOf(v) === i)
                    .map(
                      (idx) => html`
                        <text
                          key=${idx}
                          x=${xFor(idx)}
                          y=${height - 10}
                          textAnchor=${idx === 0 ? 'start' : idx === sampled.length - 1 ? 'end' : 'middle'}
                          fill="#94a3b8"
                          fontSize="11"
                        >
                          ${formatShortDate(sampled[idx].date)}
                        </text>
                      `
                    )}

                  ${hoverIndex !== null &&
                  sampled[hoverIndex] &&
                  html`
                    <g>
                      <line
                        x1=${xFor(hoverIndex)}
                        y1=${pad.top}
                        x2=${xFor(hoverIndex)}
                        y2=${pad.top + plotH}
                        stroke="rgba(255,255,255,0.35)"
                        strokeDasharray="4 4"
                      />
                      ${['cases', 'recovered', 'deaths'].map((key) =>
                        visibleSeries[key] && typeof sampled[hoverIndex][key] === 'number'
                          ? html`
                              <circle
                                key=${key}
                                cx=${xFor(hoverIndex)}
                                cy=${yFor(sampled[hoverIndex][key])}
                                r="4.5"
                                fill=${seriesColors[key].color}
                                stroke="#030712"
                                strokeWidth="1.5"
                              />
                            `
                          : null
                      )}
                    </g>
                  `}

                  ${sampled.map((pt, idx) => {
                    const sliceW = plotW / Math.max(1, sampled.length);
                    return html`
                      <rect
                        key=${pt.date}
                        x=${xFor(idx) - sliceW / 2}
                        y=${pad.top}
                        width=${Math.max(4, sliceW)}
                        height=${plotH}
                        fill="transparent"
                        onMouseEnter=${() => setHoverIndex(idx)}
                      />
                    `;
                  })}
                </svg>
                ${!hasNonZeroRecovered &&
                html`
                  <div style=${{ marginTop: '0.6rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Note: Upstream JHU historical feeds discontinued daily recovery updates after August 2021, so recovered counts may appear as 0 or unavailable in recent windows. Select "All Time" to view earlier recovery curves.
                  </div>
                `}
              </div>
            `}
    </div>
  `;
}
