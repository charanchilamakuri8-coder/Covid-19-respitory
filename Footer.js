import { html } from '../utils/html.js';
import { ShieldPulseIcon } from './Icons.js';
import { formatTimestamp } from '../utils/formatters.js';

export function Footer({ sourceName, lastUpdatedMs }) {
  return html`
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div style=${{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--text-bright)', fontWeight: 800, marginBottom: '0.6rem' }}>
            <${ShieldPulseIcon} size=${20} />
            <span>COVID-19 GUARDIAN</span>
          </div>
          <p style=${{ margin: '0 0 0.75rem', maxWidth: '48ch' }}>
            An educational public health awareness and live epidemiological tracking dashboard.
            Does not provide medical diagnoses or replace licensed clinical care.
          </p>
          <div style=${{ fontSize: '0.8rem' }}>
            Live Statistics Source: <strong>${sourceName || 'disease.sh Open Disease Data API'}</strong>
            <br />
            Last API Update: <span className="mono">${formatTimestamp(lastUpdatedMs)}</span>
          </div>
        </div>

        <div>
          <strong style=${{ color: 'var(--text-bright)', display: 'block', marginBottom: '0.6rem' }}>
            Sections
          </strong>
          <ul style=${{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.35rem' }}>
            <li><a href="#dashboard">Live COVID Dashboard</a></li>
            <li><a href="#symptoms">Symptom Checker</a></li>
            <li><a href="#first-aid">First Aid &amp; Safety</a></li>
            <li><a href="#preparedness">Pandemic Preparedness</a></li>
            <li><a href="#global-map">Global Map &amp; Trends</a></li>
            <li><a href="#education">Education Center</a></li>
            <li><a href="#contact">Contact &amp; Emergency</a></li>
          </ul>
        </div>

        <div>
          <strong style=${{ color: 'var(--text-bright)', display: 'block', marginBottom: '0.6rem' }}>
            Public Health Authorities
          </strong>
          <ul style=${{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.35rem' }}>
            <li>
              <a href="https://www.who.int/emergencies/diseases/novel-coronavirus-2019" target="_blank" rel="noopener noreferrer">
                World Health Organization (WHO)
              </a>
            </li>
            <li>
              <a href="https://data.who.int/dashboards/covid19/cases" target="_blank" rel="noopener noreferrer">
                WHO Global Surveillance Data
              </a>
            </li>
            <li>
              <a href="https://www.cdc.gov/covid/" target="_blank" rel="noopener noreferrer">
                CDC COVID-19 Guidance
              </a>
            </li>
            <li>
              <a href="https://www.ecdc.europa.eu/en/covid-19" target="_blank" rel="noopener noreferrer">
                European CDC (ECDC)
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  `;
}
