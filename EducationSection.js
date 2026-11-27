import { useMemo, useState } from 'react';
import { html } from '../utils/html.js';
import {
  EDUCATION_TOPICS,
  MYTHS_VS_FACTS,
  FAQS,
} from '../data/medicalGuidance.js';
import { CheckCircleIcon, ShieldPulseIcon } from './Icons.js';

export function EducationSection() {
  const [activeTab, setActiveTab] = useState('fundamentals');
  const [openFaqIndices, setOpenFaqIndices] = useState([0]);
  const [faqQuery, setFaqQuery] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return FAQS.map((item, idx) => ({ ...item, idx })).filter(
      (item) =>
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q)
    );
  }, [faqQuery]);

  const toggleFaq = (idx) => {
    setOpenFaqIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return html`
    <section id="education" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <${ShieldPulseIcon} size=${14} />
              <span>Evidence-Based Public Health</span>
            </span>
            <h2 className="section-title">COVID-19 Education Center</h2>
            <p className="section-subtitle">
              Understand what COVID-19 is, how SARS-CoV-2 spreads, proven prevention strategies,
              WHO Mythbusters, and answers to frequently asked questions.
            </p>
          </div>
        </div>

        <div className="tab-bar" role="tablist" aria-label="Education topics">
          <button
            type="button"
            role="tab"
            aria-selected=${activeTab === 'fundamentals'}
            className=${`tab-btn ${activeTab === 'fundamentals' ? 'active' : ''}`}
            onClick=${() => setActiveTab('fundamentals')}
          >
            Fundamentals, Spread &amp; Prevention
          </button>
          <button
            type="button"
            role="tab"
            aria-selected=${activeTab === 'myths'}
            className=${`tab-btn ${activeTab === 'myths' ? 'active' : ''}`}
            onClick=${() => setActiveTab('myths')}
          >
            Myths vs. Facts
          </button>
          <button
            type="button"
            role="tab"
            aria-selected=${activeTab === 'faq'}
            className=${`tab-btn ${activeTab === 'faq' ? 'active' : ''}`}
            onClick=${() => setActiveTab('faq')}
          >
            Frequently Asked Questions
          </button>
        </div>

        ${activeTab === 'fundamentals' &&
        html`
          <div className="cards-grid-3">
            ${Object.values(EDUCATION_TOPICS).map(
              (topic) => html`
                <article key=${topic.title} className="card card-interactive">
                  <h3 className="card-title" style=${{ marginBottom: '0.55rem' }}>${topic.title}</h3>
                  <p style=${{ margin: 0, fontSize: '0.9rem', color: 'var(--accent-cyan)' }}>
                    ${topic.lead}
                  </p>
                  <ul className="clean-list" style=${{ fontSize: '0.9rem' }}>
                    ${topic.points.map((pt, idx) => html`<li key=${idx}>${pt}</li>`)}
                  </ul>
                </article>
              `
            )}
          </div>
        `}

        ${activeTab === 'myths' &&
        html`
          <div className="cards-grid-2">
            ${MYTHS_VS_FACTS.map(
              (item) => html`
                <article key=${item.id} className="card">
                  <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <span className="unavailable-badge">Myth</span>
                    <span style=${{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Source: ${item.source}</span>
                  </div>
                  <p style=${{ margin: '0 0 0.85rem', fontWeight: 600, color: '#fecaca' }}>
                    "${item.myth}"
                  </p>
                  <div style=${{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-subtle)' }}>
                    <div style=${{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#6ee7b7', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
                      <${CheckCircleIcon} size=${15} />
                      <span>Fact</span>
                    </div>
                    <p style=${{ margin: 0, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                      ${item.fact}
                    </p>
                  </div>
                </article>
              `
            )}
          </div>
        `}

        ${activeTab === 'faq' &&
        html`
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Frequently Asked Questions</h3>
              <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="search"
                  className="input-field"
                  placeholder="Search FAQs..."
                  aria-label="Search frequently asked questions"
                  value=${faqQuery}
                  onInput=${(e) => setFaqQuery(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick=${() => setOpenFaqIndices(FAQS.map((_, i) => i))}
                >
                  Expand All
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick=${() => setOpenFaqIndices([])}
                >
                  Collapse All
                </button>
              </div>
            </div>

            ${filteredFaqs.length === 0
              ? html`
                  <div className="alert-banner info" style=${{ marginBottom: 0 }}>
                    <span>No FAQ entries matched "${faqQuery}".</span>
                    <button type="button" className="btn btn-secondary btn-sm" onClick=${() => setFaqQuery('')}>
                      Clear Search
                    </button>
                  </div>
                `
              : html`
                  <div style=${{ display: 'grid', gap: '0.75rem' }}>
                    ${filteredFaqs.map((faq) => {
                      const isOpen = openFaqIndices.includes(faq.idx);
                      return html`
                        <div key=${faq.idx} className="faq-item">
                          <button
                            type="button"
                            className="faq-trigger"
                            aria-expanded=${isOpen}
                            aria-controls=${`faq-panel-${faq.idx}`}
                            onClick=${() => toggleFaq(faq.idx)}
                          >
                            <span>${faq.q}</span>
                            <span className="mono" style=${{ color: 'var(--accent-cyan)' }}>
                              ${isOpen ? '−' : '+'}
                            </span>
                          </button>
                          ${isOpen &&
                          html`
                            <div id=${`faq-panel-${faq.idx}`} className="faq-body">
                              ${faq.a}
                            </div>
                          `}
                        </div>
                      `;
                    })}
                  </div>
                `}
          </div>
        `}
      </div>
    </section>
  `;
}
