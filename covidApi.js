/**
 * Live COVID-19 Data Service
 * Primary API: disease.sh Open Disease Data API (https://disease.sh)
 * Aggregates public data from Worldometers and Johns Hopkins University CSSE.
 *
 * Strictly avoids fabricating fallback statistics: when any endpoint is
 * unreachable or invalid, returns { ok: false, error, fetchedAt }.
 */

const BASE_URL = 'https://disease.sh/v3/covid-19';
const WORLD_ATLAS_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
const DEFAULT_TIMEOUT_MS = 10000;

async function fetchJsonWithTimeout(url, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText || ''}`.trim());
    }

    return await response.json();
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Request timed out while contacting the live data API.');
    }
    throw err instanceof Error ? err : new Error('Network error while fetching live data.');
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Fetch global totals and country-level summary statistics in parallel.
 */
export async function fetchLiveCovidOverview() {
  const fetchedAt = Date.now();

  const [globalRes, countriesRes] = await Promise.allSettled([
    fetchJsonWithTimeout(`${BASE_URL}/all`),
    fetchJsonWithTimeout(`${BASE_URL}/countries?sort=cases`),
  ]);

  const globalOk =
    globalRes.status === 'fulfilled' &&
    globalRes.value &&
    typeof globalRes.value.cases === 'number';

  const countriesOk =
    countriesRes.status === 'fulfilled' && Array.isArray(countriesRes.value);

  return {
    fetchedAt,
    sourceName: 'disease.sh Open Disease Data API (Worldometers & JHU CSSE)',
    sourceUrl: 'https://disease.sh/',
    global: globalOk
      ? { ok: true, data: globalRes.value }
      : {
          ok: false,
          data: null,
          error:
            globalRes.status === 'rejected'
              ? globalRes.reason.message
              : 'Global data response was invalid.',
        },
    countries: countriesOk
      ? { ok: true, data: countriesRes.value }
      : {
          ok: false,
          data: [],
          error:
            countriesRes.status === 'rejected'
              ? countriesRes.reason.message
              : 'Country-level data response was invalid.',
        },
  };
}

/**
 * Fetch historical time-series for global ("all") or a specific country ISO3/name.
 * @param {string} scope - "all" or ISO3 / country name
 * @param {number | "all"} lastDays
 */
export async function fetchHistoricalTrends(scope = 'all', lastDays = 90) {
  const fetchedAt = Date.now();
  const safeScope = scope === 'all' ? 'all' : encodeURIComponent(scope);
  const url = `${BASE_URL}/historical/${safeScope}?lastdays=${lastDays}`;

  try {
    const raw = await fetchJsonWithTimeout(url);
    const timeline = scope === 'all' ? raw : raw?.timeline;

    if (!timeline || !timeline.cases) {
      throw new Error('Historical timeline is unavailable for this selection.');
    }

    const dates = Object.keys(timeline.cases);
    const series = dates.map((date) => ({
      date,
      cases: typeof timeline.cases[date] === 'number' ? timeline.cases[date] : null,
      deaths:
        timeline.deaths && typeof timeline.deaths[date] === 'number'
          ? timeline.deaths[date]
          : null,
      recovered:
        timeline.recovered && typeof timeline.recovered[date] === 'number'
          ? timeline.recovered[date]
          : null,
    }));

    return {
      ok: true,
      fetchedAt,
      countryName: scope === 'all' ? 'Global Worldwide' : raw.country || scope,
      series,
    };
  } catch (err) {
    return {
      ok: false,
      fetchedAt,
      countryName: scope === 'all' ? 'Global Worldwide' : scope,
      series: [],
      error: err instanceof Error ? err.message : 'Historical API unavailable.',
    };
  }
}

/**
 * Fetch TopoJSON world country geometries from world-atlas CDN.
 */
export async function fetchWorldTopology() {
  try {
    const topo = await fetchJsonWithTimeout(WORLD_ATLAS_URL, 12000);
    if (!topo || !topo.objects || !topo.objects.countries) {
      throw new Error('World map geometry format invalid.');
    }
    return { ok: true, data: topo };
  } catch (err) {
    return {
      ok: false,
      data: null,
      error: err instanceof Error ? err.message : 'Unable to load world map geometry.',
    };
  }
}
