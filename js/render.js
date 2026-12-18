function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function photo(product) {
  return `<div class="photo">
    ${product.thumbnail ? `<img src="${escapeHtml(product.thumbnail)}" alt="${escapeHtml(product.title)}">` : ''}
    <span class="placeholder" ${product.thumbnail ? 'hidden' : ''}>Нет фото</span>
  </div>`;
}

function price(value) {
  return value === null ? 'Цена не указана' : value.toFixed(2) + ' $';
}

export function message(text, error = false) {
  return `<p class="message ${error ? 'error' : ''}" role="status">${escapeHtml(text)}</p>`;
}

function favoriteButton(id, favorites) {
  const selected = favorites.includes(id);
  return `<button type="button" data-action="favorite" data-id="${id}" class="favorite ${selected ? 'active' : ''}" aria-pressed="${selected}">${selected ? 'Удалить из избранного' : 'В избранное'}</button>`;
}

export function productList(products, favorites = [], emptyText = 'Ничего не найдено.') {
  if (!products.length) return '<p>Показано товаров: 0</p>' + message(emptyText);
  return `<p>Показано товаров: ${products.length}</p>
    <div class="grid">${products.map(product => `<article class="card" data-id="${product.id}" tabindex="0">
      ${photo(product)}
      <h3>${escapeHtml(product.title)}</h3>
      <p class="price">${price(product.price)}</p>
      <p>Рейтинг: ${product.rating === null ? 'Нет оценки' : product.rating.toFixed(1)}</p>
      <div class="card-actions"><a href="#product/${product.id}">Подробнее</a>
        ${favoriteButton(product.id, favorites)}
      </div>
    </article>`).join('')}</div>`;
}

export function filters(categories, query, category) {
  return `<div class="filters">
    <label>Поиск по названию
      <input id="search" type="search" placeholder="Название товара" value="${escapeHtml(query)}">
    </label>
    <label>Категория
      <select id="category"><option value="">Все категории</option>
        ${categories.map(item => `<option value="${escapeHtml(item.slug)}" ${item.slug === category ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}
      </select>
    </label>
  </div>`;
}

export function productDetails(product, back = '#catalog', favorites = []) {
  return `<a href="${back}">← К списку</a><section class="detail">
    ${photo(product)}
    <h2>${escapeHtml(product.title)}</h2>
    <p class="price">${price(product.price)}</p>
    <p>Рейтинг: ${product.rating === null ? 'Нет оценки' : product.rating.toFixed(1)}</p>
    <p>${escapeHtml(product.description)}</p>
    <p>Бренд: ${escapeHtml(product.brand)}</p>
    <p>Категория: ${escapeHtml(product.category)}</p>
    <p>Остаток: ${product.stock === null ? 'Не указан' : product.stock}</p>
    ${favoriteButton(product.id, favorites)}
  </section>`;
}

export function profile(user) {
  if (!user) return '<a href="#login">Войти</a>';
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'Пользователь';
  return `<div class="user">
    ${user.image ? `<img class="avatar" src="${escapeHtml(user.image)}" alt="Аватар">` : ''}
    <span>${escapeHtml(name)}</span><button type="button" id="logout">Выйти</button>
  </div>`;
}

export function loginForm(notice = '') {
  return `<h2>Вход</h2><form id="login-form" class="form" novalidate>
    ${notice ? message(notice) : ''}
    <label>Логин<input name="username" autocomplete="username"></label>
    <label>Пароль<input type="password" name="password" autocomplete="current-password"></label>
    <p id="login-error" class="error" role="alert"></p>
    <button type="submit">Войти</button>
    <p class="hint">Тестовый аккаунт: emilys / emilyspass</p>
  </form>`;
}

export function createForm() {
  return `<h2>Добавить товар</h2><form id="create-form" class="form" novalidate>
    <label>Название<input name="title" aria-describedby="title-error">
      <span id="title-error" class="field-error"></span></label>
    <label>Цена, $<input type="number" name="price" step="any" aria-describedby="price-error">
      <span id="price-error" class="field-error"></span></label>
    <label>Описание<textarea name="description" aria-describedby="description-error"></textarea>
      <span id="description-error" class="field-error"></span></label>
    <p id="create-error" class="error" role="alert"></p>
    <button type="submit">Добавить</button>
  </form>`;
}
