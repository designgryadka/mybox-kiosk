import {startSlider} from './slider.js';
import {promotions} from './promotions-data.js';

export function mountPromotions(catalog) {
  const template = document.querySelector('#catalog-promotions').content;
  const clone = selector => template.querySelector(selector).cloneNode(true);
  const root = clone('.promotions');
  const slides = root.querySelector('.promo-slides');
  const dots = root.querySelector('.promo-dots');
  promotions.forEach(({src, alt, background}, index) => {
    const slide = clone('.promo-slide');
    slide.style.backgroundColor = background;
    const image = slide.querySelector('img');
    image.src = src;
    image.alt = alt;
    slides.append(slide);
    const dot = clone('.promo-dot');
    dot.setAttribute('aria-label', 'Акция ' + (index + 1));
    dots.append(dot);
  });
  catalog.prepend(root);
  startSlider(root, slides, dots);
}
