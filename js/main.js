import { getProducts, getProduct } from './api.js';
import { prepareProduct, prepareProducts } from './data.js';
import { message, productList, productDetails } from './render.js';

const app = document.querySelector('#app');
let currentRequest = 0;

async function showPage() {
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
      html = productList(prepareProducts(await getProducts()));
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
