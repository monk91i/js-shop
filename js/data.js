function text(value, fallback) {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

export function prepareProduct(product) {
  return {
    id: product.id,
    title: text(product.title, 'Без названия'),
    description: text(product.description, 'Описание отсутствует.'),
    brand: text(product.brand, 'Не указан'),
    category: text(product.category, 'Без категории'),
    thumbnail: text(product.thumbnail, ''),
    price: Number.isFinite(product.price) ? product.price : null,
    rating: Number.isFinite(product.rating) ? product.rating : null,
    stock: Number.isFinite(product.stock) ? product.stock : null
  };
}

export function prepareProducts(products) {
  return products.map(prepareProduct);
}

export function filterProducts(products, query, category) {
  return products.filter(product => {
    const matchesTitle = product.title.toLowerCase().includes(query.trim().toLowerCase());
    const matchesCategory = !category || product.category === category;
    return matchesTitle && matchesCategory;
  });
}

export function validateProduct(values) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const price = Number(values.price);
  if (title.length < 3 || title.length > 60) errors.title = 'Название должно содержать от 3 до 60 символов.';
  if (!values.price.trim() || !Number.isFinite(price) || price <= 0) errors.price = 'Введите цену больше 0.';
  if (description.length < 20) errors.description = 'В описании должно быть не меньше 20 символов.';
  return errors;
}
