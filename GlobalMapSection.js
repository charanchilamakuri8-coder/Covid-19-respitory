import { useCallback, useEffect, useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { html } from '../utils/html.js';
import {
  fetchHistoricalTrends,
  fetchWorldTopology,
} from '../services/covidApi.js';
import { HistoricalTrendChart } from './Charts.js';
import { GlobeIcon, RefreshIcon } from './Icons.js';
import { formatNumber, formatTimestamp } from '../utils/formatters.js';

const NAME_ALIASES = {
  'united states of america': 'USA',
  'united kingdom': 'UK',
  'south korea': 'S. Korea',
  'korea, republic of': 'S. Korea',
  'russian federation': 'Russia',
  'russia': 'Russia',
  'iran': 'Iran',
  'vietnam': 'Vietnam',
  'tanzania': 'Tanzania',
  'democratic republic of the congo': 'DRC',
  'republic of the congo': 'Congo',
  'united arab emirates': 'UAE',
  'czechia': 'Czechia',
  'taiwan': 'Taiwan',
  'syria': 'Syria',
  'venezuela': 'Venezuela',
  'bolivia': 'Bolivia',
  'moldova': 'Moldova',
  'laos': "Lao People's Democratic Republic",
};

const REGION_VIEWS = {
  world: { label: 'World', scale: 1, x: 0, y: 0 },
  americas: { label: 'Americas', scale: 1.75, x: 165, y: 0 },
  europe: { label: 'Europe', scale: 2.5, x: -45, y: 85 },
  africa: { label: 'Africa', scale: 2.1, x: -30, y: -25 },
  asia: { label: 'Asia-Pacific', scale: 1.85, x: -200, y: 20 },
};

export function GlobalMapSection({
  overview,
  selectedCountry,
  onSelectCountry,
}) {
  const [topoState, setTopoState] = useState({ loading: true, ok: false, features: [], error: null });
  const [mapMetric, setMapMetric] = useState('cases');
  const [regionKey, setRegionKey] = useState('world');
  const [hoverInfo, setHoverInfo] = useState(null);
  const [lastDays, setLastDays] = useState(90);
  const [historyNonce, setHistoryNonce] = useState(0);
  const [historyState, setHistoryState] = useState({
    loading: true,
    ok: false,
    countryName: 'Global Worldwide',
    series: [],
    error: null,
  });

  const countriesOk = overview.countries.ok && Array.isArray(overview.countries.data);
  const countries = overview.countries.data || [];

  // Load world atlas vector geometry once
  const loadMapGeometry = useCallback(async () => {
    setTopoState((prev) => ({ ...prev, loading: true }));
    const res = await fetchWorldTopology();
    if (res.ok && res.data) {
      const geojson = feature(res.data, res.data.objects.countries);
      setTopoState({
        loading: false,
        ok: true,
        features: geojson.features || [],
        error: null,
      });
    } else {
      setTopoState({
        loading: false,
        ok: false,
        features: [],
        error: res.error || 'Map geometry unavailable.',
      });
    }
  }, []);

  useEffect(() => {
    loadMapGeometry();
  }, [loadMapGeometry]);

  // Load historical trends whenever selected country or timeframe changes
  useEffect(() => {
    let active = true;
    const scope = selectedCountry
      ? selectedCountry.countryInfo?.iso3 || selectedCountry.country
      : 'all';

    setHistoryState((prev) => ({ ...prev, loading: true }));
    fetchHistoricalTrends(scope, lastDays).then((res) => {
      if (!active) return;
      setHistoryState({
        loading: false,
        ok: res.ok,
        countryName: res.countryName,
        series: res.series,
        error: res.error || null,
      });
    });

    return () => {
      active = false;
    };
  }, [selectedCountry, lastDays, historyNonce]);

  // Build fast lookup tables by ISO numeric ID and normalized name
  const countryLookup = useMemo(() => {
    const byId = new Map();
    const byName = new Map();
    for (const c of countries) {
      if (c.countryInfo && typeof c.countryInfo._id === 'number') {
        const padded = String(c.countryInfo._id).padStart(3, '0');
        byId.set(padded, c);
      }
      if (c.country) {
        byName.set(c.country.toLowerCase(), c);
      }
    }
    return { byId, byName };
  }, [countries]);

  const matchFeatureToCountry = (geoFeature) => {
    const rawId = geoFeature.id != null ? String(geoFeature.id).padStart(3, '0') : '';
    if (rawId && countryLookup.byId.has(rawId)) {
      return countryLookup.byId.get(rawId);
    }
    const name = (geoFeature.properties?.name || '').toLowerCase();
    if (countryLookup.byName.has(name)) {
      return countryLookup.byName.get(name);
    }
    const aliased = NAME_ALIASES[name];
    if (aliased && countryLookup.byName.has(aliased.toLowerCase())) {
      return countryLookup.byName.get(aliased.toLowerCase());
    }
    return null;
  };

  const maxMetricVal = useMemo(() => {
    let max = 0;
    for (const c of countries) {
      const v = c[mapMetric];
      if (typeof v === 'number' && v > max) max = v;
    }
    return max || 1;
  }, [countries, mapMetric]);

  const getFillColor = (countryData) => {
    if (!countriesOk || !countryData || typeof countryData[mapMetric] !== 'number') {
      return '#111d38';
    }
    const val = countryData[mapMetric];
    if (val <= 0) return '#152547';
    // Log-scaled intensity so both mid-size and high-volume nations remain distinct
    const ratio = Math.min(1, Math.log10(val + 1) / Math.log10(maxMetricVal + 1));
    if (ratio > 0.85) return '#ef4444';
    if (ratio > 0.7) return '#f97316';
    if (ratio > 0.52) return '#0284c7';
    if (ratio > 0.34) return '#0ea5e9';
    return '#1d4ed8';
  };

  const width = 920;
  const height = 470;
  const pathGenerator = useMemo(() => {
    const projection = geoNaturalEarth1().scale(168).translate([width / 2, height / 2 + 16]);
    return geoPath(projection);
  }, []);

  const region = REGION_VIEWS[regionKey] || REGION_VIEWS.world;
  const activePanelStats = selectedCountry || (overview.global.ok ? overview.global.data : null);

  return html`
    <section id="global-map" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <${GlobeIcon} size=${14} />
              <span>Interactive Geographic Surveillance</span>
            </span>
            <h2 className="section-title">Global COVID-19 Map &amp; Historical Trends</h2>
            <p className="section-subtitle">
              Hover or click any country on the interactive world map to inspect live
              country-wise statistics and historical case/recovery trajectories.
            </p>
          </div>

          <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <select
              className="select-field"
              aria-label="Select country to inspect"
              value=${selectedCountry ? selectedCountry.country : ''}
              onChange=${(e) => {
                const name = e.target.value;
                if (!name) {
                  onSelectCountry(null);
                } else {
                  const found = countries.find((c) => c.country === name);
                  if (found) onSelectCountry(found);
                }
              }}
            >
              <option value="">Global Worldwide Overview</option>
              ${countries.map(
                (c) => html`<option key=${c.country} value=${c.country}>${c.country}</option>`
              )}
            </select>

            ${selectedCountry &&
            html`
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick=${() => onSelectCountry(null)}
              >
                Reset to Global
              </button>
            `}
          </div>
        </div>

        <div className="map-layout">
          <div className="card">
            <div style=${{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.9rem' }}>
              <div className="chart-controls" role="group" aria-label="Map color metric">
                ${[
                  { id: 'cases', label: 'Confirmed' },
                  { id: 'active', label: 'Active' },
                  { id: 'deaths', label: 'Deaths' },
                  { id: 'casesPerOneMillion', label: 'Per 1M' },
                ].map(
                  (m) => html`
                    <button
                      key=${m.id}
                      type="button"
                      className=${`chip-btn ${mapMetric === m.id ? 'active' : ''}`}
                      onClick=${() => setMapMetric(m.id)}
                    >
                      ${m.label}
                    </button>
                  `
                )}
              </div>

              <div className="chart-controls" role="group" aria-label="Map region focus">
                ${Object.entries(REGION_VIEWS).map(
                  ([key, cfg]) => html`
                    <button
                      key=${key}
                      type="button"
                      className=${`chip-btn ${regionKey === key ? 'active' : ''}`}
                      onClick=${() => setRegionKey(key)}
                    >
                      ${cfg.label}
                    </button>
                  `
                )}
              </div>
            </div>

            <div className="map-canvas-wrap">
              ${topoState.loading
                ? html`<div className="skeleton" style=${{ height: '410px' }}></div>`
                : !topoState.ok
                  ? html`
                      <div style=${{ padding: '2rem', textAlign: 'center' }}>
                        <div className="alert-banner error" style=${{ justifyContent: 'center' }}>
                          <div>
                            <strong>Interactive Map Geometry Unavailable</strong>
                            <div style=${{ fontSize: '0.86rem', marginTop: '0.25rem' }}>
                              ${topoState.error} You can still use the country selector dropdown above.
                            </div>
                          </div>
                        </div>
                        <button type="button" className="btn btn-secondary btn-sm" onClick=${loadMapGeometry}>
                          <${RefreshIcon} size=${14} />
                          <span>Retry Map Load</span>
                        </button>
                      </div>
                    `
                  : html`
                      <svg
                        viewBox=${`0 0 ${width} ${height}`}
                        className="map-svg"
                        role="img"
                        aria-label="Interactive Global COVID-19 Map"
                        onMouseLeave=${() => setHoverInfo(null)}
                      >
                        <g
                          transform=${`translate(${width / 2 + region.x}, ${height / 2 + region.y}) scale(${region.scale}) translate(${-width / 2}, ${-height / 2})`}
                          style=${{ transition: 'transform 0.45s var(--ease-smooth)' }}
                        >
                          ${topoState.features.map((geo, idx) => {
                            const matched = matchFeatureToCountry(geo);
                            const isSelected =
                              Boolean(selectedCountry && matched && selectedCountry.country === matched.country);
                            const d = pathGenerator(geo);
                            if (!d) return null;
                            const labelName = matched?.country || geo.properties?.name || 'Territory';

                            return html`
                              <path
                                key=${geo.id || idx}
                                d=${d}
                                className=${`map-country ${isSelected ? 'active' : ''}`}
                                fill=${isSelected ? '#38bdf8' : getFillColor(matched)}
                                tabIndex=${matched ? 0 : -1}
                                role=${matched ? 'button' : undefined}
                                aria-label=${matched ? `Inspect COVID-19 statistics for ${labelName}` : undefined}
                                onMouseMove=${(e) => {
                                  const rect = e.currentTarget.ownerSVGElement.getBoundingClientRect();
                                  setHoverInfo({
                                    x: e.clientX - rect.left,
                                    y: e.clientY - rect.top,
                                    maxW: rect.width,
                                    maxH: rect.height,
                                    name: labelName,
                                    country: matched,
                                  });
                                }}
                                onClick=${() => {
                                  if (matched) onSelectCountry(matched);
                                }}
                                onKeyDown=${(e) => {
                                  if (matched && (e.key === 'Enter' || e.key === ' ')) {
                                    e.preventDefault();
                                    onSelectCountry(matched);
                                  }
                                }}
                              />
                            `;
                          })}
                        </g>
                      </svg>
                    `}

              ${hoverInfo &&
              html`
                <div
                  className="map-tooltip"
                  style=${{
                    left: `${Math.max(8, Math.min(hoverInfo.x + 14, (hoverInfo.maxW || 600) - 195))}px`,
                    top: `${Math.max(8, Math.min(hoverInfo.y - 12, (hoverInfo.maxH || 400) - 96))}px`,
                  }}
                >
                  <div style=${{ fontWeight: 700, marginBottom: '0.25rem' }}>
                    ${hoverInfo.name}
                  </div>
                  ${hoverInfo.country
                    ? html`
                        <div className="mono" style=${{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          <div>Cases: <strong style=${{ color: '#fff' }}>${formatNumber(hoverInfo.country.cases)}</strong></div>
                          <div>Active: <strong style=${{ color: '#fcd34d' }}>${formatNumber(hoverInfo.country.active)}</strong></div>
                          <div>Deaths: <strong style=${{ color: '#fca5a5' }}>${formatNumber(hoverInfo.country.deaths)}</strong></div>
                        </div>
                      `
                    : html`<div style=${{ fontSize: '0.76rem', color: '#fca5a5' }}>Live stats unavailable</div>`}
                </div>
              `}
            </div>

            <div className="map-legend">
              <span>Click any country to load its stats &amp; historical trend below.</span>
              <div className="legend-scale">
                <span>Lower</span>
                <span className="legend-swatch" style=${{ background: '#1d4ed8' }}></span>
                <span className="legend-swatch" style=${{ background: '#0ea5e9' }}></span>
                <span className="legend-swatch" style=${{ background: '#0284c7' }}></span>
                <span className="legend-swatch" style=${{ background: '#f97316' }}></span>
                <span className="legend-swatch" style=${{ background: '#ef4444' }}></span>
                <span>Higher</span>
              </div>
            </div>
          </div>

          <aside className="card" style=${{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <div className="card-header">
                <div style=${{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  ${selectedCountry?.countryInfo?.flag &&
                  html`
                    <img
                      src=${selectedCountry.countryInfo.flag}
                      alt=""
                      style=${{ width: '34px', height: '23px', borderRadius: '4px', objectFit: 'cover' }}
                    />
                  `}
                  <div>
                    <h3 className="card-title">
                      ${selectedCountry ? selectedCountry.country : 'Global Worldwide'}
                    </h3>
                    <div style=${{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      ${selectedCountry
                        ? `${selectedCountry.continent || 'Region'} • Population: ${formatNumber(selectedCountry.population)}`
                        : 'Aggregated global surveillance view'}
                    </div>
                  </div>
                </div>
              </div>

              ${!activePanelStats
                ? html`
                    <div className="alert-banner error">
                      <span>Statistics unavailable while live COVID-19 API is offline.</span>
                    </div>
                  `
                : html`
                    <div style=${{ display: 'grid', gap: '0.7rem' }}>
                      ${[
                        { label: 'Total Confirmed Cases', val: activePanelStats.cases, color: 'var(--accent-cyan)' },
                        { label: 'Daily New Cases', val: activePanelStats.todayCases, color: '#c4b5fd', prefix: '+' },
                        { label: 'Active Cases', val: activePanelStats.active, color: '#fcd34d' },
                        { label: 'Recovered Cases', val: activePanelStats.recovered, color: '#6ee7b7' },
                        { label: 'Total Deaths', val: activePanelStats.deaths, color: '#fca5a5' },
                        { label: 'Tests Reported', val: activePanelStats.tests, color: 'var(--text-bright)' },
                        { label: 'Cases per 1M', val: activePanelStats.casesPerOneMillion, color: 'var(--text-bright)' },
                      ].map(
                        (row) => html`
                          <div
                            key=${row.label}
                            style=${{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '0.6rem 0.8rem',
                              borderRadius: '10px',
                              background: 'rgba(5, 11, 24, 0.72)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            <span style=${{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>${row.label}</span>
                            <strong className="mono" style=${{ color: row.color }}>
                              ${typeof row.val === 'number'
                                ? `${row.prefix || ''}${formatNumber(row.val)}`
                                : 'Unavailable'}
                            </strong>
                          </div>
                        `
                      )}
                    </div>
                  `}
            </div>

            <div style=${{ fontSize: '0.78rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
              Last API update:{' '}
              <span className="mono" style=${{ color: 'var(--text-bright)' }}>
                ${activePanelStats ? formatTimestamp(activePanelStats.updated) : 'Unavailable'}
              </span>
            </div>
          </aside>
        </div>

        <${HistoricalTrendChart}
          historyState=${historyState}
          lastDays=${lastDays}
          onChangeDays=${setLastDays}
          onRetry=${() => setHistoryNonce((n) => n + 1)}
          onResetCountry=${() => onSelectCountry(null)}
          hasSelectedCountry=${Boolean(selectedCountry)}
        />
      </div>
    </section>
  `;
}
