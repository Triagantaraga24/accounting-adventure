// Shared helpers for mini-game modules.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { percent } from '../core/scoring-system.js';

export function gameHeader({ icon = 'gamepad', title = '', subtitle = '', onQuit = null } = {}) {
  const head = el('div', { class: 'game-head' });
  const left = el('div', { class: 'game-head__left' });
  const ic = el('span', { class: 'game-head__icon' });
  ic.innerHTML = iconMarkup(icon, 22);
  const txt = el('div', { class: 'game-head__text' });
  txt.appendChild(el('h1', { class: 'game-head__title', text: title }));
  if (subtitle) txt.appendChild(el('p', { class: 'game-head__sub', text: subtitle }));
  left.append(ic, txt);
  head.appendChild(left);
  if (onQuit) {
    const b = el('button', { class: 'btn btn--ghost btn--sm', type: 'button' });
    b.innerHTML = `${iconMarkup('arrow-left', 16)} Keluar`;
    b.addEventListener('click', onQuit);
    head.appendChild(b);
  }
  return head;
}

export function hudItem(icon, value, label, variant = '') {
  const item = el('div', { class: `game-hud__item ${variant}`.trim() });
  const ic = el('span', { class: 'game-hud__icon' });
  ic.innerHTML = iconMarkup(icon, 16);
  item.appendChild(ic);
  const txt = el('div', { class: 'game-hud__text' });
  txt.appendChild(el('strong', { text: String(value) }));
  if (label) txt.appendChild(el('small', { text: label }));
  item.appendChild(txt);
  return item;
}

export function buildResult(answers, extras = {}) {
  const total = answers.length;
  const correct = answers.filter((a) => a.correct).length;
  return {
    answers,
    total,
    correct,
    score: percent(correct, total),
    meta: extras.meta || {},
    timeMs: extras.timeMs || 0,
  };
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function shake(node) {
  if (!node) return;
  node.classList.remove('shake');
  void node.offsetWidth;
  node.classList.add('shake');
  setTimeout(() => node.classList.remove('shake'), 450);
}

export function confirmationBar({ text, tone = 'info' } = {}) {
  const bar = el('div', { class: `game-feedback game-feedback--${tone}`, role: 'status' });
  bar.textContent = text;
  return bar;
}

// Flip-to-reveal evidence deck shared by the detective-style games.
export function createEvidenceDeck(items = [], { onAllOpened = null } = {}) {
  const row = el('div', { class: 'evidence-row' });
  let opened = 0;

  items.forEach((ev, i) => {
    const card = el('button', { class: 'evidence-card', type: 'button', 'aria-expanded': 'false' });
    card.innerHTML = `
      <span class="evidence-card__icon">${iconMarkup(ev.icon || 'file', 20)}</span>
      <span class="evidence-card__label">Bukti ${i + 1}</span>
      <span class="evidence-card__text">Klik untuk membuka</span>`;
    card.addEventListener('click', () => {
      if (card.classList.contains('is-open')) return;
      card.classList.add('is-open');
      card.setAttribute('aria-expanded', 'true');
      card.querySelector('.evidence-card__label').textContent = ev.label || `Bukti ${i + 1}`;
      card.querySelector('.evidence-card__text').textContent = ev.text || '';
      opened += 1;
      if (opened >= items.length && onAllOpened) onAllOpened();
    });
    row.appendChild(card);
  });

  const openAll = el('button', { class: 'btn btn--ghost btn--sm', type: 'button' });
  openAll.innerHTML = `${iconMarkup('search', 16)} Buka Semua Bukti`;
  openAll.addEventListener('click', () => {
    row.querySelectorAll('.evidence-card').forEach((c) => {
      if (c.classList.contains('is-open')) return;
      c.click();
    });
  });

  return {
    el: row,
    openAll,
    get openedCount() {
      return opened;
    },
    allOpened() {
      return opened >= items.length;
    },
  };
}
