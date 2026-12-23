// Micro animations of V3. Styles are in css/motion.css, they work only with the class set here.
import {version} from './version.js';

const moving = version === 3 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeOut = 'cubic-bezier(.22, .75, .24, 1)';
const spring = 'cubic-bezier(.34, 1.56, .64, 1)';

// Pages in the order of the scenario, the direction of the page change follows it.
const pages = ['video', 'catalog', 'cart', 'bonus', 'checkout', 'payment', 'done'];
function pageIndex(url) {
  const {pathname} = new URL(url);
  return pathname === '/v3' ? 0 : pages.findIndex(name => pathname.includes('/' + name));
}

if (moving) {
  document.documentElement.classList.add('motion');
  // The rule can't depend on a class. V1 and V2 share the pages, so it is added from here.
  const style = document.createElement('style');
  style.textContent = '@view-transition { navigation: auto }';
  document.head.append(style);
  addEventListener('pagereveal', event => {
    const from = event.viewTransition && window.navigation?.activation?.from?.url;
    if (from) document.documentElement.dataset.direction = pageIndex(from) > pageIndex(location.href) ? 'back' : 'forward';
  });
}

// Changes the text, the new value rolls in from below when it grows and from above when it falls.
export function roll(element, text, up = true) {
  const previous = element.textContent;
  if (previous === String(text)) return;
  element.textContent = text;
  if (moving && previous) {
    element.animate({translate: [`0 ${up ? 45 : -45}%`, '0 0'], opacity: [0, 1]}, {duration: 240, easing: easeOut});
  }
}

export function bump(element, delay = 0) {
  if (moving) element.animate({scale: [1, 1.05, 1]}, {duration: 320, delay, easing: 'ease-out'});
}

export function shake(element) {
  if (moving) element.animate({translate: ['0', '-14rem', '12rem', '-8rem', '5rem', '0']}, {duration: 380, easing: 'ease-out'});
}

// Cards rise once, when they enter the list from below. Those passed by a quick jump just appear.
export function riseOnScroll(root, elements) {
  if (!moving) return;
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting);
    visible.forEach(({target, boundingClientRect, rootBounds}, index) => {
      observer.unobserve(target);
      target.classList.remove('waiting');
      if (boundingClientRect.top < rootBounds.top - 1) return;
      target.animate({translate: ['0 110rem', '0 0'], opacity: [0, 1]},
        {duration: 620, delay: Math.min(index, 8) * 55, easing: easeOut, fill: 'backwards'});
    });
  }, {root});
  for (const element of elements) {
    element.classList.add('waiting');
    observer.observe(element);
  }
}

// The cards farther along the swipe lag behind the finger and then catch up with the others.
export function trailOnScroll(list, items) {
  if (!moving) return;
  const reach = 72; // The largest lag in design pixels, shared by the gaps on the screen.
  const catchUp = 130; // Milliseconds, a larger value makes the cards lazier.
  let followed = list.scrollLeft;
  let previous;
  let running = false;

  function step(now) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const elapsed = Math.min(now - previous, 50);
    previous = now;
    followed += (list.scrollLeft - followed) * (1 - Math.exp(-elapsed / catchUp));
    const distance = (list.scrollLeft - followed) / rem;
    running = Math.abs(distance) > .3;
    const lag = running ? reach * Math.tanh(distance / (reach * 3)) : 0;
    const places = items.map(item => (item.offsetLeft - list.scrollLeft) / (list.clientWidth - item.offsetWidth));
    items.forEach((item, index) => {
      const place = Math.min(1, Math.max(0, places[index]));
      // Cards far off the screen stay still, that is less work for the terminal.
      const near = Math.abs(places[index] - .5) < 1;
      item.style.translate = lag && near ? `${(lag * (lag > 0 ? place : 1 - place)).toFixed(2)}rem` : '';
    });
    list.classList.toggle('trailing', running);
    if (running) requestAnimationFrame(step);
    else followed = list.scrollLeft;
  }
  list.addEventListener('scroll', () => {
    if (running) return;
    running = true;
    previous = performance.now();
    requestAnimationFrame(step);
  }, {passive: true});
}

// A copy of the dish photo flies to the basket. Returns the flight time.
export function fly(photo, target) {
  if (!moving) return 0;
  const from = photo.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const size = Math.min(from.width, from.height);
  const copy = new Image();
  copy.src = photo.src;
  copy.alt = '';
  copy.className = 'flying';
  copy.style.width = copy.style.height = size + 'px';
  copy.style.left = from.left + (from.width - size) / 2 + 'px';
  copy.style.top = from.top + (from.height - size) / 2 + 'px';
  document.body.append(copy);
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  const duration = 520;
  // Moving along the axes with different easing bends the path.
  copy.animate({translate: ['0 0', `${x * .25}px ${y * .5}px`, `${x}px ${y}px`]}, {duration, easing: 'ease-in'});
  copy.animate({scale: [1, Math.min(to.width, to.height) / size], opacity: [1, 1, .4]}, {duration, easing: 'ease-in'})
    .finished.finally(() => copy.remove());
  return duration;
}

export function pop(element, delay = 0) {
  if (moving) element.animate({scale: [.4, 1], opacity: [0, 1]}, {duration: 360, delay, easing: spring, fill: 'backwards'});
}

// Folds a removed row so that the rows below move up smoothly.
export function fold(row) {
  if (!moving) return row.remove();
  row.inert = true;
  row.style.overflow = 'hidden';
  const {height, paddingTop, paddingBottom} = getComputedStyle(row);
  // The next row loses its top padding when it becomes the first one.
  const next = !row.previousElementSibling && row.nextElementSibling;
  const margin = next ? '-' + getComputedStyle(next).paddingTop : '0px';
  row.animate({opacity: [1, 0], translate: ['0', '-120rem']}, {duration: 200, easing: 'ease-in', fill: 'forwards'});
  row.animate([
    {height, paddingTop, paddingBottom, marginBottom: '0px'},
    {height: '0px', paddingTop: '0px', paddingBottom: '0px', marginBottom: margin}
  ], {duration: 320, delay: 80, easing: easeOut}).finished.finally(() => row.remove());
}
