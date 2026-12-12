// NPC dialogue: inline box + full-screen typewriter sequence.
import { el, clear } from '../utils/dom.js';
import { getCharacter } from '../data/characters.js';
import { avatarMarkup } from './avatar.js';
import { iconMarkup } from './icons.js';
import { prefersReducedMotion } from '../core/accessibility.js';
import { playSfx } from '../core/audio-manager.js';

export function dialogueBox({ npc = 'alex', text = '', onNext = null, hint = 'Klik untuk lanjut' } = {}) {
  const char = getCharacter(npc);
  const box = el('div', { class: 'npc-box', style: { '--npc-color': char.color } });
  const portrait = el('div', { class: 'npc-box__portrait' });
  portrait.innerHTML = avatarMarkup({ avatar: 'detective', color: char.color, size: 64, label: char.name });
  const content = el('div', { class: 'npc-box__content' });
  const name = el('div', { class: 'npc-box__name', text: char.name });
  const role = el('span', { class: 'npc-box__role', text: char.role });
  name.appendChild(role);
  const body = el('p', { class: 'npc-box__text', text });
  content.appendChild(name);
  content.appendChild(body);
  if (hint) content.appendChild(el('span', { class: 'npc-box__hint', text: hint }));
  box.appendChild(portrait);
  box.appendChild(content);

  if (onNext) {
    const nextBtn = el('button', { class: 'btn btn--primary btn--sm npc-box__next', type: 'button' });
    nextBtn.innerHTML = `${iconMarkup('chevron-right', 18)} Lanjut`;
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      playSfx('click');
      onNext();
    });
    box.appendChild(nextBtn);
  }
  return box;
}

export function playDialogue({ npc = 'alex', lines = [], onDone = null, skippable = true } = {}) {
  const char = getCharacter(npc);
  const list = Array.isArray(lines) && lines.length ? lines : [''];
  const reduce = prefersReducedMotion();

  const overlay = el('div', { class: 'dialogue-overlay' });
  const panel = el('div', {
    class: 'dialogue-panel',
    role: 'dialog',
    'aria-modal': 'false',
    'aria-label': `Dialog ${char.name}`,
    style: { '--npc-color': char.color },
  });

  const portrait = el('div', { class: 'dialogue-panel__portrait' });
  portrait.innerHTML = avatarMarkup({ avatar: 'detective', color: char.color, size: 84, label: char.name });

  const content = el('div', { class: 'dialogue-panel__content' });
  const nameRow = el('div', { class: 'dialogue-panel__name' });
  nameRow.appendChild(el('strong', { text: char.name }));
  nameRow.appendChild(el('span', { class: 'dialogue-panel__role', text: char.role }));
  const textEl = el('p', { class: 'dialogue-panel__text', 'aria-live': 'polite' });
  const footer = el('div', { class: 'dialogue-panel__footer' });
  const progress = el('span', { class: 'dialogue-panel__progress', text: `1 / ${list.length}` });
  const hint = el('span', { class: 'dialogue-panel__hint', text: 'Klik untuk lanjut' });
  const skipBtn = el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: 'Lewati' });
  footer.append(progress, hint);

  content.append(nameRow, textEl, footer);
  if (skippable) {
    const actions = el('div', { class: 'dialogue-panel__actions' });
    actions.appendChild(el('span', { class: 'spacer' }));
    actions.appendChild(skipBtn);
    content.appendChild(actions);
  }

  panel.append(portrait, content);
  overlay.appendChild(panel);
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('is-open'));

  let index = 0;
  let typing = false;
  let timer = null;
  let closed = false;

  function finishTyping() {
    typing = false;
    if (timer) clearInterval(timer);
    textEl.textContent = list[index];
  }

  function typeLine() {
    progress.textContent = `${index + 1} / ${list.length}`;
    const full = list[index];
    if (reduce) {
      textEl.textContent = full;
      typing = false;
      hint.textContent = index < list.length - 1 ? 'Klik untuk lanjut' : 'Klik untuk menutup';
      return;
    }
    textEl.textContent = '';
    typing = true;
    let i = 0;
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      i += 1;
      textEl.textContent = full.slice(0, i);
      if (i >= full.length) {
        clearInterval(timer);
        typing = false;
        hint.textContent = index < list.length - 1 ? 'Klik untuk lanjut' : 'Klik untuk menutup';
      }
    }, 18);
  }

  function close() {
    if (closed) return;
    closed = true;
    if (timer) clearInterval(timer);
    overlay.classList.remove('is-open');
    setTimeout(() => overlay.remove(), 180);
    document.removeEventListener('keydown', onKey);
    if (onDone) onDone();
  }

  function advance() {
    if (closed) return;
    if (typing) {
      finishTyping();
      hint.textContent = index < list.length - 1 ? 'Klik untuk lanjut' : 'Klik untuk menutup';
      return;
    }
    if (index < list.length - 1) {
      index += 1;
      typeLine();
    } else {
      close();
    }
  }

  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      advance();
    }
  };

  panel.addEventListener('click', advance);
  skipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    playSfx('click');
    close();
  });
  document.addEventListener('keydown', onKey);

  typeLine();
  return { close, next: advance };
}

export function clearDialogue(container) {
  clear(container);
}
