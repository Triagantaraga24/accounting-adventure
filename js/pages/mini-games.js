// Mini-game hub. All arcade modes can be played freely once a profile exists.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { getState } from '../core/state-manager.js';
import { GAME_LIST } from '../games/index.js';
import { getTopicLabel } from '../data/learning-materials.js';
import { pageShell, panel, emptyState } from './shared.js';

const ORDER = [
  'journal-puzzle',
  'inventory-detective',
  'depreciation-tycoon',
  'adjustment-rush',
  'accounting-detective',
  'stock-opname',
  'battle-arena',
  'final-boss',
];

const ACCENTS = {
  'journal-puzzle': '#60A5FA',
  'inventory-detective': '#F59E0B',
  'depreciation-tycoon': '#8B5CF6',
  'adjustment-rush': '#22C55E',
  'accounting-detective': '#EF4444',
  'stock-opname': '#172554',
  'battle-arena': '#EC4899',
  'final-boss': '#F59E0B',
};

export default function render(container) {
  const state = getState();
  const { root, body } = pageShell({
    eyebrow: 'Mini Games',
    title: 'Latihan bebas, tanpa batas chapter',
    subtitle: 'Asah kecepatan dan ketelitianmu. Skor terbaik tersimpan dan XP hanya bertambah saat kamu memecahkan rekor.',
    className: 'page--games',
    actions: (() => {
      const a = el('a', { class: 'btn btn--ghost', href: '#/world-map' });
      a.innerHTML = `${iconMarkup('map', 18)} <span>Peta Dunia</span>`;
      return a;
    })(),
  });

  const list = gameList(state);
  if (!list.length) {
    body.appendChild(emptyState('gamepad', 'Belum ada mini-game', 'Daftar permainan tidak termuat. Coba muat ulang halaman.'));
  }

  const grid = el('div', { class: 'game-grid' });
  list.forEach((game) => {
    const record = state.progress.games[game.id] || null;
    const locked = game.id === 'final-boss' && !state.progress.finalBoss.unlocked;
    const isBoss = game.id === 'final-boss';
    const card = el('article', {
      class: `game-card ${locked ? 'is-locked' : ''} ${isBoss ? 'game-card--boss' : ''}`,
      style: { '--game-color': ACCENTS[game.id] || '#F59E0B' },
    });

    const head = el('div', { class: 'game-card__head' });
    const icon = el('span', { class: 'game-card__icon' });
    icon.innerHTML = iconMarkup(locked ? 'lock' : game.icon || 'gamepad', 26);
    head.appendChild(icon);
    head.appendChild(el('span', { class: 'game-card__tag', text: locked ? 'Terkunci' : isBoss ? 'Final Boss' : 'Arcade' }));
    card.appendChild(head);

    card.appendChild(el('h2', { class: 'game-card__title', text: game.title }));
    card.appendChild(el('p', { class: 'game-card__desc', text: game.description }));

    if (game.topics?.length) {
      const topics = el('div', { class: 'game-card__topics' });
      game.topics.slice(0, 3).forEach((t) => topics.appendChild(el('span', { class: 'chip chip--topic', text: getTopicLabel(t) })));
      card.appendChild(topics);
    } else {
      card.appendChild(el('span', { class: 'chip chip--topic', text: isBoss ? 'Semua materi' : 'Campuran semua topik' }));
    }

    const stats = el('div', { class: 'game-card__stats' });
    if (record) {
      stats.appendChild(el('span', { text: `Terbaik ${record.bestScore}` }));
      stats.appendChild(el('span', { text: `${record.plays} kali dimainkan` }));
    } else {
      stats.appendChild(el('span', { text: 'Belum dimainkan' }));
    }
    if (isBoss && state.progress.finalBoss.completed) {
      stats.appendChild(el('span', { class: 'game-card__cleared', text: 'Sudah dikalahkan' }));
    }
    card.appendChild(stats);

    const action = el('div', { class: 'game-card__action' });
    if (locked) {
      const btn = el('button', { class: 'btn btn--ghost', type: 'button', disabled: true });
      btn.innerHTML = `${iconMarkup('lock', 18)} <span>Selesaikan Chapter 6</span>`;
      action.appendChild(btn);
    } else {
      const href = isBoss ? '#/boss' : `#/game/${game.id}`;
      const go = el('a', { class: `btn ${isBoss ? 'btn--primary' : 'btn--ghost'}`, href });
      go.innerHTML = `${iconMarkup(record ? 'refresh' : 'play', 18)} <span>${record ? 'Main Lagi' : 'Mainkan'}</span>`;
      action.appendChild(go);
    }
    card.appendChild(action);
    grid.appendChild(card);
  });
  body.appendChild(grid);

  const tips = panel({ title: 'Cara menaikkan skor', icon: 'sparkle', className: 'panel--tips' });
  const tipGrid = el('div', { class: 'tip-grid' });
  [
    { icon: 'clock', title: 'Kejar waktu', text: 'Adjustment Rush memberi poin lebih besar saat kamu menjawab cepat dan benar.' },
    { icon: 'fire', title: 'Jaga combo', text: 'Jawaban benar berturut-turut menambah damage dan skor di Battle Arena.' },
    { icon: 'shield', title: 'Tanpa kesalahan', text: 'Selesaikan satu sesi tanpa salah untuk membuka achievement No Mistake Run.' },
  ].forEach((t) => {
    const item = el('div', { class: 'tip-card' });
    const ic = el('span', { class: 'tip-card__icon' });
    ic.innerHTML = iconMarkup(t.icon, 20);
    item.appendChild(ic);
    item.appendChild(el('h3', { text: t.title }));
    item.appendChild(el('p', { text: t.text }));
    tipGrid.appendChild(item);
  });
  tips.body.appendChild(tipGrid);
  body.appendChild(tips.el);

  container.appendChild(root);
  return () => {};
}

function gameList(state) {
  const byId = new Map(GAME_LIST.map((m) => [m.id, m]));
  return ORDER.map((id) => byId.get(id)).filter(Boolean);
}
