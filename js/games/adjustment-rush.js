// Adjustment Rush — arcade timing game. Answer quickly to build combos and points.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { gameHeader, hudItem, buildResult, shake, formatClock } from './game-utils.js';
import { selectQuestions } from '../core/game-engine.js';
import { gradeAnswer, percent } from '../core/scoring-system.js';
import { getTopicLabel } from '../data/learning-materials.js';
import { formatRupiah, formatNumber, parseCurrencyInput } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

export const meta = {
  id: 'adjustment-rush',
  title: 'Adjustment Rush',
  icon: 'bolt',
  description: 'Jawab soal penyesuaian secepat mungkin. Combo dan kecepatan menentukan skor.',
  topics: ['beban-belum-dibayar', 'beban-dibayar-di-muka', 'pendapatan-masih-diterima', 'pendapatan-diterima-di-muka'],
};

const SECONDS = { easy: 20, medium: 17, hard: 14 };
const DIFF_LABEL = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' };

export function mount(container, { difficulty = 'medium', topics = null, rounds = 10, onComplete = null, onExit = null } = {}) {
  const requested = Number(rounds) || 10;
  const questions = selectQuestions({
    topics,
    difficulty,
    count: requested,
    types: ['multiple-choice', 'numeric'],
  });
  const totalRounds = questions.length;

  let startedAt = 0;
  let index = 0;
  let answers = [];
  let points = 0;
  let combo = 0;
  let maxCombo = 0;
  let mode = 'timed';
  let resolved = false;
  let paused = false;
  let timerId = null;
  let timeLeft = 0;
  let timeLimit = SECONDS[difficulty] || SECONDS.medium;
  let timerFill = null;
  let timerText = null;
  let pauseOverlay = null;

  const root = el('div', { class: 'game game--rush' });
  root.appendChild(
    gameHeader({
      icon: 'bolt',
      title: meta.title,
      subtitle: 'Semakin cepat dan akurat, semakin besar combo-mu.',
      onQuit: onExit ? () => onExit() : null,
    })
  );

  const hudHost = el('div', { class: 'game-hud-host' });
  const stage = el('div', { class: 'game-stage' });
  root.append(hudHost, stage);
  container.appendChild(root);

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function finish() {
    stopTimer();
    const mistakes = answers.length - answers.filter((a) => a.correct).length;
    if (onComplete) {
      onComplete(
        buildResult(answers, {
          timeMs: Date.now() - startedAt,
          meta: { mistakes, maxCombo, mode, points, timed: mode === 'timed' },
        })
      );
    }
  }

  function showIntro() {
    clear(stage);
    hudHost.hidden = true;
    const intro = el('section', { class: 'game-intro' });
    intro.appendChild(el('h2', { class: 'game-intro__title', text: 'Siap menaklukkan penyesuaian?' }));
    intro.appendChild(
      el('p', {
        class: 'game-intro__text',
        text: `Kamu akan menghadapi ${totalRounds} soal. Pilih jawaban dengan klik. Mode berwaktu memberi tekanan ekstra, mode santai bebas waktu.`,
      })
    );

    const modes = el('div', { class: 'mode-cards' });
    const timedCard = modeCard('Timed Rush', 'Setiap soal punya batas waktu. Cocok untuk melatih kecepatan.', 'bolt', true);
    const casualCard = modeCard('Santai', 'Tanpa batas waktu. Baca dan pikirkan dengan tenang.', 'leaf', false);
    modes.append(timedCard.card, casualCard.card);
    intro.appendChild(modes);

    const actions = el('div', { class: 'game-intro__actions' });
    const startBtn = el('button', { class: 'btn btn--primary btn--lg', type: 'button' });
    startBtn.innerHTML = `${iconMarkup('play', 20)} Mulai Rush`;
    startBtn.addEventListener('click', () => {
      const chosen = modes.querySelector('.mode-card.is-selected');
      start(chosen?.dataset.mode || 'timed');
    });
    actions.appendChild(startBtn);
    intro.appendChild(actions);
    stage.appendChild(intro);

    function modeCard(title, text, icon, selected) {
      const card = el('button', {
        class: `mode-card ${selected ? 'is-selected' : ''}`,
        type: 'button',
        dataset: { mode: title === 'Santai' ? 'casual' : 'timed' },
      });
      const ic = el('span', { class: 'mode-card__icon' });
      ic.innerHTML = iconMarkup(icon, 24);
      card.appendChild(ic);
      card.appendChild(el('strong', { text: title }));
      card.appendChild(el('span', { class: 'mode-card__text', text }));
      card.addEventListener('click', () => {
        modes.querySelectorAll('.mode-card').forEach((c) => c.classList.remove('is-selected'));
        card.classList.add('is-selected');
        playSfx('click');
      });
      return { card };
    }
  }

  function buildHud() {
    clear(hudHost);
    const hud = el('div', { class: 'game-hud' });
    const progressHud = hudItem('flag', `1 / ${totalRounds}`, 'soal');
    const scoreHud = hudItem('star', '0', 'poin');
    const comboHud = hudItem('fire', '0x', 'combo', 'game-hud__item--combo');
    const timerHud = hudItem('clock', formatClock(timeLimit), 'waktu', 'game-hud__item--timer');
    hud.append(progressHud, scoreHud, comboHud, timerHud);

    if (mode === 'timed') {
      const pauseBtn = el('button', { class: 'btn btn--ghost btn--sm game-pause', type: 'button' });
      pauseBtn.innerHTML = `${iconMarkup('pause', 16)} Jeda`;
      pauseBtn.addEventListener('click', togglePause);
      hud.appendChild(pauseBtn);
      timerHud.hidden = false;
    } else {
      timerHud.hidden = true;
    }
    hudHost.appendChild(hud);
    hudHost.hidden = false;

    return {
      progress: () => progressHud.querySelector('strong'),
      score: () => scoreHud.querySelector('strong'),
      combo: () => comboHud.querySelector('strong'),
      timer: () => timerHud.querySelector('strong'),
      timerItem: timerHud,
    };
  }

  function togglePause() {
    if (mode !== 'timed') return;
    paused = !paused;
    const btn = root.querySelector('.game-pause');
    if (paused) {
      if (btn) btn.innerHTML = `${iconMarkup('play', 16)} Lanjut`;
      pauseOverlay = el('div', { class: 'pause-overlay' });
      pauseOverlay.innerHTML = `<div class="pause-overlay__card"><h3>Jeda</h3><p>Waktu dihentikan sementara.</p><button class="btn btn--primary" type="button">Lanjutkan</button></div>`;
      pauseOverlay.querySelector('button').addEventListener('click', togglePause);
      stage.appendChild(pauseOverlay);
    } else {
      if (btn) btn.innerHTML = `${iconMarkup('pause', 16)} Jeda`;
      if (pauseOverlay) {
        pauseOverlay.remove();
        pauseOverlay = null;
      }
    }
  }

  function start(selectedMode) {
    mode = selectedMode;
    startedAt = Date.now();
    index = 0;
    answers = [];
    points = 0;
    combo = 0;
    maxCombo = 0;
    timeLimit = SECONDS[difficulty] || SECONDS.medium;
    const refs = buildHud();
    renderQuestion(refs);
  }

  function renderQuestion(refs) {
    stopTimer();
    paused = false;
    if (pauseOverlay) {
      pauseOverlay.remove();
      pauseOverlay = null;
    }
    if (index >= totalRounds) {
      finish();
      return;
    }
    resolved = false;
    clear(stage);
    const q = questions[index];
    refs.progress().textContent = `${index + 1} / ${totalRounds}`;

    const card = el('article', { class: 'question-card question-card--rush' });
    const metaRow = el('div', { class: 'question-card__meta' });
    metaRow.appendChild(el('span', { class: 'chip chip--topic', text: getTopicLabel(q.topic) }));
    metaRow.appendChild(el('span', { class: `chip chip--${q.difficulty}`, text: DIFF_LABEL[q.difficulty] || q.difficulty }));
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
    let getResponse = null;
    let optionButtons = null;
    let numericInput = null;

    if (q.type === 'multiple-choice') {
      const list = el('div', { class: 'options options--rush', role: 'group', 'aria-label': 'Pilihan jawaban' });
      optionButtons = q.options.map((opt, i) => {
        const btn = el('button', { class: 'option', type: 'button' });
        btn.appendChild(el('span', { class: 'option__badge', text: String.fromCharCode(65 + i) }));
        btn.appendChild(el('span', { class: 'option__text', text: opt }));
        btn.addEventListener('click', () => {
          if (resolved || paused) return;
          resolve(i, false);
        });
        list.appendChild(btn);
        return btn;
      });
      answerArea.appendChild(list);
      getResponse = () => null;
    } else {
      const field = el('div', { class: 'calc-row' });
      field.appendChild(el('span', { class: 'calc-row__prefix', text: 'Rp' }));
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
          if (!resolved && !paused) resolve(parseCurrencyInput(numericInput.value), false);
        }
      });
      const submit = el('button', { class: 'btn btn--primary', type: 'button' });
      submit.innerHTML = `${iconMarkup('check', 18)} Jawab`;
      submit.addEventListener('click', () => {
        if (resolved || paused) return;
        resolve(parseCurrencyInput(numericInput.value), false);
      });
      field.appendChild(submit);
      answerArea.appendChild(field);
      getResponse = () => parseCurrencyInput(numericInput.value);
    }
    card.appendChild(answerArea);

    const feedbackArea = el('div', { class: 'question-card__feedback' });
    const actions = el('div', { class: 'question-card__actions' });
    const nextBtn = el('button', { class: 'btn btn--next', type: 'button', hidden: true });
    nextBtn.innerHTML = `${iconMarkup('arrow-right', 18)} ${index + 1 >= totalRounds ? 'Lihat Hasil' : 'Soal Berikutnya'}`;
    nextBtn.addEventListener('click', () => {
      if (!resolved) return;
      index += 1;
      renderQuestion(refs);
    });
    actions.appendChild(nextBtn);
    card.append(feedbackArea, actions);
    stage.appendChild(card);

    if (mode === 'timed') {
      timeLeft = timeLimit;
      if (!timerFill) {
        // Build a slim timer bar under the HUD once.
        timerFill = el('div', { class: 'rush-timer__fill' });
      }
      const timerWrap = el('div', { class: 'rush-timer', role: 'progressbar', 'aria-label': 'Sisa waktu' });
      timerFill.style.width = '100%';
      timerWrap.appendChild(timerFill);
      stage.insertBefore(timerWrap, card);
      timerId = setInterval(() => {
        if (resolved || paused) return;
        timeLeft -= 0.1;
        const ratio = Math.max(0, timeLeft / timeLimit);
        timerFill.style.width = `${ratio * 100}%`;
        timerFill.classList.toggle('is-low', ratio <= 0.3);
        refs.timer().textContent = formatClock(Math.max(0, timeLeft));
        if (timeLeft <= 0) resolve(null, true);
      }, 100);
    } else {
      refs.timerItem.hidden = true;
    }

    const focusTarget = numericInput || optionButtons?.[0];
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 40);

    function resolve(response, timedOut) {
      if (resolved) return;
      if (!timedOut && q.type === 'numeric' && !Number.isFinite(response)) {
        shake(answerArea);
        announce('Masukkan nominal jawaban terlebih dahulu.');
        return;
      }
      resolved = true;
      stopTimer();

      const grade = timedOut ? { correct: false, reason: 'Waktu habis.' } : gradeAnswer(q, response);
      answers.push({ id: q.id, topic: q.topic, type: q.type, correct: grade.correct });

      if (grade.correct) {
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        points += 100 + combo * 20;
        playSfx('correct');
        announce('Benar!');
      } else {
        combo = 0;
        playSfx('wrong');
        announce(timedOut ? 'Waktu habis.' : 'Belum tepat.');
      }
      refs.score().textContent = formatNumber(points);
      refs.combo().textContent = `${combo}x`;

      if (optionButtons) {
        optionButtons.forEach((b, bi) => {
          b.disabled = true;
          if (bi === q.answerIndex) b.classList.add('is-correct');
        });
        if (!timedOut && Number.isInteger(response) && !grade.correct) optionButtons[response]?.classList.add('is-wrong');
      }
      if (numericInput) numericInput.disabled = true;

      const tone = grade.correct ? 'is-correct' : 'is-wrong';
      feedbackArea.className = `question-card__feedback game-feedback ${tone}`;
      const head = timedOut ? 'Waktu habis!' : grade.correct ? 'Tepat!' : 'Belum tepat';
      let correctLine = '';
      if (!grade.correct) {
        if (q.type === 'multiple-choice') correctLine = `Jawaban benar: <strong>${q.options[q.answerIndex]}</strong>.`;
        else correctLine = `Jawaban benar: <strong>${formatRupiah(q.answer)}</strong>.`;
      }
      feedbackArea.innerHTML = `${iconMarkup(grade.correct ? 'check' : 'x', 18)} <div><strong>${head}</strong>${
        correctLine ? `<span>${correctLine}</span>` : ''
      }<span class="game-feedback__explain">${q.explanation}</span></div>`;

      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
      void getResponse;
    }
  }

  if (!questions.length) {
    hudHost.hidden = true;
    stage.appendChild(el('p', { class: 'empty-text', text: 'Tidak ada soal untuk topik ini.' }));
  } else {
    showIntro();
  }

  return {
    el: root,
    destroy() {
      stopTimer();
      root.remove();
    },
  };
}
