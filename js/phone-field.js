import {fillMask} from './phone.js';

const prefix = [...'+7 '].map(char => ({char, typed: true}));
const fade = {duration: 200, easing: 'ease-out'};

// Juneau digits differ in width, so the centred number shifts with every key.
// Each glyph is anchored by its centre and glides to the place measured on a
// hidden copy of the text. A transition interrupted by fast typing continues
// from its current position.
export function createPhoneField(root) {
  const ruler = document.createElement('div');
  ruler.className = 'phone-ruler';
  ruler.ariaHidden = 'true';
  root.append(ruler);
  let glyphs = [];

  function swap(glyph, char, animated) {
    const previous = glyph.lastElementChild;
    if (previous?.textContent === char) return;
    const next = document.createElement('span');
    next.textContent = char;
    glyph.append(next);
    if (!previous) return;
    if (!animated) return previous.remove();
    next.animate({opacity: [0, 1]}, fade);
    previous.animate({opacity: [1, 0]}, fade).finished.finally(() => previous.remove());
  }

  function place() {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const start = root.getBoundingClientRect().left;
    const range = document.createRange();
    glyphs.forEach((glyph, index) => {
      range.setStart(ruler.firstChild, index);
      range.setEnd(ruler.firstChild, index + 1);
      const {left, width} = range.getBoundingClientRect();
      glyph.style.transform = `translateX(${(left + width / 2 - start) / rem}rem)`;
    });
  }

  function show(digits) {
    const chars = [...prefix, ...fillMask(digits)];
    const first = !glyphs.length;
    if (first) {
      glyphs = chars.map(() => {
        const glyph = document.createElement('div');
        glyph.className = 'glyph';
        glyph.ariaHidden = 'true';
        return glyph;
      });
      root.append(...glyphs);
    }
    const animated = !first && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    chars.forEach(({char, typed}, index) => {
      swap(glyphs[index], char, animated);
      glyphs[index].classList.toggle('typed', typed);
    });
    ruler.textContent = chars.map(({char}) => char).join('');
    root.ariaLabel = 'Номер телефона: +7 ' + digits;
    place();
  }

  // The fallback font has other widths, so measure again without gliding.
  document.fonts.ready.then(() => {
    if (!glyphs.length) return;
    for (const glyph of glyphs) glyph.style.transition = 'none';
    place();
    root.getBoundingClientRect();
    for (const glyph of glyphs) glyph.style.transition = '';
  });

  return {show};
}
