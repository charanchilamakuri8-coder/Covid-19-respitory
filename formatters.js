/**
 * Format a numeric metric safely. Never fabricates data: returns "Unavailable"
 * when the value is missing or not a finite number.
 * @param {number | null | undefined} value
 * @returns {string}
 */
export function formatNumber(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'Unavailable';
  }
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

/**
 * Format compact numbers for chart axes (e.g., 1.2M, 450K).
 * @param {number | null | undefined} value
 * @returns {string}
 */
export function formatCompact(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—';
  }
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Format percentage safely.
 * @param {number} part
 * @param {number} total
 * @returns {string}
 */
export function formatPercent(part, total) {
  if (
    typeof part !== 'number' ||
    typeof total !== 'number' ||
    !Number.isFinite(part) ||
    !Number.isFinite(total) ||
    total <= 0
  ) {
    return 'Unavailable';
  }
  return `${((part / total) * 100).toFixed(1)}%`;
}

/**
 * Format a Unix millisecond timestamp into a readable local date/time string.
 * @param {number | null | undefined} timestampMs
 * @returns {string}
 */
export function formatTimestamp(timestampMs) {
  if (typeof timestampMs !== 'number' || !Number.isFinite(timestampMs) || timestampMs <= 0) {
    return 'Unavailable';
  }
  const date = new Date(timestampMs);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

/**
 * Format historical API date key ("M/D/YY" or ISO) cleanly.
 * @param {string} rawDate
 * @returns {string}
 */
export function formatShortDate(rawDate) {
  if (!rawDate) return '';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: '2-digit',
  }).format(parsed);
}
