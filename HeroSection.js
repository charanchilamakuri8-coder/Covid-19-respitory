import { html } from '../utils/html.js';
import { AnimatedCounter } from './AnimatedCounter.js';
import { ActivityIcon, AlertTriangleIcon, ShieldPulseIcon } from './Icons.js';
import { formatTimestamp } from '../utils/formatters.js';

export function HeroSection({ globalState, fetchedAt, sourceName, onJumpTo }) {
  const loading = globalState.loading;
  const available = globalState.ok && Boolean(globalState.data);
  const data = globalState.data || {};
  const updatedText = available
    ? formatTimestamp(data.updated)
    : 'Unavailable';

  return html`
    <section id="top" className="hero">
      <div className="container hero-grid">
        <div className="animate-in">
          <span className="section-eyebrow">
            <${ShieldPulseIcon} size=${15} />
            <span>Educational Public Health &amp; Live Surveillance</span>
          </span>

          <h1 className="hero-title">
            Real-Time Global Tracking &amp;
            <span className="hero-gradient"> Verified COVID-19 Guidance</span>
          </h1>

          <p className="hero-lead">
            COVID-19 GUARDIAN combines transparent live epidemiological reporting from
            public health APIs with WHO and government-aligned symptom guidance,
            first-aid safety, and future pandemic preparedness.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick=${() => onJumpTo('dashboard')}
            >
              <${ActivityIcon} size=${18} />
              <span>Explore Live Dashboard</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick=${() => onJumpTo('symptoms')}
            >
              <span>Check Symptoms</span>
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick=${() => onJumpTo('contact')}
            >
              <${AlertTriangleIcon} size=${17} />
              <span>Emergency Guidance</span>
            </button>
          </div>

          <div className="hero-meta">
            <span className="hero-meta-item">
              <strong>Data Source:</strong>
              <span>${sourceName || 'disease.sh Open Disease Data API'}</span>
            </span>
            <span className="hero-meta-item">
              <strong>Last Updated:</strong>
              <span className="mono">${updatedText}</span>
            </span>
          </div>
        </div>

        <aside className="hero-panel animate-in" aria-label="Live global snapshot">
          <div className="hero-panel-top">
            <div>
              <div style=${{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Global Telemetry Snapshot
              </div>
              <div style=${{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                ${fetchedAt ? `Last checked: ${formatTimestamp(fetchedAt)}` : 'Checking live API...'}
              </div>
            </div>
            <span className=${`status-pill ${available ? 'live' : 'unavailable'}`}>
              <span className="status-dot" aria-hidden="true"></span>
              <span>${loading ? 'Syncing' : available ? 'Live' : 'Unavailable'}</span>
            </span>
          </div>

          <div className="hero-kpi-grid">
            <div className="hero-kpi">
              <div className="hero-kpi-label">Total Confirmed</div>
              <div className="hero-kpi-value" style=${{ color: 'var(--accent-cyan)' }}>
                <${AnimatedCounter} value=${data.cases} loading=${loading} available=${available} />
              </div>
            </div>
            <div className="hero-kpi">
              <div className="hero-kpi-label">Active Cases</div>
              <div className="hero-kpi-value" style=${{ color: '#fcd34d' }}>
                <${AnimatedCounter} value=${data.active} loading=${loading} available=${available} />
              </div>
            </div>
            <div className="hero-kpi">
              <div className="hero-kpi-label">Recovered Cases</div>
              <div className="hero-kpi-value" style=${{ color: '#6ee7b7' }}>
                <${AnimatedCounter} value=${data.recovered} loading=${loading} available=${available} />
              </div>
            </div>
            <div className="hero-kpi">
              <div className="hero-kpi-label">Total Deaths</div>
              <div className="hero-kpi-value" style=${{ color: '#fca5a5' }}>
                <${AnimatedCounter} value=${data.deaths} loading=${loading} available=${available} />
              </div>
            </div>
          </div>

          <div style=${{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Daily new cases today:${' '}
            <strong className="mono" style=${{ color: 'var(--text-bright)' }}>
              ${loading
                ? 'Loading...'
                : available && typeof data.todayCases === 'number'
                  ? `+${data.todayCases.toLocaleString('en-US')}`
                  : 'Unavailable'}
            </strong>
          </div>
        </aside>
      </div>
    </section>
  `;
}
