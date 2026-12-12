// Journal Puzzle Master — build adjusting journals with the click/drag builder.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { gameHeader, hudItem, buildResult } from './game-utils.js';
import { createJournalBuilder } from '../components/journal-builder.js';
import { journalTableMarkup } from '../components/journal-view.js';
import { gradeJournal } from '../core/scoring-system.js';
import { selectJournalQuestions } from '../core/game-engine.js';
import { getTopicLabel } from '../data/learning-materials.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

export const meta = {
  id: 'journal-puzzle',
  title: 'Journal Puzzle Master',
  icon: 'book',
  description: 'Susun jurnal penyesuaian yang tepat dan seimbang untuk setiap kasus.',
  topics: null,
};

export function mount(container, { difficulty = 'medium', topics = null, rounds = 3, onComplete = null, onExit = null } = {}) {
  const startedAt = Date.now();
  const questions = selectJournalQuestions({ topics, difficulty, count: Number(rounds) || 3 });
  const answers = [];
  let index = 0;

  const root = el('div', { class: 'game game--journal' });
  root.appendChild(
    gameHeader({
      icon: 'book',
      title: meta.title,
      subtitle: 'Tekan akun lalu tambahkan ke Debit/Kredit, isi nominal, dan pastikan seimbang.',
      onQuit: onExit ? () => onExit() : null,
    })
  );

  const hud = el('div', { class: 'game-hud' });
  const hudProgress = hudItem('map', `1 / ${questions.length}`, 'soal');
  const hudCorrect = hudItem('check', '0', 'benar');
  hud.append(hudProgress, hudCorrect);
  root.appendChild(hud);

  const stage = el('div', { class: 'game-stage' });
  root.appendChild(stage);
  container.appendChild(root);

  function updateHud() {
    hudProgress.querySelector('strong').textContent = `${Math.min(index + 1, questions.length)} / ${questions.length}`;
    hudCorrect.querySelector('strong').textContent = String(answers.filter((a) => a.correct).length);
  }

  function finish() {
    const mistakes = answers.length - answers.filter((a) => a.correct).length;
    if (onComplete) onComplete(buildResult(answers, { timeMs: Date.now() - startedAt, meta: { mistakes } }));
  }

  function renderQuestion() {
    if (index >= questions.length) {
      finish();
      return;
    }
    updateHud();
    clear(stage);
    const q = questions[index];

    const card = el('article', { class: 'question-card question-card--journal' });
    const metaRow = el('div', { class: 'question-card__meta' });
    metaRow.appendChild(el('span', { class: 'chip chip--topic', text: getTopicLabel(q.topic) }));
    metaRow.appendChild(el('span', { class: 'chip chip--count', text: `Kasus ${index + 1} dari ${questions.length}` }));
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

    const builder = createJournalBuilder({ accounts: q.accounts || [], value: { debit: [], credit: [] } });
    card.appendChild(builder.el);

    const tools = el('div', { class: 'question-card__tools' });
    const hintBtn = el('button', { class: 'btn btn--ghost btn--sm', type: 'button' });
    hintBtn.innerHTML = `${iconMarkup('info', 16)} Butuh petunjuk?`;
    const hintText = el('p', { class: 'hint-text', hidden: true, text: q.hint || 'Perhatikan data pada kasus.' });
    hintBtn.addEventListener('click', () => {
      hintText.hidden = !hintText.hidden;
      hintBtn.innerHTML = `${iconMarkup('info', 16)} ${hintText.hidden ? 'Butuh petunjuk?' : 'Sembunyikan petunjuk'}`;
      playSfx('click');
    });
    tools.appendChild(hintBtn);
    card.append(tools, hintText);

    const actions = el('div', { class: 'question-card__actions' });
    const submitBtn = el('button', { class: 'btn btn--primary', type: 'button' });
    submitBtn.innerHTML = `${iconMarkup('check', 18)} Periksa Jurnal`;
    actions.appendChild(submitBtn);
    card.appendChild(actions);

    let answered = false;
    submitBtn.addEventListener('click', () => {
      if (answered) {
        index += 1;
        renderQuestion();
        return;
      }
      const value = builder.getValue();
      const grade = gradeJournal(q.journal, value);
      answered = true;
      answers.push({ id: q.id, topic: q.topic, type: 'journal', correct: grade.correct, balanced: grade.balanced });
      builder.el.classList.add('is-locked');
      playSfx(grade.correct ? 'correct' : 'wrong');
      announce(grade.correct ? 'Jurnal benar.' : 'Jurnal belum tepat.');

      const feedback = el('div', { class: `quiz-feedback ${grade.correct ? 'is-correct' : 'is-wrong'}` });
      const head = el('div', { class: 'quiz-feedback__head' });
      head.innerHTML = `${iconMarkup(grade.correct ? 'check' : 'x', 20)} <strong>${
        grade.correct ? 'Jurnal tepat dan seimbang!' : 'Jurnal belum tepat'
      }</strong>`;
      feedback.appendChild(head);
      if (!grade.correct) {
        feedback.appendChild(el('p', { class: 'quiz-feedback__reason', text: grade.reason }));
        const correctBox = el('div');
        correctBox.innerHTML = `<p class="quiz-feedback__label">Jurnal yang benar:</p>${journalTableMarkup(q.journal)}`;
        feedback.appendChild(correctBox);
      }
      feedback.appendChild(el('p', { class: 'quiz-feedback__explain', text: q.explanation }));
      card.appendChild(feedback);
      submitBtn.innerHTML =
        index + 1 >= questions.length ? `${iconMarkup('flag', 18)} Selesai` : `${iconMarkup('arrow-right', 18)} Kasus Berikutnya`;
      submitBtn.classList.add('btn--next');
      feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      updateHud();
    });

    stage.appendChild(card);
  }

  if (!questions.length) {
    stage.appendChild(el('p', { class: 'empty-text', text: 'Tidak ada soal jurnal untuk topik ini.' }));
  } else {
    renderQuestion();
  }

  return {
    el: root,
    destroy() {
      root.remove();
    },
  };
}
