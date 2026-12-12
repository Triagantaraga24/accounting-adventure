// Accessibility helpers: focus trapping, screen-reader announcements, motion preference.
import { getState } from './state-manager.js';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function prefersReducedMotion() {
  const s = getState();
  if (s.settings?.reducedMotion) return true;
  if (s.settings?.animations === false) return true;
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function applyMotionPreference() {
  const reduce = prefersReducedMotion();
  document.documentElement.classList.toggle('reduce-motion', reduce);
}

export function getFocusable(root) {
  return Array.from(root.querySelectorAll(FOCUSABLE)).filter(
    (node) => node.offsetParent !== null || node === document.activeElement
  );
}

export function trapFocus(container) {
  const handler = (e) => {
    if (e.key !== 'Tab') return;
    const focusable = getFocusable(container);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  container.addEventListener('keydown', handler);
  const first = getFocusable(container)[0];
  if (first) setTimeout(() => first.focus(), 30);
  return () => container.removeEventListener('keydown', handler);
}

let liveRegion = null;

export function announce(message) {
  if (!liveRegion) {
    liveRegion = document.createElement('div');
    liveRegion.className = 'sr-only';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    document.body.appendChild(liveRegion);
  }
  liveRegion.textContent = '';
  setTimeout(() => {
    liveRegion.textContent = message;
  }, 60);
}
