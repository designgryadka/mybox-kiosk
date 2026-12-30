import {shake} from './motion.js';
import './home-link.js';
import {readCart, saveCart, totals, rubles} from './cart-data.js';
import {cartUrl, catalogUrl, loginUrl, paymentUrl} from './version.js';
import {bindBack} from './back-link.js';
import {balance, customerEmail, customerName, reward} from './loyalty.js';
import {confirmBySms} from './sms-code.js';
import {editMail} from './mail-dialog.js';
import {formatPhone} from './phone.js';

const find = selector => document.querySelector(selector);
const form = find('form');
// Preselected so that a guest has fewer taps before paying.
const defaults = {service: 'tray', payment: 'card', receipt: 'electronic'};

let cart;

// An address typed by hand wins over the one from the account.
const email = () => cart.email ?? (cart.phone ? customerEmail : '');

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
  if (known) find('.customer-phone b').textContent = formatPhone(cart.phone);
  find('.login').hidden = known;
  find('.spend').ariaChecked = Boolean(cart.spendBonus);
  for (const [name, value] of Object.entries(defaults)) form.elements[name].value = cart[name] ?? value;

  const field = find('.email');
  field.hidden = form.elements.receipt.value !== 'electronic';
  field.textContent = email() || 'Введи почту';
  field.classList.toggle('empty', !email());
  field.classList.remove('wrong');

  const rows = [
    totalRow('Позиций в заказе', count),
    totalRow(known ? 'Ты заработаешь майбаксов' : 'Ты можешь заработать майбаксов', reward, 'M¥')
  ];
  if (cart.promo) rows.push(totalRow('Промокод', cart.promo));
  rows.push(totalRow('Итого', rubles(price)));
  find('.totals').replaceChildren(...rows);
  find('.pay').textContent = 'Оплатить ' + rubles(price);
}

find('.customer h1').textContent = customerName;
find('.customer span').textContent = `+${reward} M¥`;
find('.spend b').textContent = `Списать ${balance} майбаксов`;

form.onchange = event => {
  cart[event.target.name] = event.target.value;
  saveCart(cart);
  render();
};
// The address is typed in a window: the keyboard over the page would hide the field.
find('.email').onclick = () => editMail(email(), address => {
  cart.email = address;
  saveCart(cart);
  render();
});
// Spending has to be confirmed with a code, switching it off does not. A guest logs in first.
find('.spend').onclick = async () => {
  if (!cart.phone) return location.assign(loginUrl);
  if (!cart.spendBonus && !await confirmBySms()) return;
  cart.spendBonus = !cart.spendBonus;
  find('.spend').ariaChecked = cart.spendBonus;
  saveCart(cart);
};
for (const button of document.querySelectorAll('.login button, .customer-phone button')) {
  button.onclick = () => location.assign(loginUrl);
}
find('.to-menu').onclick = () => location.assign(catalogUrl);
// There is nowhere to send the receipt without an address, so the empty field is pointed out.
find('.pay').onclick = () => {
  const field = find('.email');
  if (field.hidden || email()) return location.assign(paymentUrl);
  field.classList.add('wrong');
  field.scrollIntoView({block: 'center', behavior: 'smooth'});
  shake(field);
};
bindBack(find('footer a'), cartUrl);
addEventListener('pageshow', event => { if (event.persisted) render(); });
render();
