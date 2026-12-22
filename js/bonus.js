import {readCart, saveCart, totals} from './cart-data.js';
import {cartUrl, catalogUrl, checkoutUrl} from './version.js';
import {bindBack} from './back-link.js';
import {phoneLength} from './phone.js';
import {createPhoneField} from './phone-field.js';

// Demo amount from the design until the accrual rule is known.
const reward = 458;

const find = selector => document.querySelector(selector);
const phone = createPhoneField(find('.phone'));
let digits = '';

if (!totals(readCart()).count) location.replace(catalogUrl);

const complete = () => digits.length === phoneLength;

function draw() {
  phone.show(digits);
  find('.erase').disabled = !digits;
  find('.bonus').classList.toggle('ready', complete());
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
  else if (event.key === 'Enter' && event.target === document.body && complete()) proceed(digits);
});
// A page restored from history must not show the number typed earlier.
addEventListener('pageshow', event => {
  if (!event.persisted) return;
  digits = '';
  draw();
});

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Reloading brings back the poster if playback has already begun.
  find('.coin').autoplay = false;
  find('.coin').load();
}
find('.reward').textContent = reward + ' M¥';
find('.skip').onclick = () => proceed('');
find('.confirm').onclick = () => proceed(digits);
bindBack(find('footer a'), cartUrl);
draw();
