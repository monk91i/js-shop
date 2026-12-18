import { getProducts, getProduct, getCategories, searchProducts, getCategoryProducts, login, getProfile, addProduct } from './api.js';
import { prepareProduct, prepareProducts, filterProducts, validateProduct } from './data.js';
import { message, productList, productDetails, filters, profile, loginForm, createForm } from './render.js';
import { getFavoriteIds, saveFavoriteIds, getToken, saveToken } from './storage.js';

const app = document.querySelector('#app');
let currentRequest = 0;
let categories = [];
let query = '';
let category = '';
let searchTimer;
let favorites = getFavoriteIds();
let favoriteProducts = [];
let backPage = '#catalog';
let user = null;
let loginMessage = '';
let returnToCreate = false;
const createdProducts = [];

function updateProfile() {
  document.querySelector('#profile').innerHTML = profile(user);
}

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
      results.innerHTML = productList(filterProducts([...createdProducts, ...prepareProducts(products)], query, category), favorites);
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
        const created = createdProducts.find(product => product.id === id);
        html = productDetails(created || prepareProduct(await getProduct(id)), backPage, favorites);
      }
    } else if (hash === '#favorites') {
      backPage = '#favorites';
      const products = [];
      for (const id of favorites) {
        try {
          const created = createdProducts.find(product => product.id === id);
          const product = created || await getProduct(id);
          products.push(product);
        } catch (error) {
          if (error.status !== 404) throw error;
        }
      }
      if (requestId !== currentRequest) return;
      favoriteProducts = prepareProducts(products);
      favorites = favorites.filter(id => favoriteProducts.some(product => product.id === id));
      saveFavoriteIds(favorites);
      updateFavorites();
      html = '<h2>Избранное</h2>' + productList(favoriteProducts, favorites, 'В избранном пусто.');
    } else if (hash === '#login') {
      html = loginForm(loginMessage);
    } else if (hash === '#create') {
      if (!user) {
        returnToCreate = true;
        loginMessage = 'Для добавления товара нужно войти.';
        location.hash = '#login';
        return;
      }
      html = createForm();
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

document.querySelector('.header').addEventListener('click', event => {
  if (event.target.id !== 'logout') return;
  try {
    saveToken('');
    user = null;
    returnToCreate = false;
    loginMessage = '';
    updateProfile();
    location.hash = '#catalog';
  } catch {
    app.innerHTML = message('Не удалось завершить сеанс в браузере.', true);
  }
});

async function submitLogin(form) {
  const errorText = form.querySelector('#login-error');
  const username = form.elements.username.value.trim();
  const password = form.elements.password.value;
  errorText.textContent = '';
  if (!username || !password) {
    errorText.textContent = 'Введите логин и пароль.';
    return;
  }
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Вход...';
  try {
    const auth = await login(username, password);
    const currentUser = await getProfile(auth.accessToken);
    saveToken(auth.accessToken);
    user = currentUser;
    loginMessage = '';
    updateProfile();
    location.hash = returnToCreate ? '#create' : '#catalog';
    returnToCreate = false;
  } catch (error) {
    errorText.textContent = error.status === 400 || error.status === 401
      ? 'Неверный логин или пароль.' : 'Не удалось войти. Проверьте подключение к интернету.';
  } finally {
    button.disabled = false;
    button.textContent = 'Войти';
  }
}

async function submitProduct(form) {
  if (!user || !getToken()) {
    location.hash = '#login';
    return;
  }
  const values = {
    title: form.elements.title.value,
    price: form.elements.price.value,
    description: form.elements.description.value
  };
  const errors = validateProduct(values);
  ['title', 'price', 'description'].forEach(field => {
    form.querySelector('#' + field + '-error').textContent = errors[field] || '';
    form.elements[field].setAttribute('aria-invalid', Boolean(errors[field]));
  });
  form.querySelector('#create-error').textContent = '';
  if (Object.keys(errors).length) return;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = 'Отправка...';
  try {
    const product = { title: values.title.trim(), price: Number(values.price), description: values.description.trim() };
    const result = await addProduct(product, getToken());
    const newProduct = prepareProduct({
      id: result.id + createdProducts.length,
      title: product.title,
      price: product.price,
      description: product.description
    });
    createdProducts.unshift(newProduct);
    query = '';
    category = '';
    location.hash = '#catalog';
  } catch {
    form.querySelector('#create-error').textContent = 'Не удалось добавить товар. Попробуйте ещё раз.';
  } finally {
    button.disabled = false;
    button.textContent = 'Добавить';
  }
}

app.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'login-form') submitLogin(event.target);
  if (event.target.id === 'create-form') submitProduct(event.target);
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
  if (event.target.matches?.('.avatar')) event.target.hidden = true;
}, true);

async function start() {
  app.innerHTML = message('Загрузка...');
  const token = getToken();
  if (token) {
    try {
      user = await getProfile(token);
    } catch (error) {
      if (error.status === 401) saveToken('');
    }
  }
  updateProfile();
  updateFavorites();
  window.addEventListener('hashchange', showPage);
  showPage();
}

start();
