// Central application state. UI reads from here; game engine is the source of truth.
import { CONFIG } from '../config.js';
import * as storage from './storage-manager.js';

function emptyChapter(id) {
  return { unlocked: id === 1, completed: false, rewardClaimed: false };
}

export function defaultState() {
  const chapters = {};
  for (let i = 1; i <= 6; i += 1) chapters[i] = emptyChapter(i);
  chapters.boss = { unlocked: false, completed: false, rewardClaimed: false };

  return {
    version: CONFIG.SAVE_VERSION,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    player: null,
    progress: {
      xp: 0,
      coins: 0,
      level: 1,
      chapters,
      missions: {},
      games: {},
      achievements: {},
      quests: {
        daily: {
          date: '',
          journalsToday: 0,
          minigamesToday: 0,
          correctToday: 0,
          answeredToday: 0,
          balancedToday: 0,
          claimed: {},
        },
        special: { claimed: {} },
      },
      inventory: { owned: [], equipped: { accessory: null, office: null, title: null } },
      stats: {
        attempts: 0,
        correct: 0,
        incorrect: 0,
        totalTimeMs: 0,
        topic: {},
        flags: { comboKing: false, noMistakeRun: false, speedCalculator: false },
      },
      finalBoss: { unlocked: false, completed: false, bestScore: 0 },
      answered: {},
      activity: [],
      streak: { count: 0, lastActive: '' },
    },
    settings: {
      music: false,
      sfx: true,
      animations: true,
      reducedMotion: false,
      volume: CONFIG.VOLUME_DEFAULT,
      theme: 'light',
    },
  };
}

// Deep-merge loaded data over defaults so new fields appear for old saves.
function mergeDeep(base, loaded) {
  if (loaded === null || loaded === undefined) return base;
  if (Array.isArray(base)) return Array.isArray(loaded) ? loaded : base;
  if (typeof base !== 'object' || base === null) {
    return loaded === undefined ? base : loaded;
  }
  const out = { ...base };
  if (typeof loaded !== 'object' || loaded === null) return out;
  Object.keys(loaded).forEach((key) => {
    if (key in base) out[key] = mergeDeep(base[key], loaded[key]);
    else out[key] = loaded[key];
  });
  return out;
}

function migrate(loaded) {
  // Placeholder for future schema migrations.
  const merged = mergeDeep(defaultState(), loaded);
  merged.version = CONFIG.SAVE_VERSION;
  return merged;
}

let state = defaultState();
const listeners = new Set();

export function initState() {
  const loaded = storage.loadState();
  state = loaded ? migrate(loaded) : defaultState();
  emit();
  return state;
}

export function getState() {
  return state;
}

export function hasPlayer() {
  return !!state.player && typeof state.player.nickname === 'string';
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit() {
  listeners.forEach((fn) => {
    try {
      fn(state);
    } catch (err) {
      console.warn('State listener error', err);
    }
  });
}

export function persist() {
  state.updatedAt = Date.now();
  storage.saveState(state);
}

export function update(mutator, options = {}) {
  mutator(state);
  state.updatedAt = Date.now();
  if (options.save !== false) persist();
  if (options.silent !== true) emit();
  return state;
}

export function setPlayer(player) {
  state.player = player;
  persist();
  emit();
}

export function resetProgress({ keepPlayer = false } = {}) {
  const player = state.player;
  const settings = state.settings;
  state = defaultState();
  if (keepPlayer) state.player = player;
  state.settings = settings;
  persist();
  emit();
}

export function archiveCurrentProfile() {
  if (!state.player) return;
  const totalMissions = Object.values(state.progress.missions).filter((m) => m.passed).length;
  storage.archiveProfile({
    nickname: state.player.nickname,
    avatar: state.player.avatar,
    avatarColor: state.player.avatarColor,
    xp: state.progress.xp,
    level: state.progress.level,
    completedMissions: totalMissions,
    achievements: Object.keys(state.progress.achievements).length,
  });
}

export function getLocalLeaderboard() {
  const archived = storage.loadLeaderboard();
  const list = [...archived];
  if (state.player) {
    const completedMissions = Object.values(state.progress.missions).filter((m) => m.passed).length;
    list.push({
      nickname: state.player.nickname,
      avatar: state.player.avatar,
      avatarColor: state.player.avatarColor,
      xp: state.progress.xp,
      level: state.progress.level,
      completedMissions,
      achievements: Object.keys(state.progress.achievements).length,
      current: true,
    });
  }
  return list.sort((a, b) => (b.xp || 0) - (a.xp || 0));
}

export { storage };
