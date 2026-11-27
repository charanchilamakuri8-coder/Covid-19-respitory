import { html } from '../utils/html.js';
import {
  FIRST_AID_SECTIONS,
  EMERGENCY_WARNING_SIGNS,
} from '../data/medicalGuidance.js';
import {
  AlertTriangleIcon,
  HeartPulseIcon,
  PhoneIcon,
} from './Icons.js';

export function FirstAidSection({ onJumpTo }) {
  return html`
    <section id="first-aid" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <${HeartPulseIcon} size=${14} />
              <span>Care &amp; Isolation Safety</span>
            </span>
            <h2 className="section-title">First Aid &amp; Home Safety Guidance</h2>
            <p className="section-subtitle">
              Practical steps for safe home isolation, hydration and rest, contacting a
              clinician, and recognizing emergency warning signs immediately.
            </p>
          </div>
        </div>

        <div className="cards-grid-2" style=${{ marginBottom: '1.5rem' }}>
          ${FIRST_AID_SECTIONS.map(
            (item) => html`
              <article key=${item.id} className="card card-interactive">
                <div className="card-header" style=${{ marginBottom: '0.5rem' }}>
                  <h3 className="card-title">${item.title}</h3>
                </div>
                <ul className="clean-list">
                  ${item.points.map((pt, idx) => html`<li key=${idx}>${pt}</li>`)}
                </ul>
              </article>
            `
          )}
        </div>

        <div
          className="card"
          style=${{
            borderColor: 'var(--border-danger)',
            background: 'linear-gradient(160deg, rgba(127, 29, 29, 0.25), rgba(9, 17, 36, 0.96))',
          }}
        >
          <div style=${{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.25rem' }}>
            <div style=${{ flex: '1 1 520px' }}>
              <div style=${{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <span className="icon-box danger">
                  <${AlertTriangleIcon} size=${22} />
                </span>
                <div>
                  <h3 className="card-title" style=${{ color: '#fecaca' }}>
                    Emergency Warning Signs — Seek Immediate Medical Care
                  </h3>
                  <div style=${{ fontSize: '0.86rem', color: '#fca5a5' }}>
                    If anyone shows any of these signs, call emergency medical services immediately.
                  </div>
                </div>
              </div>

              <ul className="clean-list" style=${{ color: '#fee2e2' }}>
                ${EMERGENCY_WARNING_SIGNS.map(
                  (sign, idx) => html`<li key=${idx}><strong>${sign}</strong></li>`
                )}
              </ul>
            </div>

            <div style=${{ display: 'flex', flexDirection: 'column', gap: '0.65rem', minWidth: '220px' }}>
              <button
                type="button"
                className="btn btn-danger"
                onClick=${() => onJumpTo('contact')}
              >
                <${PhoneIcon} size=${16} />
                <span>View Emergency Helplines</span>
              </button>
              <div style=${{ fontSize: '0.8rem', color: '#fca5a5' }}>
                Note: This list is not all-inclusive. Contact a medical provider for any
                severe or concerning symptom.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
