// The window of a catalog banner in V3, one for all banners. Figma 199:14725.
import {offers} from './offers-data.js';

const dialog = document.createElement('dialog');
dialog.className = 'offer';
dialog.setAttribute('aria-labelledby', 'offer-title');
dialog.innerHTML = `
  <form method="dialog"><button aria-label="Закрыть акцию" autofocus></button></form>
  <div class="offer-scroll">
    <img class="offer-hero" alt="">
    <div class="offer-body">
      <h1 id="offer-title"></h1>
      <p class="offer-date"></p>
      <div class="offer-copy"></div>
      <img class="offer-link" alt="QR-код страницы акции на mybox.ru">
    </div>
  </div>`;

const find = selector => dialog.querySelector(selector);
const heroUrl = name => `assets/offer/hero/${name}.webp`;

export function mountOffers() {
  document.body.append(dialog);
  // The pictures are ready before the first tap, but don't delay the catalog itself.
  addEventListener('load', () => {
    for (const name of Object.keys(offers)) new Image().src = heroUrl(name);
  });
}

function paragraph(text) {
  const element = document.createElement('p');
  element.append(...text.split('*').map((part, index) => {
    if (index % 2 === 0) return part;
    const code = document.createElement('b');
    code.textContent = part;
    return code;
  }));
  return element;
}

export function openOffer(name) {
  const {title, date, copy} = offers[name];
  find('.offer-hero').src = heroUrl(name);
  find('.offer-link').src = `assets/offer/qr/${name}.svg`;
  find('h1').textContent = title;
  find('.offer-date').hidden = !date;
  find('.offer-date').textContent = `Срок действия акции — до ${date}`;
  find('.offer-copy').replaceChildren(...copy.map(paragraph));
  dialog.showModal();
  find('.offer-scroll').scrollTop = 0;
}
