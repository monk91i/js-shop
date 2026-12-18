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
