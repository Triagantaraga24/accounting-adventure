// Local leaderboard. Archived profiles + the current player, stored on device.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { avatarMarkup } from '../components/avatar.js';
import { notify } from '../components/notification.js';
import { getState, getLocalLeaderboard, archiveCurrentProfile } from '../core/state-manager.js';
import { formatNumber, formatDateID } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';
import { pageShell, panel, emptyState, iconButton } from './shared.js';

export default function render(container) {
  const { root, body } = pageShell({
    eyebrow: 'Peringkat',
    title: 'Papan Peringkat Lokal',
    subtitle: 'Peringkat disusun dari total XP di perangkat ini. Tidak ada server—skor tidak dikirim ke mana pun.',
    className: 'page--leaderboard',
    actions: (() => {
      const btn = iconButton('download', 'Arsipkan Profil Ini', () => {
        const state = getState();
        archiveCurrentProfile();
        playSfx('complete');
        notify(`Profil ${state.player.nickname} disimpan ke papan peringkat.`, { type: 'success', icon: 'trophy' });
        refresh();
      }, { variant: 'primary' });
      return btn;
    })(),
  });

  const panelEl = panel({ title: 'Top Akuntan', icon: 'trophy', className: 'panel--leaderboard' });
  body.appendChild(panelEl.el);
  const host = panelEl.body;

  function refresh() {
    clear(host);
    const list = getLocalLeaderboard();
    if (!list.length) {
      host.appendChild(
        emptyState('trophy', 'Papan masih kosong', 'Mainkan misi untuk mengumpulkan XP. Kamu juga bisa mengarsipkan profilmu sebagai pembanding.', null)
      );
      return;
    }

    const table = el('div', { class: 'leaderboard', role: 'table', 'aria-label': 'Papan peringkat lokal' });
    const head = el('div', { class: 'leaderboard__row leaderboard__row--head', role: 'row' });
    ['Peringkat', 'Akuntan', 'Level', 'XP', 'Misi', 'Achievement'].forEach((h) => head.appendChild(el('span', { role: 'columnheader', text: h })));
    table.appendChild(head);

    list.forEach((entry, index) => {
      const rank = index + 1;
      const row = el('div', { class: `leaderboard__row ${entry.current ? 'is-current' : ''}`, role: 'row' });
      const rankEl = el('span', { class: `leaderboard__rank rank-${rank <= 3 ? rank : 'rest'}`, role: 'cell' });
      rankEl.innerHTML = rank <= 3 ? iconMarkup(rank === 1 ? 'crown' : 'trophy', 18) + `<span>${rank}</span>` : `<span>${rank}</span>`;
      row.appendChild(rankEl);

      const playerCell = el('span', { class: 'leaderboard__player', role: 'cell' });
      const face = el('span', { class: 'leaderboard__avatar' });
      face.innerHTML = avatarMarkup({ avatar: entry.avatar || 'accountant', color: entry.avatarColor || '#F59E0B', size: 38, decorative: true });
      playerCell.appendChild(face);
      const nameWrap = el('span', { class: 'leaderboard__name-wrap' });
      nameWrap.appendChild(el('strong', { text: entry.nickname }));
      if (entry.current) nameWrap.appendChild(el('span', { class: 'badge badge--accent', text: 'Kamu' }));
      if (entry.archivedAt) nameWrap.appendChild(el('span', { class: 'leaderboard__date', text: formatDateID(entry.archivedAt) }));
      playerCell.appendChild(nameWrap);
      row.appendChild(playerCell);

      row.appendChild(el('span', { class: 'leaderboard__level', role: 'cell', text: `Lv.${entry.level || 1}` }));
      row.appendChild(el('span', { class: 'leaderboard__xp', role: 'cell', text: formatNumber(entry.xp || 0) }));
      row.appendChild(el('span', { role: 'cell', text: String(entry.completedMissions || 0) }));
      row.appendChild(el('span', { role: 'cell', text: String(entry.achievements || 0) }));
      table.appendChild(row);
    });
    host.appendChild(table);
    host.appendChild(el('p', { class: 'panel__note', text: 'Arsipkan profil untuk menyimpan rekor saat ini. Rekor lama tetap tersimpan meskipun kamu mengulang progres.' }));
  }

  refresh();
  container.appendChild(root);
  return () => {};
}
