// Depreciation Tycoon — compute annual/partial depreciation and journalise each asset.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { gameHeader, hudItem, buildResult, shake } from './game-utils.js';
import { formatRupiah, parseCurrencyInput } from '../utils/formatter.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

export const meta = {
  id: 'depreciation-tycoon',
  title: 'Depreciation Tycoon',
  icon: 'tower',
  description: 'Kelola aset perusahaan: hitung beban penyusutan dan susun jurnalnya.',
  topics: ['penyusutan'],
};

const FULL_SET = [
  {
    id: 'dep-peralatan',
    name: 'Peralatan Kantor',
    icon: 'tool',
    value: 20000000,
    rate: 10,
    months: 12,
    debitAccount: 'Beban Penyusutan Peralatan',
    creditAccount: 'Akumulasi Penyusutan Peralatan',
  },
  {
    id: 'dep-kendaraan',
    name: 'Kendaraan Operasional',
    icon: 'truck',
    value: 150000000,
    rate: 8,
    months: 12,
    debitAccount: 'Beban Penyusutan Kendaraan',
    creditAccount: 'Akumulasi Penyusutan Kendaraan',
  },
  {
    id: 'dep-mesin',
    name: 'Mesin Produksi',
    icon: 'gear',
    value: 80000000,
    rate: 12.5,
    months: 12,
    debitAccount: 'Beban Penyusutan Mesin',
    creditAccount: 'Akumulasi Penyusutan Mesin',
  },
];

const HARD_SET = [
  {
    id: 'dep-peralatan-hard',
    name: 'Peralatan Kantor (beli 1 Oktober)',
    icon: 'tool',
    value: 30000000,
    rate: 12,
    months: 3,
    debitAccount: 'Beban Penyusutan Peralatan',
    creditAccount: 'Akumulasi Penyusutan Peralatan',
  },
  {
    id: 'dep-kendaraan-hard',
    name: 'Kendaraan Operasional',
    icon: 'truck',
    value: 150000000,
    rate: 8,
    months: 12,
    debitAccount: 'Beban Penyusutan Kendaraan',
    creditAccount: 'Akumulasi Penyusutan Kendaraan',
  },
  {
    id: 'dep-mesin-hard',
    name: 'Mesin Produksi',
    icon: 'gear',
    value: 96000000,
    rate: 12.5,
    months: 12,
    debitAccount: 'Beban Penyusutan Mesin',
    creditAccount: 'Akumulasi Penyusutan Mesin',
  },
];

const DEBIT_OPTIONS = [
  'Beban Penyusutan Peralatan',
  'Beban Penyusutan Kendaraan',
  'Beban Penyusutan Mesin',
  'Beban Perlengkapan',
  'Kas',
];

const CREDIT_OPTIONS = [
  'Akumulasi Penyusutan Peralatan',
  'Akumulasi Penyusutan Kendaraan',
  'Akumulasi Penyusutan Mesin',
  'Peralatan',
  'Kendaraan',
  'Mesin',
];

export function mount(container, { difficulty = 'medium', onComplete = null, onExit = null } = {}) {
  const startedAt = Date.now();
  const assets = difficulty === 'hard' ? HARD_SET : FULL_SET;
  const answers = [];
  let index = 0;

  const root = el('div', { class: 'game game--depreciation' });
  root.appendChild(
    gameHeader({
      icon: 'tower',
      title: meta.title,
      subtitle: 'Setiap aset menua. Hitung beban penyusutan lalu pilih akun jurnal yang tepat.',
      onQuit: onExit ? () => onExit() : null,
    })
  );

  const hud = el('div', { class: 'game-hud' });
  const hudProgress = hudItem('building', `1 / ${assets.length}`, 'aset');
  const hudCorrect = hudItem('check', '0', 'benar');
  hud.append(hudProgress, hudCorrect);
  root.appendChild(hud);

  const stage = el('div', { class: 'game-stage' });
  root.appendChild(stage);
  container.appendChild(root);

  function updateHud() {
    hudProgress.querySelector('strong').textContent = `${Math.min(index + 1, assets.length)} / ${assets.length}`;
    hudCorrect.querySelector('strong').textContent = String(answers.filter((a) => a.correct).length);
  }

  function finish() {
    const mistakes = answers.length - answers.filter((a) => a.correct).length;
    if (onComplete) onComplete(buildResult(answers, { timeMs: Date.now() - startedAt, meta: { mistakes } }));
  }

  function feedbackRow(correct, text) {
    const row = el('div', { class: `dep-feedback ${correct ? 'is-correct' : 'is-wrong'}` });
    row.innerHTML = `${iconMarkup(correct ? 'check' : 'x', 16)} <span>${text}</span>`;
    return row;
  }

  function renderAsset() {
    if (index >= assets.length) {
      finish();
      return;
    }
    updateHud();
    clear(stage);
    const asset = assets[index];
    const expected = Math.round((asset.value * (asset.rate / 100) * asset.months) / 12);

    const card = el('section', { class: 'asset-card' });
    const head = el('div', { class: 'asset-card__head' });
    const ic = el('span', { class: 'asset-card__icon' });
    ic.innerHTML = iconMarkup(asset.icon || 'building', 26);
    head.appendChild(ic);
    const headText = el('div');
    headText.appendChild(el('h2', { class: 'asset-card__title', text: asset.name }));
    headText.appendChild(el('p', { class: 'asset-card__sub', text: `Penyusutan ${asset.months} bulan` }));
    head.appendChild(headText);
    card.appendChild(head);

    const stats = el('div', { class: 'asset-stats' });
    stats.appendChild(assetStat('Nilai perolehan', formatRupiah(asset.value)));
    stats.appendChild(assetStat('Tarif per tahun', `${asset.rate}%`));
    stats.appendChild(assetStat('Periode', `${asset.months} bulan`));
    card.appendChild(stats);

    const barWrap = el('div', { class: 'asset-bar' });
    const bar = el('div', { class: 'asset-bar__fill' });
    bar.style.width = '100%';
    barWrap.appendChild(bar);
    const barLabel = el('p', { class: 'asset-bar__label', text: 'Nilai buku saat ini: 100% dari harga perolehan.' });
    card.appendChild(barWrap);
    card.appendChild(barLabel);

    const task = el('div', { class: 'case-task' });
    task.appendChild(el('h3', { class: 'case-task__title', text: '1. Hitung beban penyusutan.' }));
    const calcRow = el('div', { class: 'calc-row' });
    calcRow.appendChild(el('span', { class: 'calc-row__prefix', text: 'Rp' }));
    const amountInput = el('input', {
      class: 'text-input',
      type: 'text',
      inputmode: 'numeric',
      autocomplete: 'off',
      placeholder: '0',
      'aria-label': 'Beban penyusutan',
    });
    amountInput.addEventListener('blur', () => {
      const v = parseCurrencyInput(amountInput.value);
      amountInput.value = Number.isFinite(v) ? v.toLocaleString('id-ID') : '';
    });
    calcRow.appendChild(amountInput);
    task.appendChild(calcRow);

    task.appendChild(el('h3', { class: 'case-task__title', text: '2. Pilih akun debit dan kredit.' }));
    const accountGrid = el('div', { class: 'account-grid' });
    const debitSelect = buildSelect('Akun Debit', DEBIT_OPTIONS);
    const creditSelect = buildSelect('Akun Kredit', CREDIT_OPTIONS);
    accountGrid.append(debitSelect.wrap, creditSelect.wrap);
    task.appendChild(accountGrid);

    const feedbackArea = el('div', { class: 'case-task__feedback' });
    const actions = el('div', { class: 'case-task__actions' });
    const submitBtn = el('button', { class: 'btn btn--primary', type: 'button' });
    submitBtn.innerHTML = `${iconMarkup('check', 18)} Catat Penyusutan`;
    const nextBtn = el('button', { class: 'btn btn--next', type: 'button', hidden: true });
    nextBtn.innerHTML = `${iconMarkup('arrow-right', 18)} ${index + 1 >= assets.length ? 'Selesai' : 'Aset Berikutnya'}`;
    nextBtn.addEventListener('click', () => {
      index += 1;
      renderAsset();
    });
    actions.append(submitBtn, nextBtn);
    task.append(feedbackArea, actions);
    card.appendChild(task);

    let answered = false;
    submitBtn.addEventListener('click', () => {
      if (answered) return;
      const amount = parseCurrencyInput(amountInput.value);
      if (!Number.isFinite(amount)) {
        shake(calcRow);
        announce('Masukkan nilai beban penyusutan terlebih dahulu.');
        return;
      }
      if (!debitSelect.value() || !creditSelect.value()) {
        shake(accountGrid);
        announce('Pilih akun debit dan kredit terlebih dahulu.');
        return;
      }
      answered = true;
      const correctAmount = Math.round(amount) === expected;
      const correctAccounts =
        debitSelect.value() === asset.debitAccount && creditSelect.value() === asset.creditAccount;
      answers.push({ id: `${asset.id}-amount`, topic: 'penyusutan', type: 'numeric', correct: correctAmount });
      answers.push({
        id: `${asset.id}-accounts`,
        topic: 'penyusutan',
        type: 'journal',
        correct: correctAccounts,
        balanced: correctAccounts,
      });

      amountInput.disabled = true;
      debitSelect.setDisabled(true);
      creditSelect.setDisabled(true);
      submitBtn.disabled = true;
      playSfx(correctAmount && correctAccounts ? 'correct' : 'wrong');
      announce(correctAmount ? 'Perhitungan benar.' : 'Perhitungan belum tepat.');

      const remainingRatio = Math.max(0, (asset.value - expected) / asset.value);
      bar.style.width = `${Math.round(remainingRatio * 100)}%`;
      bar.classList.add(remainingRatio < 0.5 ? 'is-low' : 'is-mid');
      barLabel.textContent = `Nilai buku setelah penyesuaian: ${formatRupiah(asset.value - expected)} (${Math.round(
        remainingRatio * 100
      )}% dari harga perolehan).`;

      clear(feedbackArea);
      feedbackArea.appendChild(
        feedbackRow(
          correctAmount,
          correctAmount
            ? `Beban penyusutan tepat: <strong>${formatRupiah(expected)}</strong>.`
            : `Beban penyusutan belum tepat. Seharusnya <strong>${formatRupiah(expected)}</strong> (${formatRupiah(
                asset.value
              )} × ${asset.rate}% × ${asset.months}/12).`
        )
      );
      feedbackArea.appendChild(
        feedbackRow(
          correctAccounts,
          correctAccounts
            ? 'Akun jurnal tepat: Debit Beban Penyusutan, Kredit Akumulasi Penyusutan.'
            : `Akun belum tepat. Seharusnya: Debit <strong>${asset.debitAccount}</strong>, Kredit <strong>${asset.creditAccount}</strong>.`
        )
      );
      nextBtn.hidden = false;
      nextBtn.focus({ preventScroll: true });
      updateHud();
    });

    stage.appendChild(card);
  }

  function assetStat(label, value) {
    const item = el('div', { class: 'asset-stat' });
    item.appendChild(el('small', { text: label }));
    item.appendChild(el('strong', { text: value }));
    return item;
  }

  function buildSelect(label, options) {
    const wrap = el('label', { class: 'select-field' });
    wrap.appendChild(el('span', { class: 'select-field__label', text: label }));
    const select = el('select', { class: 'select-field__input', 'aria-label': label });
    select.appendChild(el('option', { value: '', text: '— Pilih akun —' }));
    options.forEach((opt) => select.appendChild(el('option', { value: opt, text: opt })));
    wrap.appendChild(select);
    return {
      wrap,
      value: () => select.value,
      setDisabled: (v) => {
        select.disabled = v;
      },
    };
  }

  renderAsset();

  return {
    el: root,
    destroy() {
      root.remove();
    },
  };
}
