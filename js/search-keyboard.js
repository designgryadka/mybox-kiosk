import {createKeyboard, russian} from './keyboard.js';

// Opens on a tap in the search field and closes on a tap anywhere else.
export function mountSearchKeyboard(catalog, search) {
  const panel = document.createElement('div');
  panel.className = 'keyboard search-keyboard';
  panel.hidden = true;
  createKeyboard(panel, search, russian, key => key.toLowerCase());
  const done = document.createElement('button');
  done.type = 'button';
  done.className = 'done';
  done.textContent = 'Готово';
  panel.lastElementChild.append(done);
  catalog.append(panel);
  // Keeps the system keyboard of the terminal from covering this one.
  search.inputMode = 'none';

  function toggle(open) {
    panel.hidden = !open;
    catalog.classList.toggle('typing', open);
    if (!open) search.blur();
  }
  search.addEventListener('focus', () => toggle(true));
  search.addEventListener('keydown', event => { if (event.key === 'Enter') toggle(false); });
  done.onclick = () => toggle(false);
  document.addEventListener('click', event => {
    if (!panel.hidden && event.target !== search && !panel.contains(event.target)) toggle(false);
  });
}
