// Learning Center: theory pages for every adjustment topic.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { journalTableMarkup } from '../components/journal-view.js';
import { getMaterial, TOPICS } from '../data/learning-materials.js';
import { CHAPTERS } from '../data/chapters.js';
import { pageShell, panel, emptyState, linkButton } from './shared.js';

function chapterForTopic(topic) {
  return CHAPTERS.find((ch) => ch.topics.includes(topic)) || null;
}

export default function render(container, params = {}) {
  if (params.topic) return renderDetail(container, params.topic);
  return renderIndex(container);
}

function renderIndex(container) {
  const { root, body } = pageShell({
    eyebrow: 'Learning Center',
    title: 'Materi Jurnal Penyesuaian',
    subtitle: 'Ringkasan konsep, rumus, dan pola jurnal dari setiap topik. Baca dulu, lalu uji di misi dan mini-game.',
    className: 'page--learning',
  });

  const layout = el('div', { class: 'learning-layout' });
  const main = el('div', { class: 'learning-main' });

  CHAPTERS.forEach((ch) => {
    const topics = ch.topics.map((t) => TOPICS[t]).filter(Boolean);
    if (!topics.length) return;
    const section = panel({ title: `Chapter ${ch.id} — ${ch.location}`, icon: ch.icon, className: 'panel--chapter-topics' });
    const grid = el('div', { class: 'topic-grid' });
    topics.forEach((topic) => {
      const material = getMaterial(topic.id);
      const card = el('a', { class: 'topic-card', href: `#/learning/${topic.id}`, style: { '--chapter-color': ch.color } });
      const ic = el('span', { class: 'topic-card__icon' });
      ic.innerHTML = iconMarkup(ch.icon, 20);
      card.appendChild(ic);
      const text = el('div', { class: 'topic-card__text' });
      text.appendChild(el('strong', { class: 'topic-card__title', text: topic.label }));
      text.appendChild(el('span', { class: 'topic-card__meta', text: `${material?.objectives?.length || 2} tujuan belajar` }));
      card.appendChild(text);
      const go = el('span', { class: 'topic-card__go' });
      go.innerHTML = iconMarkup('chevron-right', 18);
      card.appendChild(go);
      grid.appendChild(card);
    });
    section.body.appendChild(grid);
    main.appendChild(section.el);
  });
  layout.appendChild(main);

  const side = el('div', { class: 'learning-side' });
  const how = panel({ title: 'Cara belajar efektif', icon: 'sparkle' });
  const steps = el('ol', { class: 'mini-steps' });
  [
    'Baca tujuan dan inti materi.',
    'Perhatikan rumus dan pola jurnal.',
    'Buka contoh soal pada chapter terkait.',
    'Uji dengan kuis atau mini-game.',
  ].forEach((t) => steps.appendChild(el('li', { text: t })));
  how.body.appendChild(steps);
  side.appendChild(how.el);

  const note = panel({ title: 'Catatan sumber', icon: 'info' });
  note.body.appendChild(
    el('p', {
      class: 'panel__text',
      text: 'Materi disusun dari topik Jurnal Penyesuaian Akuntansi SMA kelas XII. Beberapa nominal pada sumber memiliki salah tulis dan telah diluruskan; catatan tersedia di tiap topik.',
    })
  );
  side.appendChild(note.el);
  layout.appendChild(side);

  body.appendChild(layout);
  container.appendChild(root);
  return () => {};
}

function renderDetail(container, topicId) {
  const material = getMaterial(topicId);
  if (!material) {
    const { root, body } = pageShell({
      eyebrow: 'Learning Center',
      title: 'Materi tidak ditemukan',
      className: 'page--learning',
      actions: linkButton('arrow-left', 'Semua Materi', '#/learning', { variant: 'ghost' }),
    });
    body.appendChild(emptyState('book', 'Topik tidak tersedia', 'Pilih topik lain dari daftar materi.', linkButton('book', 'Lihat Daftar Materi', '#/learning')));
    container.appendChild(root);
    return () => {};
  }

  const chapter = chapterForTopic(topicId);
  const { root, body } = pageShell({
    eyebrow: `Materi${chapter ? ` · Chapter ${chapter.id}` : ''}`,
    title: material.title,
    subtitle: 'Pahami konsepnya, lalu terapkan pola jurnal pada latihan.',
    className: 'page--learning-detail',
    actions: [
      linkButton('arrow-left', 'Semua Materi', '#/learning', { variant: 'ghost' }),
      chapter ? linkButton('play', `Latihan Chapter ${chapter.id}`, `#/chapter/${chapter.id}`) : null,
    ].filter(Boolean),
  });

  const layout = el('div', { class: 'learning-layout' });
  const article = el('article', { class: 'lesson' });

  if (material.objectives?.length) {
    const obj = panel({ title: 'Tujuan Pembelajaran', icon: 'target' });
    const list = el('ul', { class: 'objective-list' });
    material.objectives.forEach((o) => {
      const li = el('li');
      li.innerHTML = `${iconMarkup('check', 16)} <span>${escapeHtml(o)}</span>`;
      list.appendChild(li);
    });
    obj.body.appendChild(list);
    article.appendChild(obj.el);
  }

  (material.sections || []).forEach((section) => article.appendChild(renderSection(section)));

  if (material.keyNotes?.length) {
    const key = panel({ title: 'Poin Kunci', icon: 'star' });
    const list = el('ul', { class: 'key-list' });
    material.keyNotes.forEach((n) => list.appendChild(el('li', { text: n })));
    key.body.appendChild(list);
    article.appendChild(key.el);
  }

  if (material.sourceNotes?.length) {
    const src = panel({ title: 'Catatan untuk Guru', icon: 'info', className: 'panel--source' });
    const list = el('ul', { class: 'source-list' });
    material.sourceNotes.forEach((n) => list.appendChild(el('li', { text: n })));
    src.body.appendChild(list);
    article.appendChild(src.el);
  }

  if (chapter) {
    const cta = el('div', { class: 'lesson-cta' });
    cta.appendChild(el('h3', { text: 'Sudah paham? Saatnya praktik.' }));
    cta.appendChild(el('p', { text: `Uji pemahamanmu pada chapter ${chapter.location}.` }));
    const link = el('a', { class: 'btn btn--primary', href: `#/chapter/${chapter.id}` });
    link.innerHTML = `${iconMarkup('play', 18)} <span>Buka Chapter ${chapter.id}</span>`;
    cta.appendChild(link);
    article.appendChild(cta);
  }
  layout.appendChild(article);

  const side = el('div', { class: 'learning-side' });
  const nav = panel({ title: 'Daftar Topik', icon: 'book' });
  const navList = el('nav', { class: 'lesson-nav', 'aria-label': 'Daftar topik materi' });
  Object.values(TOPICS).forEach((t) => {
    const link = el('a', {
      class: `lesson-nav__item ${t.id === topicId ? 'is-active' : ''}`,
      href: `#/learning/${t.id}`,
      'aria-current': t.id === topicId ? 'page' : null,
    });
    link.innerHTML = `${iconMarkup('book', 16)} <span>${t.label}</span>`;
    navList.appendChild(link);
  });
  nav.body.appendChild(navList);
  side.appendChild(nav.el);
  layout.appendChild(side);

  body.appendChild(layout);
  container.appendChild(root);
  return () => {};
}

function renderSection(section) {
  if (!section) return el('div');
  if (section.type === 'p') {
    const p = el('p', { class: 'lesson__p', text: section.text });
    return p;
  }
  if (section.type === 'list') {
    const block = el('div', { class: 'lesson__block' });
    if (section.title) block.appendChild(el('h3', { class: 'lesson__h3', text: section.title }));
    const ul = el('ul', { class: 'lesson__list' });
    (section.items || []).forEach((item) => ul.appendChild(el('li', { text: item })));
    block.appendChild(ul);
    return block;
  }
  if (section.type === 'formula') {
    const box = el('div', { class: 'formula-box' });
    if (section.label) box.appendChild(el('span', { class: 'formula-box__label', text: section.label }));
    box.appendChild(el('code', { class: 'formula-box__expr', text: section.expr }));
    return box;
  }
  if (section.type === 'journal') {
    const box = el('div', { class: 'lesson__block lesson__block--journal' });
    box.innerHTML = journalTableMarkup({ debit: section.debit, credit: section.credit }, { title: section.title || '' });
    if (section.note) box.appendChild(el('p', { class: 'journal-note', text: section.note }));
    return box;
  }
  if (section.type === 'tip') {
    const box = el('div', { class: 'callout callout--tip' });
    const ic = el('span', { class: 'callout__icon' });
    ic.innerHTML = iconMarkup('sparkle', 20);
    box.appendChild(ic);
    box.appendChild(el('p', { text: section.text }));
    return box;
  }
  if (section.type === 'note') {
    const box = el('div', { class: 'callout callout--note' });
    const ic = el('span', { class: 'callout__icon' });
    ic.innerHTML = iconMarkup('info', 20);
    box.appendChild(ic);
    box.appendChild(el('p', { text: section.text }));
    return box;
  }
  return el('p', { class: 'lesson__p', text: section.text || '' });
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
