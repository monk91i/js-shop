const baseUrl = 'https://dummyjson.com';

async function request(path, options = {}) {
  const response = await fetch(baseUrl + path, options);
  if (!response.ok) {
    const error = new Error(response.status === 404 ? 'Товар не найден.' : 'Не удалось выполнить запрос.');
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export async function getProducts() {
  const data = await request('/products?limit=30');
  return data.products;
}

export function getProduct(id) {
  return request('/products/' + encodeURIComponent(id));
}

export async function searchProducts(query) {
  const data = await request('/products/search?q=' + encodeURIComponent(query) + '&limit=30');
  return data.products;
}

export function getCategories() {
  return request('/products/categories');
}

export async function getCategoryProducts(category) {
  const data = await request('/products/category/' + encodeURIComponent(category) + '?limit=30');
  return data.products;
}

export function login(username, password) {
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
}

export function getProfile(token) {
  return request('/auth/me', {
    headers: { Authorization: 'Bearer ' + token }
  });
}

export function addProduct(product, token) {
  return request('/products/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(product)
  });
}
