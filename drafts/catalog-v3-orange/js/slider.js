import {config} from './config.js';

// A transition animates both slides and returns the animation after which the previous one is hidden.
function push(previous, slide, direction) {
  const motion = {duration: 450, easing: 'ease-in-out'};
  slide.animate({transform: ['translateX(' + direction * 100 + '%)', 'none']}, motion);
  return previous.animate({transform: ['none', 'translateX(' + -direction * 100 + '%)']}, {...motion, fill: 'forwards'});
}

export function startSlider(root, slides, dots, duration = config.dwell, transition = push) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let start;
  let swiped = false;
  root.style.setProperty('--duration', duration + 'ms');

  function show(index, direction = Math.sign(index - current)) {
    const next = (index + slides.children.length) % slides.children.length;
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
        const exit = transition(previous, slide, direction);
        exit.onfinish = () => {
          previous.hidden = true;
          for (const animation of [exit, ...previous.getAnimations({subtree: true})]) animation.cancel();
        };
      }
    }
    previous?.querySelector('video')?.pause();
    const video = slide.querySelector('video');
    if (video && current !== -1) {
      video.currentTime = 0;
      video.play().catch(() => {}); // The poster stays visible if autoplay is blocked.
    }
    current = next;
    dots.children[current].setAttribute('aria-current', 'true');
  }

  Array.from(dots.children).forEach((dot, index) => {
    dot.onclick = () => show(index);
  });
  dots.addEventListener('animationend', event => {
    if (event.animationName === 'promo-time' && event.target.parentElement === dots.children[current]) show(current + 1, 1);
  });
  slides.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    swiped = false;
    start = event.clientX;
    slides.setPointerCapture(event.pointerId);
  };
  slides.onpointerup = event => {
    if (!event.isPrimary || start == null) return;
    const dx = event.clientX - start;
    swiped = Math.abs(dx) >= config.swipeThreshold;
    if (swiped) show(current - Math.sign(dx), -Math.sign(dx));
    start = null;
  };
  slides.onpointercancel = () => { start = null; };
  slides.addEventListener('click', event => {
    if (swiped && event.detail) event.stopImmediatePropagation();
  }, true);
  const pause = () => root.classList.toggle('paused', document.hidden || !!document.querySelector('dialog[open]'));
  document.addEventListener('visibilitychange', pause);
  const observer = new MutationObserver(pause);
  document.querySelectorAll('dialog').forEach(dialog => observer.observe(dialog, {attributes: true, attributeFilter: ['open']}));

  pause();
  show(0);
}
