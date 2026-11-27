import { useCallback, useEffect, useState } from 'react';
import { html } from './utils/html.js';
import { fetchLiveCovidOverview } from './services/covidApi.js';
import { Navbar } from './components/Navbar.js';
import { HeroSection } from './components/HeroSection.js';
import { LiveDashboard } from './components/LiveDashboard.js';
import { SymptomChecker } from './components/SymptomChecker.js';
import { FirstAidSection } from './components/FirstAidSection.js';
import { PreparednessSection } from './components/PreparednessSection.js';
import { GlobalMapSection } from './components/GlobalMapSection.js';
import { EducationSection } from './components/EducationSection.js';
import { ContactEmergencySection } from './components/ContactEmergencySection.js';
import { Footer } from './components/Footer.js';

const SECTION_IDS = [
  'dashboard',
  'symptoms',
  'first-aid',
  'preparedness',
  'global-map',
  'education',
  'contact',
];

export function App() {
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [overview, setOverview] = useState({
    fetchedAt: null,
    sourceName: 'disease.sh Open Disease Data API (Worldometers & JHU CSSE)',
    sourceUrl: 'https://disease.sh/',
    global: { ok: false, data: null, error: null },
    countries: { ok: false, data: [], error: null },
  });

  const loadLiveData = useCallback(async () => {
    setLoading(true);
    const result = await fetchLiveCovidOverview();
    setOverview(result);
    setLoading(false);

    // Keep selectedCountry synced with refreshed figures if one is active
    setSelectedCountry((prev) => {
      if (!prev || !result.countries.ok) return prev;
      return (
        result.countries.data.find((c) => c.country === prev.country) || prev
      );
    });
  }, []);

  useEffect(() => {
    loadLiveData();
    const intervalId = setInterval(loadLiveData, 5 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, [loadLiveData]);

  // Track visible section for active navigation highlight
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const jumpTo = useCallback((id) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const apiStatus = overview.global.ok ? 'live' : 'unavailable';

  return html`
    <div className="app-shell">
      <${Navbar}
        activeSection=${activeSection}
        apiStatus=${apiStatus}
        loading=${loading}
        onRefresh=${loadLiveData}
        onNavigate=${setActiveSection}
      />

      <main id="main-content">
        <${HeroSection}
          globalState=${{ ...overview.global, loading }}
          fetchedAt=${overview.fetchedAt}
          sourceName=${overview.sourceName}
          onJumpTo=${jumpTo}
        />

        <${LiveDashboard}
          overview=${overview}
          loading=${loading}
          onRefresh=${loadLiveData}
          selectedCountry=${selectedCountry}
          onSelectCountry=${setSelectedCountry}
        />

        <${SymptomChecker} onJumpTo=${jumpTo} />

        <${FirstAidSection} onJumpTo=${jumpTo} />

        <${PreparednessSection} />

        <${GlobalMapSection}
          overview=${overview}
          selectedCountry=${selectedCountry}
          onSelectCountry=${setSelectedCountry}
        />

        <${EducationSection} />

        <${ContactEmergencySection} />
      </main>

      <${Footer}
        sourceName=${overview.sourceName}
        lastUpdatedMs=${overview.global.data?.updated}
      />
    </div>
  `;
}
