import {accompaniments} from './dish-options.js';
import {cartKey as storageKey} from './version.js';
import { rolls } from './rolls.js';
import { product, extraPrice } from './catalog-data.js';

export const meals = {
  mango: { ...product, photo: 'assets/catalog/webp/mango.webp' },
  soup: { name: 'Суп Том Ям с курицей и креветками', portion: '1 шт / 393 г', price: 495 },
  chicken: { name: 'Ролл Вечное сияние Курицы-шиитаке', price: 345, previous: 520 },
  salmon: { name: 'Ролл Филадельфия классическая', price: 560, previous: 620 },
  caesar: { name: 'Ролл Цезарь с курицей', price: 375, previous: 520 }
};

export const sides = {wasabi: 'Васаби', ginger: 'Имбирь', soy: 'Соевый соус', sticks: 'Палочки'};

export function readCart() {
  return JSON.parse(sessionStorage.getItem(storageKey)) ?? {
    lines: Object.fromEntries(Object.keys(meals).map(id => [id, {count: 1}])),
    sides: {wasabi: 1},
    promo: ''
  };
}

export function saveCart(cart) {
  sessionStorage.setItem(storageKey, JSON.stringify(cart));
}

// Drops the phone number with everything that belongs to its owner, and the hidden categories. The dishes stay.
export function forgetCustomer() {
  const cart = readCart();
  for (const key of ['phone', 'spendBonus', 'email', 'receipt', 'navHidden']) delete cart[key];
  saveCart(cart);
}

// Forgets the whole paid order: dishes, promo code, customer, service and payment.
// The empty cart is saved, a missing one would bring the demo dishes back.
export function resetOrder() {
  saveCart({lines: {}, sides: {}, promo: ''});
}

// Refreshing any page signs the customer out, moving between pages does not.
if (performance.getEntriesByType('navigation')[0]?.type === 'reload') forgetCustomer();

export function meal(id) {
  if (rolls[id]) return rolls[id];
  const item = meals[id];
  return item
    ? {portion: product.portion, photo: `assets/cart/${id}.webp`, ...item}
    : {...product, photo: `assets/catalog/webp/${id}.webp`};
}

export function unitPrice(id, line) {
  const sidesPrice = accompaniments.reduce((sum, side) => sum + side.price * (line.accessories?.[side.id] ?? 0), 0);
  return meal(id).price + sidesPrice + (line.extras ?? []).reduce((price, count) => price + count * extraPrice, 0);
}

export function totals(cart) {
  let count = 0, price = 0;
  for (const [id, line] of Object.entries(cart.lines)) {
    count += line.count;
    price += line.count * unitPrice(id, line);
  }
  return {count, price};
}

export const rubles = amount => amount.toLocaleString('ru-RU') + ' ₽';
