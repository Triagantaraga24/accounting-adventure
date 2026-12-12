// Reusable journal construction widget.
// Accessible: click an account then press "Tambah" on a side, or drag & drop.
// Amount inputs are plain text (inputmode numeric) so hundreds separators work.
import { el, clear } from '../utils/dom.js';
import { iconMarkup } from './icons.js';
import { parseCurrencyInput, formatRupiah } from '../utils/formatter.js';
import { notify } from './notification.js';
import { playSfx } from '../core/audio-manager.js';

function formatThousands(n) {
  const v = Math.round(Number(n) || 0);
  return v ? v.toLocaleString('id-ID') : '';
}

export function createJournalBuilder({ accounts = [], value = null, onChange = null } = {}) {
  const model = {
    debit: (value?.debit || []).map((l) => ({ account: l.account, amount: Number(l.amount) || 0 })),
    credit: (value?.credit || []).map((l) => ({ account: l.account, amount: Number(l.amount) || 0 })),
  };
  let selectedAccount = null;

  const root = el('div', { class: 'journal-builder' });

  const hint = el('p', { class: 'jb__hint' });
  hint.innerHTML = `${iconMarkup('info', 16)} <span>Pilih akun, lalu tekan tombol <strong>Tambah</strong> pada kolom Debit atau Kredit. Bisa juga dengan seret-lepas (drag &amp; drop).</span>`;
  root.appendChild(hint);

  const pool = el('div', { class: 'jb-pool', role: 'group', 'aria-label': 'Daftar akun tersedia' });
  accounts.forEach((acc) => {
    const btn = el('button', { class: 'jb-account', type: 'button', draggable: 'true', dataset: { account: acc } });
    btn.appendChild(document.createTextNode(acc));
    btn.addEventListener('click', () => selectAccount(acc));
    btn.addEventListener('dragstart', (e) => {
      if (e.dataTransfer) e.dataTransfer.setData('text/plain', acc);
      selectAccount(acc, true);
    });
    pool.appendChild(btn);
  });
  root.appendChild(pool);

  const panels = el('div', { class: 'jb-panels' });
  const debitPanel = buildPanel('debit', 'Debit');
  const creditPanel = buildPanel('credit', 'Kredit');
  panels.append(debitPanel.el, creditPanel.el);
  root.appendChild(panels);

  const balance = el('div', { class: 'jb-balance', role: 'status', 'aria-live': 'polite' });
  root.appendChild(balance);

  function buildPanel(side, label) {
    const panel = el('section', { class: `jb-panel jb-panel--${side}`, 'aria-label': `Kolom ${label}` });
    const head = el('div', { class: 'jb-panel__head' });
    head.appendChild(el('span', { class: 'jb-panel__label', text: label }));
    panel.appendChild(head);

    const lines = el('div', { class: 'jb-lines' });
    panel.appendChild(lines);

    const addBtn = el('button', { class: 'jb-add', type: 'button', 'aria-label': `Tambah akun terpilih ke ${label}` });
    addBtn.innerHTML = `<span class="jb-add__icon">${iconMarkup('chevron-right', 16)}</span> Tambah ke ${label}`;
    addBtn.addEventListener('click', () => addSelected(side));
    panel.appendChild(addBtn);

    const total = el('div', { class: 'jb-panel__total' });
    panel.appendChild(total);

    panel.addEventListener('dragover', (e) => {
      e.preventDefault();
      panel.classList.add('is-drag');
    });
    panel.addEventListener('dragleave', () => panel.classList.remove('is-drag'));
    panel.addEventListener('drop', (e) => {
      e.preventDefault();
      panel.classList.remove('is-drag');
      const acc = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || selectedAccount;
      if (acc) addLine(side, acc);
    });

    return { el: panel, lines, total, addBtn };
  }

  function selectAccount(acc, silent = false) {
    selectedAccount = selectedAccount === acc ? null : acc;
    Array.from(root.querySelectorAll('.jb-account')).forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.account === selectedAccount);
      b.setAttribute('aria-pressed', b.dataset.account === selectedAccount ? 'true' : 'false');
    });
    root.classList.toggle('has-selection', !!selectedAccount);
    if (!silent) playSfx('click');
  }

  function addSelected(side) {
    if (!selectedAccount) {
      notify('Pilih salah satu akun terlebih dahulu.', { type: 'warning', duration: 2200 });
      return;
    }
    addLine(side, selectedAccount);
  }

  function addLine(side, account) {
    model[side].push({ account, amount: 0 });
    playSfx('flip');
    renderLines(side);
    updateTotals();
    emitChange();
    const inputs = panels.querySelectorAll(`.jb-panel--${side} .jb-amount`);
    const last = inputs[inputs.length - 1];
    if (last) last.focus();
  }

  function removeLine(side, index) {
    model[side].splice(index, 1);
    renderLines(side);
    updateTotals();
    emitChange();
    playSfx('click');
  }

  function renderLines(side) {
    const panel = side === 'debit' ? debitPanel : creditPanel;
    clear(panel.lines);
    if (!model[side].length) {
      panel.lines.appendChild(el('p', { class: 'jb-empty', text: 'Belum ada akun di sisi ini.' }));
      return;
    }
    model[side].forEach((line, index) => {
      const row = el('div', { class: 'jb-line' });
      row.appendChild(el('span', { class: 'jb-line__name', text: line.account }));

      const amountWrap = el('label', { class: 'jb-amount-wrap' });
      amountWrap.appendChild(el('span', { class: 'jb-currency', text: 'Rp' }));
      const input = el('input', {
        class: 'jb-amount',
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        value: formatThousands(line.amount),
        'aria-label': `Nominal ${line.account} ${side === 'debit' ? 'debit' : 'kredit'}`,
      });
      input.addEventListener('input', () => {
        line.amount = parseCurrencyInput(input.value) || 0;
        updateTotals();
        emitChange();
      });
      input.addEventListener('focus', () => {
        if (line.amount === 0) input.value = '';
      });
      input.addEventListener('blur', () => {
        input.value = formatThousands(line.amount);
        input.value = input.value ? input.value : '0';
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          input.blur();
        }
      });
      amountWrap.appendChild(input);
      row.appendChild(amountWrap);

      const rm = el('button', { class: 'icon-btn jb-remove', type: 'button', 'aria-label': `Hapus ${line.account} dari ${side}` });
      rm.innerHTML = iconMarkup('x', 16);
      rm.addEventListener('click', () => removeLine(side, index));
      row.appendChild(rm);

      panel.lines.appendChild(row);
    });
  }

  function getTotals() {
    const sum = (arr) => arr.reduce((a, l) => a + (Number(l.amount) || 0), 0);
    return { debit: sum(model.debit), credit: sum(model.credit) };
  }

  function updateTotals() {
    const t = getTotals();
    debitPanel.total.textContent = `Total Debit: ${formatRupiah(t.debit)}`;
    creditPanel.total.textContent = `Total Kredit: ${formatRupiah(t.credit)}`;
    const balanced = t.debit > 0 && t.debit === t.credit;
    balance.className = `jb-balance ${balanced ? 'is-balanced' : ''}`;
    balance.innerHTML = balanced
      ? `${iconMarkup('check', 16)} <span>Jurnal seimbang: ${formatRupiah(t.debit)}</span>`
      : `${iconMarkup('warning', 16)} <span>Debit ${formatRupiah(t.debit)} · Kredit ${formatRupiah(t.credit)}${t.debit !== t.credit ? ' (belum seimbang)' : ''}</span>`;
  }

  function emitChange() {
    if (onChange) onChange(getValue());
  }

  function getValue() {
    return {
      debit: model.debit.map((l) => ({ account: l.account, amount: Number(l.amount) || 0 })),
      credit: model.credit.map((l) => ({ account: l.account, amount: Number(l.amount) || 0 })),
    };
  }

  function setValue(v) {
    model.debit = (v?.debit || []).map((l) => ({ account: l.account, amount: Number(l.amount) || 0 }));
    model.credit = (v?.credit || []).map((l) => ({ account: l.account, amount: Number(l.amount) || 0 }));
    renderLines('debit');
    renderLines('credit');
    updateTotals();
    emitChange();
  }

  function reset() {
    setValue({ debit: [], credit: [] });
    selectedAccount = null;
    Array.from(root.querySelectorAll('.jb-account')).forEach((b) => {
      b.classList.remove('is-selected');
      b.setAttribute('aria-pressed', 'false');
    });
    root.classList.remove('has-selection');
  }

  renderLines('debit');
  renderLines('credit');
  updateTotals();

  return { el: root, getValue, setValue, reset, getTotals };
}
