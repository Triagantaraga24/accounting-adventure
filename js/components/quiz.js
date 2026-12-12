// Reusable quiz player for multiple-choice, numeric and journal questions.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from './icons.js';
import { createJournalBuilder } from './journal-builder.js';
import { journalTableMarkup } from './journal-view.js';
import { gradeAnswer, percent } from '../core/scoring-system.js';
import { formatNumber, formatRupiah, parseCurrencyInput } from '../utils/formatter.js';
import { getTopicLabel } from '../data/learning-materials.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

const DIFF_LABEL = { easy: 'Mudah', medium: 'Sedang', hard: 'Sulit' };

export function createQuiz({ questions = [], title = 'Latihan', npc = 'alex', onFinish = null, onExit = null } = {}) {
  const root = el('div', { class: 'quiz' });
  const startedAt = Date.now();
  const answers = [];
  let index = 0;
  let submitHandler = null;
  let destroyed = false;

  const header = el('div', { class: 'quiz__header' });
  const titleEl = el('div', { class: 'quiz__title' });
  titleEl.innerHTML = `${iconMarkup('sparkle', 18)} <span>${escapeHtml(title)}</span>`;
  header.appendChild(titleEl);
  const scoreBadge = el('div', { class: 'quiz__score', 'aria-live': 'polite', text: '0 benar' });
  header.appendChild(scoreBadge);
  root.appendChild(header);

  const progressTrack = el('div', { class: 'quiz__progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(questions.length), 'aria-valuenow': '0', 'aria-label': 'Progres soal' });
  const progressFill = el('div', { class: 'quiz__progress-fill' });
  progressTrack.appendChild(progressFill);
  root.appendChild(progressTrack);

  const stage = el('div', { class: 'quiz__stage' });
  root.appendChild(stage);

  function updateProgress() {
    const pct = questions.length ? Math.round((index / questions.length) * 100) : 0;
    progressFill.style.width = `${pct}%`;
    progressTrack.setAttribute('aria-valuenow', String(index));
    const correct = answers.filter((a) => a.correct).length;
    scoreBadge.textContent = `${correct} benar · ${answers.length}/${questions.length}`;
  }

  function cleanup() {
    if (submitHandler) {
      document.removeEventListener('keydown', submitHandler);
      submitHandler = null;
    }
    clear(stage);
  }

  function finish() {
    if (destroyed) return;
    const total = questions.length;
    const correct = answers.filter((a) => a.correct).length;
    const timeMs = Date.now() - startedAt;
    if (onFinish) {
      onFinish({
        answers,
        correct,
        total,
        score: percent(correct, total),
        timeMs,
        meta: { mistakes: total - correct },
      });
    }
  }

  function renderQuestion() {
    cleanup();
    if (!questions.length) {
      stage.appendChild(el('p', { class: 'empty-text', text: 'Tidak ada soal tersedia.' }));
      return;
    }
    if (index >= questions.length) {
      finish();
      return;
    }
    updateProgress();
    const q = questions[index];

    const card = el('article', { class: 'question-card' });
    const meta = el('div', { class: 'question-card__meta' });
    meta.appendChild(el('span', { class: 'chip chip--topic', text: getTopicLabel(q.topic) }));
    meta.appendChild(el('span', { class: `chip chip--${q.difficulty}`, text: DIFF_LABEL[q.difficulty] || q.difficulty }));
    meta.appendChild(el('span', { class: 'chip chip--count', text: `Soal ${index + 1} dari ${questions.length}` }));
    card.appendChild(meta);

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
    let journalBuilder = null;

    if (q.type === 'multiple-choice') {
      const list = el('div', { class: 'options', role: 'group', 'aria-label': 'Pilihan jawaban' });
      let selected = null;
      const buttons = [];
      q.options.forEach((opt, i) => {
        const btn = el('button', { class: 'option', type: 'button', dataset: { index: String(i) } });
        btn.appendChild(el('span', { class: 'option__badge', text: String.fromCharCode(65 + i) }));
        btn.appendChild(el('span', { class: 'option__text', text: opt }));
        btn.addEventListener('click', () => {
          selected = i;
          buttons.forEach((b, bi) => b.classList.toggle('is-selected', bi === i));
          playSfx('click');
        });
        buttons.push(btn);
        list.appendChild(btn);
      });
      answerArea.appendChild(list);
      getResponse = () => selected;
      card._mcButtons = buttons;
    } else if (q.type === 'numeric') {
      const field = el('div', { class: 'numeric-field' });
      const prefix = el('span', { class: 'numeric-field__prefix', text: q.unit === 'rupiah' ? 'Rp' : '' });
      const input = el('input', {
        class: 'numeric-field__input',
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        placeholder: '0',
        'aria-label': 'Jawaban nominal',
      });
      input.addEventListener('focus', () => {
        if (input.value === '0') input.value = '';
      });
      input.addEventListener('blur', () => {
        const v = parseCurrencyInput(input.value);
        input.value = Number.isFinite(v) ? formatNumber(v) : '';
      });
      input.addEventListener('input', () => {
        const v = parseCurrencyInput(input.value);
        const hintEl = field.querySelector('.numeric-field__live');
        hintEl.textContent = Number.isFinite(v) ? formatRupiah(v) : '';
      });
      field.append(prefix, input);
      const live = el('span', { class: 'numeric-field__live', 'aria-live': 'polite' });
      field.appendChild(live);
      answerArea.appendChild(field);
      getResponse = () => parseCurrencyInput(input.value);
      card._numericInput = input;
    } else if (q.type === 'journal') {
      journalBuilder = createJournalBuilder({
        accounts: q.accounts || [],
        value: { debit: [], credit: [] },
      });
      answerArea.appendChild(journalBuilder.el);
      getResponse = () => journalBuilder.getValue();
    }

    card.appendChild(answerArea);

    const hintRow = el('div', { class: 'question-card__tools' });
    const hintBtn = el('button', { class: 'btn btn--ghost btn--sm', type: 'button' });
    hintBtn.innerHTML = `${iconMarkup('info', 16)} Butuh petunjuk?`;
    const hintText = el('p', { class: 'hint-text', hidden: true, text: q.hint || 'Baca kembali data pada soal dengan teliti.' });
    hintBtn.addEventListener('click', () => {
      hintText.hidden = !hintText.hidden;
      hintBtn.innerHTML = `${iconMarkup('info', 16)} ${hintText.hidden ? 'Butuh petunjuk?' : 'Sembunyikan petunjuk'}`;
      playSfx('click');
    });
    hintRow.appendChild(hintBtn);
    card.appendChild(hintRow);
    card.appendChild(hintText);

    const actions = el('div', { class: 'question-card__actions' });
    const submitBtn = el('button', { class: 'btn btn--primary', type: 'button' });
    submitBtn.innerHTML = `${iconMarkup('check', 18)} Periksa Jawaban`;
    actions.appendChild(submitBtn);
    card.appendChild(actions);

    let feedbackEl = null;
    let answered = false;
    let correctForThis = false;

    function submit() {
      if (answered) {
        // advance
        index += 1;
        if (index >= questions.length) finish();
        else renderQuestion();
        return;
      }
      const response = getResponse ? getResponse() : null;
      if (q.type === 'multiple-choice' && (response === null || response === undefined)) {
        announce('Pilih salah satu jawaban terlebih dahulu.');
        submitBtn.classList.add('shake');
        setTimeout(() => submitBtn.classList.remove('shake'), 400);
        return;
      }
      if (q.type === 'numeric' && !Number.isFinite(response)) {
        announce('Masukkan nominal jawaban terlebih dahulu.');
        submitBtn.classList.add('shake');
        setTimeout(() => submitBtn.classList.remove('shake'), 400);
        return;
      }

      const grade = gradeAnswer(q, response);
      answered = true;
      correctForThis = grade.correct;
      answers.push({ id: q.id, topic: q.topic, type: q.type, correct: grade.correct, balanced: grade.balanced });

      if (q.type === 'multiple-choice' && card._mcButtons) {
        card._mcButtons.forEach((b, bi) => {
          b.disabled = true;
          if (bi === q.answerIndex) b.classList.add('is-correct');
          if (bi === response && !grade.correct) b.classList.add('is-wrong');
        });
      }
      if (q.type === 'numeric' && card._numericInput) card._numericInput.disabled = true;
      if (journalBuilder) journalBuilder.el.classList.add('is-locked');

      updateProgress();
      playSfx(grade.correct ? 'correct' : 'wrong');
      announce(grade.correct ? 'Jawaban benar.' : 'Jawaban belum tepat.');

      feedbackEl = el('div', { class: `quiz-feedback ${grade.correct ? 'is-correct' : 'is-wrong'}` });
      const head = el('div', { class: 'quiz-feedback__head' });
      head.innerHTML = `${iconMarkup(grade.correct ? 'check' : 'x', 20)} <strong>${grade.correct ? 'Tepat sekali!' : 'Belum tepat'}</strong>`;
      feedbackEl.appendChild(head);

      const correctLine = el('div', { class: 'quiz-feedback__correct' });
      if (q.type === 'multiple-choice') {
        correctLine.innerHTML = `Jawaban benar: <strong>${escapeHtml(q.options[q.answerIndex])}</strong>`;
        feedbackEl.appendChild(correctLine);
      } else if (q.type === 'numeric') {
        correctLine.innerHTML = `Jawaban benar: <strong>${formatRupiah(q.answer)}</strong>`;
        feedbackEl.appendChild(correctLine);
      } else if (q.type === 'journal') {
        const c = el('div');
        c.innerHTML = `<p class="quiz-feedback__label">Jurnal yang benar:</p>${journalTableMarkup(q.journal)}`;
        feedbackEl.appendChild(c);
        if (grade.reason) feedbackEl.appendChild(el('p', { class: 'quiz-feedback__reason', text: grade.reason }));
      }
      feedbackEl.appendChild(el('p', { class: 'quiz-feedback__explain', text: q.explanation }));

      card.appendChild(feedbackEl);
      submitBtn.innerHTML = index + 1 >= questions.length ? `${iconMarkup('flag', 18)} Selesai` : `${iconMarkup('arrow-right', 18)} Soal Berikutnya`;
      submitBtn.classList.add('btn--next');
      feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    submitBtn.addEventListener('click', submit);
    submitHandler = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' && document.activeElement.classList.contains('jb-amount')) return;
        e.preventDefault();
        submit();
      }
    };
    document.addEventListener('keydown', submitHandler);

    // Enter within MC? handled by document.
    clear(stage);
    stage.appendChild(card);
    const focusTarget = card.querySelector('.option') || card.querySelector('.numeric-field__input');
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 50);
  }

  updateProgress();
  renderQuestion();

  return {
    el: root,
    destroy() {
      destroyed = true;
      cleanup();
      clear(root);
    },
  };
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
