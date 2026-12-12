// Local-date helpers. Daily quests use the device local date (no server sync).

export function todayKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isSameDay(a, b) {
  return todayKey(a) === todayKey(b);
}

export function daysBetween(a, b) {
  const d1 = new Date(a);
  const d2 = new Date(b);
  const ms = Math.abs(d2 - d1);
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

export function timeGreeting(date = new Date()) {
  const h = date.getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}
