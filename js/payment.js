import './motion.js';
import './home-link.js';
import {meal, readCart, totals, rubles} from './cart-data.js';
import {catalogUrl, checkoutUrl, doneUrl} from './version.js';
import {goBack} from './back-link.js';

const find = selector => document.querySelector(selector);
// The row on the page has room for five dishes.
const maxPhotos = 5;
// There is no real payment yet: it succeeds by itself or with a tap on the picture.
const paymentTime = 10000;

const cart = readCart();
const {count, price} = totals(cart);
if (!count) location.replace(catalogUrl);

// The photos start as a pile in the middle of the row and slide apart to their places.
function showPhotos() {
  const ids = Object.keys(cart.lines).slice(0, maxPhotos);
  const photos = ids.map((id, index) => {
    const photo = new Image();
    photo.src = meal(id).photo;
    photo.alt = '';
    photo.style.setProperty('--from-center', index - (ids.length - 1) / 2);
    photo.style.zIndex = ids.length - index;
    return photo;
  });
  find('.photos').replaceChildren(...photos);
  // Waits for the pictures, otherwise empty frames would slide apart.
  Promise.allSettled(photos.map(photo => photo.decode()))
    .then(() => find('.photos').classList.add('spread'));
}

function showCard() {
  const terminal = find('.terminal');
  terminal.hidden = false;
  find('.hint').textContent = 'Приложи карту к терминалу\nдля оплаты';
  // Without playback the poster stays on the screen.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) terminal.play().catch(() => {});
}

function showQr() {
  find('.qr').hidden = false;
  find('.hint').textContent = 'Отсканируй камерой телефона\nQr-код';
}

find('.payment-card h1').textContent = rubles(price).replace(/\s₽/, '₽');
if (cart.payment === 'qr') showQr();
else showCard();
showPhotos();

// Replaces the history entry, a paid order has no way back to the payment.
const finish = () => location.replace(doneUrl);
let timer;
const wait = () => {
  clearTimeout(timer);
  if (count) timer = setTimeout(finish, paymentTime);
};
find('.paid').onclick = finish;
find('.change').onclick = () => {
  clearTimeout(timer);
  goBack(checkoutUrl);
};
// A page restored from the history counts the time anew.
addEventListener('pageshow', wait);
