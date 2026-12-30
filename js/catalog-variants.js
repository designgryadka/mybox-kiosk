// Demo of the V3 catalog for the customer: a column of categories or a row of tags, 3 or 2 dishes in a row.
import {catalogVariant, variantUrl} from './version.js';
import {enableDragScroll} from './drag-scroll.js';

// Distances are in design pixels of the 1080 × 1920 canvas, the same as in css/catalog-variants.css.
const barTop = 492; // The row of tags in the page.
const stickyTop = 120; // The row of tags once it stops under the header.
const barHeight = 58;
const headerCover = 140; // The blur behind the logo alone.
const fullCover = 258; // The blur behind the logo and the tags.
const titleGap = 80; // From the tags to the title of the chosen category, just below the blur.
export const stuckAt = barTop - stickyTop;

const pixels = distance => distance * parseFloat(getComputedStyle(document.documentElement).fontSize);
const clamp = value => Math.min(1, Math.max(0, value));

// Figma 505:26974. Temporary: remove the call, the styles and catalogVariant when the customer has chosen.
export function mountVariantSwitch(catalog) {
  const {tags, columns} = catalogVariant;
  const panel = document.createElement('div');
  panel.className = 'variants';
  const group = (label, options) => {
    const box = document.createElement('div');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', label);
    for (const {text, title, variant, current} of options) {
      const link = document.createElement('a');
      link.href = variantUrl(variant);
      link.textContent = text;
      if (title) link.setAttribute('aria-label', title);
      if (current) link.setAttribute('aria-current', 'page');
      link.onclick = event => {
        event.preventDefault();
        // The variants replace each other in the history, "back" leaves the catalog.
        if (!current) location.replace(link.href);
      };
      box.append(link);
    }
    panel.append(box);
  };
  group('Навигация', [
    {text: 'Столбец', variant: {tags: false, columns}, current: !tags},
    {text: 'Теги', variant: {tags: true, columns}, current: tags}
  ]);
  group('Карточек в ряду', [3, 2].map(count => (
    {text: count, title: `${count} карточки в ряду`, variant: {tags, columns: count}, current: columns === count}
  )));
  catalog.append(panel);
}

// Puts the banners, the tags and the dishes into one page that scrolls under the header. Returns that page.
export function mountTagPage(catalog, nav, menu, search) {
  const page = document.createElement('div');
  page.className = 'page';
  const cover = document.createElement('div');
  cover.className = 'cover';
  cover.append(...['soft', 'medium', 'full'].map(name => {
    const layer = document.createElement('i');
    layer.className = name;
    return layer;
  }));
  const bar = document.createElement('div');
  bar.className = 'tag-bar';
  const field = document.createElement('label');
  field.append(search);
  bar.append(field, nav);
  catalog.classList.add('tags');
  page.append(cover, catalog.querySelector('.banner-strip'), bar, menu);
  catalog.prepend(page);
  enableDragScroll(nav);

  function update() {
    const top = page.scrollTop / pixels(1);
    const grow = fullCover - headerCover;
    page.style.setProperty('--shade', clamp(top / 24));
    page.style.setProperty('--cover', headerCover + grow * clamp((top - stuckAt + grow) / grow) + 'rem');
  }
  page.addEventListener('scroll', update, {passive: true});
  update();
  field.addEventListener('click', () => {
    // Results show up between the tags and the keyboard. Not on focus: it comes when the button is pressed,
    // the field would leave the pointer before the release and the tap would close the keyboard.
    if (page.scrollTop < pixels(stuckAt)) scrollPage(page, pixels(stuckAt));
  });
  return page;
}

function scrollPage(page, top) {
  page.scrollTo({top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}

// Marks the tag of the dishes on the screen. Returns a function that scrolls to a group.
export function followGroups(page, nav, groups, tagOf) {
  let jumping = false;
  let marked;
  const line = () => page.getBoundingClientRect().top + pixels(stickyTop + barHeight + titleGap);

  function mark(tag) {
    for (const entry of nav.children) entry.setAttribute('aria-pressed', String(entry === tag));
    if (marked === tag) return;
    marked = tag;
    nav.scrollTo({left: tag.offsetLeft - (nav.clientWidth - tag.offsetWidth) / 2, behavior: 'smooth'});
  }
  function follow() {
    const shown = groups.filter(group => !group.hidden);
    if (jumping || !shown.length) return;
    const atEnd = page.scrollTop + page.clientHeight >= page.scrollHeight - 2;
    const current = atEnd ? shown.at(-1)
      : shown.findLast(group => group.getBoundingClientRect().top <= line() + pixels(140)) ?? shown[0];
    mark(tagOf(groups.indexOf(current)));
  }
  page.addEventListener('scroll', follow, {passive: true});
  // A finger or a wheel takes over the scroll that a tag has started.
  for (const type of ['scrollend', 'pointerdown', 'wheel']) {
    page.addEventListener(type, event => { if (type !== 'scrollend' || event.target === page) jumping = false; }, {passive: true});
  }

  return (tag, group) => {
    mark(tag);
    // The tags stay under the header even for the first group.
    const top = Math.max(pixels(stuckAt), group ? page.scrollTop + group.getBoundingClientRect().top - line() : 0);
    const end = Math.min(top, page.scrollHeight - page.clientHeight);
    jumping = Math.abs(end - page.scrollTop) > 1;
    scrollPage(page, top);
  };
}
