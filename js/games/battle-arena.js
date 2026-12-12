// Battle Arena — a tug-of-war quiz duel against GLITCH.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { gameHeader, hudItem, buildResult, shake } from './game-utils.js';
import { selectQuestions } from '../core/game-engine.js';
import { gradeAnswer } from '../core/scoring-system.js';
import { getTopicLabel } from '../data/learning-materials.js';
import { getCharacter } from '../data/characters.js';
import { formatRupiah, formatNumber, parseCurrencyInput } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

export const meta = {
  id: 'battle-arena',
  title: 'Battle Arena',
  icon: 'gamepad',
  description: 'Duel melawan GLITCH. Jawab benar untuk menyerang, jangan sampai HP-mu habis.',
  topics: null,
};

const BASE_DAMAGE = 20;
const PLAYER_DAMAGE = 15;

export function mount(container, { difficulty = 'medium', onComplete = null, onExit = null } = {}) {
  const questions = selectQuestions({ topics: null, difficulty, count: 16, types: ['multiple-choice', 'numeric'] });
  const glitch = getCharacter('glitch');

  let startedAt = 0;
  let index = 0;
  let answers = [];
  let playerHp = 100;
  let bossHp = 100;
  let combo = 0;
  let maxCombo = 0;
  let resolved = false;
  let ended = false;

  let refs = null;

  const root = el('div', { class: 'game game--battle' });
  root.appendChild(
    gameHeader({
      icon: 'gamepad',
      title: meta.title,
      subtitle: 'Kalahkan GLITCH dengan jawaban yang tepat sebelum HP-mu habis.',
      onQuit: onExit ? () => onExit() : null,
    })
  );

  const stage = el('div', { class: 'game-stage' });
  root.appendChild(stage);
  container.appendChild(root);

  function showIntro() {
    clear(stage);
    const intro = el('section', { class: 'game-intro battle-intro' });
    const enemy = el('div', { class: 'battle-intro__enemy' });
    const ic = el('span', { class: 'battle-intro__icon' });
    ic.innerHTML = iconMarkup('boss', 40);
    enemy.appendChild(ic);
    enemy.appendChild(el('h2', { text: glitch.name }));
    enemy.appendChild(el('p', { class: 'battle-intro__role', text: glitch.role }));
    intro.appendChild(enemy);

    intro.appendChild(
      el('p', {
        class: 'battle-intro__taunt',
        text: `"${glitch.lines.intro[0]}"`,
      })
    );
    intro.appendChild(
      el('p', {
        class: 'game-intro__text',
        text: `Aturan: jawaban benar menyerang GLITCH. Jawaban salah mengurangi HP-mu. ${questions.length} soal tersedia, tapi GLITCH bisa dikalahkan lebih cepat!`,
      })
    );

    const actions = el('div', { class: 'game-intro__actions' });
    const startBtn = el('button', { class: 'btn btn--primary btn--lg', type: 'button' });
    startBtn.innerHTML = `${iconMarkup('play', 20)} Mulai Bertarung`;
    startBtn.addEventListener('click', start);
    actions.appendChild(startBtn);
    intro.appendChild(actions);
    stage.appendChild(intro);
  }

  function start() {
    startedAt = Date.now();
    index = 0;
    answers = [];
    playerHp = 100;
    bossHp = 100;
    combo = 0;
    maxCombo = 0;
    ended = false;
    clear(stage);

    const arena = el('div', { class: 'battle-arena' });
    const hpRow = el('div', { class: 'battle-hp' });
    const playerBar = makeHpBar('Kamu', 'user', 'player');
    const bossBar = makeHpBar(glitch.name, 'boss', 'boss');
    hpRow.append(playerBar.wrap, bossBar.wrap);
    arena.appendChild(hpRow);

    const roundRow = el('div', { class: 'battle-round' });
    const roundText = hudItem('flag', `Soal 1 / ${questions.length}`, 'ronde');
    const comboText = hudItem('fire', '0x', 'combo');
    roundRow.append(roundText, comboText);
    arena.appendChild(roundRow);

    const host = el('div', { class: 'battle-question' });
    arena.appendChild(host);
    stage.appendChild(arena);

    refs = {
      playerBar,
      bossBar,
      host,
      setRound() {
        roundText.querySelector('strong').textContent = `Soal ${Math.min(index + 1, questions.length)} / ${questions.length}`;
        comboText.querySelector('strong').textContent = `${combo}x`;
      },
    };
    refs.setRound();
    renderQuestion();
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

  function updateHpBars() {
    if (!refs) return;
    const apply = (b, hp) => {
      const pct = Math.max(0, Math.min(100, hp));
      b.fill.style.width = `${pct}%`;
      b.num.textContent = String(Math.max(0, Math.round(hp)));
      b.bar.setAttribute('aria-valuenow', String(Math.max(0, Math.round(hp))));
      b.fill.classList.toggle('is-low', pct <= 30);
    };
    apply(refs.playerBar, playerHp);
    apply(refs.bossBar, bossHp);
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
    if (refs) updateHpBars();
    const mistakes = answers.length - answers.filter((a) => a.correct).length;
    const result = buildResult(answers, {
      timeMs: Date.now() - startedAt,
      meta: { mistakes, maxCombo, victory, bossHp: Math.max(0, bossHp), playerHp: Math.max(0, playerHp) },
    });

    const overlay = el('div', { class: `battle-end ${victory ? 'is-victory' : 'is-defeat'}` });
    const inner = el('div', { class: 'battle-end__card' });
    inner.innerHTML = `${iconMarkup(victory ? 'trophy' : 'skull', 40)}<h2>${
      victory ? 'GLITCH dikalahkan!' : 'Kamu terpojok…'
    }</h2><p>${
      victory
        ? `"${glitch.lines.congrats[0]}"`
        : 'HP-mu habis atau soal habis sebelum GLITCH tumbang. Coba lagi!'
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

  function renderQuestion() {
    if (ended) return;
    if (index >= questions.length) {
      finish(false);
      return;
    }
    resolved = false;
    clear(refs.host);
    refs.setRound();
    const q = questions[index];

    const card = el('article', { class: 'question-card question-card--battle' });
    const metaRow = el('div', { class: 'question-card__meta' });
    metaRow.appendChild(el('span', { class: 'chip chip--topic', text: getTopicLabel(q.topic) }));
    metaRow.appendChild(el('span', { class: 'chip chip--count', text: `Ronde ${index + 1}` }));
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
    attackBtn.innerHTML = `${iconMarkup('bolt', 18)} Serang!`;
    const nextBtn = el('button', { class: 'btn btn--next', type: 'button', hidden: true });
    nextBtn.innerHTML = `${iconMarkup('arrow-right', 18)} Ronde Berikutnya`;
    nextBtn.addEventListener('click', () => {
      index += 1;
      renderQuestion();
    });

    let getResponse = null;
    let optionButtons = null;
    let numericInput = null;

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
    } else {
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
          tryAttack();
        }
      });
      row.appendChild(numericInput);
      answerArea.appendChild(row);
      getResponse = () => parseCurrencyInput(numericInput.value);
    }
    card.appendChild(answerArea);
    actions.append(attackBtn, nextBtn);
    card.append(actions, feedbackArea);
    refs.host.appendChild(card);

    function tryAttack() {
      if (resolved || ended) return;
      const response = getResponse();
      if (q.type === 'multiple-choice' && (response === null || response === undefined)) {
        shake(answerArea);
        announce('Pilih salah satu jawaban terlebih dahulu.');
        return;
      }
      if (q.type === 'numeric' && !Number.isFinite(response)) {
        shake(answerArea);
        announce('Masukkan nominal jawaban terlebih dahulu.');
        return;
      }
      resolved = true;
      const grade = gradeAnswer(q, response);
      answers.push({ id: q.id, topic: q.topic, type: q.type, correct: grade.correct });

      if (optionButtons) {
        optionButtons.forEach((b, bi) => {
          b.disabled = true;
          if (bi === q.answerIndex) b.classList.add('is-correct');
          if (bi === response && !grade.correct) b.classList.add('is-wrong');
        });
      }
      if (numericInput) numericInput.disabled = true;
      attackBtn.disabled = true;

      if (grade.correct) {
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        const damage = BASE_DAMAGE + Math.min(combo - 1, 3) * 4;
        bossHp = Math.max(0, bossHp - damage);
        popDamage(refs.bossBar, damage, 'is-hit');
        playSfx('correct');
        announce(`Benar! ${damage} damage.`);
      } else {
        combo = 0;
        playerHp = Math.max(0, playerHp - PLAYER_DAMAGE);
        popDamage(refs.playerBar, PLAYER_DAMAGE, 'is-hurt');
        playSfx('wrong');
        announce('Belum tepat. Kamu terkena serangan.');
      }
      updateHpBars();
      if (refs) refs.setRound();

      let correctLine = '';
      if (!grade.correct) {
        if (q.type === 'multiple-choice') correctLine = `Jawaban benar: <strong>${q.options[q.answerIndex]}</strong>.`;
        else correctLine = `Jawaban benar: <strong>${formatRupiah(q.answer)}</strong>.`;
      }
      feedbackArea.className = `question-card__feedback game-feedback ${grade.correct ? 'is-correct' : 'is-wrong'}`;
      feedbackArea.innerHTML = `${iconMarkup(grade.correct ? 'check' : 'x', 18)} <div><strong>${
        grade.correct ? 'Serangan tepat!' : 'Serangan meleset'
      }</strong>${correctLine ? `<span>${correctLine}</span>` : ''}<span class="game-feedback__explain">${
        q.explanation
      }</span></div>`;

      if (bossHp <= 0) {
        setTimeout(() => finish(true), 650);
        return;
      }
      if (playerHp <= 0) {
        setTimeout(() => finish(false), 650);
        return;
      }
      if (index + 1 >= questions.length) {
        setTimeout(() => finish(false), 650);
        return;
      }
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
    }

    attackBtn.addEventListener('click', tryAttack);
    const focusTarget = numericInput || optionButtons?.[0];
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 40);
  }

  if (!questions.length) {
    stage.appendChild(el('p', { class: 'empty-text', text: 'Tidak ada soal untuk pertarungan.' }));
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
