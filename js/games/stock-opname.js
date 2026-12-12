// Stock Opname Rush — inventory adjustment with the Ikhtisar Laba/Rugi or HPP method.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { gameHeader, hudItem, buildResult, shake } from './game-utils.js';
import { createJournalBuilder } from '../components/journal-builder.js';
import { journalTableMarkup } from '../components/journal-view.js';
import { gradeJournal } from '../core/scoring-system.js';
import { formatRupiah, formatNumber, parseCurrencyInput } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

export const meta = {
  id: 'stock-opname',
  title: 'Stock Opname Rush',
  icon: 'hq',
  description: 'Sesuaikan persediaan barang dagang dengan metode Ikhtisar Laba/Rugi atau HPP.',
  topics: ['ikhtisar-laba-rugi', 'hpp'],
};

const IKHTISAR_DATA = {
  awal: 15000000,
  akhir: 22500000,
};

const HPP_DATA = {
  awal: 15000000,
  pembelian: 45000000,
  angkut: 1500000,
  retur: 2000000,
  potongan: 1000000,
  akhir: 22500000,
};

const ACCOUNTS = [
  'Ikhtisar Laba/Rugi',
  'Persediaan Barang Dagangan Awal',
  'Persediaan Barang Dagangan Akhir',
  'Harga Pokok Penjualan',
  'Pembelian',
  'Beban Angkut Pembelian',
  'Retur Pembelian',
  'Potongan Pembelian',
];

function ikhtisarSteps() {
  return [
    {
      id: 'so-ikh-1',
      type: 'journal',
      topic: 'ikhtisar-laba-rugi',
      title: 'Langkah 1 — Tutup Persediaan Awal',
      prompt: 'Buat jurnal untuk menutup saldo Persediaan Barang Dagangan Awal Rp15.000.000 ke Ikhtisar Laba/Rugi.',
      expected: {
        debit: [{ account: 'Ikhtisar Laba/Rugi', amount: 15000000 }],
        credit: [{ account: 'Persediaan Barang Dagangan Awal', amount: 15000000 }],
      },
      accounts: ACCOUNTS,
      explanation:
        'Persediaan awal dikredit untuk menutup saldonya, sedangkan Ikhtisar Laba/Rugi didebit sebagai penampung.',
    },
    {
      id: 'so-ikh-2',
      type: 'journal',
      topic: 'ikhtisar-laba-rugi',
      title: 'Langkah 2 — Catat Persediaan Akhir',
      prompt: 'Catat persediaan akhir Rp22.500.000 ke akun Persediaan Barang Dagangan Akhir.',
      expected: {
        debit: [{ account: 'Persediaan Barang Dagangan Akhir', amount: 22500000 }],
        credit: [{ account: 'Ikhtisar Laba/Rugi', amount: 22500000 }],
      },
      accounts: ACCOUNTS,
      explanation:
        'Persediaan akhir didebit sebagai saldo aset baru, dan Ikhtisar Laba/Rugi dikredit. Selisih Ikhtisar menjadi laba/rugi.',
    },
    {
      id: 'so-ikh-3',
      type: 'mc',
      topic: 'ikhtisar-laba-rugi',
      prompt: 'Pada metode Ikhtisar Laba/Rugi, akun Ikhtisar Laba/Rugi berfungsi sebagai ...',
      options: [
        'Akun penampung sementara untuk menyeimbangkan penutupan dan pencatatan persediaan',
        'Akun beban operasional',
        'Akun pendapatan penjualan',
        'Akun kontra-aset',
      ],
      answerIndex: 0,
      explanation: 'Ikhtisar Laba/Rugi menampung selisih penutupan persediaan awal dan pencatatan persediaan akhir.',
    },
    {
      id: 'so-ikh-4',
      type: 'mc',
      topic: 'ikhtisar-laba-rugi',
      prompt: 'Setelah jurnal penyesuaian persediaan, saldo akun Persediaan Barang Dagangan menunjukkan ...',
      options: ['Persediaan awal', 'Persediaan akhir yang sebenarnya', 'Total pembelian', 'Harga pokok penjualan'],
      answerIndex: 1,
      explanation: 'Setelah penyesuaian, akun Persediaan menunjukkan nilai persediaan akhir yang sebenarnya.',
    },
  ];
}

function hppSteps() {
  return [
    {
      id: 'so-hpp-1',
      type: 'numeric',
      topic: 'hpp',
      prompt: 'Hitung Harga Pokok Penjualan (HPP) dari data di atas.',
      answer: 36000000,
      explanation:
        'HPP = 15.000.000 + 45.000.000 + 1.500.000 − 2.000.000 − 1.000.000 − 22.500.000 = Rp36.000.000.',
    },
    {
      id: 'so-hpp-2',
      type: 'numeric',
      topic: 'hpp',
      prompt: 'Hitung pembelian bersih dari data di atas.',
      answer: 43500000,
      explanation: 'Pembelian bersih = 45.000.000 + 1.500.000 − 2.000.000 − 1.000.000 = Rp43.500.000.',
    },
    {
      id: 'so-hpp-3',
      type: 'journal',
      topic: 'hpp',
      title: 'Langkah 3 — Jurnal Gabungan Metode HPP',
      prompt: 'Susun jurnal penyesuaian gabungan metode HPP dari data di atas.',
      expected: {
        debit: [
          { account: 'Harga Pokok Penjualan', amount: 36000000 },
          { account: 'Persediaan Barang Dagangan Akhir', amount: 22500000 },
          { account: 'Retur Pembelian', amount: 2000000 },
          { account: 'Potongan Pembelian', amount: 1000000 },
        ],
        credit: [
          { account: 'Persediaan Barang Dagangan Awal', amount: 15000000 },
          { account: 'Pembelian', amount: 45000000 },
          { account: 'Beban Angkut Pembelian', amount: 1500000 },
        ],
      },
      accounts: ACCOUNTS,
      explanation:
        'Total debit = 36.000.000 + 22.500.000 + 2.000.000 + 1.000.000 = Rp61.500.000. Total kredit = 15.000.000 + 45.000.000 + 1.500.000 = Rp61.500.000.',
    },
    {
      id: 'so-hpp-4',
      type: 'mc',
      topic: 'hpp',
      prompt: 'Akun yang berperan menyeimbangkan jurnal gabungan metode HPP adalah ...',
      options: ['Kas', 'Harga Pokok Penjualan', 'Ikhtisar Laba/Rugi', 'Modal'],
      answerIndex: 1,
      explanation: 'Harga Pokok Penjualan muncul sebagai akun debit penyeimbang pada jurnal gabungan metode HPP.',
    },
  ];
}

export function mount(container, { difficulty = 'hard', onComplete = null, onExit = null } = {}) {
  const startedAt = Date.now();
  let answers = [];
  let steps = [];
  let index = 0;
  let method = 'ikhtisar';

  const root = el('div', { class: 'game game--stock' });
  root.appendChild(
    gameHeader({
      icon: 'hq',
      title: meta.title,
      subtitle: 'Pilih metode penyesuaian persediaan, lalu selesaikan seluruh langkah.',
      onQuit: onExit ? () => onExit() : null,
    })
  );

  const hudHost = el('div', { class: 'game-hud-host' });
  const stage = el('div', { class: 'game-stage' });
  root.append(hudHost, stage);
  container.appendChild(root);

  let refs = null;

  function buildHud() {
    clear(hudHost);
    const hud = el('div', { class: 'game-hud' });
    const progressHud = hudItem('flag', `1 / ${steps.length}`, 'langkah');
    const correctHud = hudItem('check', '0', 'benar');
    const methodHud = hudItem('book', method === 'ikhtisar' ? 'Ikhtisar' : 'HPP', 'metode');
    hud.append(progressHud, correctHud, methodHud);
    hudHost.appendChild(hud);
    hudHost.hidden = false;
    refs = {
      progress: progressHud.querySelector('strong'),
      correct: correctHud.querySelector('strong'),
      update() {
        refs.progress.textContent = `${Math.min(index + 1, steps.length)} / ${steps.length}`;
        refs.correct.textContent = String(answers.filter((a) => a.correct).length);
      },
    };
  }

  function finish() {
    const mistakes = answers.length - answers.filter((a) => a.correct).length;
    if (onComplete) {
      onComplete(
        buildResult(answers, { timeMs: Date.now() - startedAt, meta: { mistakes, method } })
      );
    }
  }

  function showIntro() {
    hudHost.hidden = true;
    clear(stage);
    const intro = el('section', { class: 'game-intro' });
    intro.appendChild(el('h2', { class: 'game-intro__title', text: 'Dua metode, satu tujuan: persediaan akurat.' }));
    intro.appendChild(
      el('p', {
        class: 'game-intro__text',
        text: 'Pilih metode penyesuaian persediaan. Setiap metode punya empat langkah dengan total nilai yang sama.',
      })
    );

    const modes = el('div', { class: 'mode-cards' });
    const ikh = modeCard('Ikhtisar Laba/Rugi', 'Dua jurnal terpisah untuk menutup persediaan awal dan mencatat persediaan akhir.', 'chart', 'ikhtisar', true);
    const hpp = modeCard('Metode HPP', 'Hitung HPP dan pembelian bersih, lalu susun satu jurnal gabungan.', 'book', 'hpp', false);
    modes.append(ikh, hpp);
    intro.appendChild(modes);

    const actions = el('div', { class: 'game-intro__actions' });
    const startBtn = el('button', { class: 'btn btn--primary btn--lg', type: 'button' });
    startBtn.innerHTML = `${iconMarkup('play', 20)} Mulai Stock Opname`;
    startBtn.addEventListener('click', () => {
      const chosen = modes.querySelector('.mode-card.is-selected');
      method = chosen?.dataset.method || 'ikhtisar';
      steps = method === 'ikhtisar' ? ikhtisarSteps() : hppSteps();
      answers = [];
      index = 0;
      buildHud();
      renderStep();
    });
    actions.appendChild(startBtn);
    intro.appendChild(actions);
    stage.appendChild(intro);

    function modeCard(title, text, icon, key, selected) {
      const card = el('button', {
        class: `mode-card ${selected ? 'is-selected' : ''}`,
        type: 'button',
        dataset: { method: key },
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
      return card;
    }
  }

  function dataCard() {
    const box = el('dl', { class: 'case-data case-data--summary' });
    const add = (label, value) => {
      const row = el('div', { class: 'case-data__row' });
      row.appendChild(el('dt', { text: label }));
      row.appendChild(el('dd', { text: value }));
      box.appendChild(row);
    };
    if (method === 'ikhtisar') {
      add('Persediaan awal', formatRupiah(IKHTISAR_DATA.awal));
      add('Persediaan akhir', formatRupiah(IKHTISAR_DATA.akhir));
    } else {
      add('Persediaan awal', formatRupiah(HPP_DATA.awal));
      add('Pembelian', formatRupiah(HPP_DATA.pembelian));
      add('Beban angkut pembelian', formatRupiah(HPP_DATA.angkut));
      add('Retur pembelian', formatRupiah(HPP_DATA.retur));
      add('Potongan pembelian', formatRupiah(HPP_DATA.potongan));
      add('Persediaan akhir', formatRupiah(HPP_DATA.akhir));
    }
    return box;
  }

  function renderStep() {
    if (!refs) return;
    if (index >= steps.length) {
      finish();
      return;
    }
    refs.update();
    clear(stage);
    const step = steps[index];
    const card = el('article', { class: 'question-card question-card--stock' });
    const metaRow = el('div', { class: 'question-card__meta' });
    metaRow.appendChild(el('span', { class: 'chip chip--topic', text: method === 'ikhtisar' ? 'Ikhtisar Laba/Rugi' : 'Metode HPP' }));
    metaRow.appendChild(el('span', { class: 'chip chip--count', text: `Langkah ${index + 1} dari ${steps.length}` }));
    card.appendChild(metaRow);
    if (step.title) card.appendChild(el('h2', { class: 'question-card__title', text: step.title }));
    card.appendChild(el('p', { class: 'question-card__prompt', text: step.prompt }));
    card.appendChild(dataCard());

    const answerArea = el('div', { class: 'question-card__answer' });
    const feedbackArea = el('div', { class: 'question-card__feedback' });
    const actions = el('div', { class: 'question-card__actions' });
    const nextBtn = el('button', { class: 'btn btn--next', type: 'button', hidden: true });
    nextBtn.innerHTML = `${iconMarkup('arrow-right', 18)} ${index + 1 >= steps.length ? 'Lihat Hasil' : 'Langkah Berikutnya'}`;
    nextBtn.addEventListener('click', () => {
      index += 1;
      renderStep();
    });
    actions.appendChild(nextBtn);
    let resolved = false;

    function resolveStep(result, extra = {}) {
      if (resolved) return;
      resolved = true;
      answers.push({
        id: step.id,
        topic: step.topic,
        type: step.type === 'journal' ? 'journal' : step.type === 'numeric' ? 'numeric' : 'multiple-choice',
        correct: result.correct,
        balanced: extra.balanced,
      });
      refs.update();
      const tone = result.correct ? 'is-correct' : 'is-wrong';
      feedbackArea.className = `question-card__feedback game-feedback ${tone}`;
      feedbackArea.innerHTML = `${iconMarkup(result.correct ? 'check' : 'x', 18)} <div><strong>${
        result.correct ? 'Tepat!' : 'Belum tepat'
      }</strong><span class="game-feedback__explain">${result.explanation}</span></div>`;
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
      playSfx(result.correct ? 'correct' : 'wrong');
      announce(result.correct ? 'Langkah benar.' : 'Langkah belum tepat.');
      refs.update();
    }

    if (step.type === 'journal') {
      const builder = createJournalBuilder({ accounts: step.accounts, value: { debit: [], credit: [] } });
      answerArea.appendChild(builder.el);
      const submit = el('button', { class: 'btn btn--primary', type: 'button' });
      submit.innerHTML = `${iconMarkup('check', 18)} Periksa Jurnal`;
      const submitRow = el('div', { class: 'question-card__actions' });
      submitRow.appendChild(submit);
      card.append(answerArea, submitRow, actions, feedbackArea);
      submit.addEventListener('click', () => {
        if (resolved) return;
        const grade = gradeJournal(step.expected, builder.getValue());
        let explanation = step.explanation;
        if (!grade.correct) {
          const correctBox = el('div');
          correctBox.innerHTML = journalTableMarkup(step.expected);
          explanation = `${grade.reason}<br><span class="quiz-feedback__label">Jurnal yang benar:</span>${correctBox.innerHTML}`;
        }
        builder.el.classList.add('is-locked');
        resolveStep({ correct: grade.correct, explanation }, { balanced: grade.balanced });
      });
    } else if (step.type === 'numeric') {
      const row = el('div', { class: 'calc-row' });
      row.appendChild(el('span', { class: 'calc-row__prefix', text: 'Rp' }));
      const input = el('input', {
        class: 'text-input',
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        placeholder: '0',
        'aria-label': 'Jawaban nominal',
      });
      input.addEventListener('blur', () => {
        const v = parseCurrencyInput(input.value);
        input.value = Number.isFinite(v) ? formatNumber(v) : '';
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitNumeric();
        }
      });
      const submit = el('button', { class: 'btn btn--primary', type: 'button' });
      submit.innerHTML = `${iconMarkup('check', 18)} Periksa`;
      function submitNumeric() {
        if (resolved) return;
        const value = parseCurrencyInput(input.value);
        if (!Number.isFinite(value)) {
          shake(row);
          announce('Masukkan nominal terlebih dahulu.');
          return;
        }
        const correct = Math.round(value) === step.answer;
        input.disabled = true;
        submit.disabled = true;
        resolveStep({
          correct,
          explanation: correct ? step.explanation : `Jawaban benar: <strong>${formatRupiah(step.answer)}</strong>. ${step.explanation}`,
        });
      }
      submit.addEventListener('click', submitNumeric);
      row.appendChild(submit);
      answerArea.appendChild(row);
      card.append(answerArea, actions, feedbackArea);
    } else {
      const list = el('div', { class: 'options', role: 'group', 'aria-label': 'Pilihan jawaban' });
      let selected = null;
      const buttons = step.options.map((text, i) => {
        const btn = el('button', { class: 'option', type: 'button' });
        btn.appendChild(el('span', { class: 'option__badge', text: String.fromCharCode(65 + i) }));
        btn.appendChild(el('span', { class: 'option__text', text }));
        btn.addEventListener('click', () => {
          if (resolved) return;
          selected = i;
          buttons.forEach((b, bi) => b.classList.toggle('is-selected', bi === i));
          playSfx('click');
        });
        list.appendChild(btn);
        return btn;
      });
      answerArea.appendChild(list);
      const submit = el('button', { class: 'btn btn--primary', type: 'button' });
      submit.innerHTML = `${iconMarkup('check', 18)} Kunci Jawaban`;
      const submitRow = el('div', { class: 'question-card__actions' });
      submitRow.appendChild(submit);
      submit.addEventListener('click', () => {
        if (resolved) return;
        if (selected === null) {
          shake(list);
          announce('Pilih satu jawaban terlebih dahulu.');
          return;
        }
        const correct = selected === step.answerIndex;
        buttons.forEach((b, bi) => {
          b.disabled = true;
          if (bi === step.answerIndex) b.classList.add('is-correct');
          if (bi === selected && !correct) b.classList.add('is-wrong');
        });
        submit.disabled = true;
        resolveStep({
          correct,
          explanation: correct
            ? step.explanation
            : `Jawaban benar: <strong>${step.options[step.answerIndex]}</strong>. ${step.explanation}`,
        });
      });
      card.append(answerArea, submitRow, actions, feedbackArea);
    }

    stage.appendChild(card);
  }

  showIntro();

  return {
    el: root,
    destroy() {
      root.remove();
    },
  };
}
