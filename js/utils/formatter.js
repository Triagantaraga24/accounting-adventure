// Formatting helpers for currency, numbers and dates.

export function formatNumber(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0';
  return Math.round(n).toLocaleString('id-ID');
}

export function formatRupiah(value) {
  const n = Number(value) || 0;
  const negative = n < 0;
  const abs = Math.abs(Math.round(n));
  return `${negative ? '-' : ''}Rp${abs.toLocaleString('id-ID')}`;
}

export function formatCompact(value) {
  const n = Number(value) || 0;
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.0', '')}jt`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1).replace('.0', '')}rb`;
  return String(n);
}

export function formatPercent(value, digits = 0) {
  const n = Number(value) || 0;
  return `${n.toFixed(digits)}%`;
}

export function formatDateID(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatDateTimeID(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function titleCase(text) {
  return String(text || '')
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function parseCurrencyInput(raw) {
  if (typeof raw === 'number') return raw;
  if (!raw) return NaN;
  const cleaned = String(raw).replace(/[^\d-]/g, '');
  if (cleaned === '' || cleaned === '-') return NaN;
  return Number(cleaned);
}
