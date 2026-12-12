// Accounting Detective — reveal evidence, spot the wrong account, choose the correct journal.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { gameHeader, hudItem, buildResult, createEvidenceDeck, shake } from './game-utils.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

export const meta = {
  id: 'accounting-detective',
  title: 'Accounting Detective',
  icon: 'magnifier',
  description: 'Periksa berkas, temukan akun yang salah, lalu tentukan jurnal koreksi yang benar.',
  topics: ['koreksi'],
};

const CASES = [
  {
    id: 'det-1',
    title: 'Berkas #001 — Beban Peralatan Misterius',
    desc: 'Vera menemukan jurnal yang terasa janggal. Buka berkas dan temukan akun yang salah.',
    clues: [
      { icon: 'note', label: 'Dokumen Transaksi', text: 'Perusahaan memakai perlengkapan kantor senilai Rp1.200.000 selama periode berjalan.' },
      { icon: 'book', label: 'Jurnal Tercatat', text: 'Debit Beban Peralatan Rp1.200.000 / Kredit Peralatan Rp1.200.000.' },
      { icon: 'file', label: 'Neraca Saldo', text: 'Akun Perlengkapan bersaldo Rp2.000.000 sebelum penyesuaian.' },
    ],
    step1: {
      prompt: 'Akun mana yang salah dicatat pada jurnal tersebut?',
      options: [
        'Beban Peralatan — seharusnya Beban Perlengkapan',
        'Peralatan — seharusnya Kas',
        'Perlengkapan — seharusnya Beban Perlengkapan',
        'Tidak ada akun yang salah',
      ],
      answerIndex: 0,
    },
    step2: {
      prompt: 'Jurnal yang seharusnya dibuat adalah ...',
      options: [
        'Debit Beban Perlengkapan Rp1.200.000 / Kredit Perlengkapan Rp1.200.000',
        'Debit Perlengkapan Rp1.200.000 / Kredit Beban Perlengkapan Rp1.200.000',
        'Debit Beban Peralatan Rp1.200.000 / Kredit Peralatan Rp1.200.000',
      ],
      answerIndex: 0,
    },
    explanation:
      'Transaksi tersebut adalah pemakaian perlengkapan, bukan peralatan. Jurnal benar: Debit Beban Perlengkapan, Kredit Perlengkapan.',
  },
  {
    id: 'det-2',
    title: 'Berkas #002 — Iklan yang Terlalu Cepat',
    desc: 'Pembayaran iklan untuk setahun penuh langsung diakui sebagai beban. Periksa berkasnya.',
    clues: [
      { icon: 'note', label: 'Dokumen Transaksi', text: 'Iklan Rp3.000.000 dibayar 1 Desember 2026 untuk 12 bulan (sampai November 2027).' },
      { icon: 'book', label: 'Jurnal Tercatat', text: 'Debit Beban Iklan Rp3.000.000 / Kredit Kas Rp3.000.000.' },
      { icon: 'search', label: 'Catatan Vera', text: 'Baru 1 bulan manfaat terpakai. 11 bulan berikutnya masih menjadi hak perusahaan.' },
    ],
    step1: {
      prompt: 'Akun mana yang perlu dibetulkan?',
      options: [
        'Beban Iklan — seharusnya Iklan Dibayar di Muka',
        'Kas — seharusnya Utang Iklan',
        'Iklan Dibayar di Muka — seharusnya Beban Iklan',
        'Tidak ada yang salah',
      ],
      answerIndex: 0,
    },
    step2: {
      prompt: 'Pencatatan awal yang benar seharusnya ...',
      options: [
        'Debit Beban Iklan Rp3.000.000 / Kredit Kas Rp3.000.000',
        'Debit Iklan Dibayar di Muka Rp3.000.000 / Kredit Kas Rp3.000.000',
        'Debit Kas Rp3.000.000 / Kredit Iklan Dibayar di Muka Rp3.000.000',
      ],
      answerIndex: 1,
    },
    explanation:
      'Karena manfaatnya belum dinikmati, pembayaran iklan untuk masa depan dicatat sebagai aset Iklan Dibayar di Muka, bukan beban.',
  },
  {
    id: 'det-3',
    title: 'Berkas #003 — Sewa Tahun Depan',
    desc: 'Sewa setahun penuh untuk periode mendatang sudah diakui sebagai beban. Temukan kekeliruannya.',
    clues: [
      { icon: 'note', label: 'Dokumen Transaksi', text: 'Sewa Rp12.000.000 dibayar 1 Januari 2026 untuk periode Januari–Desember 2027.' },
      { icon: 'book', label: 'Jurnal Tercatat', text: 'Debit Beban Sewa Rp12.000.000 / Kredit Kas Rp12.000.000.' },
      { icon: 'search', label: 'Catatan Vera', text: 'Sewa tersebut untuk tahun depan, belum ada manfaat yang dinikmati tahun ini.' },
    ],
    step1: {
      prompt: 'Akun beban yang keliru adalah ...',
      options: [
        'Beban Sewa — seharusnya Sewa Dibayar di Muka',
        'Kas — seharusnya Utang Sewa',
        'Sewa Dibayar di Muka — seharusnya Beban Sewa',
        'Tidak ada yang salah',
      ],
      answerIndex: 0,
    },
    step2: {
      prompt: 'Jurnal yang benar untuk pembayaran tersebut adalah ...',
      options: [
        'Debit Beban Sewa Rp12.000.000 / Kredit Kas Rp12.000.000',
        'Debit Sewa Dibayar di Muka Rp12.000.000 / Kredit Kas Rp12.000.000',
        'Debit Kas Rp12.000.000 / Kredit Sewa Dibayar di Muka Rp12.000.000',
      ],
      answerIndex: 1,
    },
    explanation:
      'Sewa untuk periode mendatang adalah aset. Jurnal benar: Debit Sewa Dibayar di Muka, Kredit Kas.',
  },
  {
    id: 'det-4',
    title: 'Berkas #004 — Utang yang Jadi Beban',
    desc: 'Pembayaran utang usaha malah dicatat sebagai beban usaha. Vera curiga ada kesalahan akun.',
    clues: [
      { icon: 'note', label: 'Dokumen Transaksi', text: 'Perusahaan melunasi utang usaha Rp2.000.000 secara tunai.' },
      { icon: 'book', label: 'Jurnal Tercatat', text: 'Debit Beban Usaha Rp2.000.000 / Kredit Kas Rp2.000.000.' },
      { icon: 'file', label: 'Buku Besar', text: 'Saldo Utang Usaha masih tercatat Rp2.000.000 padahal sudah dibayar.' },
    ],
    step1: {
      prompt: 'Akun yang salah digunakan adalah ...',
      options: [
        'Beban Usaha — seharusnya Utang Usaha',
        'Kas — seharusnya Piutang Usaha',
        'Utang Usaha — seharusnya Beban Usaha',
        'Tidak ada yang salah',
      ],
      answerIndex: 0,
    },
    step2: {
      prompt: 'Jurnal yang benar adalah ...',
      options: [
        'Debit Beban Usaha Rp2.000.000 / Kredit Kas Rp2.000.000',
        'Debit Utang Usaha Rp2.000.000 / Kredit Kas Rp2.000.000',
        'Debit Kas Rp2.000.000 / Kredit Utang Usaha Rp2.000.000',
      ],
      answerIndex: 1,
    },
    explanation: 'Melunasi utang mengurangi liabilitas: Debit Utang Usaha, Kredit Kas. Beban tidak terlibat.',
  },
];

export function mount(container, { difficulty = 'medium', onComplete = null, onExit = null } = {}) {
  const startedAt = Date.now();
  const cases = difficulty === 'hard' ? CASES : CASES.slice(0, 3);
  const answers = [];
  let index = 0;

  const root = el('div', { class: 'game game--detective' });
  root.appendChild(
    gameHeader({
      icon: 'magnifier',
      title: meta.title,
      subtitle: 'Buka semua bukti, identifikasi kesalahan, lalu pilih jurnal yang benar.',
      onQuit: onExit ? () => onExit() : null,
    })
  );

  const hud = el('div', { class: 'game-hud' });
  const hudProgress = hudItem('folder', `1 / ${cases.length}`, 'berkas');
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
    if (onComplete) onComplete(buildResult(answers, { timeMs: Date.now() - startedAt, meta: { mistakes } }));
  }

  function mcBlock(step, onResolve) {
    const wrap = el('div', { class: 'case-task' });
    wrap.appendChild(el('h3', { class: 'case-task__title', text: step.prompt }));
    const list = el('div', { class: 'options', role: 'group', 'aria-label': step.prompt });
    let selected = null;
    const buttons = step.options.map((text, i) => {
      const btn = el('button', { class: 'option', type: 'button' });
      btn.appendChild(el('span', { class: 'option__badge', text: String.fromCharCode(65 + i) }));
      btn.appendChild(el('span', { class: 'option__text', text }));
      btn.addEventListener('click', () => {
        selected = i;
        buttons.forEach((b, bi) => b.classList.toggle('is-selected', bi === i));
        playSfx('click');
      });
      list.appendChild(btn);
      return btn;
    });
    wrap.appendChild(list);
    const feedback = el('div', { class: 'case-task__feedback' });
    const actions = el('div', { class: 'case-task__actions' });
    const submit = el('button', { class: 'btn btn--primary', type: 'button' });
    submit.innerHTML = `${iconMarkup('check', 18)} Kunci Jawaban`;
    actions.appendChild(submit);
    wrap.append(actions, feedback);

    let answered = false;
    submit.addEventListener('click', () => {
      if (answered) return;
      if (selected === null) {
        shake(list);
        announce('Pilih satu jawaban terlebih dahulu.');
        return;
      }
      answered = true;
      const correct = selected === step.answerIndex;
      buttons.forEach((b, bi) => {
        b.disabled = true;
        if (bi === step.answerIndex) b.classList.add('is-correct');
        if (bi === selected && !correct) b.classList.add('is-wrong');
      });
      submit.disabled = true;
      playSfx(correct ? 'correct' : 'wrong');
      feedback.innerHTML = `${iconMarkup(correct ? 'check' : 'x', 16)} <span>${
        correct ? 'Tepat! Petunjuk cocok.' : `Belum tepat. Jawaban benar: <strong>${step.options[step.answerIndex]}</strong>.`
      }</span>`;
      feedback.className = `case-task__feedback game-feedback ${correct ? 'is-correct' : 'is-wrong'}`;
      wrap.classList.add(isCorrectDone(correct));
      onResolve({ correct, selected, buttons });
    });
    return wrap;
  }

  function isCorrectDone(correct) {
    return correct ? 'is-resolved' : 'is-resolved-wrong';
  }

  function renderCase() {
    if (index >= cases.length) {
      finish();
      return;
    }
    updateHud();
    clear(stage);
    const data = cases[index];

    const card = el('section', { class: 'case-file' });
    card.appendChild(el('h2', { class: 'case-file__title', text: data.title }));
    card.appendChild(el('p', { class: 'case-file__desc', text: data.desc }));
    const note = el('p', { class: 'case-file__note', text: 'Buka ketiga bukti untuk membuka langkah investigasi.' });
    card.appendChild(note);

    const step1Host = el('div', { hidden: true });
    const step2Host = el('div', { hidden: true });
    const explanationBox = el('div', { class: 'case-file__explain', hidden: true });
    const nextBtn = el('button', { class: 'btn btn--next', type: 'button', hidden: true });
    nextBtn.innerHTML = `${iconMarkup('arrow-right', 18)} ${index + 1 >= cases.length ? 'Selesai' : 'Berkas Berikutnya'}`;
    nextBtn.addEventListener('click', () => {
      index += 1;
      renderCase();
    });

    const deck = createEvidenceDeck(data.clues, {
      onAllOpened: () => {
        note.textContent = 'Bukti lengkap. Sekarang identifikasi kesalahannya.';
        note.classList.add('is-ready');
        step1Host.hidden = false;
      },
    });
    card.appendChild(deck.el);
    const tools = el('div', { class: 'case-file__tools' });
    tools.appendChild(deck.openAll);
    card.appendChild(tools);

    // Step 1
    const step1 = mcBlock(data.step1, ({ correct, buttons }) => {
      answers.push({ id: `${data.id}-wrong`, topic: 'koreksi', type: 'multiple-choice', correct });
      updateHud();
      step2Host.hidden = false;
      step2Host.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      void buttons;
    });
    step1Host.appendChild(step1);

    // Step 2
    const step2 = mcBlock(data.step2, ({ correct }) => {
      answers.push({ id: `${data.id}-journal`, topic: 'koreksi', type: 'multiple-choice', correct });
      updateHud();
      explanationBox.hidden = false;
      explanationBox.textContent = data.explanation;
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
    });
    step2Host.appendChild(step2);

    card.append(step1Host, step2Host, explanationBox, nextBtn);
    stage.appendChild(card);
  }

  renderCase();

  return {
    el: root,
    destroy() {
      root.remove();
    },
  };
}
