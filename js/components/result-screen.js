// Post-game result screen: score, rewards, achievements and a review.
import { el } from '../utils/dom.js';
import { iconMarkup } from './icons.js';
import { scoreLabel } from '../core/scoring-system.js';
import { getQuestion } from '../data/questions.js';
import { journalTableMarkup } from './journal-view.js';
import { confettiBurst, rewardSummaryMarkup } from './reward-animation.js';
import { getLevelInfo } from '../core/progression-system.js';
import { formatRupiah } from '../utils/formatter.js';
import { getReward } from '../data/rewards.js';

function formatTime(ms) {
  const total = Math.round((ms || 0) / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function createResultScreen({ summary, context = {}, answers = [], onRetry = null, onContinue = null, onExit = null } = {}) {
  const passed = context.passed != null ? context.passed : summary.score >= (context.threshold || 70);
  const label = scoreLabel(summary.score);
  const root = el('div', { class: 'result-screen' });

  const card = el('div', { class: `result-card ${passed ? 'is-pass' : 'is-fail'}` });
  const banner = el('div', { class: 'result-card__banner' });
  banner.innerHTML = `${iconMarkup(passed ? 'trophy' : 'refresh', 18)} <span>${passed ? 'Misi Selesai!' : 'Belum Lulus, Coba Lagi'}</span>`;
  card.appendChild(banner);

  const top = el('div', { class: 'result-card__top' });
  const ring = el('div', { class: `score-ring score-ring--${label.tone}`, role: 'img', 'aria-label': `Skor ${summary.score} dari 100` });
  ring.innerHTML = `<svg viewBox="0 0 120 120"><circle class="score-ring__bg" cx="60" cy="60" r="52"/><circle class="score-ring__fg" cx="60" cy="60" r="52" style="stroke-dasharray:${(summary.score / 100) * 326.7} 326.7"/></svg><span class="score-ring__num">${summary.score}</span>`;
  top.appendChild(ring);

  const info = el('div', { class: 'result-card__info' });
  info.appendChild(el('h2', { class: 'result-card__title', text: context.title || 'Hasil Permainan' }));
  info.appendChild(el('p', { class: 'result-card__label', text: label.text }));
  const stats = el('div', { class: 'result-stats' });
  stats.appendChild(statItem('check', `${summary.correct}/${summary.total}`, 'benar'));
  stats.appendChild(statItem('target', `${summary.total ? Math.round((summary.correct / summary.total) * 100) : 0}%`, 'akurasi'));
  stats.appendChild(statItem('clock', formatTime(context.timeMs), 'waktu'));
  if (summary.bestScore != null) stats.appendChild(statItem('star', String(summary.bestScore), 'skor terbaik'));
  info.appendChild(stats);
  top.appendChild(info);
  card.appendChild(top);

  const rewards = rewardSummaryMarkup({ xp: summary.xpEarned, coins: summary.coinsEarned });
  if (rewards.childElementCount) {
    const rewardBox = el('div', { class: 'result-rewards' });
    rewardBox.appendChild(el('span', { class: 'result-rewards__label', text: 'Hadiah' }));
    rewardBox.appendChild(rewards);
    if (summary.xpEarned === 0) rewardBox.appendChild(el('span', { class: 'result-rewards__note', text: 'XP tambahan hanya diberikan saat kamu meningkat dari rekor sebelumnya.' }));
    card.appendChild(rewardBox);
  }

  if (summary.leveledUp) {
    const lvl = getLevelInfo(summary.levelInfo?.minXp ?? undefined);
    const lvlBox = el('div', { class: 'result-levelup' });
    lvlBox.innerHTML = `${iconMarkup('sparkle', 18)} <span>Naik ke <strong>Level ${summary.levelInfo?.level ?? ''}</strong> — ${summary.levelInfo?.title || ''}</span>`;
    card.appendChild(lvlBox);
  }

  if (summary.newAchievements?.length) {
    const achBox = el('div', { class: 'result-achievements' });
    achBox.appendChild(el('h3', { text: 'Achievement Terbuka' }));
    summary.newAchievements.forEach((a) => {
      const row = el('div', { class: 'result-achievement' });
      const ic = el('span', { class: 'result-achievement__icon' });
      ic.innerHTML = iconMarkup(a.icon || 'trophy', 20);
      row.appendChild(ic);
      const txt = el('div');
      txt.appendChild(el('strong', { text: a.name }));
      txt.appendChild(el('small', { text: a.description }));
      row.appendChild(txt);
      achBox.appendChild(row);
    });
    card.appendChild(achBox);
  }

  if (summary.completedChapters?.length) {
    summary.completedChapters.forEach((ch) => {
      const box = el('div', { class: 'result-chapter' });
      box.innerHTML = `${iconMarkup('flag', 18)} <span>Chapter selesai: <strong>${escapeHtml(ch.location)}</strong>${ch.reward?.item ? ' — badge didapat!' : ''}</span>`;
      card.appendChild(box);
    });
  }

  if (summary.unlockedChapters?.length) {
    summary.unlockedChapters.forEach((ch) => {
      const box = el('div', { class: 'result-unlock' });
      box.innerHTML = `${iconMarkup('lock', 18)} <span>Lokasi baru terbuka: <strong>${escapeHtml(ch.location)}</strong></span>`;
      card.appendChild(box);
    });
  }

  // Review section
  const reviewable = answers.filter((a) => a.id && getQuestion(a.id));
  if (reviewable.length) {
    const details = el('details', { class: 'result-review' });
    const summaryEl = el('summary', { class: 'result-review__summary' });
    summaryEl.innerHTML = `${iconMarkup('book', 18)} Lihat pembahasan (${reviewable.length} soal)`;
    details.appendChild(summaryEl);
    const body = el('div', { class: 'result-review__body' });
    reviewable.forEach((a, i) => {
      const q = getQuestion(a.id);
      const row = el('div', { class: `review-item ${a.correct ? 'is-correct' : 'is-wrong'}` });
      const head = el('div', { class: 'review-item__head' });
      head.innerHTML = `${iconMarkup(a.correct ? 'check' : 'x', 16)} <strong>${i + 1}.</strong> <span>${escapeHtml(q.prompt)}</span>`;
      row.appendChild(head);
      if (!a.correct) {
        if (q.type === 'multiple-choice') {
          row.appendChild(el('p', { class: 'review-item__answer', text: `Jawaban benar: ${q.options[q.answerIndex]}` }));
        } else if (q.type === 'numeric') {
          row.appendChild(el('p', { class: 'review-item__answer', text: `Jawaban benar: ${formatRupiah(q.answer)}` }));
        } else if (q.type === 'journal') {
          const jm = el('div');
          jm.innerHTML = journalTableMarkup(q.journal);
          row.appendChild(jm);
        }
      }
      row.appendChild(el('p', { class: 'review-item__explain', text: q.explanation }));
      body.appendChild(row);
    });
    details.appendChild(body);
    card.appendChild(details);
  }

  const actions = el('div', { class: 'result-actions' });
  if (onRetry) {
    const retry = el('button', { class: 'btn btn--ghost', type: 'button' });
    retry.innerHTML = `${iconMarkup('refresh', 18)} Ulangi`;
    retry.addEventListener('click', onRetry);
    actions.appendChild(retry);
  }
  if (onContinue) {
    const cont = el('button', { class: 'btn btn--primary', type: 'button' });
    cont.innerHTML = `${iconMarkup('arrow-right', 18)} ${context.continueText || 'Lanjut'}`;
    cont.addEventListener('click', onContinue);
    actions.appendChild(cont);
  }
  if (onExit && !onContinue) {
    const exit = el('button', { class: 'btn btn--primary', type: 'button' });
    exit.innerHTML = `${iconMarkup('arrow-left', 18)} Kembali`;
    exit.addEventListener('click', onExit);
    actions.appendChild(exit);
  }
  card.appendChild(actions);

  root.appendChild(card);

  if (passed) setTimeout(() => confettiBurst({ count: 54 }), 120);

  return root;
}

function statItem(icon, value, label) {
  const item = el('div', { class: 'result-stat' });
  const ic = el('span', { class: 'result-stat__icon' });
  ic.innerHTML = iconMarkup(icon, 16);
  item.appendChild(ic);
  item.appendChild(el('strong', { text: value }));
  item.appendChild(el('small', { text: label }));
  return item;
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
