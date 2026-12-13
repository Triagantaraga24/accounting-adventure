// App header + navigation. Mount once; updates its stats on state changes.
import { el, clear } from '../utils/dom.js';
import { getState, subscribe } from '../core/state-manager.js';
import { playerCard, coinPill, streakPill } from './player-card.js';
import { iconMarkup } from './icons.js';
import { openModal } from './modal.js';
import { DAILY_QUESTS } from '../data/quests.js';
import { getQuestProgress } from '../core/progression-system.js';
import { formatDateTimeID } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';

const NAV = [
  { route: 'dashboard', label: 'Dashboard', icon: 'home' },
  { route: 'world-map', label: 'Peta Dunia', icon: 'map' },
  { route: 'mini-games', label: 'Mini Games', icon: 'gamepad' },
  { route: 'learning', label: 'Belajar', icon: 'book' },
  { route: 'collection', label: 'Koleksi', icon: 'backpack' },
  { route: 'leaderboard', label: 'Peringkat', icon: 'trophy' },
];

let statsHost = null;
let playerHost = null;
let navHost = null;
let unsub = null;
let activeRoute = 'dashboard';

function navTo(route) {
  window.location.hash = `#/${route}`;
}

function buildStats() {
  const state = getState();
  return el('div', { class: 'header-stats' }, [streakPill(state), coinPill(state)]);
}

function buildPlayerButton() {
  const state = getState();
  const button = el('button', {
    class: 'header-player',
    type: 'button',
    'aria-label': 'Buka profil',
    onClick: () => navTo('profile'),
  });
  button.appendChild(playerCard(state, { size: 42, showXp: false }));
  return button;
}

function notificationCount() {
  let n = 0;
  DAILY_QUESTS.forEach((q) => {
    const p = getQuestProgress(q, 'daily');
    if (p.complete && !p.claimed) n += 1;
  });
  return n;
}

function openActivity() {
  playSfx('click');
  const state = getState();
  const body = el('div', { class: 'activity-list' });
  const items = state.progress.activity || [];
  if (!items.length) {
    body.appendChild(el('p', { class: 'empty-text', text: 'Belum ada aktivitas. Mulai bermain untuk mengisi riwayatmu!' }));
  } else {
    items.slice(0, 12).forEach((item) => {
      const row = el('div', { class: 'activity-item' });
      const ic = el('span', { class: `activity-item__icon activity-item__icon--${item.type || 'info'}` });
      ic.innerHTML = iconMarkup(item.type === 'achievement' ? 'trophy' : item.type === 'quest' ? 'target' : item.type === 'chapter' ? 'flag' : item.type === 'shop' ? 'shop' : 'check', 16);
      row.appendChild(ic);
      const textWrap = el('div', { class: 'activity-item__text' });
      textWrap.appendChild(el('span', { text: item.text }));
      textWrap.appendChild(el('small', { text: formatDateTimeID(item.at) }));
      row.appendChild(textWrap);
      body.appendChild(row);
    });
  }

  const pending = notificationCount();
  if (pending) {
    body.insertBefore(
      el('p', { class: 'activity-note', text: `Kamu punya ${pending} hadiah quest harian yang belum diklaim.` }),
      body.firstChild
    );
  }

  openModal({
    title: 'Notifikasi',
    icon: 'bell',
    body,
    size: 'md',
    actions: [
      { label: 'Ke Dashboard', variant: 'primary', onClick: () => navTo('dashboard') },
      { label: 'Tutup', variant: 'ghost' },
    ],
  });
}

export function mountHeader(container) {
  clear(container);

  const header = el('header', { class: 'app-header' });
  const left = el('div', { class: 'header-left' });

  playerHost = buildPlayerButton();
  left.appendChild(playerHost);

  const brand = el('a', { class: 'brand', href: '#/dashboard', 'aria-label': 'Accounting Adventure — Dashboard' });
  const brandText = el('span', { class: 'brand__text' });
  brandText.appendChild(el('span', { class: 'brand__title', text: 'Accounting Adventure' }));
  brandText.appendChild(el('span', { class: 'brand__sub', text: 'The Last Financial Report' }));
  brand.appendChild(brandText);
  left.appendChild(brand);

  const right = el('div', { class: 'header-right' });

  statsHost = buildStats();
  right.appendChild(statsHost);

  const bellBtn = el('button', { class: 'icon-btn header-bell', type: 'button', 'aria-label': 'Notifikasi' });
  bellBtn.innerHTML = iconMarkup('bell', 20);
  const badge = el('span', { class: 'header-bell__badge', 'aria-hidden': 'true' });
  const refreshBadge = () => {
    const n = notificationCount();
    badge.textContent = n > 0 ? String(n) : '';
    badge.classList.toggle('is-hidden', n === 0);
  };
  refreshBadge();
  bellBtn.appendChild(badge);
  bellBtn.addEventListener('click', openActivity);
  right.appendChild(bellBtn);

  const settingsBtn = el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Pengaturan' });
  settingsBtn.innerHTML = iconMarkup('settings', 20);
  settingsBtn.addEventListener('click', () => {
    playSfx('click');
    navTo('settings');
  });
  right.appendChild(settingsBtn);

  header.append(left, right);

  const nav = el('nav', { class: 'app-nav', 'aria-label': 'Navigasi utama' });
  navHost = el('div', { class: 'app-nav__inner' });
  NAV.forEach((item) => {
    const link = el('a', { class: 'nav-item', href: `#/${item.route}`, dataset: { route: item.route } });
    const ic = el('span', { class: 'nav-item__icon' });
    ic.innerHTML = iconMarkup(item.icon, 20);
    link.appendChild(ic);
    link.appendChild(el('span', { class: 'nav-item__label', text: item.label }));
    navHost.appendChild(link);
  });
  nav.appendChild(navHost);

  container.append(header, nav);

  const refresh = () => {
    if (statsHost && document.body.contains(statsHost)) {
      const parent = statsHost.parentNode;
      const next = buildStats();
      parent.replaceChild(next, statsHost);
      statsHost = next;
    }
    if (playerHost && document.body.contains(playerHost)) {
      const nextPlayer = buildPlayerButton();
      playerHost.parentNode.replaceChild(nextPlayer, playerHost);
      playerHost = nextPlayer;
    }
    if (badge) {
      const n = notificationCount();
      badge.textContent = n > 0 ? String(n) : '';
      badge.classList.toggle('is-hidden', n === 0);
    }
  };

  if (unsub) unsub();
  unsub = subscribe(refresh);
  setActiveNav(activeRoute);
}

export function setActiveNav(route) {
  activeRoute = route;
  if (!navHost) return;
  const base = ['chapter', 'mission', 'game', 'boss'].includes(route) ? 'world-map' : route;
  Array.from(navHost.querySelectorAll('.nav-item')).forEach((link) => {
    const isActive = link.dataset.route === route || link.dataset.route === base;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

export function unmountHeader() {
  if (unsub) unsub();
  unsub = null;
  statsHost = null;
  playerHost = null;
  navHost = null;
}
