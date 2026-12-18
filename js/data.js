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
