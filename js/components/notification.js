// Toast notifications. Non-blocking, screen-reader friendly.
import { el } from '../utils/dom.js';
import { iconMarkup } from './icons.js';

let container = null;

function getContainer() {
  if (!container || !document.body.contains(container)) {
    container = el('div', { class: 'toast-container', 'aria-live': 'polite', 'aria-atomic': 'false' });
    document.body.appendChild(container);
  }
  return container;
}

const ICONS = {
  info: 'info',
  success: 'check',
  error: 'x',
  warning: 'warning',
  reward: 'coin',
  achievement: 'trophy',
};

export function notify(message, { type = 'info', icon = null, duration = 3000 } = {}) {
  const root = getContainer();
  const toast = el('div', { class: `toast toast--${type}`, role: 'status' });
  const iconSpan = el('span', { class: 'toast__icon' });
  iconSpan.innerHTML = iconMarkup(icon || ICONS[type] || 'info', 18);
  toast.appendChild(iconSpan);
  toast.appendChild(el('span', { class: 'toast__text', text: String(message) }));
  root.appendChild(toast);

  while (root.children.length > 4) root.removeChild(root.firstChild);

  requestAnimationFrame(() => toast.classList.add('is-visible'));

  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    toast.classList.remove('is-visible');
    setTimeout(() => toast.remove(), 220);
  };
  const timer = setTimeout(remove, duration);
  toast.addEventListener('click', () => {
    clearTimeout(timer);
    remove();
  });
  return remove;
}

export function notifyReward({ xp = 0, coins = 0, title = 'Hadiah diterima!' } = {}) {
  const parts = [];
  if (xp) parts.push(`+${xp} XP`);
  if (coins) parts.push(`+${coins} koin`);
  notify(`${title} ${parts.join(' · ')}`.trim(), { type: 'reward', icon: 'gift', duration: 3400 });
}

export function notifyAchievement(name) {
  notify(`Achievement terbuka: ${name}`, { type: 'achievement', icon: 'trophy', duration: 4000 });
}
