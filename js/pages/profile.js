// Player profile: identity, statistics, topic mastery, achievements.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { avatarMarkup } from '../components/avatar.js';
import { progressBar } from '../components/progress-bar.js';
import { getEquippedAccessory } from '../components/player-card.js';
import { getState } from '../core/state-manager.js';
import { getOverallStats, getLevelInfo } from '../core/progression-system.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { getTopicLabel } from '../data/learning-materials.js';
import { getReward } from '../data/rewards.js';
import { formatDateID, formatNumber } from '../utils/formatter.js';
import { pageShell, panel, statTile, linkButton, emptyState } from './shared.js';

export default function render(container) {
  const state = getState();
  const stats = getOverallStats(state);
  const level = getLevelInfo(state.progress.xp);
  const player = state.player;
  const titleItem = getReward(state.progress.inventory.equipped.title);
  const officeItem = getReward(state.progress.inventory.equipped.office);

  const { root, body } = pageShell({
    eyebrow: 'Profil',
    title: player.nickname,
    subtitle: `Bergabung ${formatDateID(player.createdAt || state.createdAt)} · ${level.title}`,
    className: 'page--profile',
    actions: [
      linkButton('backpack', 'Koleksi', '#/collection', { variant: 'ghost' }),
      linkButton('settings', 'Pengaturan', '#/settings', { variant: 'primary' }),
    ],
  });

  const hero = el('section', { class: 'profile-hero' });
  const avatarWrap = el('div', { class: 'profile-hero__avatar' });
  avatarWrap.innerHTML = avatarMarkup({
    avatar: player.avatar,
    color: player.avatarColor,
    size: 150,
    gender: player.gender,
    accessory: getEquippedAccessory(state),
    label: `Avatar ${player.nickname}`,
  });
  hero.appendChild(avatarWrap);

  const info = el('div', { class: 'profile-hero__info' });
  info.appendChild(el('span', { class: 'eyebrow', text: `Level ${level.level} · ${level.title}` }));
  info.appendChild(el('h2', { class: 'profile-hero__name', text: player.nickname }));
  if (titleItem) info.appendChild(el('span', { class: 'badge badge--accent', text: titleItem.name }));
  info.appendChild(
    progressBar({
      value: level.isMax ? 100 : level.progressPct,
      max: 100,
      label: level.isMax ? 'Level maksimal' : `${formatNumber(level.xpForNext)} XP menuju level berikutnya`,
      showValue: false,
    })
  );
  const badges = el('div', { class: 'profile-hero__chips' });
  const diffLabels = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' };
  badges.appendChild(el('span', { class: 'chip chip--topic', text: `Kesulitan ${diffLabels[player.difficulty] || 'Sedang'}` }));
  if (officeItem) badges.appendChild(el('span', { class: 'chip chip--topic', text: officeItem.name }));
  info.appendChild(badges);
  hero.appendChild(info);

  const quick = el('div', { class: 'profile-hero__medals' });
  quick.appendChild(statTile('flame', String(stats.streak), 'Hari beruntun'));
  quick.appendChild(statTile('trophy', `${stats.achievements}/${ACHIEVEMENTS.length}`, 'Achievement'));
  quick.appendChild(statTile('coin', formatNumber(stats.coins), 'Koin'));
  hero.appendChild(quick);
  body.appendChild(hero);

  const grid = el('div', { class: 'stats-grid stats-grid--profile' });
  grid.appendChild(statTile('target', `${stats.accuracy}%`, 'Akurasi total'));
  grid.appendChild(statTile('check', formatNumber(stats.correct), 'Jawaban benar'));
  grid.appendChild(statTile('x', formatNumber(stats.incorrect), 'Jawaban salah'));
  grid.appendChild(statTile('flag', String(stats.completedMissions), 'Misi lulus'));
  grid.appendChild(statTile('clock', formatTotalTime(stats.totalTimeMs), 'Total waktu belajar'));
  grid.appendChild(statTile('star', formatNumber(stats.xp), 'Total XP'));
  body.appendChild(grid);

  const columns = el('div', { class: 'profile-columns' });

  const mastery = panel({ title: 'Penguasaan Topik', icon: 'chart', className: 'panel--mastery' });
  if (!stats.topicPerf.length) {
    mastery.body.appendChild(emptyState('chart', 'Belum ada data topik', 'Jawab beberapa soal untuk melihat kekuatan dan kelemahanmu.'));
  } else {
    const list = el('div', { class: 'mastery-list' });
    stats.topicPerf
      .slice()
      .sort((a, b) => b.total - a.total)
      .forEach((t) => {
        const row = el('div', { class: 'mastery-row' });
        row.appendChild(el('span', { class: 'mastery-row__name', text: getTopicLabel(t.topic) }));
        const track = el('div', { class: `progress ${t.accuracy >= 80 ? 'progress--success' : t.accuracy >= 60 ? 'progress--warning' : 'progress--danger'}`, role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(t.accuracy), 'aria-label': `Akurasi ${getTopicLabel(t.topic)}` });
        track.appendChild(el('div', { class: 'progress__bar', style: { width: `${t.accuracy}%` } }));
        row.appendChild(track);
        row.appendChild(el('span', { class: 'mastery-row__value', text: `${t.accuracy}%` }));
        row.appendChild(el('span', { class: 'mastery-row__count', text: `${t.correct}/${t.total}` }));
        list.appendChild(row);
      });
    mastery.body.appendChild(list);
  }
  columns.appendChild(mastery.el);

  const unlockedCount = stats.achievements;
  const achievementPanel = panel({
    title: 'Achievement',
    icon: 'trophy',
    className: 'panel--achievements',
    actions: el('span', {
      class: 'badge badge--accent achievement-count',
      text: `${unlockedCount} dari ${ACHIEVEMENTS.length} terbuka`,
    }),
  });

  const achGrid = el('ul', { class: 'achievement-grid', role: 'list', 'aria-label': 'Daftar achievement' });
  ACHIEVEMENTS.forEach((a) => {
    const unlockedAt = state.progress.achievements[a.id];
    const card = el('li', { class: `achievement-card ${unlockedAt ? 'is-unlocked' : 'is-locked'}` });
    const ic = el('span', { class: 'achievement-card__icon', 'aria-hidden': 'true' });
    ic.innerHTML = iconMarkup(unlockedAt ? a.icon : 'lock', 22);
    card.appendChild(ic);

    const text = el('div', { class: 'achievement-card__text' });
    text.appendChild(el('h3', { class: 'achievement-card__title', text: a.name }));
    text.appendChild(el('p', { class: 'achievement-card__desc', text: a.description }));
    const meta = el('span', { class: `achievement-card__meta ${unlockedAt ? 'is-unlocked' : 'is-locked'}` });
    meta.innerHTML = unlockedAt
      ? `${iconMarkup('check', 13)}<span>Terbuka ${formatDateID(unlockedAt)}</span>`
      : `${iconMarkup('lock', 13)}<span>Terkunci · ${formatNumber(a.reward?.xp || 0)} XP · ${formatNumber(a.reward?.coins || 0)} koin</span>`;
    text.appendChild(meta);
    card.appendChild(text);
    achGrid.appendChild(card);
  });
  achievementPanel.body.appendChild(achGrid);
  columns.appendChild(achievementPanel.el);
  body.appendChild(columns);

  container.appendChild(root);
  return () => {};
}

function formatTotalTime(ms) {
  const totalMin = Math.round((ms || 0) / 60000);
  if (totalMin < 60) return `${totalMin}m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}j ${m}m`;
}
