// Read-only journal table renderer used in feedback, learning center and results.
import { el } from '../utils/dom.js';
import { formatNumber } from '../utils/formatter.js';

export function journalTableMarkup(journal, { title = '' } = {}) {
  const debit = journal?.debit || [];
  const credit = journal?.credit || [];
  const rows = [];
  debit.forEach((line) => {
    rows.push(
      `<div class="jv-row"><span class="jv-account">${escape(line.account)}</span><span class="jv-amount">${line.amount ? formatNumber(line.amount) : ''}</span><span class="jv-amount"></span></div>`
    );
  });
  credit.forEach((line) => {
    rows.push(
      `<div class="jv-row"><span class="jv-account jv-indent">${escape(line.account)}</span><span class="jv-amount"></span><span class="jv-amount">${line.amount ? formatNumber(line.amount) : ''}</span></div>`
    );
  });
  return `<div class="journal-view">
    ${title ? `<div class="journal-view__title">${escape(title)}</div>` : ''}
    <div class="jv-grid">
      <div class="jv-head jv-account">Akun</div>
      <div class="jv-head jv-amount">Debit (Rp)</div>
      <div class="jv-head jv-amount">Kredit (Rp)</div>
      ${rows.join('')}
    </div>
  </div>`;
}

function escape(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function journalTable(journal, opts = {}) {
  const wrap = el('div');
  wrap.innerHTML = journalTableMarkup(journal, opts);
  return wrap.firstElementChild;
}
