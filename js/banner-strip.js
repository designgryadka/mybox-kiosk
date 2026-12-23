import {banners} from './banner-strip-data.js';
import {enableDragScroll} from './drag-scroll.js';

export function mountBannerStrip(catalog) {
  const strip = document.createElement('div');
  strip.className = 'banner-strip';
  strip.tabIndex = 0;
  strip.setAttribute('role', 'region');
  strip.setAttribute('aria-label', 'Акции');
  strip.append(...banners.map(({src, alt, position}) => {
    const image = new Image();
    image.src = src;
    image.alt = alt;
    if (position) image.style.objectPosition = position;
    return image;
  }));
  enableDragScroll(strip);
  catalog.querySelector('nav').before(strip);
}
