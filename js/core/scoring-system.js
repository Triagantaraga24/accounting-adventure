// Centralised grading for every question type. All answer checking lives here.
import { clamp } from '../utils/validators.js';

function lineKey(line) {
  return `${String(line.account || '').trim().toLowerCase()}|${Math.round(Number(line.amount) || 0)}`;
}

function multiset(list) {
  const map = new Map();
  list.forEach((line) => {
    if (!line) return;
    const amount = Math.round(Number(line.amount) || 0);
    if (amount <= 0) return;
    const key = lineKey(line);
    map.set(key, (map.get(key) || 0) + 1);
  });
  return map;
}

function sameMultiset(a, b) {
  if (a.size !== b.size) return false;
  for (const [key, count] of a.entries()) {
    if (b.get(key) !== count) return false;
  }
  return true;
}

export function sumLines(lines) {
  if (!Array.isArray(lines)) return 0;
  return lines.reduce((acc, l) => acc + Math.round(Number(l.amount) || 0), 0);
}

export function gradeJournal(expected, response) {
  const expectedDebit = multiset(expected?.debit || []);
  const expectedCredit = multiset(expected?.credit || []);
  const respDebit = multiset(response?.debit || []);
  const respCredit = multiset(response?.credit || []);

  const hasDebit = respDebit.size > 0;
  const hasCredit = respCredit.size > 0;
  const totalDebit = sumLines(response?.debit);
  const totalCredit = sumLines(response?.credit);
  const balanced = hasDebit && hasCredit && totalDebit === totalCredit && totalDebit > 0;
  const debitMatch = sameMultiset(expectedDebit, respDebit);
  const creditMatch = sameMultiset(expectedCredit, respCredit);
  const correct = balanced && debitMatch && creditMatch;

  let reason = '';
  if (!hasDebit || !hasCredit) reason = 'Jurnal belum lengkap: isi sisi debit dan kredit.';
  else if (!balanced) reason = `Jurnal belum seimbang (debit ${totalDebit} vs kredit ${totalCredit}).`;
  else if (!debitMatch || !creditMatch) reason = 'Akun atau nominal pada jurnal belum tepat.';
  else reason = 'Jurnal sudah tepat dan seimbang!';

  return { correct, balanced, debitMatch, creditMatch, totalDebit, totalCredit, reason };
}

export function gradeAnswer(question, response) {
  if (!question) return { correct: false, reason: 'Soal tidak ditemukan.' };

  if (question.type === 'multiple-choice') {
    const correct = Number(response) === question.answerIndex;
    return {
      correct,
      reason: correct ? 'Jawaban benar.' : 'Jawaban belum tepat.',
    };
  }

  if (question.type === 'numeric') {
    const value = typeof response === 'number' ? response : Number(response);
    const tol = Number(question.tolerance) || 0;
    const correct = Number.isFinite(value) && Math.abs(value - question.answer) <= tol;
    return {
      correct,
      reason: correct ? 'Perhitungan benar.' : 'Nominal belum tepat.',
    };
  }

  if (question.type === 'journal') {
    return gradeJournal(question.journal, response);
  }

  return { correct: false, reason: 'Tipe soal tidak dikenal.' };
}

export function percent(correct, total) {
  if (!total) return 0;
  return clamp(Math.round((correct / total) * 100), 0, 100);
}

export function scoreLabel(score) {
  if (score >= 100) return { text: 'Sempurna!', tone: 'perfect' };
  if (score >= 90) return { text: 'Luar biasa!', tone: 'excellent' };
  if (score >= 70) return { text: 'Bagus!', tone: 'good' };
  if (score >= 50) return { text: 'Cukup.', tone: 'fair' };
  return { text: 'Perlu belajar lagi.', tone: 'poor' };
}
