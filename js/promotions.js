import {config} from './config.js';
import {promotions} from './promotions-data.js';

export function mountPromotions(catalog) {
  const template = document.querySelector('#catalog-promotions').content;
  const clone = selector => template.querySelector(selector).cloneNode(true);
  const root = clone('.promotions');
  const slides = root.querySelector('.promo-slides');
  const dots = root.querySelector('.promo-dots');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let start;
  root.style.setProperty('--duration', config.dwell + 'ms');

  function show(index, direction = Math.sign(index - current)) {
    const next = (index + promotions.length) % promotions.length;
    if (next === current) return;
    const previous = slides.children[current];
    const slide = slides.children[next];
    slide.hidden = false;
    if (previous) {
      dots.children[current].removeAttribute('aria-current');
      for (const animation of slides.getAnimations({subtree: true})) animation.cancel();
      for (const layer of slides.children) layer.hidden = layer !== previous && layer !== slide;
      if (reduced.matches) previous.hidden = true;
      else {
        const motion = {duration: 450, easing: 'ease-in-out'};
        const exit = previous.animate({transform: ['none', 'translateX(' + -direction * 100 + '%)']},
          {...motion, fill: 'forwards'});
        exit.onfinish = () => {
          previous.hidden = true;
          exit.cancel();
        };
        slide.animate({transform: ['translateX(' + direction * 100 + '%)', 'none']}, motion);
      }
    }
    current = next;
    dots.children[current].setAttribute('aria-current', 'true');
  }

  promotions.forEach(({src, alt, background}, index) => {
    const slide = clone('.promo-slide');
    slide.style.backgroundColor = background;
    const image = slide.querySelector('img');
    image.src = src;
    image.alt = alt;
    slides.append(slide);
    const dot = clone('.promo-dot');
    dot.setAttribute('aria-label', 'Акция ' + (index + 1));
    dot.onclick = () => show(index);
    dots.append(dot);
  });
  dots.addEventListener('animationend', event => {
    if (event.animationName === 'promo-time' && event.target.parentElement === dots.children[current]) show(current + 1, 1);
  });
  slides.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = event.clientX;
    slides.setPointerCapture(event.pointerId);
  };
  slides.onpointerup = event => {
    if (!event.isPrimary || start == null) return;
    const dx = event.clientX - start;
    if (Math.abs(dx) >= config.swipeThreshold) show(current - Math.sign(dx), -Math.sign(dx));
    start = null;
  };
  slides.onpointercancel = () => { start = null; };
  const pause = () => root.classList.toggle('paused', document.hidden || !!document.querySelector('dialog[open]'));
  document.addEventListener('visibilitychange', pause);
  const observer = new MutationObserver(pause);
  document.querySelectorAll('dialog').forEach(dialog => observer.observe(dialog, {attributes: true, attributeFilter: ['open']}));
  catalog.prepend(root);
  pause();
  show(0);
}
