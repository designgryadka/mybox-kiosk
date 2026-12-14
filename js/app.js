import './order.js';
import {config} from './config.js';
import {Carousel} from './carousel.js';

new Carousel(document.querySelector('#carousel'), document.querySelector('#progress'), config);
