// Hand-authored outlined-cartoon mascot ("Mimo", EMCHY's pocket-guide companion)
// Styled per illustration-outlined-cartoon (#1e1b1b ink, tapered brows, big white eyes,
// pink blush, flat fills) with cursor eye-tracking and interactive reactions.

const ONBOARD_KEY = 'emshy_onboarded_v2';
let currentBrandMood = 'idle';
let currentCategoryName = '';

function getHatKey(categoryName) {
  const key = String(categoryName || '').toLowerCase();
  if (key.includes('caf')) return 'cafe';
  if (key.includes('rest')) return 'restaurant';
  if (key.includes('park')) return 'park';
  if (key.includes('cult')) return 'culture';
  return 'default';
}

function renderHat(hatKey, variant = 'face') {
  if (variant === 'face') {
    if (hatKey === 'restaurant') {
      // Tall white chef toque
      return `
        <path d="M 15 22 C 10 10 22 4 32 7 C 42 4 54 10 49 22 Z" fill="#ffffff" stroke="#1e1b1b" stroke-width="2.4" stroke-linejoin="round"/>
        <rect x="16" y="19" width="32" height="5" rx="2" fill="#ffffff" stroke="#1e1b1b" stroke-width="2"/>
        <path d="M 25 11 L 26 18 M 32 9 L 32 18 M 39 11 L 38 18" stroke="#b9b4c4" stroke-width="1.6" stroke-linecap="round"/>
      `;
    }
    if (hatKey === 'park') {
      // Sunny ranger / sun hat with wide brim
      return `
        <ellipse cx="32" cy="21" rx="25" ry="5" fill="#f6c343" stroke="#1e1b1b" stroke-width="2.4"/>
        <path d="M 18 20 C 18 9 46 9 46 20 Z" fill="#f6c343" stroke="#1e1b1b" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M 18 18 Q 32 20 46 18" fill="none" stroke="#b84422" stroke-width="3" stroke-linecap="round"/>
      `;
    }
    if (hatKey === 'cafe') {
      // Warm barista flat cap
      return `
        <path d="M 13 23 C 14 10 48 9 50 21 C 42 18 22 18 13 23 Z" fill="#7c4a2d" stroke="#1e1b1b" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M 38 20 Q 52 20 55 24 Q 44 24 34 22 Z" fill="#5a341e" stroke="#1e1b1b" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 22 14 Q 32 11 40 14" fill="none" stroke="#fdfbf7" stroke-width="1.6" stroke-linecap="round"/>
      `;
    }
    if (hatKey === 'culture') {
      // Artist indigo beret with stem
      return `
        <path d="M 32 7 L 33 11" stroke="#1e1b1b" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 12 22 C 10 9 54 8 51 22 C 42 18 22 18 12 22 Z" fill="#4c5fb6" stroke="#1e1b1b" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M 22 13 Q 32 10 41 13" fill="none" stroke="#dfe4f8" stroke-width="1.6" stroke-linecap="round"/>
      `;
    }
    // Default explorer cap
    return `
      <path d="M 13 24 C 12 8 52 7 51 23 C 44 18 20 18 13 24 Z" fill="#2b2525" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 22 13 Q 32 10 42 13" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
    `;
  }

  // Full-body (144x144 viewBox) hats
  if (hatKey === 'restaurant') {
    return `
      <path d="M 44 48 C 36 28 54 16 72 20 C 90 16 108 28 100 48 Z" fill="#ffffff" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="46" y="42" width="52" height="9" rx="3" fill="#ffffff" stroke="#1e1b1b" stroke-width="2.2"/>
      <path d="M 60 28 L 61 40 M 72 25 L 72 40 M 84 28 L 83 40" stroke="#b9b4c4" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  if (hatKey === 'park') {
    return `
      <ellipse cx="72" cy="46" rx="38" ry="8" fill="#f6c343" stroke="#1e1b1b" stroke-width="2.5"/>
      <path d="M 50 44 C 50 24 94 24 94 44 Z" fill="#f6c343" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 50 40 Q 72 44 94 40" fill="none" stroke="#b84422" stroke-width="4" stroke-linecap="round"/>
    `;
  }
  if (hatKey === 'cafe') {
    return `
      <path d="M 44 50 C 44 30 96 28 99 46 C 88 41 56 41 44 50 Z" fill="#7c4a2d" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 80 44 Q 102 44 108 50 Q 90 50 76 47 Z" fill="#5a341e" stroke="#1e1b1b" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M 56 35 Q 70 31 82 35" fill="none" stroke="#fdfbf7" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  if (hatKey === 'culture') {
    return `
      <path d="M 72 21 L 74 28" stroke="#1e1b1b" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 42 48 C 38 26 106 24 102 48 C 88 42 56 42 42 48 Z" fill="#4c5fb6" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 56 33 Q 72 29 86 33" fill="none" stroke="#dfe4f8" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  return `
    <path d="M 44 52 C 42 30 98 26 100 50 C 92 44 54 44 44 52 Z" fill="#2b2525" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M 58 34 Q 70 31 82 34" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    <circle cx="88" cy="36" r="1.5" fill="#ffffff"/>
  `;
}

function renderEyes(mood, cxL, cxR, cy, rx = 6.5, ry = 7.5, pr = 3.6) {
  if (mood === 'wide') {
    const wrx = rx * 1.38;
    const wry = ry * 1.35;
    const wpr = pr * 1.15;
    return `
      <ellipse cx="${cxL}" cy="${cy}" rx="${wrx}" ry="${wry}" fill="#ffffff" stroke="#1e1b1b" stroke-width="1.8"/>
      <ellipse cx="${cxR}" cy="${cy}" rx="${wrx}" ry="${wry}" fill="#ffffff" stroke="#1e1b1b" stroke-width="1.8"/>
      <g class="mimo-pupil" data-cx="${cxL}" data-cy="${cy}" data-range="2.8">
        <circle cx="${cxL}" cy="${cy}" r="${wpr}" fill="#1e1b1b"/>
        <circle cx="${cxL + 1.4}" cy="${cy - 1.6}" r="${Math.max(1.2, wpr * 0.36)}" fill="#ffffff"/>
      </g>
      <g class="mimo-pupil" data-cx="${cxR}" data-cy="${cy}" data-range="2.8">
        <circle cx="${cxR}" cy="${cy}" r="${wpr}" fill="#1e1b1b"/>
        <circle cx="${cxR + 1.4}" cy="${cy - 1.6}" r="${Math.max(1.2, wpr * 0.36)}" fill="#ffffff"/>
      </g>
    `;
  }

  if (mood === 'love') {
    const lrx = rx * 1.42;
    const lry = ry * 1.4;
    const hw = lrx * 1.1;
    const hh = lry * 0.95;
    return `
      <ellipse cx="${cxL}" cy="${cy}" rx="${lrx}" ry="${lry}" fill="#ffffff" stroke="#1e1b1b" stroke-width="1.8"/>
      <ellipse cx="${cxR}" cy="${cy}" rx="${lrx}" ry="${lry}" fill="#ffffff" stroke="#1e1b1b" stroke-width="1.8"/>
      <path d="M ${cxL} ${cy + hh * 0.65} C ${cxL - hw} ${cy} ${cxL - hw} ${cy - hh * 0.75} ${cxL} ${cy - hh * 0.25} C ${cxL + hw} ${cy - hh * 0.75} ${cxL + hw} ${cy} ${cxL} ${cy + hh * 0.65} Z" fill="#b84422" stroke="#1e1b1b" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M ${cxR} ${cy + hh * 0.65} C ${cxR - hw} ${cy} ${cxR - hw} ${cy - hh * 0.75} ${cxR} ${cy - hh * 0.25} C ${cxR + hw} ${cy - hh * 0.75} ${cxR + hw} ${cy} ${cxR} ${cy + hh * 0.65} Z" fill="#b84422" stroke="#1e1b1b" stroke-width="1.2" stroke-linejoin="round"/>
    `;
  }

  if (mood === 'wink') {
    return `
      <ellipse cx="${cxL}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff" stroke="#1e1b1b" stroke-width="1.5"/>
      <g class="mimo-pupil" data-cx="${cxL}" data-cy="${cy}" data-range="2.4">
        <circle cx="${cxL}" cy="${cy}" r="${pr}" fill="#1e1b1b"/>
        <circle cx="${cxL + 1.2}" cy="${cy - 1.4}" r="${Math.max(1, pr * 0.35)}" fill="#ffffff"/>
      </g>
      <path d="M ${cxR - rx + 1} ${cy + 1} Q ${cxR} ${cy - 4} ${cxR + rx - 1} ${cy + 1}" fill="none" stroke="#1e1b1b" stroke-width="2.4" stroke-linecap="round"/>
    `;
  }

  return `
    <ellipse cx="${cxL}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff" stroke="#1e1b1b" stroke-width="1.5"/>
    <ellipse cx="${cxR}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff" stroke="#1e1b1b" stroke-width="1.5"/>
    <g class="mimo-pupil" data-cx="${cxL}" data-cy="${cy}" data-range="2.4">
      <circle cx="${cxL}" cy="${cy}" r="${pr}" fill="#1e1b1b"/>
      <circle cx="${cxL + 1.2}" cy="${cy - 1.4}" r="${Math.max(1, pr * 0.35)}" fill="#ffffff"/>
    </g>
    <g class="mimo-pupil" data-cx="${cxR}" data-cy="${cy}" data-range="2.4">
      <circle cx="${cxR}" cy="${cy}" r="${pr}" fill="#1e1b1b"/>
      <circle cx="${cxR + 1.2}" cy="${cy - 1.4}" r="${Math.max(1, pr * 0.35)}" fill="#ffffff"/>
    </g>
  `;
}

export function getMascotFaceSvg(mood = 'idle', className = 'brand-mascot-svg', categoryName = currentCategoryName) {
  const hatKey = getHatKey(categoryName);
  const mouth =
    mood === 'love' || mood === 'celebrate'
      ? '<path d="M 25 41 Q 32 49 39 41 Z" fill="#8a1b1b" stroke="#1e1b1b" stroke-width="1.6" stroke-linejoin="round"/><path d="M 29 44 Q 32 42 35 44 Q 32 46.5 29 44 Z" fill="#ec7d78"/>'
      : mood === 'wide'
        ? '<ellipse cx="32" cy="44" rx="4" ry="4.5" fill="#8a1b1b" stroke="#1e1b1b" stroke-width="1.6"/>'
        : mood === 'wink'
          ? '<path d="M 26 42 Q 32 46 38 41" fill="none" stroke="#1e1b1b" stroke-width="2" stroke-linecap="round"/>'
          : '<path d="M 26 42 Q 32 47 38 42 Z" fill="#8a1b1b" stroke="#1e1b1b" stroke-width="1.6" stroke-linejoin="round"/>';

  return `
    <svg class="${className}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="13" cy="34" r="5" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2.2"/>
      <circle cx="51" cy="34" r="5" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2.2"/>
      <rect x="14" y="13" width="36" height="38" rx="16" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2.5"/>
      ${renderHat(hatKey, 'face')}
      <path d="M 20 25 Q 25 22 29 24" fill="none" stroke="#1e1b1b" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M 35 24 Q 39 22 44 25" fill="none" stroke="#1e1b1b" stroke-width="2.6" stroke-linecap="round"/>
      ${renderEyes(mood, 24.5, 39.5, 32.5, 5, 5.8, 2.7)}
      <ellipse cx="19.5" cy="39.5" rx="3.4" ry="2" fill="#f2898a"/>
      <ellipse cx="44.5" cy="39.5" rx="3.4" ry="2" fill="#f2898a"/>
      ${mouth}
    </svg>
  `;
}

export function getMascotSvg(mood = 'wave', className = 'mascot-svg', categoryName = currentCategoryName) {
  const hatKey = getHatKey(categoryName);
  if (mood === 'peek') {
    return `
      <svg class="${className}" viewBox="0 0 144 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="44" cy="58" rx="5" ry="7" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>
        <ellipse cx="100" cy="58" rx="5" ry="7" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>
        <rect x="46" y="28" width="52" height="54" rx="22" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2.5"/>
        <path d="M 44 42 C 42 20 98 16 100 40 C 92 34 54 34 44 42 Z" fill="#2b2525" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M 58 24 Q 70 21 82 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <circle cx="88" cy="26" r="1.5" fill="#ffffff"/>
        <path d="M 54 43 Q 60 39 66 42" fill="none" stroke="#1e1b1b" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M 78 42 Q 84 39 90 43" fill="none" stroke="#1e1b1b" stroke-width="3.6" stroke-linecap="round"/>
        ${renderEyes('idle', 60, 84, 54)}
        <ellipse cx="53" cy="64" rx="4.8" ry="2.8" fill="#f2898a"/>
        <ellipse cx="91" cy="64" rx="4.8" ry="2.8" fill="#f2898a"/>
        <rect x="34" y="74" width="16" height="12" rx="6" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>
        <rect x="94" y="74" width="16" height="12" rx="6" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>
      </svg>
    `;
  }

  const isCelebrate = mood === 'celebrate' || mood === 'love';
  const mouthPath = isCelebrate
    ? 'M 63 82 Q 72 93 81 82 Z'
    : 'M 64 82 Q 72 90 80 82 Z';

  const armRight = isCelebrate
    ? `<path d="M 96 108 Q 116 92 118 74" fill="none" stroke="#1e1b1b" stroke-width="11" stroke-linecap="round"/>
       <path d="M 96 108 Q 116 92 118 74" fill="none" stroke="#b84422" stroke-width="6.5" stroke-linecap="round"/>
       <circle cx="119" cy="71" r="6" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>`
    : `<path d="M 96 108 Q 114 102 116 88" fill="none" stroke="#1e1b1b" stroke-width="11" stroke-linecap="round"/>
       <path d="M 96 108 Q 114 102 116 88" fill="none" stroke="#b84422" stroke-width="6.5" stroke-linecap="round"/>
       <circle cx="116" cy="85" r="6" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>`;

  const decor = isCelebrate || mood === 'wave'
    ? `<g class="mascot-decor" stroke="#1e1b1b" stroke-linecap="round" stroke-linejoin="round" fill="none">
         <path d="M 22 28 L 22 40 M 16 34 L 28 34" stroke-width="2"/>
         <path d="M 122 24 L 122 32 M 118 28 L 126 28" stroke-width="1.6"/>
         <circle cx="128" cy="48" r="3.5" stroke-width="1.7"/>
         <circle cx="20" cy="60" r="3" fill="#f6c343" stroke="none"/>
         <circle cx="112" cy="18" r="2.5" fill="#b84422" stroke="none"/>
       </g>`
    : '';

  return `
    <svg class="${className}" viewBox="0 0 144 144" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${decor}
      <g transform="translate(18, 86) rotate(-10)">
        <polygon points="0,8 14,2 28,8 42,2 42,32 28,38 14,32 0,38" fill="#fdfbf7" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
        <line x1="14" y1="2" x2="14" y2="32" stroke="#1e1b1b" stroke-width="1.5"/>
        <line x1="28" y1="8" x2="28" y2="38" stroke="#1e1b1b" stroke-width="1.5"/>
        <path d="M 6 18 Q 18 14 34 22" fill="none" stroke="#b84422" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/>
        <circle cx="34" cy="22" r="3" fill="#b84422" stroke="#1e1b1b" stroke-width="1.5"/>
      </g>
      <path d="M 48 98 C 48 88 96 88 96 98 L 100 124 C 100 130 44 130 44 124 Z" fill="#b84422" stroke="#1e1b1b" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M 72 100 Q 74 112 71 124" fill="none" stroke="#9a3619" stroke-width="2" stroke-linecap="round"/>
      <path d="M 50 104 Q 38 106 34 102" fill="none" stroke="#1e1b1b" stroke-width="11" stroke-linecap="round"/>
      <path d="M 50 104 Q 38 106 34 102" fill="none" stroke="#b84422" stroke-width="6.5" stroke-linecap="round"/>
      <circle cx="33" cy="102" r="5.5" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>
      ${armRight}
      <rect x="65" y="86" width="14" height="10" rx="4" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>
      <ellipse cx="44" cy="66" rx="5" ry="7" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>
      <ellipse cx="100" cy="66" rx="5" ry="7" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2"/>
      <rect x="46" y="38" width="52" height="54" rx="22" fill="#fbd2c0" stroke="#1e1b1b" stroke-width="2.5"/>
      ${renderHat(hatKey, 'full')}
      <path d="M 54 53 Q 60 49 66 52" fill="none" stroke="#1e1b1b" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M 78 52 Q 84 49 90 53" fill="none" stroke="#1e1b1b" stroke-width="3.6" stroke-linecap="round"/>
      ${renderEyes(mood, 60, 84, 64)}
      <ellipse cx="53" cy="74" rx="4.8" ry="2.8" fill="#f2898a"/>
      <ellipse cx="91" cy="74" rx="4.8" ry="2.8" fill="#f2898a"/>
      <path d="M 71 69 Q 74 72 71 74" fill="none" stroke="#1e1b1b" stroke-width="1.8" stroke-linecap="round"/>
      <path d="${mouthPath}" fill="#8a1b1b" stroke="#1e1b1b" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M 68 85 Q 72 83 76 85 Q 72 88 68 85 Z" fill="#ec7d78"/>
    </svg>
  `;
}

export function setMascotCategory(categoryName = '') {
  currentCategoryName = categoryName;
  const brandSlot = document.getElementById('brandMascot');
  if (brandSlot) {
    brandSlot.innerHTML = getMascotFaceSvg(currentBrandMood);
  }
  const companionBtn = document.getElementById('companionBtn');
  if (companionBtn) {
    companionBtn.innerHTML = getMascotSvg('wave', 'companion-mascot-svg');
  }
}

export function initBrandMascot() {
  const slot = document.getElementById('brandMascot');
  if (!slot) return;
  currentBrandMood = 'idle';
  slot.innerHTML = getMascotFaceSvg('idle');
}

export function reactBrandMascot(mood = 'wink', duration = 1100) {
  const slot = document.getElementById('brandMascot');
  if (!slot) return;

  currentBrandMood = mood;
  slot.innerHTML = getMascotFaceSvg(mood);
  slot.classList.remove('is-popped');
  void slot.offsetWidth;
  slot.classList.add('is-popped');

  clearTimeout(reactBrandMascot._timer);
  reactBrandMascot._timer = setTimeout(() => {
    currentBrandMood = 'idle';
    slot.innerHTML = getMascotFaceSvg('idle');
  }, duration);
}

export function initEyeTracking() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let rafId = 0;
  let lastX = window.innerWidth / 2;
  let lastY = window.innerHeight / 2;

  const updatePupils = () => {
    rafId = 0;
    const pupils = document.querySelectorAll('.mimo-pupil');
    for (const pupil of pupils) {
      const svg = pupil.closest('svg');
      if (!svg) continue;
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      const cx = Number(pupil.dataset.cx || 0);
      const cy = Number(pupil.dataset.cy || 0);
      const range = Number(pupil.dataset.range || 2.4);
      const vb = svg.viewBox.baseVal;
      const eyeScreenX = rect.left + (cx / vb.width) * rect.width;
      const eyeScreenY = rect.top + (cy / vb.height) * rect.height;

      const dx = lastX - eyeScreenX;
      const dy = lastY - eyeScreenY;
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(1, Math.hypot(dx, dy) / 140);

      const ox = (Math.cos(angle) * range * dist).toFixed(2);
      const oy = (Math.sin(angle) * range * dist).toFixed(2);
      pupil.setAttribute('transform', `translate(${ox}, ${oy})`);
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(updatePupils);
      }
    },
    { passive: true }
  );
}

export function getCategoryQuip(category) {
  const key = String(category || '').toLowerCase();
  if (key.includes('caf')) return 'Mint tea or espresso';
  if (key.includes('rest')) return 'Save room for dessert';
  if (key.includes('park')) return 'Great spot for a stroll';
  if (key.includes('cult')) return 'Look up at the details';
  return 'Checking this spot out';
}

const TOUR_STEPS = [
  {
    mood: 'wave',
    tag: 'Welcome to EMCHY',
    title: 'Your pocket guide to Tunis',
    desc: 'I am Mimo. Let me walk you through the discovery workspace, live sorting, and the software architecture powering EMCHY.',
    spotlight: null,
    details: null,
  },
  {
    mood: 'point',
    tag: 'Features · Workspace',
    title: 'Split feed and live map',
    desc: 'Filter by category, search neighborhoods in real time, and switch between Split, List, or Map views without losing your place.',
    spotlight: '.workspace',
    details: [
      { label: 'Search & Filter', value: 'Instant client + API filtering' },
      { label: 'Interactive Pins', value: 'Hover cards to highlight pins' },
    ],
  },
  {
    mood: 'peek',
    tag: 'Features · Sorting',
    title: 'Dynamic sort & geolocation',
    desc: 'Switch between Top rated, Most popular, or Nearest. Enabling your location calculates real Haversine distances in km.',
    spotlight: '.filter-strip',
    details: [
      { label: 'Top rated', value: 'ByRating strategy' },
      { label: 'Most popular', value: 'ByPopularity strategy' },
      { label: 'Nearest', value: 'ByDistance (Haversine)' },
    ],
  },
  {
    mood: 'celebrate',
    tag: 'SDA Architecture',
    title: 'Layered PHP & design patterns',
    desc: 'Built with a clean layered architecture separating API endpoints, business services, repositories, and interchangeable sort strategies.',
    spotlight: null,
    details: [
      { label: 'Singleton', value: 'Database::getConnection() PDO' },
      { label: 'Repository', value: 'PlaceRepository SQL isolation' },
      { label: 'Strategy', value: 'SortStrategy interface + 3 impls' },
      { label: 'Service + DI', value: 'PlaceService(repo, strategy)' },
    ],
  },
];

export function initOnboarding({ onDismiss } = {}) {
  const modal = document.getElementById('onboardModal');
  const artSlot = document.getElementById('onboardMascot');
  const tagEl = document.getElementById('onboardTag');
  const titleEl = document.getElementById('onboardTitle');
  const descEl = document.getElementById('onboardDesc');
  const detailsEl = document.getElementById('onboardDetails');
  const dotsEl = document.getElementById('onboardDots');
  const prevBtn = document.getElementById('onboardPrevBtn');
  const nextBtn = document.getElementById('onboardNextBtn');
  const skipBtn = document.getElementById('onboardSkipBtn');
  const backdrop = document.getElementById('onboardBackdrop');
  if (!modal || !artSlot) return;

  let currentStep = 0;

  const clearSpotlight = () => {
    document.querySelectorAll('.tour-spotlight').forEach((el) => el.classList.remove('tour-spotlight'));
  };

  const renderStep = (idx) => {
    currentStep = idx;
    const step = TOUR_STEPS[idx];
    artSlot.innerHTML = getMascotSvg(step.mood, 'onboard-mascot-svg');
    if (tagEl) tagEl.textContent = step.tag;
    if (titleEl) titleEl.textContent = step.title;
    if (descEl) descEl.textContent = step.desc;

    if (detailsEl) {
      if (step.details && step.details.length > 0) {
        detailsEl.classList.remove('hidden');
        detailsEl.innerHTML = step.details
          .map(
            (d) => `
            <div class="onboard-detail-row">
              <span class="onboard-detail-label">${d.label}</span>
              <span class="onboard-detail-val">${d.value}</span>
            </div>`
          )
          .join('');
      } else {
        detailsEl.classList.add('hidden');
        detailsEl.innerHTML = '';
      }
    }

    if (dotsEl) {
      dotsEl.innerHTML = TOUR_STEPS.map(
        (_, i) =>
          `<button type="button" class="onboard-dot ${i === idx ? 'active' : ''}" data-step="${i}" aria-label="Step ${i + 1}"></button>`
      ).join('');
      dotsEl.querySelectorAll('.onboard-dot').forEach((dot) => {
        dot.addEventListener('click', () => renderStep(Number(dot.dataset.step)));
      });
    }

    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.textContent = idx === TOUR_STEPS.length - 1 ? 'Start exploring' : 'Next →';

    clearSpotlight();
    if (step.spotlight) {
      document.querySelector(step.spotlight)?.classList.add('tour-spotlight');
    }
  };

  const openTour = (startAt = 0) => {
    renderStep(startAt);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  };

  const closeTour = () => {
    try {
      localStorage.setItem(ONBOARD_KEY, '1');
    } catch {
      // ignore
    }
    clearSpotlight();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    onDismiss?.();
  };

  prevBtn?.addEventListener('click', () => {
    if (currentStep > 0) renderStep(currentStep - 1);
  });

  nextBtn?.addEventListener('click', () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      renderStep(currentStep + 1);
    } else {
      closeTour();
    }
  });

  skipBtn?.addEventListener('click', closeTour);
  backdrop?.addEventListener('click', closeTour);

  let alreadyDone = false;
  try {
    alreadyDone = localStorage.getItem(ONBOARD_KEY) === '1';
  } catch {
    alreadyDone = false;
  }

  if (!alreadyDone) {
    openTour(0);
  }

  return { openTour };
}

export function initCompanion({ onOpenTour }) {
  const avatarBtn = document.getElementById('companionBtn');
  if (!avatarBtn) return;

  avatarBtn.innerHTML = getMascotSvg('wave', 'companion-mascot-svg');
  avatarBtn.addEventListener('click', () => onOpenTour?.(0));
}

export function triggerCompanionMood(mood = 'celebrate', message = '') {
  const avatarBtn = document.getElementById('companionBtn');
  const bubble = document.getElementById('companionBubble');
  if (!avatarBtn) return;

  avatarBtn.innerHTML = getMascotSvg(mood, 'companion-mascot-svg');
  avatarBtn.classList.remove('is-popped');
  void avatarBtn.offsetWidth;
  avatarBtn.classList.add('is-popped');

  if (bubble && message) {
    bubble.textContent = message;
    bubble.classList.add('is-visible');
  }

  clearTimeout(triggerCompanionMood._timer);
  triggerCompanionMood._timer = setTimeout(() => {
    avatarBtn.innerHTML = getMascotSvg('wave', 'companion-mascot-svg');
    bubble?.classList.remove('is-visible');
  }, 2400);
}
