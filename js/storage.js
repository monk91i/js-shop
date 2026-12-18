export function getFavoriteIds() {
  try {
    const ids = JSON.parse(localStorage.getItem('shop-favorites') || '[]');
    return Array.isArray(ids) ? [...new Set(ids.filter(id => Number.isInteger(id) && id > 0))] : [];
  } catch {
    return [];
  }
}

export function saveFavoriteIds(ids) {
  localStorage.setItem('shop-favorites', JSON.stringify(ids));
}

export function getToken() {
  try {
    return localStorage.getItem('shop-token') || '';
  } catch {
    return '';
  }
}

export function saveToken(token) {
  if (token) localStorage.setItem('shop-token', token);
  else localStorage.removeItem('shop-token');
}
