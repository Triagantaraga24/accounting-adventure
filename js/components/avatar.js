// Procedural SVG avatar generator. Deterministic, no external assets.

export function shadeColor(hex, percent) {
  const h = String(hex || '#F59E0B').replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(full, 16);
  const amt = Math.round(2.55 * percent);
  const r = Math.max(0, Math.min(255, (num >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (num & 0xff) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function roleAccessories(avatar) {
  switch (avatar) {
    case 'strategist':
      return { glasses: true, tie: true };
    case 'detective':
      return { hat: true };
    case 'specialist':
      return { headset: true };
    case 'executive':
      return { crown: true, tie: true };
    case 'accountant':
    default:
      return { tie: true };
  }
}

function accessoryFlags(avatar, accessory) {
  const flags = roleAccessories(avatar);
  if (accessory === 'acc-glasses') flags.glasses = true;
  if (accessory === 'acc-tie-gold') flags.tie = true;
  if (accessory === 'acc-headset') flags.headset = true;
  return flags;
}

export function avatarMarkup({
  avatar = 'accountant',
  color = '#F59E0B',
  size = 64,
  gender = '',
  accessory = null,
  label = '',
  decorative = false,
} = {}) {
  const dark = shadeColor(color, -35);
  const light = shadeColor(color, 20);
  const key = String(avatar || 'accountant');
  const baseAvatar = key.replace(/-f$/, '');
  const isFemale = gender ? gender === 'female' : key.endsWith('-f');
  const flags = accessoryFlags(baseAvatar, accessory);
  const gradId = `avg-${Math.random().toString(36).slice(2, 9)}`;
  const skin = '#F7C9A3';
  const hair = '#2E241D';
  const shirt = '#172554';
  const aria = decorative
    ? 'aria-hidden="true"'
    : `role="img" aria-label="${label || 'Avatar pemain'}"`;

  const backHair = isFemale
    ? `<ellipse cx="60" cy="58" rx="31" ry="33" fill="${hair}"/>
       <path d="M29 58v18c0 11 5 20 12 25 1-9 1-21-1-30-4-3-7-8-7-14Z" fill="${hair}"/>
       <path d="M91 58v18c0 11-5 20-12 25-1-9-1-21 1-30 4-3 7-8 7-14Z" fill="${hair}"/>`
    : '';

  const lashes = isFemale
    ? `<path d="M47 56l-4-2M73 56l4-2" stroke="${hair}" stroke-width="1.8" stroke-linecap="round"/>`
    : '';

  const earrings = isFemale
    ? `<circle cx="34.5" cy="66" r="2.2" fill="#FBBF24"/><circle cx="85.5" cy="66" r="2.2" fill="#FBBF24"/>`
    : '';

  const mouth = isFemale
    ? `<path d="M54 68q6 6 12 0" fill="none" stroke="#C2445A" stroke-width="2.4" stroke-linecap="round"/>`
    : `<path d="M53 68q7 5 14 0" fill="none" stroke="#8A4B2E" stroke-width="2" stroke-linecap="round"/>`;

  const tie = flags.tie
    ? `<path d="M60 92l6 6-6 16-6-16 6-6Z" fill="${flags.tie && accessory === 'acc-tie-gold' ? '#FBBF24' : '#EF4444'}"/>
       <path d="M57 88h6l-3 5-3-5Z" fill="#0F172A"/>`
    : '';

  const glasses = flags.glasses
    ? `<circle cx="52" cy="60" r="7" fill="none" stroke="#0F172A" stroke-width="2"/>
       <circle cx="68" cy="60" r="7" fill="none" stroke="#0F172A" stroke-width="2"/>
       <path d="M59 60h2M45 58l-4-3M75 58l4-3" stroke="#0F172A" stroke-width="2" fill="none"/>`
    : '';

  const headset = flags.headset
    ? `<path d="M40 54a20 20 0 0 1 40 0" fill="none" stroke="#0F172A" stroke-width="3"/>
       <rect x="34" y="52" width="7" height="14" rx="3" fill="#0F172A"/>
       <rect x="79" y="52" width="7" height="14" rx="3" fill="#0F172A"/>`
    : '';

  const hat = flags.hat
    ? `<ellipse cx="60" cy="40" rx="30" ry="6" fill="#172554"/>
       <path d="M38 40c0-12 10-18 22-18s22 6 22 18Z" fill="#1E3A8A"/>`
    : '';

  const crown = flags.crown
    ? `<path d="M42 34l4-10 5 6 5-9 4 9 5-6 4 10Z" fill="#FBBF24" stroke="#B45309" stroke-width="1.5"/>`
    : '';

  return `<svg class="avatar-svg" width="${size}" height="${size}" viewBox="0 0 120 120" ${aria} focusable="false">
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${light}"/>
        <stop offset="1" stop-color="${dark}"/>
      </linearGradient>
    </defs>
    <circle cx="60" cy="60" r="58" fill="url(#${gradId})"/>
    <path d="M18 120c0-24 19-38 42-38s42 14 42 38Z" fill="${shirt}"/>
    ${backHair}
    <path d="M53 78h14v10c0 4-3 6-7 6s-7-2-7-6Z" fill="${skin}"/>
    <rect x="52" y="86" width="16" height="4" fill="#E2A97D"/>
    ${tie}
    <circle cx="60" cy="58" r="25" fill="${skin}"/>
    <path d="M34 54c0-15 11-25 26-25s26 10 26 25c-6-8-15-11-26-11s-20 3-26 11Z" fill="${hair}"/>
    <circle cx="51" cy="59" r="2.6" fill="${hair}"/>
    <circle cx="69" cy="59" r="2.6" fill="${hair}"/>
    ${lashes}
    ${earrings}
    ${mouth}
    ${glasses}
    ${headset}
    ${hat}
    ${crown}
  </svg>`;
}

export function createAvatar(options = {}) {
  const span = document.createElement('span');
  span.className = `avatar ${options.className || ''}`.trim();
  span.style.width = `${options.size || 64}px`;
  span.style.height = `${options.size || 64}px`;
  span.innerHTML = avatarMarkup(options);
  return span;
}
