import './motion.js';
import './home-link.js';
import {homeUrl} from './version.js';
import {resetOrder} from './cart-data.js';

// The order is paid. Resetting it here covers the logo and a guest who just walks away.
resetOrder();

// The change of texts, the pager and the loader are timed in css/done.css.
// The filled loader does not leave the page, only the tap does.
const newOrder = document.querySelector('.new-order');
newOrder.onclick = () => location.assign(homeUrl);

// The logo leads to a new order too, so it waits for the pager together with the button.
const logo = document.querySelector('.home-link');
logo.inert = true;
newOrder.addEventListener('animationstart', () => { logo.inert = false; }, {once: true});
