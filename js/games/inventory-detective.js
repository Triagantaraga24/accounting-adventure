// Inventory Detective — investigate supplies, compute usage, then choose the journal.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { gameHeader, hudItem, buildResult, createEvidenceDeck, shake } from './game-utils.js';
import { formatRupiah, parseCurrencyInput } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

export const meta = {
  id: 'inventory-detective',
  title: 'Inventory Detective',
  icon: 'search',
  description: 'Selidiki bukti gudang, hitung perlengkapan terpakai, lalu susun jurnal penyesuaiannya.',
  topics: ['perlengkapan'],
};

const ROUNDS = [
  {
    id: 'inv-1',
    title: 'Gudang A — Perlengkapan ATK',
    desc: 'Max menemukan selisih pada catatan perlengkapan kantor. Buka bukti untuk menemukan angkanya.',
    awal: 2500000,
    sisa: 800000,
    order: ['reverse', 'correct', 'wrong'],
    answerIndex: 1,
  },
  {
    id: 'inv-2',
    title: 'Gudang B — Perlengkapan Cetak',
    desc: 'Kotak tinta dan kertas tercatat di neraca saldo, tetapi sisa fisiknya harus dihitung ulang.',
    awal: 3200000,
    sisa: 950000,
    order: ['correct', 'reverse', 'wrong'],
    answerIndex: 0,
  },
  {
    id: 'inv-3',
    title: 'Gudang C — Perlengkapan Kebersihan',
    desc: 'Stok kebersihan dipakai setiap hari. Cocokkan saldo catatan dengan hasil stock opname.',
    awal: 4500000,
    sisa: 1250000,
    order: ['reverse', 'wrong', 'correct'],
    answerIndex: 2,
  },
];

export function mount(container, { difficulty = 'medium', rounds = 3, onComplete = null, onExit = null } = {}) {
  const startedAt = Date.now();
  const count = Math.max(1, Math.min(Number(rounds) || 3, ROUNDS.length));
  const cases = ROUNDS.slice(0, count);
  const answers = [];
  let index = 0;

  const root = el('div', { class: 'game game--inventory' });
  root.appendChild(
    gameHeader({
      icon: 'search',
      title: meta.title,
      subtitle: 'Buka bukti, hitung pemakaian, lalu pilih jurnal yang benar.',
      onQuit: onExit ? () => onExit() : null,
    })
  );

  const hud = el('div', { class: 'game-hud' });
  const hudProgress = hudItem('map', `1 / ${cases.length}`, 'kasus');
  const hudCorrect = hudItem('check', '0', 'benar');
  hud.append(hudProgress, hudCorrect);
  root.appendChild(hud);

  const stage = el('div', { class: 'game-stage' });
  root.appendChild(stage);
  container.appendChild(root);

  function updateHud() {
    hudProgress.querySelector('strong').textContent = `${Math.min(index + 1, cases.length)} / ${cases.length}`;
    hudCorrect.querySelector('strong').textContent = String(answers.filter((a) => a.correct).length);
  }

  function finish() {
    const mistakes = answers.length - answers.filter((a) => a.correct).length;
    const result = buildResult(answers, { timeMs: Date.now() - startedAt, meta: { mistakes } });
    if (onComplete) onComplete(result);
  }

  function feedbackBox(correct, html) {
    const box = el('div', { class: `game-feedback ${correct ? 'is-correct' : 'is-wrong'}` });
    box.innerHTML = `${iconMarkup(correct ? 'check' : 'x', 18)} <span>${html}</span>`;
    return box;
  }

  function renderRound() {
    if (index >= cases.length) {
      finish();
      return;
    }
    updateHud();
    clear(stage);
    const data = cases[index];
    const used = data.awal - data.sisa;

    const card = el('section', { class: 'case-file' });
    card.appendChild(el('h2', { class: 'case-file__title', text: `Kasus ${index + 1}: ${data.title}` }));
    card.appendChild(el('p', { class: 'case-file__desc', text: data.desc }));

    const note = el('p', {
      class: 'case-file__note',
      text: 'Buka ketiga bukti untuk mengaktifkan perhitungan.',
    });
    card.appendChild(note);

    const deck = createEvidenceDeck(
      [
        { icon: 'book', label: 'Neraca Saldo', text: `Saldo akun Perlengkapan ${formatRupiah(data.awal)}.` },
        { icon: 'search', label: 'Stock Opname', text: `Sisa fisik di gudang ${formatRupiah(data.sisa)}.` },
        { icon: 'note', label: 'Catatan Auditor', text: 'Perlengkapan terpakai belum pernah dicatat sebagai beban.' },
      ],
      {
        onAllOpened: () => {
          note.textContent = 'Semua bukti terbuka. Hitung nilai perlengkapan yang menjadi beban.';
          note.classList.add('is-ready');
          calcInput.disabled = false;
          calcBtn.disabled = false;
          calcInput.focus({ preventScroll: true });
        },
      }
    );
    card.appendChild(deck.el);
    const deckTools = el('div', { class: 'case-file__tools' });
    deckTools.appendChild(deck.openAll);
    card.appendChild(deckTools);

    // Step 1 — numeric calculation
    const task = el('div', { class: 'case-task' });
    task.appendChild(el('h3', { class: 'case-task__title', text: '1. Berapa perlengkapan yang menjadi beban?' }));
    const calcRow = el('div', { class: 'calc-row' });
    calcRow.appendChild(el('span', { class: 'calc-row__prefix', text: 'Rp' }));
    const calcInput = el('input', {
      class: 'text-input',
      type: 'text',
      inputmode: 'numeric',
      autocomplete: 'off',
      placeholder: '0',
      'aria-label': 'Nilai perlengkapan yang menjadi beban',
      disabled: true,
    });
    calcInput.addEventListener('blur', () => {
      const v = parseCurrencyInput(calcInput.value);
      calcInput.value = Number.isFinite(v) ? v.toLocaleString('id-ID') : '';
    });
    calcRow.appendChild(calcInput);
    const calcBtn = el('button', { class: 'btn btn--primary', type: 'button', disabled: true });
    calcBtn.innerHTML = `${iconMarkup('check', 18)} Periksa`;
    calcRow.appendChild(calcBtn);
    task.appendChild(calcRow);
    const calcFeedback = el('div', { class: 'case-task__feedback' });
    task.appendChild(calcFeedback);
    card.appendChild(task);

    let calcAnswered = false;
    calcBtn.addEventListener('click', () => {
      if (calcAnswered) return;
      const value = parseCurrencyInput(calcInput.value);
      if (!Number.isFinite(value)) {
        shake(calcRow);
        announce('Masukkan nominal terlebih dahulu.');
        return;
      }
      calcAnswered = true;
      const correct = value === used;
      answers.push({ id: `${data.id}-calc`, topic: 'perlengkapan', type: 'numeric', correct });
      calcInput.disabled = true;
      calcBtn.disabled = true;
      playSfx(correct ? 'correct' : 'wrong');
      announce(correct ? 'Perhitungan benar.' : 'Perhitungan belum tepat.');
      clear(calcFeedback);
      calcFeedback.appendChild(
        feedbackBox(
          correct,
          correct
            ? `Tepat! ${formatRupiah(data.awal)} − ${formatRupiah(data.sisa)} = <strong>${formatRupiah(used)}</strong> menjadi beban.`
            : `Belum tepat. ${formatRupiah(data.awal)} − ${formatRupiah(data.sisa)} = <strong>${formatRupiah(used)}</strong>.`
        )
      );
      journalBlock.hidden = false;
      updateHud();
      journalBlock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    // Step 2 — journal choice
    const journalBlock = el('div', { class: 'case-task', hidden: true });
    journalBlock.appendChild(el('h3', { class: 'case-task__title', text: '2. Pilih jurnal penyesuaian yang benar.' }));

    const texts = {
      correct: `Debit Beban Perlengkapan ${formatRupiah(used)} / Kredit Perlengkapan ${formatRupiah(used)}`,
      reverse: `Debit Perlengkapan ${formatRupiah(used)} / Kredit Beban Perlengkapan ${formatRupiah(used)}`,
      wrong: `Debit Beban Perlengkapan ${formatRupiah(data.sisa)} / Kredit Perlengkapan ${formatRupiah(data.sisa)}`,
    };
    const options = data.order.map((key) => texts[key]);
    const optionList = el('div', { class: 'options', role: 'group', 'aria-label': 'Pilihan jurnal' });
    let selected = null;
    const optionButtons = options.map((text, i) => {
      const btn = el('button', { class: 'option', type: 'button' });
      btn.appendChild(el('span', { class: 'option__badge', text: String.fromCharCode(65 + i) }));
      btn.appendChild(el('span', { class: 'option__text', text }));
      btn.addEventListener('click', () => {
        selected = i;
        optionButtons.forEach((b, bi) => b.classList.toggle('is-selected', bi === i));
        playSfx('click');
      });
      optionList.appendChild(btn);
      return btn;
    });
    journalBlock.appendChild(optionList);

    const journalFeedback = el('div', { class: 'case-task__feedback' });
    const journalBtn = el('button', { class: 'btn btn--primary', type: 'button' });
    journalBtn.innerHTML = `${iconMarkup('check', 18)} Susun Jurnal`;
    const nextBtn = el('button', { class: 'btn btn--next', type: 'button', hidden: true });
    nextBtn.innerHTML = `${iconMarkup('arrow-right', 18)} ${index + 1 >= cases.length ? 'Selesai' : 'Kasus Berikutnya'}`;
    nextBtn.addEventListener('click', () => {
      index += 1;
      renderRound();
    });
    const journalActions = el('div', { class: 'case-task__actions' });
    journalActions.append(journalBtn, nextBtn);
    journalBlock.append(journalActions, journalFeedback);
    card.appendChild(journalBlock);

    let journalAnswered = false;
    journalBtn.addEventListener('click', () => {
      if (journalAnswered) return;
      if (selected === null) {
        shake(optionList);
        announce('Pilih salah satu jurnal terlebih dahulu.');
        return;
      }
      journalAnswered = true;
      const correct = selected === data.answerIndex;
      answers.push({ id: `${data.id}-journal`, topic: 'perlengkapan', type: 'multiple-choice', correct });
      optionButtons.forEach((b, bi) => {
        b.disabled = true;
        if (bi === data.answerIndex) b.classList.add('is-correct');
        if (bi === selected && !correct) b.classList.add('is-wrong');
      });
      journalBtn.disabled = true;
      playSfx(correct ? 'correct' : 'wrong');
      clear(journalFeedback);
      journalFeedback.appendChild(
        feedbackBox(
          correct,
          correct
            ? `Jurnal tepat! Perlengkapan yang terpakai dicatat sebagai beban, dan akun aset berkurang.`
            : `Belum tepat. Jawaban benar: <strong>${options[data.answerIndex]}</strong>.`
        )
      );
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
      updateHud();
    });

    stage.appendChild(card);
  }

  renderRound();

  return {
    el: root,
    destroy() {
      root.remove();
    },
  };
}
