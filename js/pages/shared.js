// Shared layout helpers for pages. Keeps page modules small and consistent.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { progressBar } from '../components/progress-bar.js';

export function pageShell({ eyebrow = '', title = '', subtitle = '', actions = null, className = '' } = {}) {
  const root = el('section', { class: `page ${className}`.trim() });
  const head = el('header', { class: 'page-head' });
  const text = el('div', { class: 'page-head__text' });
  if (eyebrow) text.appendChild(el('span', { class: 'eyebrow', text: eyebrow }));
  text.appendChild(el('h1', { class: 'page-title', text: title }));
  if (subtitle) text.appendChild(el('p', { class: 'page-subtitle', text: subtitle }));
  head.appendChild(text);
  if (actions) {
    const box = el('div', { class: 'page-head__actions' });
    (Array.isArray(actions) ? actions : [actions]).forEach((a) => a && box.appendChild(a));
    head.appendChild(box);
  }
  root.appendChild(head);
  const body = el('div', { class: 'page-body' });
  root.appendChild(body);
  return { root, body };
}

export function panel({ title = '', icon = '', actions = null, className = '' } = {}) {
  const card = el('section', { class: `panel ${className}`.trim() });
  if (title || actions) {
    const head = el('div', { class: 'panel__head' });
    const titleWrap = el('div', { class: 'panel__title-wrap' });
    if (icon) {
      const ic = el('span', { class: 'panel__icon' });
      ic.innerHTML = iconMarkup(icon, 20);
      titleWrap.appendChild(ic);
    }
    titleWrap.appendChild(el('h2', { class: 'panel__title', text: title }));
    head.appendChild(titleWrap);
    if (actions) {
      const box = el('div', { class: 'panel__actions' });
      (Array.isArray(actions) ? actions : [actions]).forEach((a) => a && box.appendChild(a));
      head.appendChild(box);
    }
    card.appendChild(head);
  }
  const body = el('div', { class: 'panel__body' });
  card.appendChild(body);
  return { el: card, body };
}

export function statTile(icon, value, label, { tone = '' } = {}) {
  const tile = el('div', { class: `stat-tile ${tone}`.trim() });
  const ic = el('span', { class: 'stat-tile__icon' });
  ic.innerHTML = iconMarkup(icon, 20);
  tile.appendChild(ic);
  tile.appendChild(el('strong', { class: 'stat-tile__value', text: String(value) }));
  tile.appendChild(el('span', { class: 'stat-tile__label', text: label }));
  return tile;
}

export function iconButton(icon, label, onClick, { variant = 'ghost', className = '' } = {}) {
  const btn = el('button', { class: `btn btn--${variant} ${className}`.trim(), type: 'button', onClick });
  btn.innerHTML = `${iconMarkup(icon, 18)} <span>${label}</span>`;
  return btn;
}

export function linkButton(icon, label, href, { variant = 'primary', className = '' } = {}) {
  const link = el('a', { class: `btn btn--${variant} ${className}`.trim(), href });
  link.innerHTML = `${iconMarkup(icon, 18)} <span>${label}</span>`;
  return link;
}

export function difficultyChip(key) {
  const label = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' }[key] || key;
  return el('span', { class: `chip chip--${key}`, text: label });
}

export function topicChip(topic, label = '') {
  const text = label || topic;
  return el('span', { class: 'chip chip--topic', text });
}

export function emptyState(icon, title, text, action = null) {
  const wrap = el('div', { class: 'empty-state' });
  const ic = el('span', { class: 'empty-state__icon' });
  ic.innerHTML = iconMarkup(icon, 32);
  wrap.appendChild(ic);
  wrap.appendChild(el('h3', { class: 'empty-state__title', text: title }));
  if (text) wrap.appendChild(el('p', { class: 'empty-state__text', text }));
  if (action) {
    const box = el('div', { class: 'empty-state__action' });
    box.appendChild(action);
    wrap.appendChild(box);
  }
  return wrap;
}

export function questProgress(current, target, label) {
  return progressBar({
    value: current,
    max: target,
    label,
    showValue: true,
    variant: 'accent',
  });
}

export function pageSkeleton() {
  const root = el('div', { class: 'page-loading', 'aria-live': 'polite' });
  root.appendChild(el('span', { class: 'spinner' }));
  root.appendChild(el('span', { text: 'Memuat...' }));
  return root;
}

export function avatarBadge(markup, name, size = 56) {
  return el('span', { class: 'avatar-badge', style: { width: `${size}px`, height: `${size}px` }, html: markup, 'aria-hidden': 'true' });
}
