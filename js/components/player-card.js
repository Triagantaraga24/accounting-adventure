// Player identity widgets used in the header, dashboard and profile.
import { el } from '../utils/dom.js';
import { iconMarkup } from './icons.js';
import { avatarMarkup } from './avatar.js';
import { getLevelInfo } from '../core/progression-system.js';
import { formatNumber } from '../utils/formatter.js';

function fallbackPlayer() {
  return { nickname: 'Akuntan', avatar: 'accountant', avatarColor: '#F59E0B' };
}

export function getEquippedAccessory(state) {
  return state?.progress?.inventory?.equipped?.accessory || null;
}

export function playerCard(state, { size = 46, showXp = true } = {}) {
  const player = state.player || fallbackPlayer();
  const lvl = getLevelInfo(state.progress.xp);
  const card = el('div', { class: 'player-card' });

  const avatar = el('span', { class: 'player-card__avatar' });
  avatar.innerHTML = avatarMarkup({
    avatar: player.avatar,
    color: player.avatarColor,
    size,
    gender: player.gender,
    accessory: getEquippedAccessory(state),
    label: `Avatar ${player.nickname}`,
  });

  const info = el('div', { class: 'player-card__info' });
  const nameRow = el('div', { class: 'player-card__name-row' });
  nameRow.appendChild(el('span', { class: 'player-card__name', text: player.nickname }));
  nameRow.appendChild(el('span', { class: 'player-card__level', text: `Lv.${lvl.level}` }));
  info.appendChild(nameRow);
  info.appendChild(el('span', { class: 'player-card__title', text: lvl.title }));

  if (showXp) {
    const bar = el('div', { class: 'mini-progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(lvl.progressPct), 'aria-label': 'Progres XP' });
    bar.appendChild(el('span', { class: 'mini-progress__fill', style: { width: `${lvl.progressPct}%` } }));
    info.appendChild(bar);
    info.appendChild(el('span', { class: 'player-card__xp', text: lvl.isMax ? 'Level Maksimal' : `${formatNumber(lvl.xpForNext)} XP menuju level berikutnya` }));
  }

  card.appendChild(avatar);
  card.appendChild(info);
  return card;
}

export function statPill(icon, value, { label = '', variant = '', title = '' } = {}) {
  const pill = el('div', { class: `stat-pill ${variant}`, title: title || label || '' });
  const ic = el('span', { class: 'stat-pill__icon' });
  ic.innerHTML = iconMarkup(icon, 16);
  pill.appendChild(ic);
  pill.appendChild(el('span', { class: 'stat-pill__value', text: value }));
  if (label) pill.appendChild(el('span', { class: 'stat-pill__label', text: label }));
  return pill;
}

export function coinPill(state) {
  return statPill('coin', formatNumber(state.progress.coins), { label: 'koin', variant: 'stat-pill--coin', title: 'Koin' });
}

export function streakPill(state) {
  return statPill('flame', String(state.progress.streak.count || 0), { label: 'hari', variant: 'stat-pill--streak', title: 'Rentetan hari bermain' });
}
