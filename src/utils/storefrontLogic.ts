import type { ArrangementProduct } from '../data/catalog';

export interface BasketItem {
  productId: string;
  quantity: number;
}

export interface BasketSummary {
  totalItems: number;
  subtotal: number;
  lines: Array<{
    product: ArrangementProduct;
    quantity: number;
    lineTotal: number;
  }>;
}

export interface ContactFormValues {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export interface StudioInquiry extends ContactFormValues {
  id: string;
  createdAt: string;
  status: 'new' | 'reviewed';
}

export interface ProductFormValues {
  name: string;
  subtitle: string;
  price: string;
  dimensions: string;
  materials: string;
  description: string;
  imageSrc: string;
}

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CATALOG_STORAGE_KEY = 'cairn_linen_catalog_v1';
export const INQUIRIES_STORAGE_KEY = 'cairn_linen_inquiries_v1';

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `PKR ${safeAmount.toLocaleString('en-US')}`;
}

export function toggleFavoriteId(favorites: string[], productId: string): string[] {
  if (favorites.includes(productId)) {
    return favorites.filter((id) => id !== productId);
  }
  return [...favorites, productId];
}

export function addItemToBasket(
  basket: BasketItem[],
  productId: string,
  quantity = 1
): BasketItem[] {
  if (quantity <= 0) {
    return basket;
  }
  const existing = basket.find((item) => item.productId === productId);
  if (existing) {
    return basket.map((item) =>
      item.productId === productId
        ? { ...item, quantity: item.quantity + quantity }
        : item
    );
  }
  return [...basket, { productId, quantity }];
}

export function updateBasketItemQuantity(
  basket: BasketItem[],
  productId: string,
  delta: number
): BasketItem[] {
  return basket
    .map((item) =>
      item.productId === productId
        ? { ...item, quantity: item.quantity + delta }
        : item
    )
    .filter((item) => item.quantity > 0);
}

export function removeBasketItem(basket: BasketItem[], productId: string): BasketItem[] {
  return basket.filter((item) => item.productId !== productId);
}

export function summarizeBasket(
  basket: BasketItem[],
  catalog: ArrangementProduct[]
): BasketSummary {
  const byId = new Map(catalog.map((product) => [product.id, product]));
  const lines: BasketSummary['lines'] = [];
  let totalItems = 0;
  let subtotal = 0;

  for (const item of basket) {
    const product = byId.get(item.productId);
    if (!product || item.quantity <= 0) {
      continue;
    }
    const lineTotal = product.price * item.quantity;
    lines.push({
      product,
      quantity: item.quantity,
      lineTotal,
    });
    totalItems += item.quantity;
    subtotal += lineTotal;
  }

  return {
    totalItems,
    subtotal,
    lines,
  };
}

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Please enter your name.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Please enter at least 2 characters.';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.topic.trim()) {
    errors.topic = 'Please choose what you would like help with.';
  }

  if (!values.message.trim()) {
    errors.message = 'Please share a few details about your space or arrangement.';
  } else if (values.message.trim().length < 10) {
    errors.message = 'Please include a short note (at least 10 characters).';
  }

  return errors;
}

export function validateNewsletterEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Please enter an email address.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Please enter a valid email address (for example, name@domain.com).';
  }
  return null;
}

export function validateProductForm(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Enter a product title (at least 2 characters).';
  }
  if (!values.subtitle.trim()) {
    errors.subtitle = 'Enter a short material or category subtitle.';
  }
  const numericPrice = Number(values.price);
  if (!values.price.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
    errors.price = 'Enter a valid price in PKR greater than 0.';
  }
  if (!values.dimensions.trim()) {
    errors.dimensions = 'Enter dimensions.';
  }
  if (!values.materials.trim()) {
    errors.materials = 'Enter materials.';
  }
  if (!values.description.trim() || values.description.trim().length < 10) {
    errors.description = 'Enter a description (at least 10 characters).';
  }
  if (!values.imageSrc.trim()) {
    errors.imageSrc = 'Select or provide an image path.';
  }

  return errors;
}

export function slugifyProductId(name: string, existingIds: string[]): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'studio-object';

  if (!existingIds.includes(base)) {
    return base;
  }
  let counter = 2;
  while (existingIds.includes(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function upsertCatalogProduct(
  catalog: ArrangementProduct[],
  nextProduct: ArrangementProduct
): ArrangementProduct[] {
  const exists = catalog.some((item) => item.id === nextProduct.id);
  if (exists) {
    return catalog.map((item) => (item.id === nextProduct.id ? nextProduct : item));
  }
  return [...catalog, nextProduct];
}

export function deleteCatalogProduct(
  catalog: ArrangementProduct[],
  productId: string
): ArrangementProduct[] {
  return catalog.filter((item) => item.id !== productId);
}

export function loadStoredCatalog(
  storage: StorageLike | null,
  fallback: ArrangementProduct[]
): ArrangementProduct[] {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    const valid = parsed.every(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        Number.isFinite(item.price)
    );
    return valid ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredCatalog(
  storage: StorageLike | null,
  catalog: ArrangementProduct[]
): void {
  if (!storage) return;
  try {
    storage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(catalog));
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
}

export function loadStoredInquiries(storage: StorageLike | null): StudioInquiry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(INQUIRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredInquiries(
  storage: StorageLike | null,
  inquiries: StudioInquiry[]
): void {
  if (!storage) return;
  try {
    storage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(inquiries));
  } catch {
    // Ignore storage errors cleanly
  }
}
