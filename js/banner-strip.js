import {banners} from './banner-strip-data.js';
import {enableDragScroll} from './drag-scroll.js';
import {trailOnScroll} from './motion.js';
import {mountOffers, openOffer} from './offer-dialog.js';

export function mountBannerStrip(catalog) {
  const strip = document.createElement('div');
  strip.className = 'banner-strip';
  strip.tabIndex = 0;
  strip.setAttribute('role', 'region');
  strip.setAttribute('aria-label', 'Акции');
  const track = document.createElement('div');
  track.className = 'banner-track';
  track.append(...banners.map(({name, src, alt, position}) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.setAttribute('aria-haspopup', 'dialog');
    card.onclick = () => openOffer(name);
    const image = new Image();
    image.src = src;
    image.alt = alt;
    if (position) image.style.objectPosition = position;
    card.append(image);
    return card;
  }));
  strip.append(track);
  mountOffers();
  enableDragScroll(strip);
  trailOnScroll(strip, [...track.children]);
  catalog.querySelector('nav').before(strip);
}
