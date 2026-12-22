import './home-link.js';
import {readCart, totals, rubles} from './cart-data.js';
import {catalogUrl, checkoutUrl} from './version.js';
import {bindBack} from './back-link.js';

const find = selector => document.querySelector(selector);
const methods = {
  card: {hint: 'Приложите карту к терминалу для оплаты', image: 'assets/checkout/terminal.webp'},
  qr: {hint: 'Отсканируйте камерой телефона Qr-код', image: 'assets/checkout/pay-qr.webp'}
};

const cart = readCart();
const {count, price} = totals(cart);
if (!count) location.replace(catalogUrl);
const payment = cart.payment ?? 'card';

find('.amount h1').textContent = rubles(price);
find('.amount p').textContent = methods[payment].hint;
find('.method').src = methods[payment].image;
find('.method').classList.toggle('qr', payment === 'qr');
bindBack(find('footer a'), checkoutUrl);
find('.change').onclick = () => find('footer a').click();
