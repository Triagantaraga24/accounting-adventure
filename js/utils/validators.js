// Input sanitisation and safe parsing utilities.
import { CONFIG } from '../config.js';

export function sanitizeText(input, maxLen = 200) {
  if (typeof input !== 'string') return '';
  // Strip control characters, angle brackets (prevent HTML injection) and trim.
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeNickname(input) {
  const clean = sanitizeText(input, CONFIG.NICKNAME.max);
  return clean.replace(/\s+/g, ' ');
}

export function isValidNickname(input) {
  const name = sanitizeNickname(input);
  return name.length >= CONFIG.NICKNAME.min && name.length <= CONFIG.NICKNAME.max && /[a-zA-Z0-9]/.test(name);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function safeJsonParse(text, fallback = null) {
  try {
    return JSON.parse(text);
  } catch (err) {
    return fallback;
  }
}

export function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

// Validate an imported save payload before applying it.
export function validateSaveData(data) {
  if (!isPlainObject(data)) return { ok: false, error: 'Data bukan objek yang valid.' };
  if (!isPlainObject(data.player)) return { ok: false, error: 'Profil pemain tidak ditemukan.' };
  if (!isPlainObject(data.progress)) return { ok: false, error: 'Data progres tidak ditemukan.' };
  if (typeof data.player.nickname !== 'string') return { ok: false, error: 'Nama pemain tidak valid.' };
  return { ok: true };
}
