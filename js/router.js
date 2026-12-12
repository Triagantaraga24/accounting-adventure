// Minimal hash router with route guards, cleanup and scroll restoration.
import { el, clear } from './utils/dom.js';
import { iconMarkup } from './components/icons.js';
import { announce } from './core/accessibility.js';

function normalize(path) {
  if (!path) return '/';
  let p = path.split('?')[0];
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

function currentPath() {
  const raw = window.location.hash.replace(/^#/, '');
  return normalize(raw || '/');
}

function matchPattern(pattern, path) {
  const pp = pattern.split('/').filter(Boolean);
  const sp = path.split('/').filter(Boolean);
  if (pp.length !== sp.length) return null;
  const params = {};
  for (let i = 0; i < pp.length; i += 1) {
    if (pp[i].startsWith(':')) {
      params[pp[i].slice(1)] = decodeURIComponent(sp[i]);
    } else if (pp[i] !== sp[i]) {
      return null;
    }
  }
  return params;
}

export class Router {
  constructor({ root, routes, notFound = null, beforeEach = null, onNavigate = null } = {}) {
    this.root = root;
    this.routes = routes || [];
    this.notFound = notFound;
    this.beforeEach = beforeEach;
    this.onNavigate = onNavigate;
    this.cleanup = null;
    this.started = false;
    this.current = null;
    this._onHash = () => this.handle();
  }

  start() {
    if (this.started) return;
    this.started = true;
    window.addEventListener('hashchange', this._onHash);
    this.handle();
  }

  stop() {
    window.removeEventListener('hashchange', this._onHash);
    this.started = false;
    if (this.cleanup) {
      this.cleanup();
      this.cleanup = null;
    }
  }

  navigate(path) {
    const target = path.startsWith('#') ? path : `#${path}`;
    if (window.location.hash === target) {
      this.handle();
      return;
    }
    window.location.hash = target;
  }

  resolve(path) {
    for (const route of this.routes) {
      const params = matchPattern(route.pattern, path);
      if (params) return { route, params };
    }
    return null;
  }

  handle() {
    const path = currentPath();
    const found = this.resolve(path);

    if (!found) {
      this.renderNotFound(path);
      return;
    }

    const { route, params } = found;

    if (this.beforeEach) {
      const redirect = this.beforeEach({ path, route, params });
      if (typeof redirect === 'string' && normalize(redirect) !== path) {
        this.navigate(redirect);
        return;
      }
    }

    if (this.current && this.current.pattern === route.pattern && path === this.current.path) {
      // Same route re-triggered (e.g. navigate to current). Re-render to refresh.
    }

    if (this.cleanup) {
      try {
        this.cleanup();
      } catch (err) {
        console.warn('Page cleanup failed', err);
      }
      this.cleanup = null;
    }

    clear(this.root);
    this.root.setAttribute('aria-busy', 'true');
    this.current = { pattern: route.pattern, path, name: route.name };

    try {
      const pageParams = { ...(route.defaultParams || {}), ...params };
      const render = typeof route.page === 'function' ? route.page : route.page?.render;
      if (typeof render !== 'function') {
        throw new TypeError(`Rute "${route.name || route.pattern}" tidak memiliki fungsi render.`);
      }
      const result = render.call(route.page, this.root, pageParams);
      this.cleanup = typeof result === 'function' ? result : null;
    } catch (err) {
      console.error('Gagal merender halaman', err);
      this.renderError(err);
    } finally {
      this.root.removeAttribute('aria-busy');
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
    if (this.onNavigate) this.onNavigate({ route, params, path });
    announce(`${route.name || 'Halaman'} dimuat.`);
  }

  renderNotFound(path) {
    if (this.cleanup) {
      try {
        this.cleanup();
      } catch (err) {
        /* ignore */
      }
      this.cleanup = null;
    }
    clear(this.root);
    const wrap = el('section', { class: 'page page--error' });
    const card = el('div', { class: 'empty-state' });
    const ic = el('span', { class: 'empty-state__icon' });
    ic.innerHTML = iconMarkup('search', 34);
    card.appendChild(ic);
    card.appendChild(el('h1', { class: 'empty-state__title', text: 'Halaman tidak ditemukan' }));
    card.appendChild(el('p', { class: 'empty-state__text', text: `Rute ${path} tidak tersedia. Kembali ke dashboard atau beranda.` }));
    const actions = el('div', { class: 'empty-state__action' });
    const home = el('a', { class: 'btn btn--primary', href: '#/dashboard' });
    home.innerHTML = `${iconMarkup('home', 18)} <span>Dashboard</span>`;
    const landing = el('a', { class: 'btn btn--ghost', href: '#/' });
    landing.innerHTML = `${iconMarkup('arrow-left', 18)} <span>Beranda</span>`;
    actions.append(home, landing);
    card.appendChild(actions);
    wrap.appendChild(card);
    this.root.appendChild(wrap);
    this.current = { pattern: 'not-found', path, name: 'not-found' };
    if (this.onNavigate) this.onNavigate({ route: { name: 'not-found' }, params: {}, path });
  }

  renderError(err) {
    clear(this.root);
    const wrap = el('section', { class: 'page page--error' });
    const card = el('div', { class: 'empty-state' });
    const ic = el('span', { class: 'empty-state__icon' });
    ic.innerHTML = iconMarkup('warning', 34);
    card.appendChild(ic);
    card.appendChild(el('h1', { class: 'empty-state__title', text: 'Terjadi kesalahan' }));
    card.appendChild(el('p', { class: 'empty-state__text', text: 'Halaman gagal dimuat. Coba muat ulang atau kembali ke dashboard.' }));
    if (err?.message) card.appendChild(el('p', { class: 'empty-state__text', text: String(err.message) }));
    const actions = el('div', { class: 'empty-state__action' });
    const reload = el('button', { class: 'btn btn--primary', type: 'button', onClick: () => window.location.reload() });
    reload.innerHTML = `${iconMarkup('refresh', 18)} <span>Muat Ulang</span>`;
    actions.appendChild(reload);
    card.appendChild(actions);
    wrap.appendChild(card);
    this.root.appendChild(wrap);
  }
}

export { matchPattern, normalize, currentPath };
