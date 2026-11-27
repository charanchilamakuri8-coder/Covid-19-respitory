import { useMemo, useState } from 'react';
import { html } from '../utils/html.js';
import { AnimatedCounter } from './AnimatedCounter.js';
import { OutcomeDonutChart, TopCountriesBarChart } from './Charts.js';
import { ActivityIcon, RefreshIcon } from './Icons.js';
import { formatNumber, formatTimestamp } from '../utils/formatters.js';

export function LiveDashboard({
  overview,
  loading,
  onRefresh,
  selectedCountry,
  onSelectCountry,
}) {
  const [search, setSearch] = useState('');
  const [continent, setContinent] = useState('All');
  const [sortBy, setSortBy] = useState('cases');
  const [sortDir, setSortDir] = useState('desc');
  const [showAllRows, setShowAllRows] = useState(false);

  const globalOk = overview.global.ok && Boolean(overview.global.data);
  const countriesOk = overview.countries.ok && Array.isArray(overview.countries.data);
  const g = overview.global.data || {};
  const countries = overview.countries.data || [];

  const continents = useMemo(() => {
    const set = new Set(['All']);
    for (const c of countries) {
      if (c.continent) set.add(c.continent);
    }
    return Array.from(set);
  }, [countries]);

  const filteredCountries = useMemo(() => {
    if (!countriesOk) return [];
    const term = search.trim().toLowerCase();

    return countries
      .filter((c) => {
        const matchesContinent = continent === 'All' || c.continent === continent;
        const matchesSearch =
          !term ||
          c.country.toLowerCase().includes(term) ||
          (c.countryInfo?.iso3 || '').toLowerCase().includes(term);
        return matchesContinent && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'country') {
          return sortDir === 'asc'
            ? a.country.localeCompare(b.country)
            : b.country.localeCompare(a.country);
        }
        const va = typeof a[sortBy] === 'number' ? a[sortBy] : -1;
        const vb = typeof b[sortBy] === 'number' ? b[sortBy] : -1;
        return sortDir === 'asc' ? va - vb : vb - va;
      });
  }, [countries, countriesOk, search, continent, sortBy, sortDir]);

  const displayedRows = showAllRows ? filteredCountries : filteredCountries.slice(0, 15);

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(col);
      setSortDir(col === 'country' ? 'asc' : 'desc');
    }
  };

  const jumpToMap = () => {
    const mapEl = document.getElementById('global-map');
    if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const kpis = [
    {
      label: 'Total Confirmed Cases',
      value: g.cases,
      accent: 'var(--accent-cyan)',
      sub: globalOk && typeof g.affectedCountries === 'number'
        ? `${g.affectedCountries} reporting countries/territories`
        : 'Global cumulative confirmed',
    },
    {
      label: 'Active Cases',
      value: g.active,
      accent: 'var(--accent-amber)',
      sub: globalOk && typeof g.critical === 'number'
        ? `${formatNumber(g.critical)} critical cases`
        : 'Currently active infections',
    },
    {
      label: 'Recovered Cases',
      value: g.recovered,
      accent: 'var(--accent-emerald)',
      sub: globalOk && typeof g.todayRecovered === 'number'
        ? `+${formatNumber(g.todayRecovered)} reported today`
        : 'Cumulative recoveries',
    },
    {
      label: 'Total Deaths',
      value: g.deaths,
      accent: 'var(--accent-crimson)',
      sub: globalOk && typeof g.todayDeaths === 'number'
        ? `+${formatNumber(g.todayDeaths)} deaths today`
        : 'Cumulative confirmed deaths',
    },
    {
      label: 'Daily New Cases',
      value: g.todayCases,
      accent: 'var(--accent-purple)',
      sub: globalOk && typeof g.casesPerOneMillion === 'number'
        ? `${formatNumber(g.casesPerOneMillion)} cases / 1M`
        : 'Newly reported in latest cycle',
    },
  ];

  return html`
    <section id="dashboard" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <${ActivityIcon} size=${14} />
              <span>Live Epidemiological Telemetry</span>
            </span>
            <h2 className="section-title">Live COVID-19 Global Dashboard</h2>
            <p className="section-subtitle">
              Real-time global and country-wise tracking sourced from${' '}
              <a href=${overview.sourceUrl || 'https://disease.sh/'} target="_blank" rel="noopener noreferrer">
                ${overview.sourceName || 'disease.sh Open Disease Data API'}
              </a>.
              Never displays simulated numbers when an API is unreachable.
            </p>
          </div>

          <div style=${{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.45rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick=${onRefresh}
              disabled=${loading}
            >
              <${RefreshIcon} size=${14} spinning=${loading} />
              <span>${loading ? 'Updating Live Data...' : 'Sync Latest Data'}</span>
            </button>
            <div style=${{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              API Updated:{' '}
              <strong className="mono" style=${{ color: 'var(--text-bright)' }}>
                ${globalOk ? formatTimestamp(g.updated) : 'Unavailable'}
              </strong>
            </div>
          </div>
        </div>

        ${(!globalOk || !countriesOk) && !loading &&
        html`
          <div className="alert-banner error" role="alert">
            <div>
              <strong>Live Data Partially or Fully Unavailable</strong>
              <div style=${{ fontSize: '0.88rem', marginTop: '0.2rem' }}>
                ${overview.global.error || overview.countries.error || 'Unable to reach public COVID-19 API.'}
                {' '}Last attempt: <span className="mono">${formatTimestamp(overview.fetchedAt)}</span>.
              </div>
            </div>
            <button type="button" className="btn btn-danger btn-sm" onClick=${onRefresh}>
              Retry Connection
            </button>
          </div>
        `}

        <div className="kpi-grid">
          ${kpis.map(
            (kpi) => html`
              <article
                key=${kpi.label}
                className="card kpi-card"
                style=${{ '--kpi-accent': kpi.accent }}
              >
                <div className="kpi-label">${kpi.label}</div>
                <div className="kpi-value">
                  <${AnimatedCounter}
                    value=${kpi.value}
                    loading=${loading}
                    available=${globalOk}
                  />
                </div>
                <div className="kpi-sub">${kpi.sub}</div>
              </article>
            `
          )}
        </div>

        <div className="dashboard-split">
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Global Case Outcome Distribution</h3>
                <div style=${{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Interactive share of reported recovered, active, and fatal outcomes
                </div>
              </div>
            </div>
            <${OutcomeDonutChart}
              globalData=${g}
              loading=${loading}
              available=${globalOk}
            />
          </div>

          <div className="card">
            <${TopCountriesBarChart}
              countries=${countries}
              loading=${loading}
              available=${countriesOk}
              onSelectCountry=${(country) => {
                onSelectCountry(country);
                jumpToMap();
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="table-toolbar">
            <div>
              <h3 className="card-title">Country-Wise Statistics</h3>
              <div style=${{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                ${countriesOk
                  ? `Showing ${displayedRows.length} of ${filteredCountries.length} matching countries. Click a row to view its map & historical trend.`
                  : 'Country statistics unavailable while API is offline.'}
              </div>
            </div>

            <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <input
                type="search"
                className="input-field"
                placeholder="Search country or ISO3..."
                aria-label="Search country statistics"
                value=${search}
                onInput=${(e) => setSearch(e.target.value)}
              />
              <select
                className="select-field"
                aria-label="Filter by continent"
                value=${continent}
                onChange=${(e) => setContinent(e.target.value)}
              >
                ${continents.map((cont) => html`<option key=${cont} value=${cont}>${cont}</option>`)}
              </select>
            </div>
          </div>

          ${selectedCountry &&
          html`
            <div className="alert-banner info" style=${{ marginBottom: '1rem' }}>
              <div style=${{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                ${selectedCountry.countryInfo?.flag &&
                html`<img className="country-flag" src=${selectedCountry.countryInfo.flag} alt="" />`}
                <span>
                  Selected Country: <strong>${selectedCountry.country}</strong>
                  {' '}— Confirmed: <span className="mono">${formatNumber(selectedCountry.cases)}</span>
                </span>
              </div>
              <div style=${{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick=${jumpToMap}>
                  Inspect on Map &amp; Trend
                </button>
                <button type="button" className="btn btn-secondary btn-sm" onClick=${() => onSelectCountry(null)}>
                  Clear Selection
                </button>
              </div>
            </div>
          `}

          ${loading
            ? html`<div className="skeleton" style=${{ height: '320px', borderRadius: '12px' }}></div>`
            : !countriesOk
              ? html`
                  <div className="alert-banner error">
                    <span>Country-level API data is currently unavailable.</span>
                  </div>
                `
              : html`
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>
                            <button type="button" className="sort-btn" onClick=${() => handleSort('country')}>
                              Country ${sortBy === 'country' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                            </button>
                          </th>
                          <th>
                            <button type="button" className="sort-btn" onClick=${() => handleSort('cases')}>
                              Total Cases ${sortBy === 'cases' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                            </button>
                          </th>
                          <th>
                            <button type="button" className="sort-btn" onClick=${() => handleSort('todayCases')}>
                              Daily New ${sortBy === 'todayCases' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                            </button>
                          </th>
                          <th>
                            <button type="button" className="sort-btn" onClick=${() => handleSort('active')}>
                              Active ${sortBy === 'active' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                            </button>
                          </th>
                          <th>
                            <button type="button" className="sort-btn" onClick=${() => handleSort('recovered')}>
                              Recovered ${sortBy === 'recovered' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                            </button>
                          </th>
                          <th>
                            <button type="button" className="sort-btn" onClick=${() => handleSort('deaths')}>
                              Deaths ${sortBy === 'deaths' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                            </button>
                          </th>
                          <th>
                            <button type="button" className="sort-btn" onClick=${() => handleSort('casesPerOneMillion')}>
                              Cases / 1M ${sortBy === 'casesPerOneMillion' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                            </button>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        ${displayedRows.length === 0
                          ? html`
                              <tr>
                                <td colSpan="7" style=${{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                                  No countries match "${search}".
                                </td>
                              </tr>
                            `
                          : displayedRows.map((c) => {
                              const isSelected = selectedCountry?.country === c.country;
                              return html`
                                <tr
                                  key=${c.country}
                                  className=${isSelected ? 'selected-row' : ''}
                                  onClick=${() => onSelectCountry(c)}
                                  tabIndex="0"
                                  onKeyDown=${(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      onSelectCountry(c);
                                    }
                                  }}
                                >
                                  <td>
                                    <div className="country-cell">
                                      ${c.countryInfo?.flag &&
                                      html`<img className="country-flag" src=${c.countryInfo.flag} alt="" loading="lazy" />`}
                                      <span>${c.country}</span>
                                    </div>
                                  </td>
                                  <td className="mono">${formatNumber(c.cases)}</td>
                                  <td className="mono" style=${{ color: '#c4b5fd' }}>
                                    ${typeof c.todayCases === 'number' ? `+${formatNumber(c.todayCases)}` : 'Unavailable'}
                                  </td>
                                  <td className="mono" style=${{ color: '#fcd34d' }}>${formatNumber(c.active)}</td>
                                  <td className="mono" style=${{ color: '#6ee7b7' }}>${formatNumber(c.recovered)}</td>
                                  <td className="mono" style=${{ color: '#fca5a5' }}>${formatNumber(c.deaths)}</td>
                                  <td className="mono">${formatNumber(c.casesPerOneMillion)}</td>
                                </tr>
                              `;
                            })}
                      </tbody>
                    </table>
                  </div>

                  ${filteredCountries.length > 15 &&
                  html`
                    <div style=${{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick=${() => setShowAllRows((prev) => !prev)}
                      >
                        ${showAllRows
                          ? 'Show Top 15 Countries'
                          : `Show All ${filteredCountries.length} Countries`}
                      </button>
                    </div>
                  `}
                `}
        </div>
      </div>
    </section>
  `;
}
