let map = null;
let markersLayer = null;
let userMarker = null;
const markerById = new Map();

export function initMap(containerId, onSelectPlace, { onZoomIn } = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (typeof window.L === 'undefined') {
    container.innerHTML =
      '<div class="empty-state" style="margin:24px;">Map tiles unavailable offline. Use the list view to browse places.</div>';
    return;
  }

  map = window.L.map(containerId, { zoomControl: true }).setView([36.8189, 10.1658], 12);

  window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  markersLayer = window.L.layerGroup().addTo(map);
  map._onSelectPlace = onSelectPlace;

  let prevZoom = map.getZoom();
  map.on('zoomend', () => {
    const nextZoom = map.getZoom();
    if (nextZoom > prevZoom) {
      onZoomIn?.(nextZoom);
    }
    prevZoom = nextZoom;
  });
}

export function renderMapPlaces(places, activePlaceId) {
  if (!map || !markersLayer) return;

  markersLayer.clearLayers();
  markerById.clear();

  const bounds = [];

  for (const place of places) {
    const lat = Number(place.lat);
    const lng = Number(place.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const isActive = Number(place.id) === Number(activePlaceId);
    const ratingText = Number(place.avg_rating || 0).toFixed(1);

    const icon = window.L.divIcon({
      className: '',
      html: `<div class="custom-pin ${isActive ? 'active' : ''}"><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>${ratingText}</div>`,
      iconSize: [56, 28],
      iconAnchor: [28, 14],
    });

    const marker = window.L.marker([lat, lng], { icon });
    marker.bindTooltip(`${place.name} · ${place.category}`, { direction: 'top', offset: [0, -10] });
    marker.on('click', () => {
      if (map._onSelectPlace) map._onSelectPlace(place.id);
    });

    marker.addTo(markersLayer);
    markerById.set(Number(place.id), marker);
    bounds.push([lat, lng]);
  }

  if (bounds.length > 0 && !activePlaceId) {
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
  }
}

export function highlightPin(placeId, panTo = false) {
  if (!map) return;
  for (const [id, marker] of markerById.entries()) {
    const el = marker.getElement()?.querySelector('.custom-pin');
    if (!el) continue;
    if (Number(id) === Number(placeId)) {
      el.classList.add('active');
      if (panTo) {
        map.panTo(marker.getLatLng(), { animate: true });
      }
    } else {
      el.classList.remove('active');
    }
  }
}

export function setUserLocationMarker(coords) {
  if (!map || !coords || typeof window.L === 'undefined') return;
  if (userMarker) {
    userMarker.setLatLng([coords.lat, coords.lng]);
  } else {
    userMarker = window.L.circleMarker([coords.lat, coords.lng], {
      radius: 8,
      color: '#fdfbf7',
      weight: 2,
      fillColor: '#1f1b16',
      fillOpacity: 1,
    })
      .bindTooltip('You are here')
      .addTo(map);
  }
  map.setView([coords.lat, coords.lng], 13);
}

export function invalidateMapSize() {
  if (map) {
    setTimeout(() => map.invalidateSize(), 50);
  }
}
