// Maps 1:1 to EMCHY PHP endpoints (auth.php, places.php, comments.php)
// Falls back to interactive Demo Mode when PHP/MySQL is not running.

const DEMO_PLACES = [
  {
    id: 1,
    name: 'Café des Délices',
    category_id: 1,
    category: 'Cafés',
    description: 'Cliffside terrace overlooking the bay with mint tea, espresso, and sunset views.',
    address: 'Sidi Bou Said, Tunis',
    lat: 36.8705,
    lng: 10.3471,
    avg_rating: 4.8,
    comment_count: 2,
  },
  {
    id: 2,
    name: 'Dar El Jeld',
    category_id: 2,
    category: 'Restaurants',
    description: 'Traditional courtyard dining serving classic Tunisian couscous, brik, and pastries.',
    address: 'Medina of Tunis',
    lat: 36.7985,
    lng: 10.1687,
    avg_rating: 4.9,
    comment_count: 1,
  },
  {
    id: 3,
    name: 'Belvedere Park',
    category_id: 3,
    category: 'Parks',
    description: 'Historic hilltop park with shaded walking trails, pine trees, and panoramic city views.',
    address: 'Avenue Taieb Mhiri, Tunis',
    lat: 36.8211,
    lng: 10.1725,
    avg_rating: 4.3,
    comment_count: 1,
  },
  {
    id: 4,
    name: 'Bardo National Museum',
    category_id: 4,
    category: 'Culture',
    description: 'World-renowned collection of Roman mosaics housed in a 19th-century Beylical palace.',
    address: 'Le Bardo, Tunis',
    lat: 36.8094,
    lng: 10.1344,
    avg_rating: 4.7,
    comment_count: 1,
  },
  {
    id: 5,
    name: 'La Marsa Corniche',
    category_id: 3,
    category: 'Parks',
    description: 'Breezy seaside promenade popular for evening walks, gelato, and oceanfront cafés.',
    address: 'La Marsa, Tunis',
    lat: 36.8832,
    lng: 10.3324,
    avg_rating: 4.6,
    comment_count: 1,
  },
];

const DEMO_COMMENTS = {
  1: [
    { id: 101, author: 'Amine', rating: 5, text: 'Unbeatable sunset view over the marina.', created_at: '2026-11-18 17:40:00' },
    { id: 102, author: 'Salma', rating: 5, text: 'Pine-nut mint tea is a must-try.', created_at: '2026-11-12 15:10:00' },
  ],
  2: [
    { id: 103, author: 'Youssef', rating: 5, text: 'Incredible courtyard architecture and service.', created_at: '2026-11-20 20:15:00' },
  ],
  3: [
    { id: 104, author: 'Nour', rating: 4, text: 'Great spot for a morning walk.', created_at: '2026-11-05 09:30:00' },
  ],
  4: [
    { id: 105, author: 'Karim', rating: 5, text: 'The mosaic halls are breathtaking.', created_at: '2026-11-01 11:20:00' },
  ],
  5: [
    { id: 106, author: 'Lina', rating: 5, text: 'Lively atmosphere every evening.', created_at: '2026-11-14 19:00:00' },
  ],
};

let demoMode = false;
let demoUser = null;

export function isDemoMode() {
  return demoMode;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function request(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('NON_JSON_RESPONSE');
  }

  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}

export const api = {
  async me() {
    if (demoMode) {
      return demoUser ? { logged_in: true, name: demoUser.name } : { logged_in: false };
    }
    try {
      return await request('auth.php?action=me');
    } catch (err) {
      if (err.message === 'NON_JSON_RESPONSE' || err instanceof TypeError) {
        demoMode = true;
        return { logged_in: false };
      }
      throw err;
    }
  },

  async login(email, password) {
    if (demoMode) {
      if (!email || !password) throw new Error('Wrong email or password');
      demoUser = { name: email.split('@')[0] || 'Explorer', email };
      return { message: 'Logged in', name: demoUser.name };
    }
    return request('auth.php?action=login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(name, email, password) {
    if (demoMode) {
      if (!name || !email.includes('@') || password.length < 6) {
        throw new Error('Invalid name, email, or password (min 6 characters)');
      }
      demoUser = { name, email };
      return { message: 'Registered' };
    }
    return request('auth.php?action=register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  async logout() {
    if (demoMode) {
      demoUser = null;
      return { message: 'Logged out' };
    }
    return request('auth.php?action=logout', { method: 'POST' });
  },

  async listPlaces({ category = null, sort = 'rating', lat = null, lng = null } = {}) {
    if (!demoMode) {
      try {
        const params = new URLSearchParams();
        if (category) params.set('category', String(category));
        if (sort) params.set('sort', sort);
        if (sort === 'distance' && lat !== null && lng !== null) {
          params.set('lat', String(lat));
          params.set('lng', String(lng));
        }
        return await request(`places.php?${params.toString()}`);
      } catch (err) {
        if (err.message === 'NON_JSON_RESPONSE' || err instanceof TypeError) {
          demoMode = true;
        } else {
          throw err;
        }
      }
    }

    let items = DEMO_PLACES.map((p) => ({ ...p }));
    if (category) {
      items = items.filter((p) => Number(p.category_id) === Number(category));
    }
    if (sort === 'popular') {
      items.sort((a, b) => b.comment_count - a.comment_count);
    } else if (sort === 'distance' && lat !== null && lng !== null) {
      items.sort((a, b) => haversineKm(lat, lng, a.lat, a.lng) - haversineKm(lat, lng, b.lat, b.lng));
    } else {
      items.sort((a, b) => b.avg_rating - a.avg_rating);
    }
    return items;
  },

  async getPlace(id) {
    if (demoMode) {
      const found = DEMO_PLACES.find((p) => Number(p.id) === Number(id));
      if (!found) throw new Error('Place not found');
      return { ...found };
    }
    return request(`places.php?id=${encodeURIComponent(id)}`);
  },

  async listComments(placeId) {
    if (demoMode) {
      return (DEMO_COMMENTS[placeId] || []).map((c) => ({ ...c }));
    }
    return request(`comments.php?place_id=${encodeURIComponent(placeId)}`);
  },

  async addComment(placeId, text, rating) {
    if (demoMode) {
      if (!demoUser) throw new Error('Login required');
      const list = DEMO_COMMENTS[placeId] || (DEMO_COMMENTS[placeId] = []);
      if (list.some((c) => c.author === demoUser.name)) {
        throw new Error('You already reviewed this place');
      }
      list.unshift({
        id: Date.now(),
        author: demoUser.name,
        rating,
        text,
        created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      });
      const place = DEMO_PLACES.find((p) => Number(p.id) === Number(placeId));
      if (place) {
        place.comment_count = list.length;
        place.avg_rating = Number((list.reduce((s, c) => s + c.rating, 0) / list.length).toFixed(1));
      }
      return { message: 'Comment added' };
    }
    return request('comments.php', {
      method: 'POST',
      body: JSON.stringify({ place_id: placeId, text, rating }),
    });
  },
};
