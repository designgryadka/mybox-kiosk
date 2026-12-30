import {mountPromotions} from './promotions.js';
import {mountBannerStrip} from './banner-strip.js';
import {mountCatalogScroll} from './catalog-scroll.js';
import {mountCatalogNav} from './catalog-nav.js';
import {mountVariantSwitch, mountTagPage, followGroups, stuckAt} from './catalog-variants.js';
import {mountSearchKeyboard} from './search-keyboard.js';
import {mountLoginButton} from './login-button.js';
import {riseOnScroll, roll, bump, pop, fly} from './motion.js';
import { rolls } from './rolls.js';
import { readCart, saveCart, totals, meal, rubles } from './cart-data.js';
import { openDish } from './dish.js';
import { categories, sections, cardOffers, wideCards, allAvailable } from './catalog-data.js';

import {version, usePromoHeader, useBannerStrip, useModalDish, useModalCart, useCollapsingPromo, useNavToggle, useSearchKeyboard, useVariantSwitch, useLoginButton, catalogVariant, cartUrl, homeUrl} from './version.js';
document.querySelector('main > a').href = homeUrl;
document.body.classList.add('v' + version);
document.body.classList.toggle('modal-products', useModalDish);
if (usePromoHeader) {
  document.body.classList.add('promo-header');
  const catalog = document.querySelector('main.catalog');
  catalog.querySelector('.brand').src = 'assets/home/logo.svg';
  catalog.querySelector('.language img').src = 'assets/home/country.svg';
  catalog.querySelector('#search').placeholder = 'Найти блюдо';
  mountPromotions(catalog);
}
if (useBannerStrip) {
  const catalog = document.querySelector('main.catalog');
  catalog.querySelector('#search').placeholder = 'Найти блюдо';
  mountBannerStrip(catalog);
}
if (useLoginButton) mountLoginButton(document.querySelector('main.catalog > .language'), 'catalog');
if (useModalCart) {
  document.querySelector('.basket').prepend(document.querySelector('.thumbnails'));
}

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const search = document.querySelector('#search');
const {tags} = catalogVariant;
document.querySelector('main.catalog').classList.toggle('two-columns', catalogVariant.columns === 2);
// The element that scrolls: the list of dishes, or the whole page with the tags.
const scroller = tags ? mountTagPage(document.querySelector('main.catalog'), nav, menu, search) : menu;
if (useCollapsingPromo) mountCatalogScroll(document.querySelector('main.catalog'), scroller, !tags);
if (useVariantSwitch) mountVariantSwitch(document.querySelector('main.catalog'));
let cart = readCart();
if (useNavToggle && !tags) {
  // Kept with the order, so the column stays hidden after a visit to the basket.
  mountCatalogNav(document.querySelector('main.catalog'), nav, menu, !!cart.navHidden, hidden => {
    cart.navHidden = hidden;
    saveCart(cart);
  });
}
const path = name => name === 'sauces' ? 'assets/catalog/sauces.png' : `assets/catalog/webp/${name}.webp`;
const cards = [];
let shownPrice = 0;
const groups = [];
const template = document.querySelector('#product');

const isAvailable = name => allAvailable || !rolls[name].unavailable;

function image(name) {
  const img = new Image();
  img.src = path(name);
  img.alt = '';
  return img;
}

// The photo of a dish just added flies to the basket before its preview appears there.
function updateBasket(flying) {
  const previews = Object.keys(cart.lines).slice(0, useModalCart ? 3 : 5).reverse().map(id => {
    const img = new Image();
    img.src = meal(id).photo;
    img.alt = '';
    img.dataset.dish = id;
    return img;
  });
  const thumbnails = document.querySelector('.thumbnails');
  const shown = new Set([...thumbnails.children].map(img => img.dataset.dish));
  const total = document.querySelector('.basket output');
  const {price} = totals(cart);
  thumbnails.replaceChildren(...previews);
  if (flying) {
    const preview = previews.find(img => img.dataset.dish === flying.name);
    const delay = fly(flying.photo, preview ?? document.querySelector('.basket'));
    if (preview && !shown.has(flying.name)) pop(preview, delay);
    bump(document.querySelector('.basket'), delay);
  }
  const text = rubles(price);
  if (total.textContent !== text) roll(total, text, price > shownPrice);
  shownPrice = price;
  for (const {card, name} of cards) {
    if (!isAvailable(name)) continue;
    const count = cart.lines[name]?.count ?? 0;
    const output = card.querySelector('output');
    roll(output, count || '', count > Number(output.textContent));
    card.classList.toggle('selected', count > 0);
  }
}

function changeLine(name, item, photo) {
  if (!item.count) delete cart.lines[name];
  else {
    const {count, extras, accessories, noodle, removed} = item;
    cart.lines[name] = {count, extras, accessories, noodle, removed: [...(removed ?? [])]};
  }
  saveCart(cart);
  updateBasket(photo && {name, photo});
}

function applyCardOffer(card, name, product) {
  const {isNew, sale, value} = cardOffers[name] ?? {};
  card.querySelector('strong').replaceWith(document.querySelector('#card-price').content.cloneNode(true));
  const tags = document.querySelector('#card-tags').content.firstElementChild.cloneNode(true);
  if (!isNew && product.badge !== 'NEW') tags.querySelector('.tag-new').remove();
  if (sale) {
    const previous = card.querySelector('del');
    previous.textContent = rubles(Math.round(product.price / 0.9));
    previous.hidden = false;
  } else tags.querySelector('.tag-sale').remove();
  const benefit = tags.querySelector('.tag-value');
  if (value) {
    benefit.src = `assets/catalog/card/value${value}.svg`;
    benefit.alt = `Выгода ${value}%`;
  } else if (!sale) benefit.remove();
  if (tags.childElementCount) card.querySelector('.photo').append(tags);
}

function makeProduct(name) {
  const card = template.content.firstElementChild.cloneNode(true);
  cards.push({name, card});
  const product = rolls[name];
  card.querySelector('img').src = wideCards[name] ?? product.photo;
  card.classList.toggle('wide', name in wideCards);
  const open = card.querySelector('.open-dish');
  open.textContent = product.name;
  open.onclick = () => {
    const item = {name, ...cart.lines[name]};
    openDish(item, () => changeLine(name, item));
  };
  card.querySelector('small').textContent = product.portion;
  if (useModalDish) {
    card.querySelector('p').remove();
    applyCardOffer(card, name, product);
  } else {
    card.querySelector('p').textContent = product.description;
    if (product.badge) card.querySelector('.photo').dataset.badge = product.badge;
  }
  card.querySelector('strong').textContent = rubles(product.price);
  if (!isAvailable(name)) {
    open.disabled = true;
    card.querySelector('.counter').remove();
    card.querySelector('.unavailable').hidden = false;
    return card;
  }
  for (const delta of [-1, 1]) {
    card.querySelector(delta > 0 ? '.plus' : '.minus').onclick = () => {
      const line = cart.lines[name] ?? {count: 0};
      changeLine(name, {...line, count: Math.max(0, line.count + delta)},
        delta > 0 && card.querySelector('.photo > img'));
    };
  }
  return card;
}

function promo(name) {
  const tile = document.createElement('div');
  tile.className = 'promo ' + name;
  tile.append(image(name));
  tile.firstChild.alt = 'Освежающие новинки';
  return tile;
}

for (const {title, items} of sections) {
  const section = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = title;
  section.append(heading);
  for (const name of items) {
    section.append(name === 'berries' ? promo(name) : makeProduct(name));
  }
  menu.append(section);
  groups.push(section);
}

riseOnScroll(scroller, menu.querySelectorAll('h2, article, .promo'));

const empty = document.createElement('p');
menu.append(empty);
empty.hidden = true;

const normalize = text => text.toLowerCase().replaceAll('ё', 'е');

function filter() {
  const query = normalize(search.value.trim());
  for (const entry of nav.children) entry.setAttribute("aria-pressed", "false");
  groups.forEach((group, i) => {
    const {title, items} = sections[i];
    items.forEach((id, index) => {
      const dish = rolls[id];
      group.children[index + 1].hidden = !!query && (!dish ||
        !normalize([title, dish.name, dish.description].join(' ')).includes(query));
    });
    group.hidden = !group.querySelector('article:not([hidden])');
  });
  empty.hidden = groups.some(group => !group.hidden);
  empty.textContent = 'Ничего не найдено';
  scroller.scrollTop = tags ? stuckAt * parseFloat(getComputedStyle(document.documentElement).fontSize) : 0;
}
search.addEventListener('input', filter);
if (useSearchKeyboard) mountSearchKeyboard(document.querySelector('main.catalog'), search);

const goTo = tags && followGroups(scroller, nav, groups, index => nav.children[categories.findIndex(entry => entry[2] === index)]);

categories.forEach(([title, name, target], i) => {
  const button = document.createElement('button');
  const icon = document.createElement('span');
  if (tags) button.textContent = title.replace('\n', ' ');
  else if (typeof name === 'number') {
    icon.className = 'category-cell';
    icon.style.backgroundPosition = `${name % 3 * 50}% ${Math.floor(name / 3) * 50}%`;
  } else {
    icon.className = name;
    icon.append(image(name));
  }
  if (!tags) button.append(icon, title);
  button.setAttribute('aria-pressed', String(target === 0));
  button.onclick = () => {
    if (search.value) {
      search.value = '';
      filter();
    }
    for (const entry of nav.children) entry.setAttribute('aria-pressed', String(entry === button));
    groups.forEach(group => { group.hidden = target === undefined; });
    empty.hidden = target !== undefined;
    if (!empty.hidden) empty.textContent = 'В этой категории пока нет блюд';
    if (tags) goTo(button, groups[target]);
    else if (empty.hidden) menu.scrollTo({ top: groups[target].offsetTop - groups[0].offsetTop, behavior: 'smooth' });
  };
  nav.append(button);
});

const sheet = document.querySelector('#cart-sheet');
document.querySelector('.basket').onclick = () => {
  if (!useModalCart) return location.assign(cartUrl);
  const frame = document.createElement('iframe');
  frame.title = 'Корзина';
  frame.src = cartUrl;
  sheet.replaceChildren(frame);
  sheet.showModal();
};
sheet.onclose = () => {
  sheet.replaceChildren();
  cart = readCart();
  updateBasket();
};
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    cart = readCart();
    updateBasket();
  }
});
updateBasket();
