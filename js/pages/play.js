// Session orchestrator for quiz missions, mini-games and the final boss.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from './../components/icons.js';
import { createQuiz } from '../components/quiz.js';
import { createResultScreen } from '../components/result-screen.js';
import { notify } from '../components/notification.js';
import { confirmDialog } from '../components/modal.js';
import { difficultyChip } from './shared.js';
import { getGame } from '../games/index.js';
import { selectQuestions } from '../core/game-engine.js';
import { finalizeResult } from '../core/progression-system.js';
import { getState } from '../core/state-manager.js';
import { getMission } from '../data/missions.js';
import { getChapter } from '../data/chapters.js';
import { getCharacter } from '../data/characters.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

const BATTLE_GAMES = new Set(['battle-arena', 'final-boss']);

export default function render(container, params = {}) {
  const state = getState();

  let config = null;
  if (params.mode === 'mission') config = missionConfig(params.id);
  else if (params.mode === 'game') config = gameConfig(params.id);
  else if (params.mode === 'boss') config = bossConfig();

  if (!config) {
    window.location.hash = '#/world-map';
    return () => {};
  }
  if (config.locked) {
    window.location.hash = config.lockedRedirect || '#/world-map';
    return () => {};
  }

  const root = el('div', { class: `play-page play-page--${config.kind}` });
  const topbar = el('div', { class: 'play-topbar' });
  const backBtn = el('button', { class: 'btn btn--ghost btn--sm', type: 'button' });
  backBtn.innerHTML = `${iconMarkup('arrow-left', 16)} <span>Keluar</span>`;
  backBtn.addEventListener('click', requestExit);
  topbar.appendChild(backBtn);

  const titleBox = el('div', { class: 'play-topbar__title' });
  titleBox.appendChild(el('h1', { text: config.title }));
  titleBox.appendChild(el('p', { text: config.subtitle }));
  topbar.appendChild(titleBox);

  const topMeta = el('div', { class: 'play-topbar__meta' });
  if (config.threshold != null) {
    topMeta.appendChild(el('span', { class: 'chip chip--topic', text: `Target ${config.threshold}%` }));
  }
  topMeta.appendChild(difficultyChip(config.difficulty));
  if (config.recordText) {
    topMeta.appendChild(el('span', { class: 'chip chip--count', text: config.recordText }));
  }
  topbar.appendChild(topMeta);
  root.appendChild(topbar);

  const host = el('div', { class: 'play-host' });
  root.appendChild(host);
  container.appendChild(root);

  let session = null;
  let finished = false;
  let destroyed = false;

  function teardownSession() {
    if (session) {
      try {
        session.destroy?.();
      } catch (err) {
        /* ignore */
      }
      session = null;
    }
    clear(host);
  }

  function start() {
    if (destroyed) return;
    finished = false;
    teardownSession();
    playSfx(config.kind === 'boss' ? 'boss' : 'click');

    if (config.kind === 'quiz') {
      const questions = selectQuestions({
        topics: config.topics,
        difficulty: config.difficulty,
        count: config.count,
        types: config.types || null,
      });
      const quiz = createQuiz({
        questions,
        title: config.title,
        npc: config.npc,
        onFinish: (result) => handleComplete(result, false),
      });
      host.appendChild(quiz.el);
      session = quiz;
      return;
    }

    const mod = getGame(config.gameId);
    if (!mod) {
      host.appendChild(el('p', { class: 'empty-text', text: 'Mini-game tidak ditemukan.' }));
      return;
    }
    session = mod.mount(host, {
      difficulty: config.gameDifficulty || config.difficulty,
      topics: config.topics,
      rounds: config.rounds,
      onComplete: (result) => handleComplete(result, true),
      onExit: requestExit,
    });
  }

  async function requestExit() {
    if (finished) {
      navigate(config.exitTo);
      return;
    }
    const ok = await confirmDialog({
      title: 'Keluar dari sesi?',
      message: 'Progres sesi ini tidak akan disimpan. Kamu bisa memulai lagi kapan saja.',
      confirmText: 'Keluar',
      cancelText: 'Lanjut Main',
      danger: true,
      icon: 'warning',
    });
    if (ok) {
      teardownSession();
      navigate(config.exitTo);
    }
  }

  function handleComplete(raw, isGame) {
    if (finished) return;
    finished = true;
    const answers = Array.isArray(raw.answers) ? raw.answers : [];
    const meta = raw.meta || {};

    const gameId = config.kind === 'quiz' ? null : config.gameId;
    const missionId = config.mission ? config.mission.id : null;

    const summary = finalizeResult({
      score: raw.score,
      correct: raw.correct,
      total: raw.total,
      timeMs: raw.timeMs,
      answers,
      meta,
      gameId,
      missionId,
      isGame,
    });

    let passed;
    if (gameId && BATTLE_GAMES.has(gameId)) passed = !!meta.victory;
    else passed = (summary.score || 0) >= (config.threshold || 70);

    teardownSession();

    const context = {
      title: config.title,
      type: config.kind,
      passed,
      threshold: config.threshold,
      timeMs: raw.timeMs,
      continueText: config.continueText,
    };

    const resultScreen = createResultScreen({
      summary,
      context,
      answers,
      onRetry: start,
      onContinue: passed ? () => navigate(config.continueTo) : null,
      onExit: () => navigate(config.exitTo),
    });
    host.appendChild(resultScreen);

    if (passed) {
      playSfx('complete');
      announce(`Sesi selesai dengan skor ${summary.score}. Misi lulus.`);
    } else {
      playSfx('wrong');
      announce(`Sesi selesai dengan skor ${summary.score}. Belum lulus, silakan coba lagi.`);
    }
    if (summary.xpEarned > 0 || summary.coinsEarned > 0) {
      notify(`Hadiah: +${summary.xpEarned} XP · +${summary.coinsEarned} koin`, { type: 'reward', icon: 'gift' });
    }
  }

  start();

  return () => {
    destroyed = true;
    teardownSession();
  };
}

function missionConfig(id) {
  const mission = getMission(id);
  if (!mission) return null;
  const state = getState();
  const chapter = getChapter(mission.chapter);
  const chState = state.progress.chapters[mission.chapter] || {};
  if (!chState.unlocked) return { locked: true, lockedRedirect: '#/world-map' };

  const isGame = mission.type === 'game';
  const mod = isGame ? getGame(mission.gameId) : null;
  if (isGame && !mod) return { locked: true, lockedRedirect: `#/chapter/${mission.chapter}` };

  const record = state.progress.missions[mission.id];
  const npc = getCharacter(mission.npc || chapter?.npc || 'alex');

  return {
    kind: isGame ? 'game' : 'quiz',
    mode: 'mission',
    mission,
    title: mission.title,
    subtitle: `Chapter ${mission.chapter} — ${chapter?.location || ''}`,
    difficulty: mission.difficulty || 'medium',
    gameDifficulty: mission.difficulty,
    topics: mission.topics || mod?.meta.topics || null,
    count: mission.count || 5,
    rounds: mission.rounds,
    threshold: mission.passThreshold || 70,
    gameId: isGame ? mission.gameId : null,
    npc: npc.id,
    recordText: record ? `Terbaik ${record.bestScore}` : '',
    continueText: 'Kembali ke Chapter',
    continueTo: `#/chapter/${mission.chapter}`,
    exitTo: `#/chapter/${mission.chapter}`,
  };
}

function gameConfig(id) {
  const mod = getGame(id);
  if (!mod) return null;
  const state = getState();
  if (id === 'final-boss' && !state.progress.finalBoss.unlocked) {
    return { locked: true, lockedRedirect: '#/mini-games' };
  }
  const playerDifficulty = state.player?.difficulty || 'medium';
  const record = state.progress.games[id];

  return {
    kind: id === 'final-boss' ? 'boss' : 'game',
    mode: 'game',
    gameId: id,
    title: mod.meta.title,
    subtitle: mod.meta.description,
    difficulty: playerDifficulty,
    gameDifficulty: playerDifficulty,
    topics: mod.meta.topics || null,
    threshold: BATTLE_GAMES.has(id) ? null : 70,
    recordText: record?.bestScore ? `Terbaik ${record.bestScore}` : '',
    continueText: 'Pilih Mini-Game Lain',
    continueTo: '#/mini-games',
    exitTo: '#/mini-games',
  };
}

function bossConfig() {
  const state = getState();
  if (!state.progress.finalBoss.unlocked) {
    return { locked: true, lockedRedirect: '#/world-map' };
  }
  const mod = getGame('final-boss');
  const playerDifficulty = state.player?.difficulty || 'medium';
  return {
    kind: 'boss',
    mode: 'boss',
    gameId: 'final-boss',
    title: mod?.meta.title || 'The Last Financial Report',
    subtitle: 'Delapan tahap terakhir. Kalahkan GLITCH untuk menyelamatkan laporan.',
    difficulty: playerDifficulty,
    gameDifficulty: playerDifficulty,
    topics: null,
    threshold: null,
    recordText: state.progress.finalBoss.bestScore ? `Terbaik ${state.progress.finalBoss.bestScore}` : '',
    continueText: 'Kembali ke Peta Dunia',
    continueTo: '#/world-map',
    exitTo: '#/world-map',
  };
}

function navigate(hash) {
  window.location.hash = hash;
}
