// Player dashboard: overview, next objective, daily quests and activity.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { playerCard } from '../components/player-card.js';
import { progressBar } from '../components/progress-bar.js';
import { notify, notifyReward } from '../components/notification.js';
import { levelUpBanner } from '../components/reward-animation.js';
import { getState } from '../core/state-manager.js';
import {
  getLevelInfo,
  getOverallStats,
  getQuestProgress,
  claimQuest,
} from '../core/progression-system.js';
import { DAILY_QUESTS } from '../data/quests.js';
import { CHAPTERS, FINAL_BOSS } from '../data/chapters.js';
import { MISSIONS } from '../data/missions.js';
import { formatDateTimeID } from '../utils/formatter.js';
import { timeGreeting } from '../utils/date-helper.js';
import { playSfx } from '../core/audio-manager.js';
import { pageShell, statTile, panel, linkButton, emptyState, iconButton } from './shared.js';

function findObjective(state) {
  if (state.progress.finalBoss.unlocked && !state.progress.finalBoss.completed) {
    return { kind: 'boss', title: FINAL_BOSS.title, subtitle: 'Tantangan terakhir melawan GLITCH.', href: '#/boss', icon: 'boss' };
  }
  for (const ch of CHAPTERS) {
    const chState = state.progress.chapters[ch.id];
    if (!chState?.unlocked) continue;
    for (const id of ch.missionIds) {
      const mission = MISSIONS[id];
      if (mission && !state.progress.missions[id]?.passed) {
        return {
          kind: 'mission',
          missionId: id,
          title: mission.title,
          subtitle: `Chapter ${ch.id} — ${ch.location}`,
          href: `#/mission/${id}`,
          icon: mission.icon || ch.icon,
        };
      }
    }
  }
  return null;
}

function chapterStatus(ch, state) {
  const missionIds = ch.missionIds;
  const passed = missionIds.filter((id) => state.progress.missions[id]?.passed).length;
  return { passed, total: missionIds.length, pct: Math.round((passed / missionIds.length) * 100) };
}

export default function render(container) {
  const state = getState();
  const stats = getOverallStats(state);
  const level = getLevelInfo(state.progress.xp);
  const objective = findObjective(state);

  const { root, body } = pageShell({
    eyebrow: 'Dashboard',
    title: `${timeGreeting()}, ${state.player.nickname}!`,
    subtitle: 'Tetap teliti, setiap jurnal yang rapi membawa FINOVA selangkah lebih dekat ke laporan akhir.',
    className: 'page--dashboard',
    actions: linkButton('map', 'Peta Dunia', '#/world-map'),
  });

  // Hero
  const hero = el('section', { class: 'dash-hero' });
  const heroLeft = el('div', { class: 'dash-hero__id' });
  heroLeft.appendChild(playerCard(state, { size: 72 }));
  const xpBlock = el('div', { class: 'dash-hero__xp' });
  xpBlock.appendChild(
    progressBar({
      value: level.isMax ? 100 : level.progressPct,
      max: 100,
      label: level.isMax ? 'Level maksimal' : `${level.xpForNext} XP menuju ${level.title} berikutnya`,
      showValue: false,
      variant: 'primary',
    })
  );
  heroLeft.appendChild(xpBlock);
  hero.appendChild(heroLeft);

  const heroRight = el('div', { class: 'dash-hero__objective' });
  if (objective) {
    const label = el('span', { class: 'dash-hero__objective-label', text: objective.kind === 'boss' ? 'Final Boss terbuka' : 'Lanjutkan misi' });
    heroRight.appendChild(label);
    heroRight.appendChild(el('h2', { class: 'dash-hero__objective-title', text: objective.title }));
    heroRight.appendChild(el('p', { class: 'dash-hero__objective-sub', text: objective.subtitle }));
    const go = el('a', { class: 'btn btn--primary', href: objective.href });
    go.innerHTML = `${iconMarkup('play', 18)} <span>${objective.kind === 'boss' ? 'Hadapi GLITCH' : 'Mulai Misi'}</span>`;
    heroRight.appendChild(go);
  } else {
    heroRight.appendChild(el('span', { class: 'dash-hero__objective-label', text: 'Semua chapter selesai' }));
    heroRight.appendChild(el('h2', { class: 'dash-hero__objective-title', text: 'Laporan FINOVA sudah aman!' }));
    heroRight.appendChild(el('p', { class: 'dash-hero__objective-sub', text: 'Jelajahi mini-game untuk mempertajam kemampuanmu atau kejar skor terbaik.' }));
    const go = el('a', { class: 'btn btn--primary', href: '#/mini-games' });
    go.innerHTML = `${iconMarkup('gamepad', 18)} <span>Main Mini-Game</span>`;
    heroRight.appendChild(go);
  }
  hero.appendChild(heroRight);
  body.appendChild(hero);

  // Stats
  const statGrid = el('div', { class: 'stats-grid' });
  statGrid.appendChild(statTile('target', `${stats.accuracy}%`, 'Akurasi total', { tone: 'stat-tile--accent' }));
  statGrid.appendChild(statTile('flag', `${stats.completedMissions}`, 'Misi lulus'));
  statGrid.appendChild(statTile('check', `${stats.correct}`, 'Jawaban benar'));
  statGrid.appendChild(statTile('flame', `${stats.streak}`, 'Hari beruntun'));
  statGrid.appendChild(statTile('trophy', `${stats.achievements}/${11}`, 'Achievement'));
  statGrid.appendChild(statTile('coin', `${stats.coins}`, 'Koin'));
  body.appendChild(statGrid);

  // Objective + quests
  const columns = el('div', { class: 'dash-columns' });

  const chapterPanel = panel({ title: 'Progres Chapter', icon: 'map', className: 'panel--chapters' });
  const chapterList = el('div', { class: 'chapter-progress-list' });
  CHAPTERS.forEach((ch) => {
    const chState = state.progress.chapters[ch.id];
    const info = chapterStatus(ch, state);
    const row = el('div', { class: `chapter-progress ${chState?.completed ? 'is-complete' : ''} ${!chState?.unlocked ? 'is-locked' : ''}` });
    const icon = el('span', { class: 'chapter-progress__icon', style: { '--chapter-color': ch.color } });
    icon.innerHTML = iconMarkup(!chState?.unlocked ? 'lock' : chState?.completed ? 'check' : ch.icon, 20);
    row.appendChild(icon);
    const main = el('div', { class: 'chapter-progress__main' });
    main.appendChild(el('strong', { class: 'chapter-progress__title', text: ch.location }));
    main.appendChild(
      el('span', {
        class: 'chapter-progress__meta',
        text: !chState?.unlocked ? 'Terkunci' : chState?.completed ? 'Selesai' : `${info.passed}/${info.total} misi lulus`,
      })
    );
    main.appendChild(progressBar({ value: info.passed, max: info.total, ariaLabel: `Progres ${ch.location}`, variant: chState?.completed ? 'success' : 'primary' }));
    row.appendChild(main);
    const action = el('a', { class: 'chapter-progress__go', href: chState?.unlocked ? `#/chapter/${ch.id}` : '#/world-map', 'aria-label': `Buka ${ch.location}` });
    action.innerHTML = iconMarkup(chState?.unlocked ? 'chevron-right' : 'lock', 18);
    row.appendChild(action);
    chapterList.appendChild(row);
  });
  chapterPanel.body.appendChild(chapterList);
  chapterPanel.body.appendChild(
    linkButton('boss', state.progress.finalBoss.completed ? 'Final Boss Selesai' : 'Final Boss', '#/boss', {
      variant: state.progress.finalBoss.unlocked ? 'primary' : 'ghost',
      className: 'chapter-panel__boss',
    })
  );
  columns.appendChild(chapterPanel.el);

  const questPanel = panel({ title: 'Quest Harian', icon: 'target', className: 'panel--quests' });
  const questList = el('div', { class: 'quest-list' });
  DAILY_QUESTS.forEach((quest) => questList.appendChild(buildQuestRow(quest, questPanel)));
  questPanel.body.appendChild(questList);
  questPanel.body.appendChild(
    el('p', { class: 'panel__note', text: 'Quest harian direset mengikuti tanggal perangkatmu. Selesaikan lalu klaim hadiahnya.' })
  );
  columns.appendChild(questPanel.el);
  body.appendChild(columns);

  // Activity
  const activityPanel = panel({ title: 'Aktivitas Terakhir', icon: 'clock', className: 'panel--activity' });
  const activity = state.progress.activity || [];
  if (!activity.length) {
    activityPanel.body.appendChild(emptyState('sparkle', 'Belum ada aktivitas', 'Mulai misi pertamamu untuk mengisi riwayat.'));
  } else {
    const list = el('div', { class: 'activity-list' });
    activity.slice(0, 6).forEach((item) => {
      const row = el('div', { class: 'activity-item' });
      const ic = el('span', { class: `activity-item__icon activity-item__icon--${item.type || 'info'}` });
      ic.innerHTML = iconMarkup(
        item.type === 'achievement' ? 'trophy' : item.type === 'quest' ? 'target' : item.type === 'chapter' ? 'flag' : item.type === 'shop' ? 'shop' : 'check',
        16
      );
      row.appendChild(ic);
      const text = el('div', { class: 'activity-item__text' });
      text.appendChild(el('span', { text: item.text }));
      text.appendChild(el('small', { text: formatDateTimeID(item.at) }));
      row.appendChild(text);
      list.appendChild(row);
    });
    activityPanel.body.appendChild(list);
  }
  body.appendChild(activityPanel.el);

  container.appendChild(root);

  function buildQuestRow(quest, panelRef) {
    const progress = getQuestProgress(quest, 'daily');
    const row = el('div', { class: `quest-row ${progress.complete ? 'is-complete' : ''} ${progress.claimed ? 'is-claimed' : ''}` });
    const top = el('div', { class: 'quest-row__top' });
    top.appendChild(el('strong', { class: 'quest-row__title', text: quest.title }));
    top.appendChild(el('span', { class: 'quest-row__reward', text: `+${quest.reward.xp} XP · +${quest.reward.coins} koin` }));
    row.appendChild(top);
    row.appendChild(el('p', { class: 'quest-row__desc', text: quest.description }));
    row.appendChild(
      progressBar({
        value: Math.min(progress.current, progress.target),
        max: progress.target,
        label: `${progress.current}/${progress.target}`,
        showValue: false,
        variant: progress.complete ? 'success' : 'accent',
      })
    );
    const actionRow = el('div', { class: 'quest-row__action' });
    if (progress.claimed) {
      const badge = el('span', { class: 'badge badge--success' });
      badge.innerHTML = `${iconMarkup('check', 14)} Diklaim`;
      actionRow.appendChild(badge);
    } else if (progress.complete) {
      const btn = iconButton('gift', 'Klaim Hadiah', () => {
        const res = claimQuest(quest, 'daily');
        if (!res.ok) {
          notify(res.reason || 'Belum bisa diklaim.', { type: 'warning' });
          return;
        }
        playSfx('coin');
        notifyReward({ xp: res.xp, coins: res.coins, title: 'Quest selesai!' });
        if (res.leveledUp) {
          const info = getLevelInfo(getState().progress.xp);
          levelUpBanner({ level: info.level, title: info.title });
        }
        const newRow = buildQuestRow(quest, panelRef);
        row.replaceWith(newRow);
      }, { variant: 'primary', className: 'btn--sm' });
      actionRow.appendChild(btn);
    } else {
      actionRow.appendChild(el('span', { class: 'quest-row__hint', text: 'Belum selesai' }));
    }
    row.appendChild(actionRow);
    return row;
  }

  return () => {};
}
