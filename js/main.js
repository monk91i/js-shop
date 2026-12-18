import { getProducts, getProduct, getCategories, searchProducts, getCategoryProducts } from './api.js';
import { prepareProduct, prepareProducts, filterProducts } from './data.js';
import { message, productList, productDetails, filters } from './render.js';
import { getFavoriteIds, saveFavoriteIds } from './storage.js';

const app = document.querySelector('#app');
let currentRequest = 0;
let categories = [];
let query = '';
let category = '';
let searchTimer;
let favorites = getFavoriteIds();
let favoriteProducts = [];
let backPage = '#catalog';

function updateFavorites() {
  document.querySelector('#favorites-count').textContent = favorites.length;
  app.querySelectorAll('[data-action="favorite"]').forEach(button => {
    const selected = favorites.includes(Number(button.dataset.id));
    button.textContent = selected ? 'Удалить из избранного' : 'В избранное';
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', selected);
  });
}

async function loadCatalog(preferCategory = false) {
  const results = document.querySelector('#results');
  if (!results) return;
  const requestId = ++currentRequest;
  results.innerHTML = message('Загрузка...');
  try {
    let products;
    if (preferCategory && category) products = await getCategoryProducts(category);
    else if (query.trim()) products = await searchProducts(query.trim());
    else if (category) products = await getCategoryProducts(category);
    else products = await getProducts();
    if (requestId === currentRequest) {
      results.innerHTML = productList(filterProducts(prepareProducts(products), query, category), favorites);
    }
  } catch {
    if (requestId === currentRequest) results.innerHTML = message('Не удалось загрузить товары. Проверьте подключение к интернету.', true);
  }
}

async function showPage() {
  clearTimeout(searchTimer);
  const requestId = ++currentRequest;
  const hash = location.hash || '#catalog';
  app.innerHTML = message('Загрузка...');
  try {
    let html;
    if (hash.startsWith('#product/')) {
      const id = Number(hash.slice(9));
      if (!Number.isInteger(id) || id <= 0) {
        html = '<a href="#catalog">← К списку</a>' + message('Товар не найден.', true);
      } else {
        html = productDetails(prepareProduct(await getProduct(id)), backPage, favorites);
      }
    } else if (hash === '#favorites') {
      backPage = '#favorites';
      const products = await Promise.all(favorites.map(async id => {
        try {
          return await getProduct(id);
        } catch (error) {
          if (error.status === 404) return null;
          throw error;
        }
      }));
      if (requestId !== currentRequest) return;
      favoriteProducts = prepareProducts(products.filter(Boolean));
      favorites = favorites.filter(id => favoriteProducts.some(product => product.id === id));
      saveFavoriteIds(favorites);
      updateFavorites();
      html = '<h2>Избранное</h2>' + productList(favoriteProducts, favorites, 'В избранном пусто.');
    } else {
      backPage = '#catalog';
      if (!categories.length) categories = await getCategories();
      if (requestId !== currentRequest) return;
      app.innerHTML = '<h2>Каталог</h2>' + filters(categories, query, category) + '<div id="results"></div>';
      await loadCatalog();
      return;
    }
    if (requestId === currentRequest) app.innerHTML = html;
  } catch (error) {
    if (requestId === currentRequest) {
      app.innerHTML = '<a href="#catalog">← К списку</a>' + message(error.status === 404 ? 'Товар не найден.' : 'Не удалось загрузить данные. Проверьте подключение к интернету.', true);
    }
  }
}

app.addEventListener('click', event => {
  const favorite = event.target.closest('[data-action="favorite"]');
  if (favorite) {
    event.preventDefault();
    const id = Number(favorite.dataset.id);
    const updated = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
    try {
      saveFavoriteIds(updated);
      favorites = updated;
      if (location.hash === '#favorites') {
        favoriteProducts = favoriteProducts.filter(product => favorites.includes(product.id));
        app.innerHTML = '<h2>Избранное</h2>' + productList(favoriteProducts, favorites, 'В избранном пусто.');
      }
      updateFavorites();
    } catch {
      app.innerHTML = message('Не удалось сохранить избранное в браузере.', true);
    }
    return;
  }
  const card = event.target.closest('.card');
  if (card) location.hash = '#product/' + card.dataset.id;
});

app.addEventListener('input', event => {
  if (event.target.id !== 'search') return;
  query = event.target.value;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => loadCatalog(), 350);
});

app.addEventListener('change', event => {
  if (event.target.id !== 'category') return;
  category = event.target.value;
  clearTimeout(searchTimer);
  loadCatalog(true);
});

app.addEventListener('keydown', event => {
  if (event.target.matches('.card') && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    location.hash = '#product/' + event.target.dataset.id;
  }
});

document.addEventListener('error', event => {
  if (event.target.matches?.('.photo img')) {
    event.target.hidden = true;
    event.target.nextElementSibling.hidden = false;
  }
}, true);

window.addEventListener('hashchange', showPage);
updateFavorites();
showPage();
