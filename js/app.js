// Application bootstrap: state, audio, header, routing and guards.
import { initState, hasPlayer, getState } from './core/state-manager.js';
import { mountHeader, unmountHeader, setActiveNav } from './components/header.js';
import { notify } from './components/notification.js';
import { configureAudio } from './core/audio-manager.js';
import { applyMotionPreference } from './core/accessibility.js';
import { isStorageAvailable } from './core/storage-manager.js';
import { Router } from './router.js';

import landing from './pages/landing.js';
import playerSetup from './pages/player-setup.js';
import dashboard from './pages/dashboard.js';
import worldMap from './pages/world-map.js';
import chapter from './pages/chapter.js';
import miniGames from './pages/mini-games.js';
import learning from './pages/learning.js';
import collection from './pages/collection.js';
import leaderboard from './pages/leaderboard.js';
import profile from './pages/profile.js';
import play from './pages/play.js';
import settings from './pages/settings.js';

const PAGE_TITLES = {
  landing: 'Petualangan Akuntansi',
  setup: 'Buat Profil',
  dashboard: 'Dashboard',
  'world-map': 'Peta Dunia',
  chapter: 'Chapter',
  'mini-games': 'Mini Games',
  learning: 'Learning Center',
  collection: 'Koleksi',
  leaderboard: 'Peringkat',
  profile: 'Profil',
  settings: 'Pengaturan',
  mission: 'Misi',
  game: 'Mini Game',
  boss: 'Final Boss',
  'not-found': 'Halaman Tidak Ditemukan',
};

const ROUTES = [
  { name: 'landing', pattern: '/', page: landing },
  { name: 'setup', pattern: '/setup', page: playerSetup },
  { name: 'dashboard', pattern: '/dashboard', page: dashboard },
  { name: 'world-map', pattern: '/world-map', page: worldMap },
  { name: 'chapter', pattern: '/chapter/:id', page: chapter },
  { name: 'mini-games', pattern: '/mini-games', page: miniGames },
  { name: 'learning', pattern: '/learning', page: learning },
  { name: 'learning', pattern: '/learning/:topic', page: learning },
  { name: 'collection', pattern: '/collection', page: collection },
  { name: 'leaderboard', pattern: '/leaderboard', page: leaderboard },
  { name: 'profile', pattern: '/profile', page: profile },
  { name: 'settings', pattern: '/settings', page: settings },
  { name: 'mission', pattern: '/mission/:id', page: play, defaultParams: { mode: 'mission' } },
  { name: 'game', pattern: '/game/:id', page: play, defaultParams: { mode: 'game' } },
  { name: 'boss', pattern: '/boss', page: play, defaultParams: { mode: 'boss' } },
];

const IMMERSIVE = new Set(['landing', 'setup', 'mission', 'game', 'boss', 'not-found']);

function boot() {
  initState();
  const state = getState();

  configureAudio({
    music: !!state.settings.music,
    sfx: state.settings.sfx !== false,
    volume: state.settings.volume,
  });
  applyMotionPreference();

  if (!isStorageAvailable()) {
    notify('Penyimpanan browser tidak tersedia. Progres mungkin tidak tersimpan setelah tab ditutup.', {
      type: 'warning',
      duration: 6000,
    });
  }

  const headerHost = document.getElementById('site-header');
  const main = document.getElementById('app');
  if (!main) throw new Error('Elemen #app tidak ditemukan.');

  document.getElementById('skip-to-content')?.addEventListener('click', (event) => {
    event.preventDefault();
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
  });

  let headerMounted = false;
  let currentRoute = 'landing';

  function applyHeader(routeName) {
    const show = hasPlayer() && !IMMERSIVE.has(routeName);
    if (headerHost) headerHost.hidden = !show;
    if (show) {
      if (!headerMounted && headerHost) {
        mountHeader(headerHost);
        headerMounted = true;
      }
    } else if (headerMounted) {
      unmountHeader();
      if (headerHost) headerHost.textContent = '';
      headerMounted = false;
    }
    if (show) setActiveNav(routeName);
  }

  const router = new Router({
    root: main,
    routes: ROUTES,
    beforeEach: ({ route }) => {
      const publicRoute = route.name === 'landing' || route.name === 'setup';
      if (!hasPlayer() && !publicRoute) return '/setup';
      if (hasPlayer() && route.name === 'setup') return '/dashboard';
      return true;
    },
    onNavigate: ({ route }) => {
      currentRoute = route.name || 'not-found';
      applyHeader(currentRoute);
      document.title = `${PAGE_TITLES[currentRoute] || 'Accounting Adventure'} — Accounting Adventure`;
      main.focus({ preventScroll: true });
    },
  });

  router.start();

  // Re-apply accessibility preferences whenever state changes from elsewhere.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) applyMotionPreference();
  });

  window.addEventListener('hashchange', () => {
    if (currentRoute === 'setup' || currentRoute === 'landing') applyHeader(currentRoute);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
