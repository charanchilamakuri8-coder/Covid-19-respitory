import { useEffect, useMemo, useState } from 'react';
import { html } from '../utils/html.js';
import {
  PREPAREDNESS_PILLARS,
  PREPAREDNESS_CHECKLIST,
} from '../data/medicalGuidance.js';
import { CheckCircleIcon, ShieldPulseIcon } from './Icons.js';

const STORAGE_KEY = 'covid19_guardian_preparedness_v1';

export function PreparednessSection() {
  const [checkedMap, setCheckedMap] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [checkedMap]);

  const categories = useMemo(() => {
    const set = new Set(['All']);
    for (const item of PREPAREDNESS_CHECKLIST) {
      set.add(item.category);
    }
    return Array.from(set);
  }, []);

  const visibleItems = useMemo(() => {
    if (categoryFilter === 'All') return PREPAREDNESS_CHECKLIST;
    return PREPAREDNESS_CHECKLIST.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const completedCount = PREPAREDNESS_CHECKLIST.filter((item) => Boolean(checkedMap[item.id])).length;
  const totalCount = PREPAREDNESS_CHECKLIST.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  const toggleItem = (id) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return html`
    <section id="preparedness" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <${ShieldPulseIcon} size=${14} />
              <span>Resilience &amp; Prevention</span>
            </span>
            <h2 className="section-title">Future Pandemic Preparedness</h2>
            <p className="section-subtitle">
              Build lasting household readiness for respiratory outbreaks through evidence-based
              hygiene, mask filtration, vaccination awareness, and a personal supply checklist.
            </p>
          </div>
        </div>

        <div className="cards-grid-4" style=${{ marginBottom: '1.75rem' }}>
          ${PREPAREDNESS_PILLARS.map(
            (pillar) => html`
              <article key=${pillar.id} className="card card-interactive">
                <h3 className="card-title" style=${{ marginBottom: '0.45rem' }}>${pillar.title}</h3>
                <p style=${{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  ${pillar.summary}
                </p>
                <ul className="clean-list" style=${{ fontSize: '0.86rem' }}>
                  ${pillar.bullets.map((b, idx) => html`<li key=${idx}>${b}</li>`)}
                </ul>
              </article>
            `
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Interactive Emergency Preparedness Checklist</h3>
              <div style=${{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Your progress is saved locally in your browser. Check off items as you prepare your household.
              </div>
            </div>

            <div style=${{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className="mono" style=${{ fontSize: '0.88rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                ${completedCount}/${totalCount} Ready (${progressPct}%)
              </span>
              ${completedCount > 0 &&
              html`
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick=${() => setCheckedMap({})}
                >
                  Reset
                </button>
              `}
            </div>
          </div>

          <div className="progress-track" role="progressbar" aria-valuenow=${progressPct} aria-valuemin="0" aria-valuemax="100" style=${{ marginBottom: '1.1rem' }}>
            <div className="progress-fill" style=${{ width: `${progressPct}%` }}></div>
          </div>

          <div className="chart-controls" style=${{ marginBottom: '1rem' }} role="group" aria-label="Filter checklist by category">
            ${categories.map(
              (cat) => html`
                <button
                  key=${cat}
                  type="button"
                  className=${`chip-btn ${categoryFilter === cat ? 'active' : ''}`}
                  onClick=${() => setCategoryFilter(cat)}
                >
                  ${cat}
                </button>
              `
            )}
          </div>

          <div className="cards-grid-2">
            ${visibleItems.map((item) => {
              const checked = Boolean(checkedMap[item.id]);
              return html`
                <label
                  key=${item.id}
                  className=${`checklist-item ${checked ? 'checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked=${checked}
                    onChange=${() => toggleItem(item.id)}
                  />
                  <div>
                    <div style=${{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-cyan)', marginBottom: '0.15rem' }}>
                      ${item.category}
                    </div>
                    <div style=${{ fontSize: '0.92rem', color: checked ? '#d1fae5' : 'var(--text-primary)' }}>
                      ${item.label}
                    </div>
                  </div>
                </label>
              `;
            })}
          </div>

          ${completedCount === totalCount &&
          html`
            <div className="alert-banner success" style=${{ marginTop: '1rem', marginBottom: 0 }}>
              <div style=${{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <${CheckCircleIcon} size=${20} />
                <span><strong>Household Checklist Complete!</strong> Review expiration dates on tests and medications every 6 months.</span>
              </div>
            </div>
          `}
        </div>
      </div>
    </section>
  `;
}
