import './motion.js';
import './order.js';
import {homeSlideDuration, homeSlideMotion} from './config.js';
import {version, homeUrl} from './version.js';
import {forgetCustomer, readCart, saveCart} from './cart-data.js';
import {startSlider} from './slider.js';

const home = document.querySelector('.home');
// In V2 the logo switches to the carousel, in V3 it always means the first screen.
if (version === 3) {
  const logo = home.querySelector('.home-switch');
  logo.href = homeUrl;
  logo.ariaLabel = 'MYBOX — на первый экран';
}
// V3 asks where the guest will eat, V2 has one button that opens the menu.
home.querySelector(version === 3 ? '.menu-trigger' : '.choices').remove();
const choices = home.querySelectorAll('.choices button');

// The answer is preselected on the checkout page, its values are named there.
const services = {takeaway: 'takeaway', 'dine-in': 'tray'};
function choose(chosen) {
  for (const button of choices) button.classList.toggle('chosen', button === chosen);
  const cart = readCart();
  if (chosen) cart.service = services[chosen.dataset.order];
  else delete cart.service;
  saveCart(cart);
}
for (const button of choices) button.addEventListener('click', () => choose(button));

function startOrder() {
  forgetCustomer();
  if (version === 3) choose();
}
// Every logo leads here, and a new order starts without the previous customer.
startOrder();
addEventListener('pageshow', event => { if (event.persisted) startOrder(); });
startSlider(home, home.querySelector('.home-slides'), home.querySelector('.promo-dots'), homeSlideDuration, homeSlideMotion);
