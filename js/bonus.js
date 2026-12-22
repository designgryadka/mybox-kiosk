import {readCart, saveCart, totals} from './cart-data.js';
import {cartUrl, catalogUrl, checkoutUrl} from './version.js';
import {bindBack} from './back-link.js';
import {phoneLength, splitPhone} from './phone.js';

// Demo amount from the design until the accrual rule is known.
const reward = 458;
const prompt = 'Для этого введи свой номер телефона';

const find = selector => document.querySelector(selector);
const hint = find('.bonus-title p');
const field = find('.phone');
let digits = '';

if (!totals(readCart()).count) location.replace(catalogUrl);

function draw() {
  const {typed, rest} = splitPhone(digits);
  field.querySelector('b').textContent = typed;
  field.querySelector('span').textContent = rest;
  field.ariaLabel = 'Номер телефона: +7 ' + digits;
  hint.textContent = prompt;
  hint.classList.remove('error');
}

function press(key) {
  if (key === 'Backspace') digits = digits.slice(0, -1);
  else if (digits.length < phoneLength) digits += key;
  draw();
}

function proceed(phone) {
  const cart = readCart();
  cart.phone = phone;
  saveCart(cart);
  location.assign(checkoutUrl);
}

function confirm() {
  if (digits.length === phoneLength) return proceed(digits);
  hint.textContent = 'Введи номер полностью или нажми «Пропустить»';
  hint.classList.add('error');
}

for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'Backspace']) {
  const button = document.createElement(key ? 'button' : 'i');
  if (key === 'Backspace') {
    button.className = 'erase';
    button.ariaLabel = 'Удалить цифру';
  } else button.textContent = key;
  if (key) {
    button.type = 'button';
    button.onclick = () => press(key);
  }
  find('.keypad').append(button);
}

addEventListener('keydown', event => {
  if (/^\d$/.test(event.key) || event.key === 'Backspace') press(event.key);
  else if (event.key === 'Enter' && event.target === document.body) confirm();
});
// A page restored from history must not show the number typed earlier.
addEventListener('pageshow', event => {
  if (!event.persisted) return;
  digits = '';
  draw();
});

find('.reward').textContent = reward + ' M¥';
find('.skip').onclick = () => proceed('');
find('.confirm').onclick = confirm;
bindBack(find('footer a'), cartUrl);
draw();
