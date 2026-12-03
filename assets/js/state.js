export const state = {
  user: null, // { name } or null
  allPlaces: [], // unfiltered list used to extract categories
  places: [], // currently fetched places (sorted & category-filtered by backend)
  categories: [], // [{ id, name }]
  selectedCategory: null,
  sort: 'rating', // 'rating' | 'popular' | 'distance'
  searchQuery: '',
  userCoords: null, // { lat, lng }
  activePlaceId: null,
  viewMode: 'split', // 'split' | 'list' | 'map'
};

export function distanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function extractCategories(places) {
  const map = new Map();
  for (const p of places) {
    if (p.category_id && p.category && !map.has(Number(p.category_id))) {
      map.set(Number(p.category_id), p.category);
    }
  }
  return Array.from(map.entries())
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getFilteredPlaces() {
  const q = state.searchQuery.trim().toLowerCase();
  if (!q) return state.places;
  return state.places.filter((p) => {
    const haystack = [p.name, p.category, p.description, p.address]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
