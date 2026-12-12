// Collection & cosmetic shop. Items never affect scoring.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { notify } from '../components/notification.js';
import { playerCard } from '../components/player-card.js';
import { getState } from '../core/state-manager.js';
import { purchaseItem, equipItem } from '../core/progression-system.js';
import { REWARDS } from '../data/rewards.js';
import { formatNumber } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';
import { pageShell, panel, emptyState } from './shared.js';

const TYPE_LABEL = {
  accessory: 'Aksesori',
  office: 'Dekorasi Kantor',
  title: 'Gelar',
  badge: 'Badge',
};

const TYPE_SECTION = [
  { type: 'accessory', title: 'Aksesori', icon: 'glasses', desc: 'Kenakan aksesori pada avatarmu.' },
  { type: 'office', title: 'Dekorasi Kantor', icon: 'plant', desc: 'Pajangan kecil untuk meja kerjamu.' },
  { type: 'title', title: 'Gelar', icon: 'badge', desc: 'Tampilkan gelar di profilmu.' },
  { type: 'badge', title: 'Badge Chapter', icon: 'academy', desc: 'Bukti perjalananmu menyelesaikan chapter.' },
];

export default function render(container) {
  const { root, body } = pageShell({
    eyebrow: 'Koleksi',
    title: 'Koleksi & Toko Kosmetik',
    subtitle: 'Belanjakan koinmu untuk tampilan. Semua item hanya kosmetik dan tidak memengaruhi nilai akademik.',
    className: 'page--collection',
  });

  const summary = el('div', { class: 'collection-summary' });
  body.appendChild(summary);
  const content = el('div', { class: 'collection-content' });
  body.appendChild(content);

  function refresh() {
    const state = getState();
    clear(summary);
    clear(content);
    summary.appendChild(playerCard(state, { size: 58 }));
    const coinBox = el('div', { class: 'collection-coins' });
    const ic = el('span', { class: 'collection-coins__icon' });
    ic.innerHTML = iconMarkup('coin', 20);
    coinBox.appendChild(ic);
    coinBox.appendChild(el('strong', { text: formatNumber(state.progress.coins) }));
    coinBox.appendChild(el('span', { text: 'koin tersedia' }));
    summary.appendChild(coinBox);

    const equipped = state.progress.inventory.equipped || {};
    const eqBox = el('div', { class: 'collection-equipped' });
    eqBox.appendChild(el('span', { class: 'collection-equipped__label', text: 'Dipakai:' }));
    const names = [];
    ['accessory', 'office', 'title'].forEach((slot) => {
      const id = equipped[slot];
      const item = id ? REWARDS.find((r) => r.id === id) : null;
      if (item) names.push(item.name);
    });
    eqBox.appendChild(el('span', { text: names.length ? names.join(' · ') : 'Belum ada item dipakai' }));
    summary.appendChild(eqBox);

    TYPE_SECTION.forEach((group) => {
      const items = REWARDS.filter((r) => r.type === group.type);
      if (!items.length) return;
      const section = panel({ title: group.title, icon: group.icon, className: 'panel--collection' });
      section.body.appendChild(el('p', { class: 'panel__intro', text: group.desc }));
      const grid = el('div', { class: 'item-grid' });
      items.forEach((item) => grid.appendChild(itemCard(item, refresh)));
      section.body.appendChild(grid);
      content.appendChild(section.el);
    });

    if (!REWARDS.length) {
      content.appendChild(emptyState('backpack', 'Toko kosong', 'Belum ada item yang tersedia.'));
    }
  }

  refresh();
  container.appendChild(root);
  return () => {};
}

function itemCard(item, refresh) {
  const state = getState();
  const owned = state.progress.inventory.owned.includes(item.id);
  const equipped = state.progress.inventory.equipped[item.type] === item.id;
  const affordable = state.progress.coins >= item.price;
  const shopItem = item.unlock === 'shop';

  const card = el('article', { class: `item-card ${owned ? 'is-owned' : ''} ${equipped ? 'is-equipped' : ''}` });
  const icon = el('span', { class: 'item-card__icon' });
  icon.innerHTML = iconMarkup(item.icon || 'gift', 24);
  card.appendChild(icon);

  const head = el('div', { class: 'item-card__head' });
  head.appendChild(el('h3', { class: 'item-card__title', text: item.name }));
  head.appendChild(el('span', { class: 'chip chip--type', text: TYPE_LABEL[item.type] || item.type }));
  card.appendChild(head);
  card.appendChild(el('p', { class: 'item-card__desc', text: item.description }));

  const footer = el('div', { class: 'item-card__footer' });
  const priceText = shopItem ? `${formatNumber(item.price)} koin` : 'Hadiah spesial';

  if (owned) {
    const badge = el('span', { class: 'badge badge--success' });
    badge.innerHTML = `${iconMarkup('check', 13)} Dimiliki`;
    footer.appendChild(badge);
    if (item.type !== 'badge') {
      const btn = el('button', { class: `btn btn--sm ${equipped ? 'btn--ghost' : 'btn--primary'}`, type: 'button' }, []);
      btn.innerHTML = `${iconMarkup(equipped ? 'x' : 'check', 16)} <span>${equipped ? 'Lepas' : 'Pakai'}</span>`;
      btn.addEventListener('click', () => {
        const res = equipItem(item);
        if (!res.ok) {
          notify(res.reason || 'Tidak dapat memakai item.', { type: 'warning' });
          return;
        }
        playSfx('flip');
        notify(equipped ? `${item.name} dilepas.` : `${item.name} dipakai!`, { type: 'success' });
        refresh();
      });
      footer.appendChild(btn);
    }
  } else {
    footer.appendChild(el('span', { class: 'item-card__price' }));
    footer.lastChild.innerHTML = `${iconMarkup(shopItem ? 'coin' : 'lock', 16)} <span>${priceText}</span>`;
    if (shopItem) {
      const btn = el('button', { class: `btn btn--primary btn--sm`, type: 'button', disabled: !affordable });
      btn.innerHTML = `${iconMarkup('shop', 16)} <span>${affordable ? 'Beli' : 'Koin Kurang'}</span>`;
      btn.addEventListener('click', () => {
        const res = purchaseItem(item);
        if (!res.ok) {
          notify(res.reason || 'Pembelian gagal.', { type: 'warning' });
          return;
        }
        playSfx('coin');
        notify(`${item.name} berhasil dibeli!`, { type: 'success', icon: 'gift' });
        refresh();
      });
      footer.appendChild(btn);
    } else {
      footer.appendChild(el('span', { class: 'item-card__hint', text: 'Selesaikan chapter/boss terkait.' }));
    }
  }
  card.appendChild(footer);
  return card;
}
