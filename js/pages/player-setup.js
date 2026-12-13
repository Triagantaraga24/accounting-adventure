// Profile creation: nickname, avatar, colour and difficulty.
import { el, clear } from '../utils/dom.js';
import { CONFIG } from '../config.js';
import { setPlayer, hasPlayer } from '../core/state-manager.js';
import { avatarMarkup } from '../components/avatar.js';
import { iconMarkup } from '../components/icons.js';
import { isValidNickname, sanitizeNickname } from '../utils/validators.js';
import { playSfx } from '../core/audio-manager.js';
import { announce } from '../core/accessibility.js';

const DIFFICULTY_INFO = {
  easy: { title: 'Mudah', text: 'Waktu lebih longgar dan hadiah dasar. Cocok untuk pemanasan.' },
  medium: { title: 'Sedang', text: 'Keseimbangan waktu, tantangan, dan hadiah. Disarankan.' },
  hard: { title: 'Sulit', text: 'Waktu lebih ketat, hadiah lebih besar. Untuk yang siap tantangan.' },
};

function avatarInfo(key) {
  return CONFIG.AVATARS.find((a) => a.key === key) || CONFIG.AVATARS[0];
}

function genderLabel(key) {
  const gender = CONFIG.GENDERS.find((g) => g.key === key);
  return gender ? gender.label : '';
}

function avatarKeyForGender(baseKey, gender) {
  const base = String(baseKey || '').replace(/-f$/, '');
  const target = `${base}${gender === 'female' ? '-f' : ''}`;
  if (CONFIG.AVATARS.some((a) => a.key === target && a.gender === gender)) return target;
  const fallback = CONFIG.AVATARS.find((a) => a.gender === gender);
  return fallback ? fallback.key : CONFIG.AVATARS[0].key;
}

export default function render(container) {
  if (hasPlayer()) {
    window.location.hash = '#/dashboard';
    return () => {};
  }

  const initialGender = CONFIG.GENDERS.length ? CONFIG.GENDERS[0].key : 'male';
  const selection = {
    gender: initialGender,
    avatar: (CONFIG.AVATARS.find((a) => a.gender === initialGender) || CONFIG.AVATARS[0]).key,
    color: CONFIG.AVATAR_COLORS[0],
    difficulty: 'medium',
  };

  const root = el('div', { class: 'setup-page' });
  const top = el('div', { class: 'setup-page__top' });
  const back = el('a', { class: 'btn btn--ghost btn--sm', href: '#/' });
  back.innerHTML = `${iconMarkup('arrow-left', 16)} <span>Beranda</span>`;
  top.appendChild(back);
  top.appendChild(el('span', { class: 'setup-page__step', text: 'Langkah 1 dari 1 — Buat Profil' }));
  root.appendChild(top);

  const card = el('div', { class: 'setup-card' });
  const intro = el('div', { class: 'setup-card__intro' });
  intro.appendChild(el('span', { class: 'eyebrow', text: 'Selamat datang di FINOVA' }));
  intro.appendChild(el('h1', { class: 'setup-card__title', text: 'Siapa akuntan muda yang akan menyelamatkan laporan?' }));
  intro.appendChild(
    el('p', {
      class: 'setup-card__text',
      text: 'Pilih identitasmu. Jangan khawatir, kamu bisa mengubah nama dan tingkat kesulitan nanti di Pengaturan.',
    })
  );
  card.appendChild(intro);

  const grid = el('div', { class: 'setup-grid' });

  // Preview column
  const previewCol = el('div', { class: 'setup-preview' });
  const previewCard = el('div', { class: 'setup-avatar-card' });
  const previewAvatar = el('div', { class: 'setup-avatar-card__avatar' });
  const previewName = el('strong', { class: 'setup-avatar-card__name', text: 'Akuntan Baru' });
  const previewRole = el('span', { class: 'setup-avatar-card__role', text: 'Intern Accountant' });
  previewCard.append(previewAvatar, previewName, previewRole);
  previewCol.appendChild(previewCard);

  const tip = el('div', { class: 'setup-tip' });
  tip.innerHTML = `${iconMarkup('info', 18)} <span>Pilih kombinasi avatar dan warna yang paling mewakili gaya akuntanmu.</span>`;
  previewCol.appendChild(tip);
  grid.appendChild(previewCol);

  // Form column
  const form = el('form', { class: 'setup-form', novalidate: true });
  const nameField = el('div', { class: 'field' });
  const nameLabel = el('label', { class: 'field__label', for: 'setup-nickname', text: 'Nama panggilan' });
  const nameInput = el('input', {
    class: 'text-input',
    id: 'setup-nickname',
    name: 'nickname',
    type: 'text',
    maxlength: String(CONFIG.NICKNAME.max),
    placeholder: 'Contoh: Raka',
    autocomplete: 'nickname',
    'aria-describedby': 'setup-name-help',
  });
  const nameHelp = el('p', {
    class: 'field__help',
    id: 'setup-name-help',
    text: `${CONFIG.NICKNAME.min}–${CONFIG.NICKNAME.max} karakter, huruf atau angka.`,
  });
  const nameError = el('p', { class: 'field__error', role: 'alert', hidden: true });
  nameField.append(nameLabel, nameInput, nameHelp, nameError);
  form.appendChild(nameField);

  function updatePreview() {
    clear(previewAvatar);
    previewAvatar.innerHTML = avatarMarkup({
      avatar: selection.avatar,
      color: selection.color,
      size: 120,
      gender: selection.gender,
      label: 'Pratinjau avatar',
    });
    const name = sanitizeNickname(nameInput.value) || 'Akuntan Baru';
    previewName.textContent = name;
    previewRole.textContent = `${avatarInfo(selection.avatar).name} · ${genderLabel(selection.gender)} · ${DIFFICULTY_INFO[selection.difficulty].title}`;
  }

  nameInput.addEventListener('input', () => {
    nameError.hidden = true;
    updatePreview();
  });

  // Gender category
  const genderGroup = el('fieldset', { class: 'field-group' });
  genderGroup.appendChild(el('legend', { class: 'field__label', text: 'Jenis kelamin' }));
  const genderGrid = el('div', { class: 'gender-grid', role: 'radiogroup', 'aria-label': 'Pilih jenis kelamin' });
  CONFIG.GENDERS.forEach((gender) => {
    const btn = el('button', {
      class: `difficulty-choice ${selection.gender === gender.key ? 'is-selected' : ''}`,
      type: 'button',
      role: 'radio',
      'aria-checked': selection.gender === gender.key ? 'true' : 'false',
      dataset: { gender: gender.key },
    });
    btn.appendChild(el('strong', { text: gender.label }));
    btn.addEventListener('click', () => {
      if (selection.gender === gender.key) return;
      selection.gender = gender.key;
      selection.avatar = avatarKeyForGender(selection.avatar, gender.key);
      Array.from(genderGrid.children).forEach((c) => {
        const active = c.dataset.gender === gender.key;
        c.classList.toggle('is-selected', active);
        c.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      renderAvatarChoices();
      playSfx('click');
      updatePreview();
    });
    genderGrid.appendChild(btn);
  });
  genderGroup.appendChild(genderGrid);
  form.appendChild(genderGroup);

  // Avatar choices
  const avatarGroup = el('fieldset', { class: 'field-group' });
  const avatarLegend = el('legend', { class: 'field__label', text: 'Avatar' });
  avatarGroup.appendChild(avatarLegend);
  const avatarGrid = el('div', { class: 'avatar-grid', role: 'radiogroup', 'aria-label': 'Pilih avatar' });

  function renderAvatarChoices() {
    clear(avatarGrid);
    CONFIG.AVATARS.filter((av) => av.gender === selection.gender).forEach((av) => {
      const selected = selection.avatar === av.key;
      const btn = el('button', {
        class: `avatar-choice ${selected ? 'is-selected' : ''}`,
        type: 'button',
        role: 'radio',
        'aria-checked': selected ? 'true' : 'false',
        dataset: { avatar: av.key },
      });
      const face = el('span', { class: 'avatar-choice__face' });
      face.innerHTML = avatarMarkup({
        avatar: av.key,
        color: selection.color,
        size: 64,
        gender: av.gender,
        decorative: true,
      });
      btn.appendChild(face);
      btn.appendChild(el('span', { class: 'avatar-choice__name', text: av.name }));
      btn.addEventListener('click', () => {
        selection.avatar = av.key;
        Array.from(avatarGrid.children).forEach((c) => {
          const active = c.dataset.avatar === av.key;
          c.classList.toggle('is-selected', active);
          c.setAttribute('aria-checked', active ? 'true' : 'false');
        });
        playSfx('click');
        updatePreview();
      });
      avatarGrid.appendChild(btn);
    });
  }

  renderAvatarChoices();
  avatarGroup.appendChild(avatarGrid);
  form.appendChild(avatarGroup);

  // Colour choices
  const colorGroup = el('fieldset', { class: 'field-group' });
  colorGroup.appendChild(el('legend', { class: 'field__label', text: 'Warna favorit' }));
  const colorGrid = el('div', { class: 'color-grid', role: 'radiogroup', 'aria-label': 'Pilih warna avatar' });
  CONFIG.AVATAR_COLORS.forEach((color) => {
    const btn = el('button', {
      class: `color-choice ${selection.color === color ? 'is-selected' : ''}`,
      type: 'button',
      role: 'radio',
      'aria-checked': selection.color === color ? 'true' : 'false',
      'aria-label': `Warna ${color}`,
      style: { '--swatch': color },
      dataset: { color },
    });
    btn.appendChild(el('span', { class: 'color-choice__dot' }));
    btn.appendChild(el('span', { class: 'color-choice__check', html: iconMarkup('check', 14) }));
    btn.addEventListener('click', () => {
      selection.color = color;
      Array.from(colorGrid.children).forEach((c) => {
        const active = c.dataset.color === color;
        c.classList.toggle('is-selected', active);
        c.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      Array.from(avatarGrid.children).forEach((c) => {
        const face = c.querySelector('.avatar-choice__face');
        if (face) {
          face.innerHTML = avatarMarkup({
            avatar: c.dataset.avatar,
            color,
            size: 64,
            gender: avatarInfo(c.dataset.avatar).gender,
            decorative: true,
          });
        }
      });
      playSfx('click');
      updatePreview();
    });
    colorGrid.appendChild(btn);
  });
  colorGroup.appendChild(colorGrid);
  form.appendChild(colorGroup);

  // Difficulty
  const diffGroup = el('fieldset', { class: 'field-group' });
  diffGroup.appendChild(el('legend', { class: 'field__label', text: 'Tingkat kesulitan' }));
  const diffGrid = el('div', { class: 'difficulty-grid' });
  Object.entries(DIFFICULTY_INFO).forEach(([key, info]) => {
    const btn = el('button', {
      class: `difficulty-choice ${selection.difficulty === key ? 'is-selected' : ''}`,
      type: 'button',
      role: 'radio',
      'aria-checked': selection.difficulty === key ? 'true' : 'false',
      dataset: { difficulty: key },
    });
    btn.appendChild(el('strong', { class: 'difficulty-choice__title', text: info.title }));
    btn.appendChild(el('span', { class: 'difficulty-choice__text', text: info.text }));
    btn.addEventListener('click', () => {
      selection.difficulty = key;
      Array.from(diffGrid.children).forEach((c) => {
        const active = c.dataset.difficulty === key;
        c.classList.toggle('is-selected', active);
        c.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      playSfx('click');
      updatePreview();
    });
    diffGrid.appendChild(btn);
  });
  diffGroup.appendChild(diffGrid);
  form.appendChild(diffGroup);

  const submit = el('button', { class: 'btn btn--primary btn--lg setup-form__submit', type: 'submit' });
  submit.innerHTML = `${iconMarkup('arrow-right', 20)} <span>Masuk ke FINOVA</span>`;
  form.appendChild(submit);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nickname = sanitizeNickname(nameInput.value);
    if (!isValidNickname(nickname)) {
      nameError.textContent = `Nama harus ${CONFIG.NICKNAME.min}–${CONFIG.NICKNAME.max} karakter dan mengandung huruf atau angka.`;
      nameError.hidden = false;
      nameInput.focus();
      announce(nameError.textContent);
      return;
    }
    playSfx('complete');
    setPlayer({
      nickname,
      avatar: selection.avatar,
      avatarColor: selection.color,
      gender: selection.gender,
      difficulty: selection.difficulty,
      createdAt: Date.now(),
    });
    window.location.hash = '#/dashboard';
  });

  grid.appendChild(form);
  card.appendChild(grid);
  root.appendChild(card);

  container.appendChild(root);
  updatePreview();
  setTimeout(() => nameInput.focus({ preventScroll: true }), 80);

  return () => {};
}
