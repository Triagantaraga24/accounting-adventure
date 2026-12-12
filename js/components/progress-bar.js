// Accessible progress bar component.
import { el } from '../utils/dom.js';
import { clamp } from '../utils/validators.js';

export function progressBar({
  value = 0,
  max = 100,
  label = '',
  variant = 'primary',
  showValue = false,
  ariaLabel = '',
  className = '',
} = {}) {
  const pct = max > 0 ? clamp(Math.round((value / max) * 100), 0, 100) : 0;
  const wrap = el('div', { class: `progress-wrap ${className}`.trim() });
  if (label || showValue) {
    const head = el('div', { class: 'progress-head' });
    if (label) head.appendChild(el('span', { class: 'progress-label', text: label }));
    if (showValue) head.appendChild(el('span', { class: 'progress-value', text: `${Math.round(value)} / ${max}` }));
    wrap.appendChild(head);
  }
  const track = el('div', {
    class: `progress progress--${variant}`,
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': String(max),
    'aria-valuenow': String(Math.round(value)),
    'aria-label': ariaLabel || label || 'Progres',
  });
  const bar = el('div', { class: 'progress__bar', style: { width: `${pct}%` } });
  track.appendChild(bar);
  wrap.appendChild(track);
  return wrap;
}

export function setProgress(progressEl, value, max = 100) {
  const pct = max > 0 ? clamp(Math.round((value / max) * 100), 0, 100) : 0;
  const track = progressEl.querySelector('.progress');
  const bar = progressEl.querySelector('.progress__bar');
  if (track) track.setAttribute('aria-valuenow', String(Math.round(value)));
  if (bar) bar.style.width = `${pct}%`;
  const valueEl = progressEl.querySelector('.progress-value');
  if (valueEl) valueEl.textContent = `${Math.round(value)} / ${max}`;
}
