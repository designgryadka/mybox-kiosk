import {banners} from './banner-strip-data.js';
import {enableDragScroll} from './drag-scroll.js';
import {trailOnScroll} from './motion.js';

export function mountBannerStrip(catalog) {
  const strip = document.createElement('div');
  strip.className = 'banner-strip';
  strip.tabIndex = 0;
  strip.setAttribute('role', 'region');
  strip.setAttribute('aria-label', 'Акции');
  const track = document.createElement('div');
  track.className = 'banner-track';
  track.append(...banners.map(({src, alt, position}) => {
    const image = new Image();
    image.src = src;
    image.alt = alt;
    if (position) image.style.objectPosition = position;
    return image;
  }));
  strip.append(track);
  enableDragScroll(strip);
  trailOnScroll(strip, [...track.children]);
  catalog.querySelector('nav').before(strip);
}
