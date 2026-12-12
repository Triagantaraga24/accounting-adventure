// Final Boss — "The Last Financial Report". An integrative 8-stage duel against GLITCH.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { gameHeader, buildResult, hudItem, shake } from './game-utils.js';
import { createJournalBuilder } from '../components/journal-builder.js';
import { journalTableMarkup } from '../components/journal-view.js';
import { gradeAnswer } from '../core/scoring-system.js';
import { getQuestion } from '../data/questions.js';
import { getTopicLabel } from '../data/learning-materials.js';
import { getCharacter } from '../data/characters.js';
import { formatRupiah, formatNumber, parseCurrencyInput } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

export const meta = {
  id: 'final-boss',
  title: 'The Last Financial Report',
  icon: 'boss',
  description: 'Kalahkan GLITCH dalam duel akhir yang menggabungkan seluruh materi jurnal penyesuaian.',
  topics: null,
};

const STAGE_IDS = [
  'perlengkapan-1',
  'penyusutan-1',
  'bbd-1',
  'bdm-1',
  'pmd-1',
  'pdm-1',
  'koreksi-1',
  'hpp-4',
];

const BOSS_DAMAGE = 15;
const PLAYER_DAMAGE = 15;

export function mount(container, { onComplete = null, onExit = null } = {}) {
  const stages = STAGE_IDS.map((id) => getQuestion(id)).filter(Boolean);
  const glitch = getCharacter('glitch');

  let startedAt = 0;
  let index = 0;
  let answers = [];
  let bossHp = 100;
  let playerHp = 100;
  let combo = 0;
  let maxCombo = 0;
  let ended = false;
  let resolved = false;
  let refs = null;

  const root = el('div', { class: 'game game--boss' });
  root.appendChild(
    gameHeader({
      icon: 'boss',
      title: meta.title,
      subtitle: 'Delapan tahap. Satu kesalahan bisa menentukan segalanya.',
      onQuit: onExit ? () => onExit() : null,
    })
  );
  const stage = el('div', { class: 'game-stage' });
  root.appendChild(stage);
  container.appendChild(root);

  function showIntro() {
    clear(stage);
    const intro = el('section', { class: 'game-intro battle-intro boss-intro' });
    const enemy = el('div', { class: 'battle-intro__enemy' });
    const ic = el('span', { class: 'battle-intro__icon' });
    ic.innerHTML = iconMarkup('boss', 44);
    enemy.appendChild(ic);
    enemy.appendChild(el('h2', { text: glitch.name }));
    enemy.appendChild(el('p', { class: 'battle-intro__role', text: 'Final Boss · The Last Financial Report' }));
    intro.appendChild(enemy);
    intro.appendChild(el('p', { class: 'battle-intro__taunt', text: `"${glitch.lines.intro[1]}"` }));
    intro.appendChild(
      el('p', {
        class: 'game-intro__text',
        text: `Kamu punya ${stages.length} tahap. Setiap jawaban benar mengurangi HP GLITCH 15 poin. Setiap kesalahan mengurangi HP-mu 15 poin. Butuh 7 jawaban benar untuk menang!`,
      })
    );
    const actions = el('div', { class: 'game-intro__actions' });
    const startBtn = el('button', { class: 'btn btn--primary btn--lg', type: 'button' });
    startBtn.innerHTML = `${iconMarkup('play', 20)} Hadapi GLITCH`;
    startBtn.addEventListener('click', start);
    actions.appendChild(startBtn);
    intro.appendChild(actions);
    stage.appendChild(intro);
  }

  function start() {
    startedAt = Date.now();
    index = 0;
    answers = [];
    bossHp = 100;
    playerHp = 100;
    combo = 0;
    maxCombo = 0;
    ended = false;
    clear(stage);

    const arena = el('div', { class: 'battle-arena boss-arena' });
    const hpRow = el('div', { class: 'battle-hp' });
    const bossBar = makeHpBar(glitch.name, 'boss', 'boss');
    const playerBar = makeHpBar('Kamu', 'user', 'player');
    hpRow.append(bossBar.wrap, playerBar.wrap);
    arena.appendChild(hpRow);

    const roundRow = el('div', { class: 'battle-round' });
    const stageText = hudItem('flag', `Tahap 1 / ${stages.length}`, 'tahap');
    const comboText = hudItem('fire', '0x', 'combo');
    roundRow.append(stageText, comboText);
    arena.appendChild(roundRow);

    const taunt = el('p', { class: 'boss-taunt', text: `"${glitch.lines.explain[0]}"` });
    arena.appendChild(taunt);

    const host = el('div', { class: 'battle-question' });
    arena.appendChild(host);
    stage.appendChild(arena);

    refs = { bossBar, playerBar, host, stageText, comboText, taunt };
    updateBars();
    refs.stageText.querySelector('strong').textContent = `Tahap 1 / ${stages.length}`;
    renderStage();
  }

  function makeHpBar(name, icon, side) {
    const wrap = el('div', { class: `battle-hp__fighter battle-hp__fighter--${side}` });
    const head = el('div', { class: 'battle-hp__head' });
    const ic = el('span', { class: 'battle-hp__icon' });
    ic.innerHTML = iconMarkup(icon, 18);
    head.appendChild(ic);
    head.appendChild(el('span', { class: 'battle-hp__name', text: name }));
    const num = el('strong', { class: 'battle-hp__num', text: '100' });
    head.appendChild(num);
    wrap.appendChild(head);
    const bar = el('div', {
      class: 'battle-hp__bar',
      role: 'progressbar',
      'aria-label': `HP ${name}`,
      'aria-valuemin': '0',
      'aria-valuemax': '100',
      'aria-valuenow': '100',
    });
    const fill = el('div', { class: `battle-hp__fill battle-hp__fill--${side}` });
    fill.style.width = '100%';
    bar.appendChild(fill);
    wrap.appendChild(bar);
    return { wrap, bar, fill, num };
  }

  function updateBars() {
    if (!refs) return;
    const apply = (b, hp) => {
      const pct = Math.max(0, Math.min(100, hp));
      b.fill.style.width = `${pct}%`;
      b.num.textContent = String(Math.max(0, Math.round(hp)));
      b.bar.setAttribute('aria-valuenow', String(Math.max(0, Math.round(hp))));
      b.fill.classList.toggle('is-low', pct <= 30);
    };
    apply(refs.bossBar, bossHp);
    apply(refs.playerBar, playerHp);
  }

  function popDamage(bar, amount, tone) {
    if (!bar) return;
    const pop = el('span', { class: `dmg-pop ${tone}` });
    pop.textContent = `-${amount}`;
    bar.querySelector('.battle-hp__bar').appendChild(pop);
    setTimeout(() => pop.remove(), 900);
  }

  function finish(victory) {
    if (ended) return;
    ended = true;
    updateBars();
    const mistakes = answers.length - answers.filter((a) => a.correct).length;
    const result = buildResult(answers, {
      timeMs: Date.now() - startedAt,
      meta: { mistakes, maxCombo, victory, bossHp: Math.max(0, bossHp), playerHp: Math.max(0, playerHp) },
    });
    clear(stage);
    const overlay = el('div', { class: `battle-end ${victory ? 'is-victory' : 'is-defeat'}` });
    const inner = el('div', { class: 'battle-end__card' });
    inner.innerHTML = `${iconMarkup(victory ? 'crown' : 'skull', 44)}<h2>${
      victory ? 'Laporan Akhir Selamat!' : 'GLITCH Masih Menang…'
    }</h2><p>${
      victory
        ? 'GLITCH berhasil kamu kalahkan. Laporan keuangan FINOVA kembali seimbang!'
        : `"${glitch.lines.fail[0]}" Coba lagi, akuntan!`
    }</p>`;
    const btn = el('button', { class: 'btn btn--primary btn--lg', type: 'button' });
    btn.innerHTML = `${iconMarkup('flag', 18)} Lihat Hasil`;
    btn.addEventListener('click', () => {
      if (onComplete) onComplete(result);
    });
    inner.appendChild(btn);
    overlay.appendChild(inner);
    stage.appendChild(overlay);
  }

  function renderStage() {
    if (ended) return;
    if (index >= stages.length) {
      finish(bossHp <= 0);
      return;
    }
    resolved = false;
    clear(refs.host);
    if (refs.stageText) refs.stageText.querySelector('strong').textContent = `Tahap ${index + 1} / ${stages.length}`;
    if (refs.comboText) refs.comboText.querySelector('strong').textContent = `${combo}x`;
    const q = stages[index];

    const card = el('article', { class: 'question-card question-card--boss' });
    const metaRow = el('div', { class: 'question-card__meta' });
    metaRow.appendChild(el('span', { class: 'chip chip--topic', text: getTopicLabel(q.topic) }));
    metaRow.appendChild(el('span', { class: 'chip chip--count', text: `Tahap ${index + 1}` }));
    metaRow.appendChild(el('span', { class: `chip chip--${q.difficulty}`, text: 'Boss' }));
    card.appendChild(metaRow);
    card.appendChild(el('p', { class: 'question-card__prompt', text: q.prompt }));

    if (Array.isArray(q.caseData) && q.caseData.length) {
      const dataBox = el('dl', { class: 'case-data' });
      q.caseData.forEach((d) => {
        const row = el('div', { class: 'case-data__row' });
        row.appendChild(el('dt', { text: d.label }));
        row.appendChild(el('dd', { text: d.value }));
        dataBox.appendChild(row);
      });
      card.appendChild(dataBox);
    }

    const answerArea = el('div', { class: 'question-card__answer' });
    const feedbackArea = el('div', { class: 'question-card__feedback' });
    const actions = el('div', { class: 'question-card__actions' });
    const attackBtn = el('button', { class: 'btn btn--primary', type: 'button' });
    attackBtn.innerHTML = `${iconMarkup('bolt', 18)} Serang GLITCH`;
    const nextBtn = el('button', { class: 'btn btn--next', type: 'button', hidden: true });
    nextBtn.innerHTML = `${iconMarkup('arrow-right', 18)} Tahap Berikutnya`;
    nextBtn.addEventListener('click', () => {
      index += 1;
      renderStage();
    });
    actions.append(attackBtn, nextBtn);

    let getResponse = null;
    let optionButtons = null;
    let numericInput = null;
    let builder = null;

    if (q.type === 'multiple-choice') {
      const list = el('div', { class: 'options', role: 'group', 'aria-label': 'Pilihan jawaban' });
      let selected = null;
      optionButtons = q.options.map((text, i) => {
        const btn = el('button', { class: 'option', type: 'button' });
        btn.appendChild(el('span', { class: 'option__badge', text: String.fromCharCode(65 + i) }));
        btn.appendChild(el('span', { class: 'option__text', text }));
        btn.addEventListener('click', () => {
          if (resolved) return;
          selected = i;
          optionButtons.forEach((b, bi) => b.classList.toggle('is-selected', bi === i));
          playSfx('click');
        });
        list.appendChild(btn);
        return btn;
      });
      answerArea.appendChild(list);
      getResponse = () => selected;
    } else if (q.type === 'numeric') {
      const row = el('div', { class: 'calc-row' });
      row.appendChild(el('span', { class: 'calc-row__prefix', text: 'Rp' }));
      numericInput = el('input', {
        class: 'text-input',
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        placeholder: '0',
        'aria-label': 'Jawaban nominal',
      });
      numericInput.addEventListener('blur', () => {
        const v = parseCurrencyInput(numericInput.value);
        numericInput.value = Number.isFinite(v) ? formatNumber(v) : '';
      });
      numericInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          attack();
        }
      });
      row.appendChild(numericInput);
      answerArea.appendChild(row);
      getResponse = () => parseCurrencyInput(numericInput.value);
    } else {
      builder = createJournalBuilder({ accounts: q.accounts || [], value: { debit: [], credit: [] } });
      answerArea.appendChild(builder.el);
      getResponse = () => builder.getValue();
    }

    card.appendChild(answerArea);
    card.append(actions, feedbackArea);
    refs.host.appendChild(card);

    function attack() {
      if (resolved || ended) return;
      const response = getResponse();
      if (q.type === 'multiple-choice' && (response === null || response === undefined)) {
        shake(answerArea);
        announce('Pilih jawaban terlebih dahulu.');
        return;
      }
      if (q.type === 'numeric' && !Number.isFinite(response)) {
        shake(answerArea);
        announce('Masukkan nominal terlebih dahulu.');
        return;
      }
      resolved = true;
      const grade = gradeAnswer(q, response);
      answers.push({
        id: q.id,
        topic: q.topic,
        type: q.type,
        correct: grade.correct,
        balanced: grade.balanced,
      });

      if (optionButtons) {
        optionButtons.forEach((b, bi) => {
          b.disabled = true;
          if (bi === q.answerIndex) b.classList.add('is-correct');
          if (bi === response && !grade.correct) b.classList.add('is-wrong');
        });
      }
      if (numericInput) numericInput.disabled = true;
      if (builder) builder.el.classList.add('is-locked');
      attackBtn.disabled = true;

      if (grade.correct) {
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        bossHp = Math.max(0, bossHp - BOSS_DAMAGE);
        popDamage(refs.bossBar, BOSS_DAMAGE, 'is-hit');
        playSfx('correct');
        announce('Serangan tepat! GLITCH melemah.');
      } else {
        combo = 0;
        playerHp = Math.max(0, playerHp - PLAYER_DAMAGE);
        popDamage(refs.playerBar, PLAYER_DAMAGE, 'is-hurt');
        playSfx('wrong');
        announce('Meleset. Kamu terkena serangan balik.');
      }
      updateBars();
      if (refs.comboText) refs.comboText.querySelector('strong').textContent = `${combo}x`;
      if (refs.taunt) {
        const line =
          bossHp <= 30
            ? glitch.lines.fail[0]
            : bossHp <= 60
            ? glitch.lines.explain[0]
            : glitch.lines.intro[1];
        refs.taunt.textContent = `"${line}"`;
      }

      feedbackArea.className = `question-card__feedback game-feedback ${grade.correct ? 'is-correct' : 'is-wrong'}`;
      let extra = '';
      if (!grade.correct) {
        if (q.type === 'multiple-choice') extra = `<span>Jawaban benar: <strong>${q.options[q.answerIndex]}</strong>.</span>`;
        else if (q.type === 'numeric') extra = `<span>Jawaban benar: <strong>${formatRupiah(q.answer)}</strong>.</span>`;
        else {
          const box = el('div');
          box.innerHTML = `<span class="quiz-feedback__label">Jurnal yang benar:</span>${journalTableMarkup(q.journal)}`;
          extra = box.innerHTML;
          if (grade.reason) extra += `<span>${grade.reason}</span>`;
        }
      }
      feedbackArea.innerHTML = `${iconMarkup(grade.correct ? 'check' : 'x', 18)} <div><strong>${
        grade.correct ? 'Tepat!' : 'Belum tepat'
      }</strong>${extra}<span class="game-feedback__explain">${q.explanation}</span></div>`;

      if (bossHp <= 0) {
        setTimeout(() => finish(true), 700);
        return;
      }
      if (playerHp <= 0) {
        setTimeout(() => finish(false), 700);
        return;
      }
      if (index + 1 >= stages.length) {
        setTimeout(() => finish(false), 700);
        return;
      }
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
    }

    attackBtn.addEventListener('click', attack);
    const focusTarget = numericInput || optionButtons?.[0];
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 40);
  }

  if (!stages.length) {
    stage.appendChild(el('p', { class: 'empty-text', text: 'Data boss tidak tersedia.' }));
  } else {
    showIntro();
  }

  return {
    el: root,
    destroy() {
      root.remove();
    },
  };
}
