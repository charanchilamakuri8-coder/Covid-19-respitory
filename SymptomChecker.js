import { useMemo, useState } from 'react';
import { html } from '../utils/html.js';
import {
  SYMPTOM_ITEMS,
  evaluateSymptomGuidance,
} from '../data/medicalGuidance.js';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  HeartPulseIcon,
} from './Icons.js';

export function SymptomChecker({ onJumpTo }) {
  const [selectedIds, setSelectedIds] = useState([]);

  const toggleSymptom = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const guidance = useMemo(
    () => evaluateSymptomGuidance(selectedIds),
    [selectedIds]
  );

  const toneClass =
    guidance.level === 'urgent'
      ? 'error'
      : guidance.level === 'moderate'
        ? 'warning'
        : 'info';

  return html`
    <section id="symptoms" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <${HeartPulseIcon} size=${14} />
              <span>Interactive Public Health Triage</span>
            </span>
            <h2 className="section-title">COVID-19 Symptom Checker</h2>
            <p className="section-subtitle">
              Select any symptoms you or someone in your household are experiencing
              to review general public health guidance.
            </p>
          </div>

          ${selectedIds.length > 0 &&
          html`
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick=${() => setSelectedIds([])}
            >
              Clear Selection (${selectedIds.length})
            </button>
          `}
        </div>

        <div className="symptom-layout">
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Select Symptoms</h3>
                <div style=${{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Click each symptom that applies. Urgent warning symptoms are highlighted.
                </div>
              </div>
            </div>

            <div className="symptom-grid" role="group" aria-label="COVID-19 symptoms">
              ${SYMPTOM_ITEMS.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                const isUrgent = item.category === 'urgent';
                return html`
                  <button
                    key=${item.id}
                    type="button"
                    aria-pressed=${isSelected}
                    className=${`symptom-card ${isUrgent ? 'urgent' : ''} ${isSelected ? 'selected' : ''}`}
                    onClick=${() => toggleSymptom(item.id)}
                  >
                    <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '0.5rem' }}>
                      <span className=${`symptom-badge ${isUrgent ? 'urgent' : ''}`}>
                        ${isUrgent
                          ? 'Urgent Sign'
                          : item.category === 'distinctive'
                            ? 'Key Sign'
                            : 'Common'}
                      </span>
                      <span style=${{ color: isSelected ? 'var(--accent-cyan)' : 'var(--text-muted)', fontWeight: 700, fontSize: '0.85rem' }}>
                        ${isSelected ? '✓ Selected' : '+ Select'}
                      </span>
                    </div>
                    <strong style=${{ fontSize: '0.96rem', color: 'var(--text-bright)' }}>
                      ${item.label}
                    </strong>
                    <span style=${{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      ${item.description}
                    </span>
                  </button>
                `;
              })}
            </div>
          </div>

          <aside className="card" aria-live="polite">
            <div className="card-header">
              <h3 className="card-title">General Health Guidance</h3>
              <span className="mono" style=${{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                ${selectedIds.length} selected
              </span>
            </div>

            <div className=${`alert-banner ${toneClass}`} style=${{ marginBottom: '1rem' }}>
              <div style=${{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                ${guidance.level === 'urgent'
                  ? html`<${AlertTriangleIcon} size=${22} />`
                  : html`<${CheckCircleIcon} size=${20} />`}
                <div>
                  <strong style=${{ display: 'block', fontSize: '1rem', marginBottom: '0.25rem' }}>
                    ${guidance.title}
                  </strong>
                  <span style=${{ fontSize: '0.9rem' }}>${guidance.summary}</span>
                </div>
              </div>
            </div>

            <div>
              <strong style=${{ fontSize: '0.9rem', color: 'var(--text-bright)' }}>
                Recommended Next Steps:
              </strong>
              <ul className="clean-list">
                ${guidance.steps.map(
                  (step, idx) => html`<li key=${idx}>${step}</li>`
                )}
              </ul>
            </div>

            <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '1.25rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick=${() => onJumpTo('first-aid')}
              >
                View First Aid &amp; Home Care
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick=${() => onJumpTo('contact')}
              >
                Emergency Numbers &amp; Resources
              </button>
            </div>

            <div className="disclaimer-box" role="note">
              <strong>Not a Medical Diagnosis:</strong> This tool provides educational public
              health information based on WHO and CDC guidance. It cannot diagnose COVID-19 or
              any medical condition. Always consult a qualified healthcare professional for
              medical evaluation, testing, and treatment decisions.
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;
}
