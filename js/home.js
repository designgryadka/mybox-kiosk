import './motion.js';
import './order.js';
import {homeSlideDuration, homeSlideMotion} from './config.js';
import {version, homeUrl} from './version.js';
import {forgetCustomer} from './cart-data.js';
import {startSlider} from './slider.js';

const home = document.querySelector('.home');
// In V2 the logo switches to the carousel, in V3 it always means the first screen.
if (version === 3) {
  const logo = home.querySelector('.home-switch');
  logo.href = homeUrl;
  logo.ariaLabel = 'MYBOX — на первый экран';
}
// Every logo leads here, and a new order starts without the previous customer.
forgetCustomer();
addEventListener('pageshow', event => { if (event.persisted) forgetCustomer(); });
startSlider(home, home.querySelector('.home-slides'), home.querySelector('.promo-dots'), homeSlideDuration, homeSlideMotion);
