import { useEffect, useState } from 'react';
import { html } from '../utils/html.js';
import {
  ShieldPulseIcon,
  RefreshIcon,
  MenuIcon,
  CloseIcon,
  PhoneIcon,
} from './Icons.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Live Dashboard' },
  { id: 'symptoms', label: 'Symptom Checker' },
  { id: 'first-aid', label: 'First Aid' },
  { id: 'preparedness', label: 'Preparedness' },
  { id: 'global-map', label: 'Global Map' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Emergency' },
];

export function Navbar({
  activeSection,
  apiStatus,
  loading,
  onRefresh,
  onNavigate,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    if (onNavigate) {
      onNavigate(id);
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const statusClass =
    apiStatus === 'live'
      ? 'live'
      : apiStatus === 'unavailable'
        ? 'unavailable'
        : '';

  const statusText = loading
    ? 'Syncing...'
    : apiStatus === 'live'
      ? 'Live API Connected'
      : 'API Unavailable';

  return html`
    <header className="navbar">
      <div className="container navbar-inner">
        <a
          href="#top"
          className="brand"
          onClick=${(e) => handleNavClick(e, 'top')}
          aria-label="COVID-19 GUARDIAN Home"
        >
          <span className="brand-mark">
            <${ShieldPulseIcon} size=${22} />
          </span>
          <span className="brand-text">
            <span className="brand-name">COVID-19 GUARDIAN</span>
            <span className="brand-tag">Public Health Intelligence</span>
          </span>
        </a>

        <nav aria-label="Primary navigation">
          <ul className=${`nav-links ${menuOpen ? 'open' : ''}`}>
            ${NAV_ITEMS.map(
              (item) => html`
                <li key=${item.id}>
                  <a
                    href=${`#${item.id}`}
                    className=${`nav-link ${activeSection === item.id ? 'active' : ''}`}
                    onClick=${(e) => handleNavClick(e, item.id)}
                  >
                    ${item.label}
                  </a>
                </li>
              `
            )}
          </ul>
        </nav>

        <div className="nav-actions">
          <span className=${`status-pill ${statusClass}`} role="status" aria-live="polite">
            <span className="status-dot" aria-hidden="true"></span>
            <span className="status-text">${statusText}</span>
          </span>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick=${onRefresh}
            disabled=${loading}
            aria-label="Refresh live COVID-19 statistics"
            title="Refresh live statistics"
          >
            <${RefreshIcon} size=${15} spinning=${loading} />
            <span>Refresh</span>
          </button>

          <a
            href="#contact"
            className="btn btn-danger btn-sm"
            onClick=${(e) => handleNavClick(e, 'contact')}
          >
            <${PhoneIcon} size=${14} />
            <span>Help</span>
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label=${menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded=${menuOpen}
            onClick=${() => setMenuOpen((prev) => !prev)}
          >
            ${menuOpen ? html`<${CloseIcon} />` : html`<${MenuIcon} />`}
          </button>
        </div>
      </div>
    </header>
  `;
}
