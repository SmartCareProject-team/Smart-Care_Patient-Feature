// Shared date helpers (British English display: 28 November 2026)

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function dayNumber(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit' });
}

export function monthShort(value) {
  return new Date(value)
    .toLocaleDateString('en-GB', { month: 'short' })
    .replace('.', '');
}

export function weekdayLong(value) {
  return new Date(value).toLocaleDateString('en-GB', { weekday: 'long' });
}

// Local "YYYY-MM-DD" (avoids the UTC shift of toISOString)
export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Uppercases the first letter only
export function capFirst(text = '') {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
