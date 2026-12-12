// World map: six unlockable chapters plus the final boss.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { getState } from '../core/state-manager.js';
import { CHAPTERS, FINAL_BOSS } from '../data/chapters.js';
import { MISSIONS } from '../data/missions.js';
import { getCharacter } from '../data/characters.js';
import { avatarMarkup } from '../components/avatar.js';
import { pageShell, emptyState } from './shared.js';

function chapterMissions(ch, state) {
  return ch.missionIds.map((id) => MISSIONS[id]).filter(Boolean).map((m) => ({ ...m, record: state.progress.missions[m.id] || null }));
}

export default function render(container, params = {}) {
  const state = getState();
  const completed = CHAPTERS.filter((ch) => state.progress.chapters[ch.id]?.completed).length;

  const { root, body } = pageShell({
    eyebrow: 'Peta Dunia',
    title: 'Jelajahi FINOVA, satu chapter setiap waktu',
    subtitle: `Selesaikan seluruh misi di sebuah chapter untuk membuka lokasi berikutnya. ${completed}/6 chapter selesai.`,
    className: 'page--world-map',
  });

  const map = el('div', { class: 'world-map' });
  CHAPTERS.forEach((ch, index) => {
    const chState = state.progress.chapters[ch.id] || {};
    const missions = chapterMissions(ch, state);
    const passed = missions.filter((m) => m.record?.passed).length;
    const pct = missions.length ? Math.round((passed / missions.length) * 100) : 0;
    const locked = !chState.unlocked;
    const char = getCharacter(ch.npc);

    const card = el('article', {
      class: `location-card ${locked ? 'is-locked' : ''} ${chState.completed ? 'is-complete' : ''}`,
      style: { '--chapter-color': ch.color, '--chapter-index': String(index + 1) },
      dataset: { chapter: String(ch.id) },
    });

    const banner = el('div', { class: 'location-card__banner' });
    const icon = el('span', { class: 'location-card__icon' });
    icon.innerHTML = iconMarkup(locked ? 'lock' : ch.icon, 28);
    banner.appendChild(icon);
    banner.appendChild(el('span', { class: 'location-card__order', text: locked ? 'Terkunci' : chState.completed ? 'Selesai' : `Chapter ${ch.id}` }));
    const face = el('span', { class: 'location-card__npc' });
    face.innerHTML = avatarMarkup({ avatar: ch.id === 3 ? 'strategist' : ch.id === 2 ? 'specialist' : ch.id === 5 ? 'detective' : 'accountant', color: char.color, size: 40, decorative: true });
    banner.appendChild(face);
    card.appendChild(banner);

    const content = el('div', { class: 'location-card__content' });
    content.appendChild(el('span', { class: 'location-card__kicker', text: ch.topic }));
    content.appendChild(el('h2', { class: 'location-card__title', text: ch.location }));
    content.appendChild(el('p', { class: 'location-card__tagline', text: ch.tagline }));
    content.appendChild(el('p', { class: 'location-card__desc', text: ch.description }));

    if (locked) {
      content.appendChild(el('p', { class: 'location-card__lock', text: ch.unlockText }));
      const lockBtn = el('button', { class: 'btn btn--ghost', type: 'button', disabled: true });
      lockBtn.innerHTML = `${iconMarkup('lock', 18)} <span>Terkunci</span>`;
      content.appendChild(lockBtn);
    } else {
      const progress = el('div', { class: 'location-card__progress' });
      progress.appendChild(el('span', { class: 'location-card__progress-label', text: `${passed}/${missions.length} misi lulus` }));
      const track = el('div', { class: 'progress progress--primary', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(missions.length), 'aria-valuenow': String(passed) });
      track.appendChild(el('div', { class: 'progress__bar', style: { width: `${pct}%` } }));
      progress.appendChild(track);
      content.appendChild(progress);

      const go = el('a', { class: 'btn btn--primary', href: `#/chapter/${ch.id}` });
      go.innerHTML = `${iconMarkup(chState.completed ? 'refresh' : 'play', 18)} <span>${chState.completed ? 'Kunjungi Lagi' : 'Masuk Chapter'}</span>`;
      content.appendChild(go);
    }
    card.appendChild(content);

    const node = el('span', { class: 'world-map__node', 'aria-hidden': 'true' });
    if (locked) node.innerHTML = iconMarkup('lock', 16);
    else if (chState.completed) node.innerHTML = iconMarkup('check', 16);
    else node.textContent = String(ch.id);
    card.appendChild(node);
    map.appendChild(card);

    if (index < CHAPTERS.length - 1) {
      map.appendChild(el('span', { class: 'world-map__connector', 'aria-hidden': 'true' }));
    }
  });

  // Boss
  const bossUnlocked = state.progress.finalBoss.unlocked;
  const bossDone = state.progress.finalBoss.completed;
  const boss = el('article', { class: `location-card location-card--boss ${bossUnlocked ? 'is-unlocked' : 'is-locked'} ${bossDone ? 'is-complete' : ''}`, style: { '--chapter-color': FINAL_BOSS.color } });
  const bossBanner = el('div', { class: 'location-card__banner' });
  const bossIcon = el('span', { class: 'location-card__icon' });
  bossIcon.innerHTML = iconMarkup(bossUnlocked ? 'boss' : 'lock', 30);
  bossBanner.appendChild(bossIcon);
  bossBanner.appendChild(el('span', { class: 'location-card__order', text: bossDone ? 'Dikalahkan' : bossUnlocked ? 'Final Boss' : 'Terkunci' }));
  const glitch = getCharacter('glitch');
  const glitchFace = el('span', { class: 'location-card__npc' });
  glitchFace.innerHTML = avatarMarkup({ avatar: 'executive', color: glitch.color, size: 40, decorative: true });
  bossBanner.appendChild(glitchFace);
  boss.appendChild(bossBanner);
  const bossContent = el('div', { class: 'location-card__content' });
  bossContent.appendChild(el('span', { class: 'location-card__kicker', text: 'Pertarungan terakhir' }));
  bossContent.appendChild(el('h2', { class: 'location-card__title', text: FINAL_BOSS.location }));
  bossContent.appendChild(el('p', { class: 'location-card__tagline', text: 'Delapan tahap. Satu laporan. Jangan biarkan GLITCH menang.' }));
  bossContent.appendChild(el('p', { class: 'location-card__desc', text: 'Gabungan seluruh materi jurnal penyesuaian: perlengkapan, penyusutan, beban, pendapatan, koreksi, dan persediaan.' }));
  if (!bossUnlocked) {
    bossContent.appendChild(el('p', { class: 'location-card__lock', text: FINAL_BOSS.unlockText }));
    const btn = el('button', { class: 'btn btn--ghost', type: 'button', disabled: true });
    btn.innerHTML = `${iconMarkup('lock', 18)} <span>Selesaikan Chapter 6</span>`;
    bossContent.appendChild(btn);
  } else {
    if (state.progress.finalBoss.bestScore) {
      bossContent.appendChild(el('p', { class: 'location-card__progress-label', text: `Skor terbaik: ${state.progress.finalBoss.bestScore}` }));
    }
    const go = el('a', { class: `btn ${bossDone ? 'btn--ghost' : 'btn--primary'}`, href: '#/boss' });
    go.innerHTML = `${iconMarkup(bossDone ? 'refresh' : 'boss', 18)} <span>${bossDone ? 'Ulangi Final Boss' : 'Hadapi GLITCH'}</span>`;
    bossContent.appendChild(go);
  }
  boss.appendChild(bossContent);
  map.appendChild(el('span', { class: 'world-map__connector world-map__connector--boss', 'aria-hidden': 'true' }));
  map.appendChild(boss);

  body.appendChild(map);

  if (!CHAPTERS.length) {
    body.appendChild(emptyState('map', 'Peta belum tersedia', 'Muat ulang halaman untuk mencoba lagi.'));
  }

  container.appendChild(root);
  return () => {};
}
