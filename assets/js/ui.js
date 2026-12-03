import { distanceKm, state } from './state.js';

const STAR_SVG = `<svg class="star-icon" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>`;
const ARROW_UP_RIGHT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7" /><path d="M7 7h10v10" /></svg>`;

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-open');
  toast.setAttribute('aria-hidden', 'false');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('is-open');
    toast.setAttribute('aria-hidden', 'true');
  }, 2800);
}

export function renderAuthSection({ onOpenAuth, onLogout }) {
  const container = document.getElementById('authSection');
  if (!container) return;

  if (state.user) {
    const initial = (state.user.name || 'U').trim().charAt(0).toUpperCase();
    container.innerHTML = `
      <div class="user-pill">
        <span class="user-avatar">${escapeHtml(initial)}</span>
        <span>${escapeHtml(state.user.name)}</span>
      </div>
      <button type="button" class="btn btn-ghost" id="logoutBtn">Log out</button>
    `;
    document.getElementById('logoutBtn')?.addEventListener('click', onLogout);
  } else {
    container.innerHTML = `
      <button type="button" class="btn-link" id="openLoginBtn">Log in</button>
      <button type="button" class="btn btn-primary" id="openSignupBtn">Sign up</button>
    `;
    document.getElementById('openLoginBtn')?.addEventListener('click', (e) => onOpenAuth('login', e.currentTarget));
    document.getElementById('openSignupBtn')?.addEventListener('click', (e) => onOpenAuth('register', e.currentTarget));
  }
}

export function renderCategoryChips(onSelectCategory) {
  const container = document.getElementById('categoryChips');
  if (!container) return;

  const chips = [
    `<button type="button" class="chip ${state.selectedCategory === null ? 'active' : ''}" data-category="">All</button>`,
    ...state.categories.map(
      (c) =>
        `<button type="button" class="chip ${Number(state.selectedCategory) === Number(c.id) ? 'active' : ''}" data-category="${c.id}">${escapeHtml(c.name)}</button>`
    ),
  ];

  container.innerHTML = chips.join('');
  container.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.category;
      onSelectCategory(val ? Number(val) : null);
    });
  });
}

let lastRenderedKeys = '';

export function renderPlacesList(places, { onSelectPlace, onHoverPlace }) {
  const list = document.getElementById('placesList');
  const countEl = document.getElementById('resultsCount');
  if (!list || !countEl) return;

  countEl.textContent = `${places.length} ${places.length === 1 ? 'place' : 'places'} found`;

  if (places.length === 0) {
    lastRenderedKeys = '';
    list.innerHTML = `
      <div class="empty-state">
        <strong>No matching places</strong>
        <p>Try clearing your search or switching categories</p>
      </div>
    `;
    return;
  }

  const nextKeys = places.map((p) => p.id).join(',');
  const shouldStagger = nextKeys !== lastRenderedKeys;
  lastRenderedKeys = nextKeys;

  list.innerHTML = places
    .map((p, index) => {
      const rating = Number(p.avg_rating || 0).toFixed(1);
      const count = Number(p.comment_count || 0);
      const isHighlighted = Number(p.id) === Number(state.activePlaceId);
      const staggerDelay = shouldStagger && index < 6 ? `${index * 35}ms` : '0ms';
      const enterClass = shouldStagger ? 'is-entering' : '';
      const distBadge =
        state.userCoords && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng))
          ? `<span class="meta-mono">${distanceKm(state.userCoords.lat, state.userCoords.lng, Number(p.lat), Number(p.lng)).toFixed(1)} km</span>`
          : p.address
            ? `<span>${escapeHtml(p.address)}</span>`
            : '';

      return `
        <article class="place-card ${enterClass} ${isHighlighted ? 'highlighted' : ''}" style="--stagger:${staggerDelay}" data-id="${p.id}" tabindex="0">
          <div class="place-card-top">
            <h3 class="place-title">${escapeHtml(p.name)}</h3>
            <span class="rating-pill">${STAR_SVG} ${rating}</span>
          </div>
          <div class="category-badge">${escapeHtml(p.category)} · <span class="meta-mono">${count}</span> ${count === 1 ? 'review' : 'reviews'}</div>
          ${p.description ? `<p class="place-desc">${escapeHtml(p.description)}</p>` : ''}
          ${distBadge ? `<div class="place-card-footer">${distBadge}</div>` : ''}
        </article>
      `;
    })
    .join('');

  list.querySelectorAll('.place-card').forEach((card) => {
    const id = Number(card.dataset.id);
    card.addEventListener('click', () => onSelectPlace(id));
    card.addEventListener('mouseenter', () => onHoverPlace(id));
    card.addEventListener('mouseleave', () => onHoverPlace(state.activePlaceId));
  });
}

export function openDrawer(place, comments, { onSubmitReview, onOpenAuth }) {
  const drawer = document.getElementById('placeDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const categoryEl = document.getElementById('drawerCategory');
  const body = document.getElementById('drawerBody');
  if (!drawer || !backdrop || !body || !categoryEl) return;

  categoryEl.textContent = place.category || 'Place';

  const rating = Number(place.avg_rating || 0).toFixed(1);
  const reviewCount = comments.length;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.lat},${place.lng}`)}`;

  const reviewFormHtml = state.user
    ? `
      <form id="reviewForm" class="review-form">
        <div class="star-picker" role="radiogroup" aria-label="Rating">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) =>
                `<button type="button" class="star-btn active" data-rating="${n}" aria-label="${n} stars">${STAR_SVG}</button>`
            )
            .join('')}
        </div>
        <textarea id="reviewText" placeholder="Share what stood out about this place" required></textarea>
        <p id="reviewError" class="form-error hidden"></p>
        <button type="submit" class="btn btn-primary">Post review</button>
      </form>
    `
    : `
      <div class="review-login-prompt">
        <span>Log in to rate and review</span>
        <button type="button" id="drawerLoginBtn" class="btn btn-primary">Log in</button>
      </div>
    `;

  const commentsHtml =
    comments.length === 0
      ? '<p class="drawer-empty-reviews">No reviews yet</p>'
      : comments
          .map(
            (c) => `
          <div class="review-item">
            <div class="review-header">
              <span class="review-author">
                <span class="user-avatar">${escapeHtml(
                  (c.author || 'U').charAt(0).toUpperCase()
                )}</span>
                ${escapeHtml(c.author)}
              </span>
              <span class="rating-pill">${STAR_SVG} ${Number(c.rating)}</span>
            </div>
            <p class="review-text">${escapeHtml(c.text)}</p>
            <span class="review-date">${escapeHtml(c.created_at || '')}</span>
          </div>
        `
          )
          .join('');

  body.innerHTML = `
    <div>
      <h2 class="drawer-title">${escapeHtml(place.name)}</h2>
      <div class="drawer-stats">
        <span class="drawer-rating-box">${STAR_SVG} ${rating}</span>
        <span class="meta-mono">${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}</span>
      </div>
    </div>

    ${place.description ? `<p class="drawer-description">${escapeHtml(place.description)}</p>` : ''}

    <div class="drawer-address">
      <span>${escapeHtml(place.address || `${Number(place.lat).toFixed(4)}, ${Number(place.lng).toFixed(4)}`)}</span>
      <a href="${mapsUrl}" target="_blank" rel="noopener" class="drawer-directions-link">Directions ${ARROW_UP_RIGHT_SVG}</a>
    </div>

    <div>
      <div class="drawer-section-header">
        <h3 class="drawer-section-title">Reviews (<span class="meta-mono">${reviewCount}</span>)</h3>
        ${!state.user ? '<button type="button" id="drawerLoginBtn" class="text-action-btn">Log in to review</button>' : ''}
      </div>
      <div class="reviews-list">${commentsHtml}</div>
    </div>

    ${
      state.user
        ? `<div>
            <h3 class="drawer-section-title">Write a review</h3>
            ${reviewFormHtml}
          </div>`
        : ''
    }
  `;

  drawer.classList.add('is-open');
  backdrop.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');

  if (state.user) {
    let selectedRating = 5;
    const starBtns = body.querySelectorAll('.star-btn');
    const paintStars = (val) => {
      starBtns.forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.rating) <= val);
      });
    };
    starBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.dataset.rating);
        paintStars(selectedRating);
      });
    });

    const form = document.getElementById('reviewForm');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = document.getElementById('reviewText')?.value.trim() || '';
      const errEl = document.getElementById('reviewError');
      if (!text) {
        if (errEl) {
          errEl.textContent = 'Write a short comment before submitting';
          errEl.classList.remove('hidden');
        }
        return;
      }
      if (errEl) errEl.classList.add('hidden');
      try {
        await onSubmitReview(place.id, text, selectedRating);
      } catch (err) {
        if (errEl) {
          errEl.textContent = err.message;
          errEl.classList.remove('hidden');
        }
      }
    });
  } else {
    document.getElementById('drawerLoginBtn')?.addEventListener('click', (e) => onOpenAuth('login', e.currentTarget));
  }
}

export function closeDrawer() {
  const drawer = document.getElementById('placeDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  if (!drawer || !backdrop) return;
  drawer.classList.remove('is-open');
  backdrop.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
}
