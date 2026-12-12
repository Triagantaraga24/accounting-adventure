// Settings: profile, audio, accessibility and data management.
import { el } from '../utils/dom.js';
import { iconMarkup } from '../components/icons.js';
import { notify } from '../components/notification.js';
import { confirmDialog } from '../components/modal.js';
import { getState, update, resetProgress, archiveCurrentProfile, storage } from '../core/state-manager.js';
import { configureAudio, getAudioSettings, playSfx } from '../core/audio-manager.js';
import { applyMotionPreference, announce } from '../core/accessibility.js';
import { sanitizeNickname, isValidNickname } from '../utils/validators.js';
import { CONFIG } from '../config.js';
import { todayKey } from '../utils/date-helper.js';
import { pageShell, panel } from './shared.js';

const DIFFICULTY_OPTIONS = [
  { key: 'easy', label: 'Mudah', desc: 'Waktu longgar, hadiah standar.' },
  { key: 'medium', label: 'Sedang', desc: 'Seimbang dan disarankan.' },
  { key: 'hard', label: 'Sulit', desc: 'Waktu ketat, hadiah lebih besar.' },
];

export default function render(container) {
  const state = getState();
  const { root, body } = pageShell({
    eyebrow: 'Pengaturan',
    title: 'Atur pengalaman bermainmu',
    subtitle: 'Semua perubahan disimpan otomatis di perangkat ini.',
    className: 'page--settings',
  });

  const layout = el('div', { class: 'settings-layout' });

  // Profile
  const profile = panel({ title: 'Profil', icon: 'user' });
  const profileForm = el('form', { class: 'settings-form' });
  const nameField = el('div', { class: 'field' });
  nameField.appendChild(el('label', { class: 'field__label', for: 'settings-nickname', text: 'Nama panggilan' }));
  const nameInput = el('input', {
    class: 'text-input',
    id: 'settings-nickname',
    type: 'text',
    maxlength: String(CONFIG.NICKNAME.max),
    value: state.player.nickname,
    autocomplete: 'nickname',
  });
  nameField.appendChild(nameInput);
  profileForm.appendChild(nameField);

  const diffField = el('div', { class: 'field' });
  diffField.appendChild(el('span', { class: 'field__label', text: 'Tingkat kesulitan' }));
  const diffGrid = el('div', { class: 'difficulty-grid difficulty-grid--compact' });
  let selectedDifficulty = state.player.difficulty || 'medium';
  DIFFICULTY_OPTIONS.forEach((opt) => {
    const btn = el('button', {
      class: `difficulty-choice ${selectedDifficulty === opt.key ? 'is-selected' : ''}`,
      type: 'button',
      dataset: { difficulty: opt.key },
    });
    btn.appendChild(el('strong', { text: opt.label }));
    btn.appendChild(el('span', { text: opt.desc }));
    btn.addEventListener('click', () => {
      selectedDifficulty = opt.key;
      Array.from(diffGrid.children).forEach((c) => c.classList.toggle('is-selected', c.dataset.difficulty === opt.key));
      playSfx('click');
    });
    diffGrid.appendChild(btn);
  });
  diffField.appendChild(diffGrid);
  diffField.appendChild(el('p', { class: 'field__help', text: 'Kesulitan memengaruhi hadiah XP/koin dan waktu pada mode tertentu.' }));
  profileForm.appendChild(diffField);

  const saveProfile = el('button', { class: 'btn btn--primary', type: 'submit' });
  saveProfile.innerHTML = `${iconMarkup('check', 18)} <span>Simpan Profil</span>`;
  profileForm.appendChild(saveProfile);

  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nickname = sanitizeNickname(nameInput.value);
    if (!isValidNickname(nickname)) {
      notify(`Nama harus ${CONFIG.NICKNAME.min}–${CONFIG.NICKNAME.max} karakter dan mengandung huruf atau angka.`, { type: 'warning' });
      nameInput.focus();
      return;
    }
    update((s) => {
      s.player.nickname = nickname;
      s.player.difficulty = selectedDifficulty;
    });
    playSfx('complete');
    notify('Profil diperbarui.', { type: 'success' });
    announce('Profil berhasil diperbarui.');
  });
  profile.body.appendChild(profileForm);
  layout.appendChild(profile.el);

  // Audio
  const audioPanel = panel({ title: 'Audio', icon: 'volume' });
  const audioSettings = getAudioSettings();
  const audioForm = el('div', { class: 'settings-form' });
  const musicToggle = toggleRow('Musik latar', 'Musik lembut dengan sintesis sederhana.', audioSettings.music, (checked) => {
    update((s) => { s.settings.music = checked; });
    configureAudio({ music: checked });
    playSfx('click');
  });
  audioForm.appendChild(musicToggle);
  const sfxToggle = toggleRow('Efek suara', 'Bunyi klik, benar/salah, dan hadiah.', audioSettings.sfx, (checked) => {
    update((s) => { s.settings.sfx = checked; });
    configureAudio({ sfx: checked });
    if (checked) playSfx('click');
  });
  audioForm.appendChild(sfxToggle);

  const volumeWrap = el('div', { class: 'field' });
  const volumeLabel = el('label', { class: 'field__label', for: 'settings-volume', text: 'Volume' });
  const volumeInput = el('input', {
    class: 'range-input',
    id: 'settings-volume',
    type: 'range',
    min: '0',
    max: '100',
    step: '5',
    value: String(Math.round((state.settings.volume || CONFIG.VOLUME_DEFAULT) * 100)),
  });
  const volumeValue = el('span', { class: 'field__value', text: `${Math.round((state.settings.volume || CONFIG.VOLUME_DEFAULT) * 100)}%` });
  volumeInput.addEventListener('input', () => {
    const pct = Number(volumeInput.value);
    volumeValue.textContent = `${pct}%`;
    update((s) => { s.settings.volume = pct / 100; }, { silent: true });
    configureAudio({ volume: pct / 100 });
  });
  volumeInput.addEventListener('change', () => playSfx('click'));
  const volumeHead = el('div', { class: 'field__row' });
  volumeHead.append(volumeLabel, volumeValue);
  volumeWrap.append(volumeHead, volumeInput);
  audioForm.appendChild(volumeWrap);
  audioPanel.body.appendChild(audioForm);
  layout.appendChild(audioPanel.el);

  // Accessibility
  const accessPanel = panel({ title: 'Aksesibilitas', icon: 'eye' });
  const accessForm = el('div', { class: 'settings-form' });
  accessForm.appendChild(
    toggleRow('Kurangi gerakan', 'Matikan animasi besar seperti confetti dan transisi.', !!state.settings.reducedMotion, (checked) => {
      update((s) => { s.settings.reducedMotion = checked; });
      applyMotionPreference();
    })
  );
  accessForm.appendChild(
    toggleRow('Animasi antarmuka', 'Transisi halus pada komponen. Matikan bila perangkat terasa lambat.', state.settings.animations !== false, (checked) => {
      update((s) => { s.settings.animations = checked; });
      applyMotionPreference();
    })
  );
  accessPanel.body.appendChild(accessForm);
  accessPanel.body.appendChild(
    el('p', { class: 'panel__note', text: 'Aplikasi juga mengikuti preferensi sistem "reduce motion" pada perangkatmu.' })
  );
  layout.appendChild(accessPanel.el);

  // Data
  const dataPanel = panel({ title: 'Data & Cadangan', icon: 'download', className: 'panel--danger' });
  const dataActions = el('div', { class: 'data-actions' });

  const exportBtn = el('button', { class: 'btn btn--ghost', type: 'button' });
  exportBtn.innerHTML = `${iconMarkup('download', 18)} <span>Ekspor Progres</span>`;
  exportBtn.addEventListener('click', () => {
    const payload = storage.exportState(getState());
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = el('a', { href: url, download: `accounting-adventure-${todayKey()}.json` });
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    playSfx('download');
    notify('Cadangan progres diunduh.', { type: 'success' });
  });
  dataActions.appendChild(exportBtn);

  const fileInput = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
  const importBtn = el('button', { class: 'btn btn--ghost', type: 'button' });
  importBtn.innerHTML = `${iconMarkup('upload', 18)} <span>Impor Progres</span>`;
  importBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = storage.importState(text);
      if (!result.ok) {
        notify(result.error, { type: 'error' });
        return;
      }
      update((s) => {
        Object.keys(s).forEach((key) => delete s[key]);
        Object.assign(s, result.data);
      });
      configureAudio({
        music: !!getState().settings.music,
        sfx: getState().settings.sfx !== false,
        volume: getState().settings.volume,
      });
      applyMotionPreference();
      notify('Progres berhasil diimpor. Memuat ulang...', { type: 'success' });
      setTimeout(() => window.location.reload(), 700);
    } catch (err) {
      notify('Gagal membaca berkas cadangan.', { type: 'error' });
    } finally {
      fileInput.value = '';
    }
  });
  dataActions.appendChild(importBtn);
  dataActions.appendChild(fileInput);

  const resetBtn = el('button', { class: 'btn btn--danger', type: 'button' });
  resetBtn.innerHTML = `${iconMarkup('refresh', 18)} <span>Reset Progres</span>`;
  resetBtn.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Reset progres?',
      message: 'Semua XP, koin, misi, achievement, dan koleksi akan dihapus. Profil dan pengaturan tetap disimpan.',
      confirmText: 'Ya, reset',
      danger: true,
      icon: 'warning',
    });
    if (!ok) return;
    resetProgress({ keepPlayer: true });
    notify('Progres direset. Mulai petualangan baru!', { type: 'info' });
    window.location.hash = '#/dashboard';
  });
  dataActions.appendChild(resetBtn);

  const newProfileBtn = el('button', { class: 'btn btn--danger', type: 'button' });
  newProfileBtn.innerHTML = `${iconMarkup('user', 18)} <span>Profil Baru</span>`;
  newProfileBtn.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Mulai profil baru?',
      message: 'Profil saat ini akan diarsipkan ke papan peringkat lokal, lalu kamu akan membuat profil baru dari awal.',
      confirmText: 'Ya, profil baru',
      danger: true,
      icon: 'user',
    });
    if (!ok) return;
    archiveCurrentProfile();
    resetProgress({ keepPlayer: false });
    window.location.hash = '#/setup';
  });
  dataActions.appendChild(newProfileBtn);

  const clearLbBtn = el('button', { class: 'btn btn--ghost', type: 'button' });
  clearLbBtn.innerHTML = `${iconMarkup('trash', 18)} <span>Bersihkan Papan Peringkat</span>`;
  clearLbBtn.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Bersihkan papan peringkat?',
      message: 'Semua profil yang diarsipkan akan dihapus. Profil saat ini tidak terpengaruh.',
      confirmText: 'Bersihkan',
      danger: true,
      icon: 'trash',
    });
    if (!ok) return;
    storage.clearLeaderboard();
    notify('Papan peringkat dibersihkan.', { type: 'success' });
  });
  dataActions.appendChild(clearLbBtn);
  dataPanel.body.appendChild(dataActions);
  dataPanel.body.appendChild(
    el('p', { class: 'panel__note', text: 'Cadangan berisi data profil dan progres dalam format JSON. Simpan berkas di tempat aman.' })
  );
  layout.appendChild(dataPanel.el);

  // About
  const about = panel({ title: 'Tentang Aplikasi', icon: 'info' });
  about.body.appendChild(
    el('p', {
      class: 'panel__text',
      text: `${CONFIG.APP_NAME} — ${CONFIG.SUBTITLE}. Media pembelajaran Jurnal Penyesuaian Akuntansi untuk SMA kelas XII.`,
    })
  );
  const aboutList = el('ul', { class: 'about-list' });
  aboutList.appendChild(el('li', { text: `Versi ${CONFIG.VERSION}` }));
  aboutList.appendChild(el('li', { text: 'Vanilla JavaScript, tanpa server dan tanpa pelacakan.' }));
  aboutList.appendChild(el('li', { text: 'Progres tersimpan di LocalStorage perangkat ini.' }));
  aboutList.appendChild(el('li', { text: 'Beberapa nominal sumber telah diluruskan; lihat catatan pada materi terkait.' }));
  about.body.appendChild(aboutList);
  layout.appendChild(about.el);

  body.appendChild(layout);
  container.appendChild(root);
  return () => {};
}

function toggleRow(title, description, checked, onChange) {
  const row = el('label', { class: 'toggle-row' });
  const text = el('span', { class: 'toggle-row__text' });
  text.appendChild(el('strong', { text: title }));
  text.appendChild(el('span', { text: description }));
  row.appendChild(text);
  const control = el('span', { class: 'switch' });
  const input = el('input', { type: 'checkbox', class: 'switch__input' });
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  const slider = el('span', { class: 'switch__track', 'aria-hidden': 'true' });
  slider.appendChild(el('span', { class: 'switch__thumb' }));
  control.append(input, slider);
  row.appendChild(control);
  return row;
}
