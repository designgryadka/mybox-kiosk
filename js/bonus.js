import './motion.js';
import './home-link.js';
import {readCart, saveCart, totals} from './cart-data.js';
import {cartUrl, catalogUrl, checkoutUrl} from './version.js';
import {bindBack, goBack} from './back-link.js';
import {phoneLength} from './phone.js';
import {createPhoneField} from './phone-field.js';
import {reward} from './loyalty.js';
import {createKeypad} from './keypad.js';
import {confirmBySms} from './sms-code.js';

const find = selector => document.querySelector(selector);
const phone = createPhoneField(find('.phone'));
const params = new URLSearchParams(location.search);
const login = params.has('login');
// The page with the header button that opened this one, nothing for the steps of the checkout.
const origin = {catalog: catalogUrl, cart: cartUrl}[params.get('from')];
const erase = createKeypad(find('.keypad'), press);
// Opened to log in, the page starts with the number to correct, if there is one.
const known = login && readCart().phone || '';
let digits = known;

if (!origin && !totals(readCart()).count) location.replace(catalogUrl);

const complete = () => digits.length === phoneLength;

function draw() {
  phone.show(digits);
  erase.disabled = !digits;
  find('.bonus').classList.toggle('ready', complete());
}

function press(key) {
  if (key === 'Backspace') digits = digits.slice(0, -1);
  else if (digits.length < phoneLength) digits += key;
  draw();
}

// Only a new number entered to log in needs the code, the first step goes without it.
async function confirm() {
  if (!login || digits === known || await confirmBySms()) proceed(digits);
}

function proceed(phone) {
  const cart = readCart();
  // The code for spending was sent to the previous number.
  if (cart.phone !== phone) delete cart.spendBonus;
  cart.phone = phone;
  saveCart(cart);
  if (origin) goBack(origin);
  else location.assign(checkoutUrl);
}

addEventListener('keydown', event => {
  if (/^\d$/.test(event.key) || event.key === 'Backspace') press(event.key);
  else if (event.key === 'Enter' && event.target === document.body && complete()) confirm();
});
// A page restored from history must not show the number typed earlier.
addEventListener('pageshow', event => {
  if (!event.persisted) return;
  digits = known;
  draw();
});

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Reloading brings back the poster if playback has already begun.
  find('.coin').autoplay = false;
  find('.coin').load();
}
find('.reward').textContent = reward + ' M¥';
find('.skip').onclick = () => proceed(known);
find('.confirm').onclick = confirm;
if (login) find('footer a').ariaLabel = origin ? 'Назад' : 'Назад к оформлению';
bindBack(find('footer a'), origin ?? (login ? checkoutUrl : cartUrl));
draw();
