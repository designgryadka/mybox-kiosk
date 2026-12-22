import {readCart, saveCart, totals, rubles} from './cart-data.js';
import {bonusUrl, cartUrl, catalogUrl, paymentUrl} from './version.js';
import {bindBack} from './back-link.js';
import {balance, customerName, reward} from './loyalty.js';

const find = selector => document.querySelector(selector);
const form = find('form');
// Preselected so that a guest can pay without extra taps.
const defaults = {service: 'tray', payment: 'card', receipt: 'paper'};

let cart;

function totalRow(name, value, currency = '') {
  const row = document.createElement('div');
  const term = document.createElement('dt');
  const detail = document.createElement('dd');
  term.textContent = name;
  detail.textContent = value;
  if (currency) {
    const unit = document.createElement('span');
    unit.textContent = currency;
    detail.append(' ', unit);
  }
  row.append(term, detail);
  return row;
}

function render() {
  cart = readCart();
  const {count, price} = totals(cart);
  if (!count) return location.replace(catalogUrl);
  const known = Boolean(cart.phone);
  find('.checkout-page').classList.toggle('guest', !known);
  find('.customer').hidden = !known;
  find('.login').hidden = known;
  find('.spend').hidden = !known;
  find('.spend').ariaChecked = Boolean(cart.spendBonus);
  for (const [name, value] of Object.entries(defaults)) form.elements[name].value = cart[name] ?? value;

  const rows = [
    totalRow('Позиций в заказе', count),
    totalRow(known ? 'Майбексы за заказ' : 'Вы бы могли заработать майбексов', reward, 'M¥')
  ];
  if (cart.promo) rows.push(totalRow('Промокод', cart.promo));
  rows.push(totalRow('Итого', rubles(price)));
  find('.totals').replaceChildren(...rows);
  find('.pay').textContent = 'Оплатить ' + rubles(price);
}

find('.customer h1').textContent = customerName;
find('.customer span').textContent = `+${reward} M¥`;
find('.spend b').textContent = `Списать ${balance} майбексов`;

form.onchange = event => {
  cart[event.target.name] = event.target.value;
  saveCart(cart);
};
// The phone confirmation dialog will open here, its design is not ready yet.
find('.spend').onclick = () => {
  cart.spendBonus = !cart.spendBonus;
  find('.spend').ariaChecked = cart.spendBonus;
  saveCart(cart);
};
find('.login button').onclick = () => location.assign(bonusUrl);
find('.to-menu').onclick = () => location.assign(catalogUrl);
find('.pay').onclick = () => location.assign(paymentUrl);
bindBack(find('footer a'), cartUrl);
addEventListener('pageshow', event => { if (event.persisted) render(); });
render();
