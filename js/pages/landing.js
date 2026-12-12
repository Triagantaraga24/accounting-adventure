// Public landing page. Introduces the game before profile creation.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { avatarMarkup } from '../components/avatar.js';
import { getCharacter } from '../data/characters.js';
import { CHAPTERS, FINAL_BOSS } from '../data/chapters.js';
import { hasPlayer, getState } from '../core/state-manager.js';
import { getLevelInfo } from '../core/progression-system.js';

const FEATURES = [
  {
    icon: 'book',
    title: 'Belajar sambil bermain',
    text: 'Materi jurnal penyesuaian dikemas dalam cerita, kasus, dan teka-teki yang seru.',
  },
  {
    icon: 'gamepad',
    title: '7 mini-game berbeda',
    text: 'Journal Puzzle, Inventory Detective, Depreciation Tycoon, hingga Stock Opname Rush.',
  },
  {
    icon: 'target',
    title: 'Latihan bertingkat',
    text: 'Soal pilihan ganda, hitungan nominal, dan penyusunan jurnal dengan pembahasan.',
  },
  {
    icon: 'trophy',
    title: 'Progres & achievement',
    text: 'Kumpulkan XP, koin, badge, dan gelar seiring perjalananmu menyelamatkan FINOVA.',
  },
  {
    icon: 'shield',
    title: 'Aman & lokal',
    text: 'Semua progres tersimpan di perangkatmu. Tanpa akun, tanpa server, tanpa iklan.',
  },
  {
    icon: 'sparkle',
    title: 'Ramah aksesibilitas',
    text: 'Navigasi keyboard, fokus jelas, kontras tinggi, dan dukungan kurangi gerak.',
  },
];

const STEPS = [
  { icon: 'user', title: 'Buat akuntan', text: 'Pilih nama, avatar, warna, dan tingkat kesulitan.' },
  { icon: 'map', title: 'Jelajahi peta', text: 'Buka enam chapter dari Accounting Academy sampai Crisis HQ.' },
  { icon: 'check', title: 'Selesaikan misi', text: 'Kumpulkan skor minimal 70% untuk membuka lokasi berikutnya.' },
  { icon: 'boss', title: 'Kalahkan GLITCH', text: 'Hadapi Final Boss dan selamatkan laporan akhir FINOVA.' },
];

export default function render(container) {
  const root = el('div', { class: 'landing' });
  const player = hasPlayer() ? getState() : null;

  const top = el('div', { class: 'landing__top' });
  const brand = el('a', { class: 'brand', href: '#/', 'aria-label': 'Accounting Adventure' });
  const logo = el('span', { class: 'brand__logo' });
  logo.innerHTML = avatarMarkup({ avatar: 'accountant', color: '#F59E0B', size: 42, decorative: true });
  const brandText = el('span', { class: 'brand__text' });
  brandText.appendChild(el('span', { class: 'brand__title', text: 'Accounting Adventure' }));
  brandText.appendChild(el('span', { class: 'brand__sub', text: 'The Last Financial Report' }));
  brand.append(logo, brandText);
  top.appendChild(brand);

  const topActions = el('div', { class: 'landing__top-actions' });
  if (player) {
    const info = getLevelInfo(player.progress.xp);
    topActions.appendChild(el('span', { class: 'landing__hello', text: `Hai, ${player.player.nickname} (Lv.${info.level})` }));
    const go = el('a', { class: 'btn btn--primary btn--sm', href: '#/dashboard' });
    go.innerHTML = `${iconMarkup('arrow-right', 16)} <span>Dashboard</span>`;
    topActions.appendChild(go);
  } else {
    const go = el('a', { class: 'btn btn--ghost btn--sm', href: '#/setup' });
    go.innerHTML = `${iconMarkup('play', 16)} <span>Mulai</span>`;
    topActions.appendChild(go);
  }
  top.appendChild(topActions);
  root.appendChild(top);

  // Hero
  const hero = el('section', { class: 'landing-hero' });
  const heroCopy = el('div', { class: 'landing-hero__copy' });
  heroCopy.appendChild(el('span', { class: 'eyebrow', text: 'Game edukasi akuntansi untuk SMA kelas XII' }));
  const title = el('h1', { class: 'landing-hero__title' });
  title.innerHTML = 'Selamatkan <span>Laporan Keuangan</span> Terakhir!';
  heroCopy.appendChild(title);
  heroCopy.appendChild(
    el('p', {
      class: 'landing-hero__lead',
      text: 'FINOVA di ambang kehancuran. Data jurnal penyesuaian berantakan dan GLITCH ingin mengacaukan laporan akhir. Jadi akuntan muda, rapikan catatan, dan buktikan bahwa angka bisa bercerita dengan jujur.',
    })
  );

  const ctaRow = el('div', { class: 'landing-hero__actions' });
  const mainCta = el('a', { class: 'btn btn--primary btn--lg', href: player ? '#/dashboard' : '#/setup' });
  mainCta.innerHTML = `${iconMarkup(player ? 'play' : 'sparkle', 20)} <span>${player ? 'Lanjutkan Petualangan' : 'Mulai Petualangan'}</span>`;
  ctaRow.appendChild(mainCta);
  const secondary = el('a', { class: 'btn btn--ghost btn--lg', href: player ? '#/learning' : '#/setup' });
  secondary.innerHTML = `${iconMarkup('book', 20)} <span>Intip Materi</span>`;
  ctaRow.appendChild(secondary);
  heroCopy.appendChild(ctaRow);

  const meta = el('ul', { class: 'landing-hero__meta' });
  ['6 chapter + final boss', '100+ soal & pembahasan', 'Gratis, tanpa instalasi'].forEach((t) => {
    const li = el('li');
    li.innerHTML = `${iconMarkup('check', 16)} <span>${t}</span>`;
    meta.appendChild(li);
  });
  heroCopy.appendChild(meta);
  hero.appendChild(heroCopy);

  const heroVisual = el('div', { class: 'landing-hero__visual', 'aria-hidden': 'true' });
  const ledger = el('div', { class: 'landing-ledger' });
  ledger.innerHTML = `
    <div class="landing-ledger__head">
      <span class="landing-ledger__dot"></span>
      <span>Jurnal Penyesuaian</span>
      <span class="landing-ledger__tag">31 Des</span>
    </div>
    <div class="landing-ledger__row"><span>Beban Perlengkapan</span><span>Rp1.700.000</span><span></span></div>
    <div class="landing-ledger__row"><span class="indent">Perlengkapan</span><span></span><span>Rp1.700.000</span></div>
    <div class="landing-ledger__row landing-ledger__row--muted"><span>Beban Penyusutan</span><span>Rp2.000.000</span><span></span></div>
    <div class="landing-ledger__row landing-ledger__row--muted"><span class="indent">Akumulasi Penyusutan</span><span></span><span>Rp2.000.000</span></div>
    <div class="landing-ledger__balance">Seimbang ✓</div>
  `;
  heroVisual.appendChild(ledger);

  const cast = el('div', { class: 'landing-cast' });
  ['alex', 'luna', 'max', 'glitch'].forEach((id) => {
    const char = getCharacter(id);
    const chip = el('div', { class: `landing-cast__item ${id === 'glitch' ? 'is-villain' : ''}` });
    const face = el('span', { class: 'landing-cast__face' });
    face.innerHTML = avatarMarkup({
      avatar: id === 'luna' ? 'strategist' : id === 'max' ? 'specialist' : id === 'glitch' ? 'executive' : 'accountant',
      color: char.color,
      size: 48,
      decorative: true,
    });
    chip.appendChild(face);
    chip.appendChild(el('span', { class: 'landing-cast__name', text: char.name }));
    cast.appendChild(chip);
  });
  heroVisual.appendChild(cast);
  hero.appendChild(heroVisual);
  root.appendChild(hero);

  // Features
  const featureSection = el('section', { class: 'landing-section' });
  const featureHead = el('div', { class: 'landing-section__head' });
  featureHead.appendChild(el('span', { class: 'eyebrow', text: 'Kenapa seru?' }));
  featureHead.appendChild(el('h2', { class: 'landing-section__title', text: 'Belajar akuntansi tanpa terasa seperti belajar' }));
  featureSection.appendChild(featureHead);
  const featureGrid = el('div', { class: 'feature-grid' });
  FEATURES.forEach((f) => {
    const card = el('article', { class: 'feature-card' });
    const ic = el('span', { class: 'feature-card__icon' });
    ic.innerHTML = iconMarkup(f.icon, 24);
    card.appendChild(ic);
    card.appendChild(el('h3', { class: 'feature-card__title', text: f.title }));
    card.appendChild(el('p', { class: 'feature-card__text', text: f.text }));
    featureGrid.appendChild(card);
  });
  featureSection.appendChild(featureGrid);
  root.appendChild(featureSection);

  // Chapters
  const chapterSection = el('section', { class: 'landing-section landing-section--alt' });
  const chapterHead = el('div', { class: 'landing-section__head' });
  chapterHead.appendChild(el('span', { class: 'eyebrow', text: 'Peta perjalanan' }));
  chapterHead.appendChild(el('h2', { class: 'landing-section__title', text: 'Enam chapter, satu laporan akhir' }));
  chapterSection.appendChild(chapterHead);
  const chapterGrid = el('div', { class: 'chapter-preview' });
  CHAPTERS.forEach((ch) => {
    const card = el('article', { class: 'chapter-preview__card', style: { '--chapter-color': ch.color } });
    const ic = el('span', { class: 'chapter-preview__icon' });
    ic.innerHTML = iconMarkup(ch.icon, 22);
    card.appendChild(ic);
    card.appendChild(el('span', { class: 'chapter-preview__order', text: `Chapter ${ch.id}` }));
    card.appendChild(el('h3', { class: 'chapter-preview__title', text: ch.location }));
    card.appendChild(el('p', { class: 'chapter-preview__text', text: ch.topic }));
    chapterGrid.appendChild(card);
  });
  const bossCard = el('article', { class: 'chapter-preview__card chapter-preview__card--boss', style: { '--chapter-color': FINAL_BOSS.color } });
  const bossIcon = el('span', { class: 'chapter-preview__icon' });
  bossIcon.innerHTML = iconMarkup('boss', 24);
  bossCard.appendChild(bossIcon);
  bossCard.appendChild(el('span', { class: 'chapter-preview__order', text: 'Final Boss' }));
  bossCard.appendChild(el('h3', { class: 'chapter-preview__title', text: 'The Last Financial Report' }));
  bossCard.appendChild(el('p', { class: 'chapter-preview__text', text: 'Kalahkan GLITCH dan selamatkan FINOVA.' }));
  chapterGrid.appendChild(bossCard);
  chapterSection.appendChild(chapterGrid);
  root.appendChild(chapterSection);

  // Steps
  const stepsSection = el('section', { class: 'landing-section' });
  const stepsHead = el('div', { class: 'landing-section__head' });
  stepsHead.appendChild(el('span', { class: 'eyebrow', text: 'Cara bermain' }));
  stepsHead.appendChild(el('h2', { class: 'landing-section__title', text: 'Empat langkah jadi akuntan andal' }));
  stepsSection.appendChild(stepsHead);
  const stepsGrid = el('ol', { class: 'steps-grid' });
  STEPS.forEach((s, i) => {
    const li = el('li', { class: 'step-card' });
    li.appendChild(el('span', { class: 'step-card__num', text: String(i + 1) }));
    const ic = el('span', { class: 'step-card__icon' });
    ic.innerHTML = iconMarkup(s.icon, 22);
    li.appendChild(ic);
    li.appendChild(el('h3', { class: 'step-card__title', text: s.title }));
    li.appendChild(el('p', { class: 'step-card__text', text: s.text }));
    stepsGrid.appendChild(li);
  });
  stepsSection.appendChild(stepsGrid);
  root.appendChild(stepsSection);

  // Final CTA
  const finalCta = el('section', { class: 'landing-cta' });
  finalCta.appendChild(el('h2', { class: 'landing-cta__title', text: 'Siap menutup buku dengan bangga?' }));
  finalCta.appendChild(
    el('p', { class: 'landing-cta__text', text: 'Tanpa instalasi, langsung main di browser. Progresmu tersimpan otomatis di perangkat ini.' })
  );
  const finalBtn = el('a', { class: 'btn btn--primary btn--lg', href: player ? '#/dashboard' : '#/setup' });
  finalBtn.innerHTML = `${iconMarkup('play', 20)} <span>${player ? 'Kembali ke Dashboard' : 'Buat Akun Pertamamu'}</span>`;
  finalCta.appendChild(finalBtn);
  root.appendChild(finalCta);

  const footer = el('footer', { class: 'landing-footer' });
  footer.innerHTML = `
    <p><strong>Accounting Adventure</strong> — media pembelajaran Jurnal Penyesuaian Akuntansi untuk SMA kelas XII.</p>
    <p>Dibuat untuk pembelajaran. Seluruh progres disimpan lokal di browser. <a href="#/setup">Mulai</a></p>
  `;
  root.appendChild(footer);

  container.appendChild(root);
  return () => {};
}
