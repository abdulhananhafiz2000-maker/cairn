import test from 'node:test';
import assert from 'node:assert/strict';
import { POPULAR_ARRANGEMENTS } from '../data/catalog';
import {
  addItemToBasket,
  deleteCatalogProduct,
  formatCurrency,
  loadStoredCatalog,
  removeBasketItem,
  saveStoredCatalog,
  slugifyProductId,
  summarizeBasket,
  toggleFavoriteId,
  updateBasketItemQuantity,
  upsertCatalogProduct,
  validateContactForm,
  validateNewsletterEmail,
  validateProductForm,
  type StorageLike,
} from './storefrontLogic';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

test('formatCurrency formats consistent PKR prices with thousand separators', () => {
  assert.equal(formatCurrency(34500), 'PKR 34,500');
  assert.equal(formatCurrency(58000), 'PKR 58,000');
  assert.equal(formatCurrency(0), 'PKR 0');
});

test('toggleFavoriteId adds and removes product IDs cleanly', () => {
  const once = toggleFavoriteId([], 'travertine-pleat-lamp');
  assert.deepEqual(once, ['travertine-pleat-lamp']);

  const twice = toggleFavoriteId(once, 'carved-oak-low-bench');
  assert.deepEqual(twice, ['travertine-pleat-lamp', 'carved-oak-low-bench']);

  const removed = toggleFavoriteId(twice, 'travertine-pleat-lamp');
  assert.deepEqual(removed, ['carved-oak-low-bench']);
});

test('basket helpers add, increment, decrement, remove, and summarize totals in PKR', () => {
  let basket = addItemToBasket([], 'travertine-pleat-lamp', 1);
  basket = addItemToBasket(basket, 'travertine-pleat-lamp', 1);
  basket = addItemToBasket(basket, 'carved-oak-low-bench', 1);

  let summary = summarizeBasket(basket, POPULAR_ARRANGEMENTS);
  assert.equal(summary.totalItems, 3);
  assert.equal(summary.subtotal, 34500 * 2 + 58000);
  assert.equal(summary.lines.length, 2);

  basket = updateBasketItemQuantity(basket, 'carved-oak-low-bench', -1);
  summary = summarizeBasket(basket, POPULAR_ARRANGEMENTS);
  assert.equal(summary.totalItems, 2);
  assert.equal(summary.lines.length, 1);

  basket = removeBasketItem(basket, 'travertine-pleat-lamp');
  summary = summarizeBasket(basket, POPULAR_ARRANGEMENTS);
  assert.equal(summary.totalItems, 0);
  assert.equal(summary.subtotal, 0);
});

test('validateContactForm enforces required fields and email format', () => {
  const emptyErrors = validateContactForm({
    name: '',
    email: '',
    topic: '',
    message: '',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.topic);
  assert.ok(emptyErrors.message);

  const validErrors = validateContactForm({
    name: 'Clara',
    email: 'clara@example.com',
    topic: 'Room styling & curation',
    message: 'Looking for lighting and oak seating for a living room.',
  });
  assert.deepEqual(validErrors, {});
});

test('validateNewsletterEmail rejects empty/malformed emails and accepts valid emails', () => {
  assert.ok(validateNewsletterEmail(''));
  assert.ok(validateNewsletterEmail('hello@invalid'));
  assert.equal(validateNewsletterEmail('studio@cairnandlinen.test'), null);
});

test('admin catalog helpers validate, upsert, delete, and persist products cleanly', () => {
  const invalidErrors = validateProductForm({
    name: 'A',
    subtitle: '',
    price: '-10',
    dimensions: '',
    materials: '',
    description: 'Short',
    imageSrc: '',
  });
  assert.ok(invalidErrors.name);
  assert.ok(invalidErrors.subtitle);
  assert.ok(invalidErrors.price);
  assert.ok(invalidErrors.description);

  const id = slugifyProductId('Travertine Plinth Table', POPULAR_ARRANGEMENTS.map((p) => p.id));
  assert.equal(id, 'travertine-plinth-table');

  const added = upsertCatalogProduct(POPULAR_ARRANGEMENTS, {
    id,
    name: 'Travertine Plinth Table',
    subtitle: 'Monolithic stone side table',
    price: 75000,
    dimensions: '45 × 45 × 40 cm',
    materials: 'Honed travertine',
    description: 'Solid honed travertine block side table with soft chamfered edges.',
    imageSrc: '/src/assets/images/product_travertine_lamp_1796212019497.jpg',
    imageAlt: 'Travertine Plinth Table',
  });
  assert.equal(added.length, 5);

  const updated = upsertCatalogProduct(added, {
    ...added[0],
    price: 39000,
  });
  assert.equal(updated[0].price, 39000);

  const removed = deleteCatalogProduct(updated, id);
  assert.equal(removed.length, 4);

  const storage = createMemoryStorage();
  saveStoredCatalog(storage, updated);
  const loaded = loadStoredCatalog(storage, POPULAR_ARRANGEMENTS);
  assert.equal(loaded[0].price, 39000);
  assert.equal(loaded.length, 5);
});
