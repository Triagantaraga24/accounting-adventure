// LocalStorage persistence with safe parsing, versioning and corruption handling.
import { CONFIG } from '../config.js';
import { safeJsonParse, validateSaveData } from '../utils/validators.js';

const SAVE_KEY = CONFIG.STORAGE_KEY;
const LEADERBOARD_KEY = CONFIG.LEADERBOARD_KEY;

export function isStorageAvailable() {
  try {
    const probe = '__aa_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return true;
  } catch (err) {
    return false;
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = safeJsonParse(raw, null);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch (err) {
    console.warn('Gagal memuat save, memulai baru.', err);
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.warn('Gagal menyimpan progres.', err);
    return false;
  }
}

export function clearState() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (err) {
    /* ignore */
  }
}

export function exportState(state) {
  return JSON.stringify({ app: CONFIG.APP_NAME, version: CONFIG.SAVE_VERSION, exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importState(text) {
  const parsed = safeJsonParse(text, null);
  if (!parsed) return { ok: false, error: 'File backup tidak dapat dibaca (format JSON tidak valid).' };
  const payload = parsed.state || parsed;
  const check = validateSaveData(payload);
  if (!check.ok) return { ok: false, error: check.error };
  if (JSON.stringify(payload).length > 2_000_000) {
    return { ok: false, error: 'Ukuran backup terlalu besar.' };
  }
  return { ok: true, data: payload };
}

export function loadLeaderboard() {
  const raw = localStorage.getItem(LEADERBOARD_KEY);
  const parsed = safeJsonParse(raw, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function saveLeaderboard(list) {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(list.slice(0, 50)));
  } catch (err) {
    /* ignore */
  }
}

export function archiveProfile(entry) {
  const list = loadLeaderboard();
  list.push({ ...entry, archivedAt: Date.now() });
  list.sort((a, b) => (b.xp || 0) - (a.xp || 0));
  saveLeaderboard(list);
}

export function clearLeaderboard() {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch (err) {
    /* ignore */
  }
}
