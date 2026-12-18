import { getProducts, getProduct, getCategories, searchProducts, getCategoryProducts } from './api.js';
import { prepareProduct, prepareProducts, filterProducts } from './data.js';
import { message, productList, productDetails, filters } from './render.js';

const app = document.querySelector('#app');
let currentRequest = 0;
let categories = [];
let query = '';
let category = '';
let searchTimer;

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
      results.innerHTML = productList(filterProducts(prepareProducts(products), query, category));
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
        html = productDetails(prepareProduct(await getProduct(id)));
      }
    } else {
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
showPage();
