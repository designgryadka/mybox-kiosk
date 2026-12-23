// The window of a catalog banner in V3, one for all banners. Figma 199:14725.
import {offers} from './offers-data.js';
import {tile} from './set-card.js';
import {enableDragScroll} from './drag-scroll.js';

const dialog = document.createElement('dialog');
dialog.className = 'offer';
dialog.setAttribute('aria-labelledby', 'offer-title');
// The close button stays outside the scrolled part, so it never leaves the screen.
dialog.innerHTML = `
  <form method="dialog"><button aria-label="Закрыть акцию" autofocus></button></form>
  <div class="offer-scroll">
    <img class="offer-hero" alt="">
    <div class="offer-body">
      <h1 id="offer-title"></h1>
      <p class="offer-date"></p>
      <p class="offer-description"></p>
      <h2></h2>
      <div class="shelf"></div>
      <div class="offer-conditions"></div>
      <img class="offer-link" alt="QR-код страницы акции на mybox.ru">
    </div>
  </div>
  <footer></footer>`;

const find = selector => dialog.querySelector(selector);
const scroll = find('.offer-scroll');
const heroUrl = name => `assets/offer/hero/${name}.webp`;

export function mountOffers() {
  document.body.append(dialog);
  enableDragScroll(find('.shelf'));
  // The pictures are ready before the first tap, but don't delay the catalog itself.
  addEventListener('load', () => {
    for (const name of Object.keys(offers)) new Image().src = heroUrl(name);
  });
}

function productTile(product) {
  const card = tile(product);
  card.querySelector('.counter').remove();
  // As on the site, without the space between the thousands.
  card.querySelector('strong').textContent = `${product.price}\u00a0₽`;
  return card;
}

export function openOffer(name) {
  const {title, date, description, productsTitle, products = [], conditions = ''} = offers[name];
  find('.offer-hero').src = heroUrl(name);
  find('.offer-link').src = `assets/offer/qr/${name}.svg`;
  find('h1').textContent = title;
  find('.offer-date').hidden = !date;
  find('.offer-date').textContent = date ? `Срок действия акции — до ${date}` : '';
  find('.offer-description').textContent = description;
  find('h2').hidden = find('.shelf').hidden = !products.length;
  find('h2').textContent = productsTitle ?? '';
  find('.shelf').replaceChildren(...products.map(productTile));
  find('.offer-conditions').hidden = !conditions;
  find('.offer-conditions').innerHTML = conditions;
  dialog.classList.remove('long');
  dialog.showModal();
  scroll.scrollTop = find('.shelf').scrollLeft = 0;
  // Only a window that scrolls gets the blur at the bottom and the space for it.
  dialog.classList.toggle('long', scroll.scrollHeight > scroll.clientHeight);
}
