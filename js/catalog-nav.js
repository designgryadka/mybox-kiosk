const slideTime = 450; // Milliseconds, the same as --slide in css/catalog-v3.css.

// Adds the button that hides the column of categories and gives its place to the dishes.
export function mountCatalogNav(catalog, nav, menu, hidden, onChange) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-toggle';
  button.setAttribute('aria-label', 'Категории');
  button.setAttribute('aria-controls', nav.id = 'categories');
  // A burger with an arrow, css/catalog-v3.css turns the arrow to where the column will move.
  button.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M4 7h24M4 25h24"/><path class="line" d="M16 16h12"/><path class="arrow" d="M10 10.5 4.5 16l5.5 5.5"/>
  </svg>`;
  catalog.querySelector(':scope > a').after(button);

  function show() {
    catalog.classList.toggle('nav-hidden', hidden);
    button.setAttribute('aria-expanded', String(!hidden));
  }
  show();

  // The cards change their size, so the dish at the top of the list is kept in its place.
  let anchor;
  let offset;
  let release;
  const place = element => element.getBoundingClientRect().top - menu.getBoundingClientRect().top;
  const letGo = () => { anchor = undefined; };
  new ResizeObserver(() => {
    if (anchor) menu.scrollTop += place(anchor) - offset;
  }).observe(menu);
  for (const type of ['pointerdown', 'wheel']) menu.addEventListener(type, letGo, {passive: true});

  button.onclick = () => {
    // A quick second tap keeps the dish of the first one.
    if (!anchor && menu.scrollTop > 0) {
      anchor = [...menu.querySelectorAll('h2, article')].find(element => element.offsetHeight && place(element) >= 0);
      if (anchor) offset = place(anchor);
    }
    clearTimeout(release);
    release = setTimeout(letGo, slideTime + 100);
    hidden = !hidden;
    // Set on the first tap, so nothing animates on load.
    catalog.classList.add('nav-moves');
    show();
    onChange(hidden);
  };
}
