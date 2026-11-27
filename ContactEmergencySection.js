import { html } from '../utils/html.js';
import {
  OFFICIAL_RESOURCES,
  EMERGENCY_NUMBERS,
} from '../data/medicalGuidance.js';
import {
  AlertTriangleIcon,
  ExternalLinkIcon,
  PhoneIcon,
} from './Icons.js';

export function ContactEmergencySection() {
  return html`
    <section id="contact" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <${PhoneIcon} size=${14} />
              <span>Verified Official Resources</span>
            </span>
            <h2 className="section-title">Contact &amp; Emergency Medical Guidance</h2>
            <p className="section-subtitle">
              Direct links to official World Health Organization (WHO) and government health
              portals, plus emergency service guidance.
            </p>
          </div>
        </div>

        <div className="cards-grid-3" style=${{ marginBottom: '1.75rem' }}>
          ${OFFICIAL_RESOURCES.map(
            (res) => html`
              <article key=${res.url} className="card card-interactive" style=${{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <span className="symptom-badge" style=${{ marginBottom: '0.6rem', display: 'inline-block', color: 'var(--accent-cyan)', background: 'rgba(56,189,248,0.12)' }}>
                    ${res.region}
                  </span>
                  <h3 className="card-title" style=${{ marginBottom: '0.45rem' }}>${res.name}</h3>
                  <p style=${{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    ${res.description}
                  </p>
                </div>

                <div>
                  <a
                    href=${res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <span>Visit Official Portal</span>
                    <${ExternalLinkIcon} size=${14} />
                  </a>
                </div>
              </article>
            `
          )}
        </div>

        <div className="cards-grid-2">
          <div className="card" style=${{ borderColor: 'var(--border-danger)' }}>
            <div style=${{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span className="icon-box danger">
                <${PhoneIcon} size=${20} />
              </span>
              <div>
                <h3 className="card-title">Emergency Service Numbers</h3>
                <div style=${{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Call your local emergency line immediately for severe breathing difficulty or chest pain
                </div>
              </div>
            </div>

            <div style=${{ display: 'grid', gap: '0.65rem' }}>
              ${EMERGENCY_NUMBERS.map(
                (item) => html`
                  <div
                    key=${item.region}
                    style=${{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '0.7rem 0.9rem',
                      borderRadius: '10px',
                      background: 'rgba(5, 11, 24, 0.72)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <strong style=${{ fontSize: '0.92rem', color: 'var(--text-bright)' }}>${item.region}</strong>
                      <div style=${{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>${item.note}</div>
                    </div>
                    <span className="mono" style=${{ fontWeight: 800, color: '#fca5a5', fontSize: '1.05rem', whiteSpace: 'nowrap' }}>
                      ${item.number}
                    </span>
                  </div>
                `
              )}
            </div>
          </div>

          <div className="card">
            <div style=${{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span className="icon-box warning">
                <${AlertTriangleIcon} size=${20} />
              </span>
              <div>
                <h3 className="card-title">Emergency Medical Guidance</h3>
                <div style=${{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Information to share when contacting urgent medical responders
                </div>
              </div>
            </div>

            <ul className="clean-list">
              <li>
                <strong>State suspected or confirmed COVID-19 upfront:</strong> Tell dispatchers
                or clinic staff before arrival so infection-control precautions are ready.
              </li>
              <li>
                <strong>Describe critical symptoms clearly:</strong> Mention shortness of breath,
                chest pressure, confusion, oxygen saturation readings (if measured), and fever.
              </li>
              <li>
                <strong>Share high-risk medical history:</strong> Age, pregnancy, chronic heart/lung
                disease, diabetes, current medications, and allergies.
              </li>
              <li>
                <strong>Wear a well-fitting mask if tolerated:</strong> Put on a respirator or
                medical mask before paramedics arrive or when entering an emergency facility.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  `;
}
