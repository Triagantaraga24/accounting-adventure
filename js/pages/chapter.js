// Chapter detail: mission list, NPC, material links and chapter reward.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { avatarMarkup } from '../components/avatar.js';
import { getState } from '../core/state-manager.js';
import { getChapter } from '../data/chapters.js';
import { MISSIONS } from '../data/missions.js';
import { getCharacter } from '../data/characters.js';
import { TOPICS } from '../data/learning-materials.js';
import { getReward } from '../data/rewards.js';
import { getGame } from '../games/index.js';
import { pageShell, panel, difficultyChip, emptyState, linkButton } from './shared.js';

export default function render(container, params = {}) {
  const state = getState();
  const chapter = getChapter(params.id);
  if (!chapter) {
    window.location.hash = '#/world-map';
    return () => {};
  }

  const chState = state.progress.chapters[chapter.id] || {};
  const char = getCharacter(chapter.npc);
  const missions = chapter.missionIds.map((id) => MISSIONS[id]).filter(Boolean);
  const passed = missions.filter((m) => state.progress.missions[m.id]?.passed).length;
  const pct = Math.round((passed / missions.length) * 100);

  if (!chState.unlocked) {
    const { root, body } = pageShell({
      eyebrow: `Chapter ${chapter.id}`,
      title: 'Chapter ini masih terkunci',
      subtitle: chapter.unlockText,
      className: 'page--chapter',
      actions: linkButton('arrow-left', 'Kembali ke Peta', '#/world-map', { variant: 'ghost' }),
    });
    body.appendChild(
      emptyState('lock', 'Belum terbuka', `Selesaikan seluruh misi chapter sebelumnya untuk membuka ${chapter.location}.`, linkButton('map', 'Lihat Peta Dunia', '#/world-map'))
    );
    container.appendChild(root);
    return () => {};
  }

  const { root, body } = pageShell({
    eyebrow: `Chapter ${chapter.id} — ${chapter.topic}`,
    title: chapter.location,
    subtitle: chapter.description,
    className: 'page--chapter',
    actions: linkButton('arrow-left', 'Peta Dunia', '#/world-map', { variant: 'ghost' }),
  });

  const hero = el('section', { class: 'chapter-hero', style: { '--chapter-color': chapter.color } });
  const npc = el('div', { class: 'chapter-hero__npc' });
  const face = el('span', { class: 'chapter-hero__face' });
  face.innerHTML = avatarMarkup({
    avatar: chapter.id === 3 ? 'strategist' : chapter.id === 2 ? 'specialist' : chapter.id === 5 ? 'detective' : 'accountant',
    color: char.color,
    size: 86,
    label: char.name,
  });
  npc.appendChild(face);
  const npcText = el('div', { class: 'chapter-hero__npc-text' });
  npcText.appendChild(el('strong', { text: char.name }));
  npcText.appendChild(el('span', { text: char.role }));
  npcText.appendChild(el('p', { text: char.bio }));
  npc.appendChild(npcText);
  hero.appendChild(npc);

  const overview = el('div', { class: 'chapter-hero__overview' });
  overview.appendChild(el('span', { class: 'chapter-hero__label', text: 'Progres chapter' }));
  overview.appendChild(el('strong', { class: 'chapter-hero__progress', text: `${passed}/${missions.length} misi lulus` }));
  const track = el('div', { class: 'progress progress--primary', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(missions.length), 'aria-valuenow': String(passed) });
  track.appendChild(el('div', { class: 'progress__bar', style: { width: `${pct}%` } }));
  overview.appendChild(track);

  const reward = chapter.reward || {};
  const rewardBox = el('div', { class: 'chapter-hero__reward' });
  rewardBox.appendChild(el('span', { class: 'chapter-hero__label', text: 'Hadiah chapter' }));
  const chips = el('div', { class: 'reward-chips' });
  if (reward.xp) {
    const chipEl = el('span', { class: 'chip chip--xp', text: `+${reward.xp} XP` });
    chips.appendChild(chipEl);
  }
  if (reward.coins) {
    const chipEl = el('span', { class: 'chip chip--coin', text: `+${reward.coins} koin` });
    chips.appendChild(chipEl);
  }
  if (reward.item) {
    const item = getReward(reward.item);
    const chipEl = el('span', { class: 'chip chip--badge', text: item ? item.name : 'Badge chapter' });
    chips.appendChild(chipEl);
  }
  rewardBox.appendChild(chips);
  if (chState.completed) {
    const done = el('span', { class: 'badge badge--success' });
    done.innerHTML = `${iconMarkup('check', 14)} Chapter selesai`;
    rewardBox.appendChild(done);
  }
  overview.appendChild(rewardBox);
  hero.appendChild(overview);
  body.appendChild(hero);

  const columns = el('div', { class: 'chapter-columns' });
  const missionPanel = panel({ title: 'Daftar Misi', icon: 'flag', className: 'panel--missions' });
  const list = el('div', { class: 'mission-list' });

  missions.forEach((mission, index) => {
    const record = state.progress.missions[mission.id] || null;
    const isGame = mission.type === 'game';
    const gameMeta = isGame ? getGame(mission.gameId)?.meta : null;
    const card = el('article', { class: `mission-card ${record?.passed ? 'is-passed' : ''}` });
    const num = el('span', { class: 'mission-card__num', text: String(index + 1) });
    card.appendChild(num);
    const icon = el('span', { class: 'mission-card__icon' });
    icon.innerHTML = iconMarkup(mission.icon || (isGame ? 'gamepad' : 'flag'), 22);
    card.appendChild(icon);

    const main = el('div', { class: 'mission-card__main' });
    const meta = el('div', { class: 'mission-card__meta' });
    meta.appendChild(el('span', { class: `chip ${isGame ? 'chip--game' : 'chip--quiz'}`, text: isGame ? 'Mini-game' : 'Kuis' }));
    meta.appendChild(difficultyChip(mission.difficulty));
    if (record?.passed) {
      const badge = el('span', { class: 'badge badge--success' });
      badge.innerHTML = `${iconMarkup('check', 13)} Lulus`;
      meta.appendChild(badge);
    }
    main.appendChild(meta);
    main.appendChild(el('h3', { class: 'mission-card__title', text: mission.title }));
    main.appendChild(el('p', { class: 'mission-card__desc', text: mission.description }));
    const info = el('div', { class: 'mission-card__info' });
    info.appendChild(el('span', { text: `Target lulus ${mission.passThreshold}%` }));
    if (isGame && gameMeta) info.appendChild(el('span', { text: gameMeta.title }));
    else info.appendChild(el('span', { text: `${mission.count || 5} soal` }));
    if (record) info.appendChild(el('span', { text: `Skor terbaik ${record.bestScore}` }));
    main.appendChild(info);
    card.appendChild(main);

    const action = el('div', { class: 'mission-card__action' });
    const go = el('a', { class: `btn ${record?.passed ? 'btn--ghost' : 'btn--primary'}`, href: `#/mission/${mission.id}` });
    go.innerHTML = `${iconMarkup(record?.passed ? 'refresh' : 'play', 18)} <span>${record?.passed ? 'Ulangi' : 'Mulai'}</span>`;
    action.appendChild(go);
    card.appendChild(action);
    list.appendChild(card);
  });
  missionPanel.body.appendChild(list);
  columns.appendChild(missionPanel.el);

  const side = el('div', { class: 'chapter-side' });
  const materialPanel = panel({ title: 'Materi Terkait', icon: 'book' });
  const materialList = el('ul', { class: 'material-link-list' });
  chapter.topics.forEach((topic) => {
    const info = TOPICS[topic];
    if (!info) return;
    const li = el('li');
    const link = el('a', { class: 'material-link', href: `#/learning/${topic}` });
    link.innerHTML = `${iconMarkup('book', 18)} <span>${info.label}</span>${iconMarkup('chevron-right', 16)}`;
    li.appendChild(link);
    materialList.appendChild(li);
  });
  materialPanel.body.appendChild(materialList);
  side.appendChild(materialPanel.el);

  const tipPanel = panel({ title: 'Tips dari ' + char.name, icon: 'info' });
  const lines = char.lines.hint || [];
  const tip = el('div', { class: 'npc-tip' });
  const tipFace = el('span', { class: 'npc-tip__face' });
  tipFace.innerHTML = avatarMarkup({ avatar: 'detective', color: char.color, size: 52, decorative: true });
  tip.appendChild(tipFace);
  tip.appendChild(el('p', { text: lines[indexSafe(missions.length)] || lines[0] || 'Teliti membaca data sebelum menjawab.' }));
  tipPanel.body.appendChild(tip);
  side.appendChild(tipPanel.el);

  columns.appendChild(side);
  body.appendChild(columns);

  container.appendChild(root);
  return () => {};
}

function indexSafe(n) {
  return n % 3;
}
