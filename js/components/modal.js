// Modal + confirm dialog with focus trap and scroll lock.
import { el, clear } from '../utils/dom.js';
import { trapFocus } from '../core/accessibility.js';
import { iconMarkup } from './icons.js';
import { playSfx } from '../core/audio-manager.js';

let root = null;
let stack = 0;

function getRoot() {
  if (!root || !document.body.contains(root)) {
    root = el('div', { class: 'modal-root' });
    document.body.appendChild(root);
  }
  return root;
}

function lockScroll(lock) {
  if (lock) {
    stack += 1;
    document.body.classList.add('modal-open');
  } else {
    stack = Math.max(0, stack - 1);
    if (stack === 0) document.body.classList.remove('modal-open');
  }
}

export function openModal({
  title = '',
  body = '',
  actions = [],
  size = 'md',
  dismissible = true,
  onClose = null,
  icon = null,
  className = '',
} = {}) {
  const host = getRoot();
  const previouslyFocused = document.activeElement;

  const overlay = el('div', { class: 'modal-overlay', role: 'presentation' });
  const dialog = el('div', {
    class: `modal modal--${size} ${className}`.trim(),
    role: 'dialog',
    'aria-modal': 'true',
    tabindex: '-1',
  });

  const header = el('div', { class: 'modal__header' });
  const titleEl = el('h2', { class: 'modal__title' });
  if (icon) {
    const i = el('span', { class: 'modal__title-icon' });
    i.innerHTML = iconMarkup(icon, 22);
    titleEl.appendChild(i);
  }
  titleEl.appendChild(document.createTextNode(title));
  header.appendChild(titleEl);

  let releaseTrap = () => {};

  const close = (result = undefined) => {
    releaseTrap();
    lockScroll(false);
    overlay.classList.remove('is-open');
    setTimeout(() => overlay.remove(), 200);
    document.removeEventListener('keydown', onKey);
    if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
    if (onClose) onClose(result);
  };

  if (dismissible) {
    const closeBtn = el('button', {
      class: 'icon-btn modal__close',
      type: 'button',
      'aria-label': 'Tutup dialog',
      onClick: () => {
        playSfx('click');
        close();
      },
    });
    closeBtn.innerHTML = iconMarkup('x', 20);
    header.appendChild(closeBtn);
  }

  const bodyEl = el('div', { class: 'modal__body' });
  if (body instanceof Node) bodyEl.appendChild(body);
  else if (typeof body === 'string') bodyEl.innerHTML = body;
  else if (BodyPromiseGuard(body)) bodyEl.appendChild(body);

  const footer = el('div', { class: 'modal__footer' });
  actions.forEach((action) => {
    const btn = el('button', {
      class: `btn btn--${action.variant || 'primary'} ${action.className || ''}`.trim(),
      type: 'button',
    });
    if (action.icon) {
      const i = el('span', { class: 'btn__icon' });
      i.innerHTML = iconMarkup(action.icon, 18);
      btn.appendChild(i);
    }
    btn.appendChild(document.createTextNode(action.label || 'OK'));
    btn.addEventListener('click', () => {
      playSfx('click');
      let proceed = true;
      if (typeof action.onClick === 'function') proceed = action.onClick();
      if (proceed !== false && action.close !== false) close(action.value);
    });
    footer.appendChild(btn);
  });
  if (!actions.length) footer.remove();

  dialog.appendChild(header);
  dialog.appendChild(bodyEl);
  if (actions.length) dialog.appendChild(footer);
  overlay.appendChild(dialog);
  host.appendChild(overlay);

  const onKey = (e) => {
    if (e.key === 'Escape' && dismissible) {
      e.preventDefault();
      close();
    }
  };
  document.addEventListener('keydown', onKey);

  if (dismissible) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
  }

  lockScroll(true);
  requestAnimationFrame(() => {
    overlay.classList.add('is-open');
    releaseTrap = trapFocus(dialog);
  });

  return {
    close,
    dialog,
    body: bodyEl,
    setBody(node) {
      clear(bodyEl);
      if (node instanceof Node) bodyEl.appendChild(node);
      else bodyEl.innerHTML = node;
    },
  };
}

// tiny guard to avoid treating arrays as nodes
function BodyPromiseGuard(value) {
  return value instanceof Node;
}

export function confirmDialog({
  title = 'Konfirmasi',
  message = '',
  confirmText = 'Ya, lanjutkan',
  cancelText = 'Batal',
  danger = false,
  icon = 'warning',
} = {}) {
  return new Promise((resolve) => {
    let settled = false;
    const settle = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const body = el('p', { class: 'modal__text', text: message });
    openModal({
      title,
      body,
      size: 'sm',
      icon,
      actions: [
        { label: cancelText, variant: 'ghost', onClick: () => settle(false) },
        {
          label: confirmText,
          variant: danger ? 'danger' : 'primary',
          onClick: () => settle(true),
        },
      ],
      onClose: () => settle(false),
    });
  });
}

export function alertDialog({ title = 'Info', message = '', buttonText = 'Mengerti', icon = 'info' } = {}) {
  return new Promise((resolve) => {
    openModal({
      title,
      body: el('p', { class: 'modal__text', text: message }),
      size: 'sm',
      icon,
      actions: [{ label: buttonText, variant: 'primary', onClick: () => resolve(true) }],
      onClose: () => resolve(true),
    });
  });
}
