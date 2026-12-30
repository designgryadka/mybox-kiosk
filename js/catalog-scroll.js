// Distances are in design pixels of the 1080 × 1920 canvas (1rem each).
const collapseAt = 24;
const expandAt = 8;
const showButtonAt = 600;
const collapsedBy = 371; // The dishes move up from 483 px to 112 px, right under the search field.

// Without collapsing the banners leave together with the page.
export function mountCatalogScroll(catalog, menu, collapsing) {
  const button = catalog.querySelector('.to-top');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  button.hidden = false;

  function update() {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const top = menu.scrollTop / rem;
    const range = (menu.scrollHeight - menu.clientHeight) / rem;
    if (!collapsing) {
      // Only the button is needed.
    } else if (catalog.dataset.promo === 'compact') {
      if (top <= expandAt) catalog.dataset.promo = 'full';
    } else if (top > collapseAt && range > collapsedBy + collapseAt) {
      // A short list would fit after collapsing, jump to the top and expand again.
      catalog.dataset.promo = 'compact';
    }
    button.classList.toggle('shown', top > showButtonAt);
  }

  menu.addEventListener('scroll', update, {passive: true});
  button.onclick = () => menu.scrollTo({top: 0, behavior: reduced.matches ? 'auto' : 'smooth'});
}
