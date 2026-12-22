import './order.js';
import {homeSlideDuration} from './config.js';
import {startSlider} from './slider.js';

const home = document.querySelector('.home');
startSlider(home, home.querySelector('.home-slides'), home.querySelector('.promo-dots'), homeSlideDuration);
