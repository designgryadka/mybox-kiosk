import {startSlider} from './slider.js';
import {promotions} from './promotions-data.js';
import {layeredTransition} from './promo-transition.js';
import {useLayeredPromo} from './version.js';

export function mountPromotions(catalog) {
  const template = document.querySelector('#catalog-promotions').content;
  const clone = selector => template.querySelector(selector).cloneNode(true);
  const root = clone('.promotions');
  const slides = root.querySelector('.promo-slides');
  const dots = root.querySelector('.promo-dots');
  promotions.forEach(({src, layers = [src], alt, background}, index) => {
    const slide = clone('.promo-slide');
    if (background) slide.style.backgroundColor = background;
    const image = slide.querySelector('img');
    layers.forEach((file, layer) => {
      const picture = layer ? slide.appendChild(image.cloneNode()) : image;
      picture.src = file;
      picture.alt = layer ? '' : alt;
    });
    slides.append(slide);
    const dot = clone('.promo-dot');
    dot.setAttribute('aria-label', 'Акция ' + (index + 1));
    dots.append(dot);
  });
  catalog.prepend(root);
  startSlider(root, slides, dots, undefined, useLayeredPromo ? layeredTransition : undefined);
}
