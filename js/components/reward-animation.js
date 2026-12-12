// Celebration effects: confetti, coin bursts, floating XP, level-up banner.
import { el } from '../utils/dom.js';
import { prefersReducedMotion } from '../core/accessibility.js';
import { formatRupiah } from '../utils/formatter.js';
import { iconMarkup } from './icons.js';

const COLORS = ['#F59E0B', '#60A5FA', '#22C55E', '#EF4444', '#8B5CF6', '#FBBF24'];

export function confettiBurst({ count = 46 } = {}) {
  if (prefersReducedMotion()) return;
  const layer = el('div', { class: 'fx-layer', 'aria-hidden': 'true' });
  document.body.appendChild(layer);
  for (let i = 0; i < count; i += 1) {
    const piece = el('span', { class: 'confetti' });
    const angle = Math.random() * Math.PI * 2;
    const dist = 90 + Math.random() * 260;
    piece.style.setProperty('--x', `${Math.cos(angle) * dist}px`);
    piece.style.setProperty('--y', `${Math.sin(angle) * dist - 60}px`);
    piece.style.setProperty('--rot', `${Math.random() * 720 - 360}deg`);
    piece.style.background = COLORS[i % COLORS.length];
    piece.style.left = '50%';
    piece.style.top = '36%';
    piece.style.width = `${6 + Math.random() * 8}px`;
    piece.style.height = `${8 + Math.random() * 10}px`;
    piece.style.animationDelay = `${Math.random() * 0.15}s`;
    layer.appendChild(piece);
  }
  setTimeout(() => layer.remove(), 2000);
}

export function coinBurst(anchor, { count = 10 } = {}) {
  if (prefersReducedMotion() || !anchor) return;
  const rect = anchor.getBoundingClientRect();
  const layer = el('div', { class: 'fx-layer', 'aria-hidden': 'true' });
  document.body.appendChild(layer);
  for (let i = 0; i < count; i += 1) {
    const coin = el('span', { class: 'coin-fx' });
    coin.innerHTML = iconMarkup('coin', 18);
    coin.style.left = `${rect.left + rect.width / 2}px`;
    coin.style.top = `${rect.top + rect.height / 2}px`;
    coin.style.setProperty('--x', `${Math.random() * 120 - 60}px`);
    coin.style.setProperty('--y', `${-60 - Math.random() * 90}px`);
    coin.style.animationDelay = `${Math.random() * 0.12}s`;
    layer.appendChild(coin);
  }
  setTimeout(() => layer.remove(), 1500);
}

export function xpPopup(anchor, amount, label = 'XP') {
  if (prefersReducedMotion() || !anchor) return;
  const rect = anchor.getBoundingClientRect();
  const popup = el('div', { class: 'xp-popup', text: `+${amount} ${label}` });
  popup.style.left = `${rect.left + rect.width / 2}px`;
  popup.style.top = `${rect.top}px`;
  document.body.appendChild(popup);
  setTimeout(() => popup.remove(), 1400);
}

export function levelUpBanner(levelInfo) {
  const layer = el('div', { class: 'levelup-layer', role: 'status', 'aria-live': 'assertive' });
  const card = el('div', { class: 'levelup-card' });
  card.appendChild(el('div', { class: 'levelup-card__label', text: 'LEVEL UP!' }));
  card.appendChild(el('div', { class: 'levelup-card__level', text: `Level ${levelInfo.level}` }));
  card.appendChild(el('div', { class: 'levelup-card__title', text: levelInfo.title }));
  layer.appendChild(card);
  document.body.appendChild(layer);
  requestAnimationFrame(() => layer.classList.add('is-open'));
  setTimeout(() => {
    layer.classList.remove('is-open');
    setTimeout(() => layer.remove(), 350);
  }, 2600);
}

export function rewardSummaryMarkup({ xp = 0, coins = 0 } = {}) {
  const wrap = el('div', { class: 'reward-summary' });
  if (xp) {
    const chip = el('span', { class: 'reward-chip reward-chip--xp' });
    chip.innerHTML = `${iconMarkup('star', 18)} <strong>+${xp}</strong> XP`;
    wrap.appendChild(chip);
  }
  if (coins) {
    const chip = el('span', { class: 'reward-chip reward-chip--coin' });
    chip.innerHTML = `${iconMarkup('coin', 18)} <strong>+${formatRupiah(coins).replace('Rp', '')}</strong> koin`;
    wrap.appendChild(chip);
  }
  return wrap;
}
