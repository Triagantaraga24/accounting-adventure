// Progression engine: XP, coins, levels, achievements, quests, chapter unlocking.
// This is the single source of truth for all reward math.
import { CONFIG } from '../config.js';
import { CHAPTERS, FINAL_BOSS } from '../data/chapters.js';
import { MISSIONS } from '../data/missions.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { DAILY_QUESTS, SPECIAL_QUESTS } from '../data/quests.js';
import { getState, update, persist, emit } from './state-manager.js';
import { todayKey, daysBetween } from '../utils/date-helper.js';

export function getLevelInfo(xp) {
  const levels = CONFIG.LEVELS;
  let current = levels[0];
  let next = null;
  for (let i = 0; i < levels.length; i += 1) {
    if (xp >= levels[i].minXp) current = levels[i];
    else {
      next = levels[i];
      break;
    }
  }
  const minXp = current.minXp;
  const nextMin = next ? next.minXp : null;
  const span = next ? nextMin - minXp : 1;
  const into = xp - minXp;
  const progressPct = next ? Math.min(100, Math.round((into / span) * 100)) : 100;
  return {
    level: current.level,
    title: current.title,
    minXp,
    nextMin,
    xpIntoLevel: into,
    xpForNext: next ? nextMin - xp : 0,
    progressPct,
    isMax: !next,
  };
}

export function getDifficulty() {
  const s = getState();
  const key = s.player?.difficulty || 'medium';
  return CONFIG.DIFFICULTY[key] || CONFIG.DIFFICULTY.medium;
}

function addXpToState(s, amount) {
  const before = s.progress.level;
  const add = Math.round(Number(amount) || 0);
  s.progress.xp = Math.max(0, s.progress.xp + add);
  const info = getLevelInfo(s.progress.xp);
  s.progress.level = info.level;
  const levelsGained = Math.max(0, info.level - before);
  const levelUpCoins = levelsGained * CONFIG.XP.levelUpCoins;
  if (levelUpCoins > 0) s.progress.coins += levelUpCoins;
  return { leveledUp: levelsGained > 0, levelsGained, levelUpCoins, info };
}

function addCoinsToState(s, amount) {
  s.progress.coins = Math.max(0, s.progress.coins + Math.round(Number(amount) || 0));
}

function addActivity(s, type, text) {
  s.progress.activity.unshift({ type, text, at: Date.now() });
  s.progress.activity = s.progress.activity.slice(0, 15);
}

function ensureDaily(s) {
  const key = todayKey();
  if (s.progress.quests.daily.date !== key) {
    s.progress.quests.daily = {
      date: key,
      journalsToday: 0,
      minigamesToday: 0,
      correctToday: 0,
      answeredToday: 0,
      balancedToday: 0,
      claimed: {},
    };
  }
}

function updateStreak(s) {
  const today = todayKey();
  const last = s.progress.streak.lastActive;
  if (last === today) return;
  if (!last) {
    s.progress.streak.count = 1;
  } else {
    const diff = daysBetween(last, today);
    s.progress.streak.count = diff === 1 ? (s.progress.streak.count || 0) + 1 : 1;
  }
  s.progress.streak.lastActive = today;
}

function recordTopicStat(s, topic, correct) {
  if (!topic) return;
  if (!s.progress.stats.topic[topic]) s.progress.stats.topic[topic] = { correct: 0, total: 0 };
  s.progress.stats.topic[topic].total += 1;
  if (correct) s.progress.stats.topic[topic].correct += 1;
}

function grantItem(s, itemId) {
  if (!itemId) return false;
  if (!s.progress.inventory.owned.includes(itemId)) {
    s.progress.inventory.owned.push(itemId);
    return true;
  }
  return false;
}

function evaluateAchievements(s) {
  const unlocked = [];
  ACHIEVEMENTS.forEach((a) => {
    if (s.progress.achievements[a.id]) return;
    let ok = false;
    try {
      ok = a.test(s);
    } catch (err) {
      ok = false;
    }
    if (ok) {
      s.progress.achievements[a.id] = Date.now();
      if (a.reward?.xp) addXpToState(s, a.reward.xp);
      if (a.reward?.coins) addCoinsToState(s, a.reward.coins);
      unlocked.push(a);
      addActivity(s, 'achievement', `Achievement terbuka: ${a.name}`);
    }
  });
  return unlocked;
}

function updateChapterProgress(s) {
  const completedChapters = [];
  const unlockedChapters = [];

  CHAPTERS.forEach((ch) => {
    const state = s.progress.chapters[ch.id];
    if (!state) return;
    const allPassed = ch.missionIds.every((mid) => s.progress.missions[mid]?.passed);
    if (allPassed && !state.completed) {
      state.completed = true;
      completedChapters.push(ch);
    }
    // Grant chapter reward once.
    if (state.completed && !state.rewardClaimed) {
      state.rewardClaimed = true;
      if (ch.reward?.xp) addXpToState(s, ch.reward.xp);
      if (ch.reward?.coins) addCoinsToState(s, ch.reward.coins);
      if (ch.reward?.item) grantItem(s, ch.reward.item);
      addActivity(s, 'chapter', `Chapter selesai: ${ch.location}`);
    }
    // Unlock next chapter.
    if (ch.id < 6) {
      const nextState = s.progress.chapters[ch.id + 1];
      if (state.completed && nextState && !nextState.unlocked) {
        nextState.unlocked = true;
        const nextCh = CHAPTERS.find((c) => c.id === ch.id + 1);
        unlockedChapters.push(nextCh);
      }
    }
  });

  // Boss unlock after chapter 6.
  const ch6 = s.progress.chapters[6];
  if (ch6?.completed && !s.progress.finalBoss.unlocked) {
    s.progress.finalBoss.unlocked = true;
  }

  return { completedChapters, unlockedChapters };
}

export function getMissionRecord(missionId) {
  return getState().progress.missions[missionId] || null;
}

export function getGameRecord(gameId) {
  return getState().progress.games[gameId] || null;
}

/**
 * Apply a finished game/quiz result.
 * @param {object} result { score, correct, total, timeMs, answers, meta, gameId, missionId, isGame }
 * @returns {object} summary of rewards and events
 */
export function finalizeResult(result) {
  const s = getState();
  const summary = {
    score: Math.round(result.score || 0),
    correct: result.correct || 0,
    total: result.total || 0,
    xpEarned: 0,
    coinsEarned: 0,
    leveledUp: false,
    levelsGained: 0,
    levelUpCoins: 0,
    levelInfo: getLevelInfo(s.progress.xp),
    newAchievements: [],
    completedChapters: [],
    unlockedChapters: [],
    missionPassed: false,
    bossCompleted: false,
    bestScore: 0,
    isNewBest: false,
  };

  ensureDaily(s);
  updateStreak(s);

  const answers = Array.isArray(result.answers) ? result.answers : [];
  const total = result.total || answers.length || 0;
  const correct = result.correct != null ? result.correct : answers.filter((a) => a.correct).length;
  const incorrect = Math.max(0, total - correct);
  const difficulty = getDifficulty();

  // Global stats
  s.progress.stats.attempts += total;
  s.progress.stats.correct += correct;
  s.progress.stats.incorrect += incorrect;
  s.progress.stats.totalTimeMs += Number(result.timeMs) || 0;

  // Per-answer analytics + daily counters
  answers.forEach((a) => {
    recordTopicStat(s, a.topic, a.correct);
    if (a.id) {
      if (!s.progress.answered[a.id]) s.progress.answered[a.id] = { correct: 0, attempts: 0 };
      s.progress.answered[a.id].attempts += 1;
      if (a.correct) s.progress.answered[a.id].correct += 1;
    }
    s.progress.quests.daily.answeredToday += 1;
    if (a.correct) s.progress.quests.daily.correctToday += 1;
    if (a.type === 'journal') {
      s.progress.quests.daily.journalsToday += 1;
      if (a.correct && a.balanced) s.progress.quests.daily.balancedToday += 1;
    }
  });

  if (result.isGame) s.progress.quests.daily.minigamesToday += 1;

  // Determine pass threshold and target record
  const mission = result.missionId ? MISSIONS[result.missionId] : null;
  const threshold = mission?.passThreshold ?? CONFIG.ASSESSMENT.passThreshold;
  const passedNow =
    result.gameId === 'final-boss'
      ? !!(result.meta && result.meta.victory)
      : summary.score >= threshold;

  // Performance XP
  let performanceXp = 0;
  if (answers.length) {
    answers.forEach((a) => {
      if (!a.correct) return;
      if (a.type === 'journal') performanceXp += CONFIG.XP.perfectJournal;
      else if (a.type === 'numeric') performanceXp += CONFIG.XP.correctCalculation;
      else performanceXp += CONFIG.XP.correctAnswer;
    });
  } else {
    performanceXp = Math.round((summary.score / 100) * Math.max(total, 1) * CONFIG.XP.correctAnswer);
  }
  const perfect = total > 0 && correct === total;
  if (perfect) performanceXp += CONFIG.XP.perfectJournal;
  if (mission && passedNow) performanceXp += CONFIG.XP.missionCompletion;
  if (result.gameId === 'final-boss' && passedNow) performanceXp += CONFIG.XP.bossCompletion;
  performanceXp = Math.round(performanceXp * difficulty.xpMultiplier);

  // Base coins
  let baseCoins = Math.round(
    (summary.score >= threshold ? CONFIG.COINS.perMission : CONFIG.COINS.perMission * (summary.score / 100) * 0.5) *
      difficulty.coinMultiplier
  );
  if (perfect) baseCoins += CONFIG.COINS.perPerfect;
  if (result.gameId === 'final-boss' && passedNow) baseCoins += CONFIG.COINS.perBoss;

  // Anti-farm: only improvement over previously awarded amounts yields rewards.
  let record = null;
  if (result.missionId) {
    if (!s.progress.missions[result.missionId]) {
      s.progress.missions[result.missionId] = {
        passed: false, bestScore: 0, attempts: 0, bestXp: 0, bestCoins: 0, lastPlayed: 0,
      };
    }
    record = s.progress.missions[result.missionId];
    record.attempts += 1;
    record.lastPlayed = Date.now();
    summary.isNewBest = summary.score > record.bestScore;
    record.bestScore = Math.max(record.bestScore, summary.score);
    if (passedNow && !record.passed) {
      record.passed = true;
      summary.missionPassed = true;
    } else if (record.passed) {
      summary.missionPassed = true;
    }
    summary.bestScore = record.bestScore;
  } else if (result.gameId) {
    if (!s.progress.games[result.gameId]) {
      s.progress.games[result.gameId] = { bestScore: 0, plays: 0, bestXp: 0, bestCoins: 0, lastPlayed: 0 };
    }
    record = s.progress.games[result.gameId];
    record.plays += 1;
    record.lastPlayed = Date.now();
    summary.isNewBest = summary.score > record.bestScore;
    record.bestScore = Math.max(record.bestScore, summary.score);
    summary.bestScore = record.bestScore;
  }

  const xpGain = record ? Math.max(0, performanceXp - (record.bestXp || 0)) : performanceXp;
  const coinGain = record ? Math.max(0, baseCoins - (record.bestCoins || 0)) : baseCoins;
  if (record) {
    record.bestXp = Math.max(record.bestXp || 0, performanceXp);
    record.bestCoins = Math.max(record.bestCoins || 0, baseCoins);
  }

  const xpApply = addXpToState(s, xpGain);
  addCoinsToState(s, coinGain);
  summary.xpEarned += xpGain;
  summary.coinsEarned += coinGain + xpApply.levelUpCoins;
  summary.leveledUp = xpApply.leveledUp;
  summary.levelsGained = xpApply.levelsGained;
  summary.levelUpCoins = xpApply.levelUpCoins;

  // Flags for achievements
  const meta = result.meta || {};
  if ((meta.maxCombo || 0) >= 10) s.progress.stats.flags.comboKing = true;
  if (total > 0 && (meta.mistakes != null ? meta.mistakes === 0 : correct === total)) {
    s.progress.stats.flags.noMistakeRun = true;
  }
  if (result.gameId === 'adjustment-rush' && meta.mode === 'timed' && summary.score >= 80) {
    s.progress.stats.flags.speedCalculator = true;
  }

  // Boss completion
  if (result.gameId === 'final-boss' && passedNow) {
    s.progress.finalBoss.completed = true;
    s.progress.finalBoss.bestScore = Math.max(s.progress.finalBoss.bestScore || 0, summary.score);
    summary.bossCompleted = true;
  } else if (result.gameId === 'final-boss') {
    s.progress.finalBoss.bestScore = Math.max(s.progress.finalBoss.bestScore || 0, summary.score);
  }

  // Chapter progression before achievements (financial-savior depends on it).
  const chapterResult = updateChapterProgress(s);
  summary.completedChapters = chapterResult.completedChapters;
  summary.unlockedChapters = chapterResult.unlockedChapters;

  // Achievements
  const newAch = evaluateAchievements(s);
  summary.newAchievements = newAch;
  newAch.forEach((a) => {
    summary.xpEarned += a.reward?.xp || 0;
    summary.coinsEarned += a.reward?.coins || 0;
  });

  // Final level info after all rewards
  summary.levelInfo = getLevelInfo(s.progress.xp);

  // Activity
  const label =
    mission?.title ||
    (result.gameId === 'final-boss' ? 'Final Boss' : result.gameId) ||
    'Latihan';
  addActivity(s, 'mission', `${label}: skor ${summary.score}${summary.missionPassed ? ' (lulus)' : ''}`);

  persist();
  emit();
  return summary;
}

// ----------------- Quests -----------------
export function getQuestProgress(quest, kind = 'daily') {
  const s = getState();
  const daily = s.progress.quests.daily;
  let current = 0;
  let complete = false;

  if (kind === 'daily') {
    switch (quest.metric) {
      case 'journalsToday':
        current = daily.journalsToday;
        complete = current >= quest.target;
        break;
      case 'minigamesToday':
        current = daily.minigamesToday;
        complete = current >= quest.target;
        break;
      case 'accuracyToday':
        current = daily.answeredToday > 0 ? Math.round((daily.correctToday / daily.answeredToday) * 100) : 0;
        complete = daily.answeredToday >= 5 && current >= quest.target;
        break;
      case 'balancedToday':
        current = daily.balancedToday;
        complete = current >= quest.target;
        break;
      default:
        break;
    }
    const claimed = !!daily.claimed[quest.id];
    return { current, target: quest.target, complete, claimed, pct: Math.min(100, Math.round((current / quest.target) * 100)) };
  }

  // special
  switch (quest.metric) {
    case 'chaptersDone':
      current = [1, 2, 3, 4, 5, 6].filter((id) => s.progress.chapters[id]?.completed).length;
      break;
    case 'achievementsUnlocked':
      current = Object.keys(s.progress.achievements).length;
      break;
    case 'bossDone':
      current = s.progress.finalBoss.completed ? 1 : 0;
      break;
    case 'gamesPlayed':
      current = Object.values(s.progress.games).filter((g) => (g.plays || 0) > 0).length;
      break;
    default:
      current = 0;
  }
  complete = current >= quest.target;
  const claimed = !!s.progress.quests.special.claimed[quest.id];
  return { current, target: quest.target, complete, claimed, pct: Math.min(100, Math.round((current / quest.target) * 100)) };
}

export function claimQuest(quest, kind = 'daily') {
  const s = getState();
  ensureDaily(s);
  const progress = getQuestProgress(quest, kind);
  if (!progress.complete || progress.claimed) {
    return { ok: false, reason: 'Quest belum selesai atau sudah diklaim.' };
  }
  if (kind === 'daily') s.progress.quests.daily.claimed[quest.id] = true;
  else s.progress.quests.special.claimed[quest.id] = true;

  const xpApply = addXpToState(s, quest.reward?.xp || 0);
  addCoinsToState(s, quest.reward?.coins || 0);
  addActivity(s, 'quest', `Quest selesai: ${quest.title}`);

  const newAch = evaluateAchievements(s);
  persist();
  emit();
  return {
    ok: true,
    xp: quest.reward?.xp || 0,
    coins: (quest.reward?.coins || 0) + xpApply.levelUpCoins,
    leveledUp: xpApply.leveledUp,
    newAchievements: newAch,
  };
}

// ----------------- Inventory / shop -----------------
export function purchaseItem(item) {
  const s = getState();
  if (!item) return { ok: false, reason: 'Item tidak ditemukan.' };
  if (s.progress.inventory.owned.includes(item.id)) return { ok: false, reason: 'Item sudah dimiliki.' };
  if (item.price > s.progress.coins) return { ok: false, reason: 'Koin tidak cukup.' };
  s.progress.coins -= item.price;
  s.progress.inventory.owned.push(item.id);
  addActivity(s, 'shop', `Membeli item: ${item.name}`);
  persist();
  emit();
  return { ok: true };
}

export function equipItem(item) {
  const s = getState();
  if (!item || !s.progress.inventory.owned.includes(item.id)) return { ok: false, reason: 'Item belum dimiliki.' };
  if (item.type === 'accessory') s.progress.inventory.equipped.accessory = s.progress.inventory.equipped.accessory === item.id ? null : item.id;
  else if (item.type === 'office') s.progress.inventory.equipped.office = s.progress.inventory.equipped.office === item.id ? null : item.id;
  else if (item.type === 'title') s.progress.inventory.equipped.title = s.progress.inventory.equipped.title === item.id ? null : item.id;
  else return { ok: false, reason: 'Item ini bersifat koleksi dan tidak dapat dipakai.' };
  persist();
  emit();
  return { ok: true };
}

export function getOverallStats() {
  const s = getState();
  const { correct, incorrect, attempts, totalTimeMs, topic } = s.progress.stats;
  const totalAnswered = correct + incorrect;
  const accuracy = totalAnswered ? Math.round((correct / totalAnswered) * 100) : 0;
  const completedMissions = Object.values(s.progress.missions).filter((m) => m.passed).length;
  const topicPerf = Object.entries(topic).map(([key, v]) => ({
    topic: key,
    total: v.total,
    correct: v.correct,
    accuracy: v.total ? Math.round((v.correct / v.total) * 100) : 0,
  }));
  topicPerf.sort((a, b) => b.accuracy - a.accuracy);
  return {
    xp: s.progress.xp,
    coins: s.progress.coins,
    level: s.progress.level,
    levelInfo: getLevelInfo(s.progress.xp),
    accuracy,
    attempts,
    correct,
    incorrect,
    totalAnswered,
    totalTimeMs,
    completedMissions,
    achievements: Object.keys(s.progress.achievements).length,
    streak: s.progress.streak.count,
    topicPerf,
  };
}

export { FINAL_BOSS };
