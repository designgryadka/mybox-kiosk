import './home-link.js';
import {roll, bump, fold} from './motion.js';
import {mountLoginButton} from './login-button.js';
import {accompaniments} from './dish-options.js';
import {extras, noodleNames} from './catalog-data.js';
import {readCart, saveCart, meal, totals, sides, unitPrice, rubles} from './cart-data.js';
import {createKeyboard, letters, promoKeys} from './keyboard.js';

import {version, useModalCart, useBonusStep, useRussianPromo, useLoginButton, catalogUrl, bonusUrl, checkoutUrl} from './version.js';
document.body.classList.add('v' + version);
let cart = readCart();
const find = selector => document.querySelector(selector);
const clone = selector => find(selector).content.firstElementChild.cloneNode(true);
const promo = find('.code');
const field = find('#code');
const notice = find('.notice');

function leaveCart() {
  const sheet = window.frameElement?.closest('dialog');
  if (sheet) sheet.close();
  else location.assign(catalogUrl);
}
if (useLoginButton) mountLoginButton(find('.bar .language'), 'cart');
if (useModalCart) {
  document.body.classList.add('sheet-cart');
  find('.close-cart').hidden = false;
  find('.close-cart').onclick = leaveCart;
  find('.cart footer').append(find('.clear'));
}

function countLabel(n) {
  if (n % 100 >= 11 && n % 100 <= 14) return 'товаров';
  if (n % 10 === 1) return 'товар';
  return [2, 3, 4].includes(n % 10) ? 'товара' : 'товаров';
}

function refresh() {
  const {count, price} = totals(cart);
  find('h1').textContent = count ? `${count} ${countLabel(count)} на ${rubles(price)}` : 'Корзина пуста';
  find('.clear').disabled = !count;
  find('.checkout').textContent = count ? 'Оформить ' + rubles(price) : 'В каталог';
  find('.promo-open span').textContent = cart.promo ? 'Промокод: ' + cart.promo : 'Ввести промокод';
  saveCart(cart);
}

function controls(parent, name, initial, change) {
  const box = clone('#adjust');
  const [minus, plus] = box.querySelectorAll('button');
  minus.ariaLabel = 'Уменьшить: ' + name;
  plus.ariaLabel = 'Увеличить: ' + name;
  let current = initial;
  let shown = initial;
  function draw() {
    roll(box.querySelector('output'), current, current > shown);
    shown = current;
    minus.disabled = !current;
    parent.classList.toggle('active', current > 0);
  }
  function adjust(delta) {
    current += delta;
    change(current);
    draw();
    refresh();
    bump(find('.checkout'));
  }
  minus.onclick = () => adjust(-1);
  plus.onclick = () => adjust(1);
  draw();
  parent.append(box);
}

function render() {
  find('.lines').replaceChildren();
  find('.sides').replaceChildren();
  for (const [id, line] of Object.entries(cart.lines)) {
    const row = clone('#line');
    const dish = meal(id);
    row.querySelector('img').src = dish.photo;
    row.querySelector('h3').textContent = dish.name;
    const details = [dish.portion];
    if (line.noodle) details.push(noodleNames[line.noodle]);
    for (const {id, name} of accompaniments) {
      const amount = line.accessories?.[id];
      if (amount) details.push(name + ' × ' + amount);
    }
    line.extras?.forEach((amount, i) => {
      if (amount) details.push(extras[i][1] + ' × ' + amount);
    });
    if (line.removed?.length) details.push('Убрать: ' + line.removed.join(', '));
    row.querySelector('small').textContent = details.join(' · ');
    row.querySelector('strong').textContent = rubles(unitPrice(id, line));
    if (dish.previous > unitPrice(id, line)) row.querySelector('del').textContent = rubles(dish.previous);
    controls(row, dish.name, line.count, count => {
      if (count) line.count = count;
      else {
        delete cart.lines[id];
        fold(row);
      }
    });
    find('.lines').append(row);
  }
  for (const [id, name] of Object.entries(sides)) {
    const tile = clone('#side');
    tile.querySelector('img').src = `assets/cart/${id}.webp`;
    tile.querySelector('p').textContent = name;
    controls(tile, name, cart.sides[id] ?? 0, count => { cart.sides[id] = count; });
    find('.sides').append(tile);
  }
  refresh();
}

function showNotice(message, clear = false) {
  notice.querySelector('p').textContent = message;
  notice.querySelector('.orange').hidden = !clear;
  notice.returnValue = '';
  notice.showModal();
}

find('.clear').onclick = () => showNotice('Очистить корзину?', true);
notice.onclose = () => {
  if (notice.returnValue === 'clear') {
    cart.lines = {};
    cart.sides = {};
    cart.promo = '';
    render();
  }
};
find('.checkout').onclick = () => {
  if (!totals(cart).count) leaveCart();
  else if (useBonusStep) location.assign(cart.phone ? checkoutUrl : bonusUrl);
  else showNotice('Оформление заказа пока недоступно в прототипе');
};
find('.cart footer a').href = catalogUrl;
find('.cart footer a').onclick = event => {
  if (document.referrer === new URL(catalogUrl, location.href).href) {
    event.preventDefault();
    history.back();
  }
};

find('.promo-open').onclick = () => {
  field.value = cart.promo;
  promo.showModal();
  field.focus();
};
promo.querySelector('.cross').onclick = () => promo.close();
promo.querySelector('form').onsubmit = event => {
  event.preventDefault();
  cart.promo = field.value.trim();
  refresh();
  promo.close();
};

createKeyboard(find('.keyboard'), field, useRussianPromo ? promoKeys : letters);
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    cart = readCart();
    render();
  }
});
render();
