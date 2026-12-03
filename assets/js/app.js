import { api, isDemoMode } from './api.js';
import { highlightPin, initMap, invalidateMapSize, renderMapPlaces, setUserLocationMarker } from './map.js';
import { initBrandMascot, initCompanion, initEyeTracking, initOnboarding, reactBrandMascot, setMascotCategory, triggerCompanionMood } from './mascot.js';
import { extractCategories, getFilteredPlaces, state, togglePlaceLike } from './state.js';
import {
  closeDrawer,
  openDrawer,
  renderAuthSection,
  renderCategoryChips,
  renderPlacesList,
  showToast,
} from './ui.js';

let authTab = 'login';

async function loadPlaces({ initial = false } = {}) {
  const places = await api.listPlaces({
    category: state.selectedCategory,
    sort: state.sort,
    lat: state.userCoords?.lat ?? null,
    lng: state.userCoords?.lng ?? null,
  });

  state.places = places;
  if (initial || state.categories.length === 0) {
    state.allPlaces = places;
    state.categories = extractCategories(places);
    renderCategoryChips(handleSelectCategory);
  }

  if (isDemoMode()) {
    document.getElementById('demoBadge')?.classList.remove('hidden');
  }

  refreshView();
}

function refreshView() {
  const filtered = getFilteredPlaces();
  renderPlacesList(filtered, {
    onSelectPlace: handleSelectPlace,
    onHoverPlace: (id) => highlightPin(id, false),
    onToggleLike: (id) => {
      const liked = togglePlaceLike(id);
      reactBrandMascot(liked ? 'love' : 'wink', 1200);
      triggerCompanionMood(liked ? 'love' : 'wave', liked ? 'Saved spot' : 'Removed');
      return liked;
    },
    onResetFilters: () => {
      state.selectedCategory = null;
      state.searchQuery = '';
      const searchInput = document.getElementById('searchInput');
      if (searchInput) searchInput.value = '';
      renderCategoryChips(handleSelectCategory);
      loadPlaces();
    },
  });
  renderMapPlaces(filtered, state.activePlaceId);
}

async function handleSelectCategory(categoryId) {
  state.selectedCategory = categoryId;
  state.activePlaceId = null;
  const cat = state.categories.find((c) => Number(c.id) === Number(categoryId));
  setMascotCategory(cat ? cat.name : '');
  renderCategoryChips(handleSelectCategory);
  await loadPlaces();
}

async function handleSelectPlace(placeId) {
  state.activePlaceId = placeId;
  highlightPin(placeId, true);
  refreshView();
  reactBrandMascot('love', 1400);

  try {
    const [place, comments] = await Promise.all([api.getPlace(placeId), api.listComments(placeId)]);
    triggerCompanionMood('love', place.name);
    openDrawer(place, comments, {
      onSubmitReview: handleSubmitReview,
      onOpenAuth: openAuthModal,
    });
  } catch (err) {
    showToast(err.message || 'Could not load place details');
  }
}

async function handleSubmitReview(placeId, text, rating) {
  await api.addComment(placeId, text, rating);
  showToast('Review added', { success: true });
  triggerCompanionMood('celebrate', 'Nice pick');
  await loadPlaces();
  await handleSelectPlace(placeId);
}

function requestLocation({ sortAfter = false } = {}) {
  const locStatus = document.getElementById('locationStatus');
  if (!navigator.geolocation) {
    showToast('Geolocation is not supported by your browser');
    return;
  }
  if (locStatus) {
    locStatus.textContent = 'Locating...';
    locStatus.classList.remove('hidden');
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      state.userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setUserLocationMarker(state.userCoords);
      if (locStatus) locStatus.textContent = 'Using your location';
      if (sortAfter) {
        await loadPlaces();
      } else {
        refreshView();
      }
    },
    async () => {
      // Graceful fallback to Tunis center so Nearest sort still works
      state.userCoords = { lat: 36.8065, lng: 10.1815 };
      if (locStatus) locStatus.textContent = 'Default city center';
      showToast('Location permission denied — using city center');
      if (sortAfter) {
        await loadPlaces();
      }
    },
    { timeout: 6000 }
  );
}

function openAuthModal(tab = 'login', triggerEl = null) {
  authTab = tab;
  const modal = document.getElementById('authModal');
  const card = modal?.querySelector('.modal-card');
  const titleEl = document.getElementById('authModalTitle');
  const nameGroup = document.getElementById('nameFieldGroup');
  const submitBtn = document.getElementById('authSubmitBtn');
  const errorEl = document.getElementById('authError');

  if (card && triggerEl instanceof HTMLElement) {
    const rect = triggerEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 - window.innerWidth / 2;
    const cy = rect.top + rect.height / 2 - window.innerHeight / 2;
    card.style.setProperty('--modal-origin', `calc(50% + ${Math.round(cx)}px) calc(50% + ${Math.round(cy)}px)`);
  } else if (card) {
    card.style.setProperty('--modal-origin', 'center center');
  }

  document.querySelectorAll('.auth-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === tab);
  });

  if (tab === 'register') {
    nameGroup?.classList.remove('hidden');
    if (titleEl) titleEl.textContent = 'Create an account';
    if (submitBtn) submitBtn.textContent = 'Create account';
  } else {
    nameGroup?.classList.add('hidden');
    if (titleEl) titleEl.textContent = 'Log in to EMCHY';
    if (submitBtn) submitBtn.textContent = 'Log in';
  }

  errorEl?.classList.add('hidden');
  modal?.classList.add('is-open');
  modal?.setAttribute('aria-hidden', 'false');
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  modal?.classList.remove('is-open');
  modal?.setAttribute('aria-hidden', 'true');
}

async function handleLogout() {
  await api.logout();
  state.user = null;
  renderAuthSection({ onOpenAuth: openAuthModal, onLogout: handleLogout });
  showToast('Logged out');
  if (state.activePlaceId) {
    handleSelectPlace(state.activePlaceId);
  }
}

function bindEvents() {
  document.getElementById('searchInput')?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    refreshView();
  });

  document.getElementById('brandReset')?.addEventListener('click', (e) => {
    e.preventDefault();
    state.selectedCategory = null;
    state.searchQuery = '';
    state.activePlaceId = null;
    setMascotCategory('');
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = '';
    closeDrawer();
    renderCategoryChips(handleSelectCategory);
    loadPlaces();
  });

  document.querySelectorAll('.view-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.viewMode = btn.dataset.view;
      document.getElementById('workspace')?.setAttribute('data-view', state.viewMode);
      document.querySelectorAll('.view-btn').forEach((b) => b.classList.toggle('active', b === btn));
      invalidateMapSize();
    });
  });

  document.querySelectorAll('.sort-pill').forEach((pill) => {
    pill.addEventListener('click', async () => {
      const nextSort = pill.dataset.sort;
      state.sort = nextSort;
      document.querySelectorAll('.sort-pill').forEach((p) => p.classList.toggle('active', p === pill));

      if (nextSort === 'distance' && !state.userCoords) {
        requestLocation({ sortAfter: true });
      } else {
        await loadPlaces();
      }
    });
  });

  document.getElementById('locateBtn')?.addEventListener('click', () => requestLocation({ sortAfter: state.sort === 'distance' }));

  document.getElementById('closeDrawerBtn')?.addEventListener('click', () => {
    state.activePlaceId = null;
    closeDrawer();
    refreshView();
  });
  document.getElementById('drawerBackdrop')?.addEventListener('click', () => {
    state.activePlaceId = null;
    closeDrawer();
    refreshView();
  });

  document.getElementById('closeAuthModalBtn')?.addEventListener('click', closeAuthModal);
  document.getElementById('authModalBackdrop')?.addEventListener('click', closeAuthModal);

  document.querySelectorAll('.auth-tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => openAuthModal(tabBtn.dataset.tab));
  });

  document.getElementById('authForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('authName')?.value.trim() || '';
    const email = document.getElementById('authEmail')?.value.trim() || '';
    const password = document.getElementById('authPassword')?.value || '';
    const errEl = document.getElementById('authError');

    if (errEl) errEl.classList.add('hidden');

    try {
      if (authTab === 'register') {
        await api.register(name, email, password);
        await api.login(email, password);
        showToast('Account created and logged in', { success: true });
      } else {
        await api.login(email, password);
        showToast('Logged in', { success: true });
      }

      const me = await api.me();
      state.user = me.logged_in ? { name: me.name } : null;
      renderAuthSection({ onOpenAuth: openAuthModal, onLogout: handleLogout });
      closeAuthModal();
      if (state.activePlaceId) {
        handleSelectPlace(state.activePlaceId);
      }
    } catch (err) {
      if (errEl) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
      const card = document.querySelector('#authModal .modal-card');
      if (card) {
        card.classList.remove('is-shaking');
        void card.offsetWidth;
        card.classList.add('is-shaking');
      }
    }
  });
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a, .btn-link, .text-action-btn, .chip, .sort-pill, .view-btn');
    if (link && !link.closest('#brandReset')) {
      reactBrandMascot('wink', 900);
    }
  });
}

async function bootstrap() {
  try {
    initBrandMascot();
    initEyeTracking();
    initMap('mapContainer', handleSelectPlace, {
      onZoomIn: () => {
        reactBrandMascot('wide', 1100);
        triggerCompanionMood('wide', 'Closer look');
      },
    });
    bindEvents();

    const me = await api.me();
    state.user = me.logged_in ? { name: me.name } : null;
    renderAuthSection({ onOpenAuth: openAuthModal, onLogout: handleLogout });

    await loadPlaces({ initial: true });
    const tour = initOnboarding();
    initCompanion({
      onOpenTour: () => tour?.openTour(0),
    });
  } catch (err) {
    console.error('EMCHY bootstrap error:', err);
    const countEl = document.getElementById('resultsCount');
    if (countEl) countEl.textContent = `Error loading app: ${err.message}`;
  }
}

bootstrap();
