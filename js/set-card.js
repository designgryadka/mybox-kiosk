import {accompaniments} from './dish-options.js';
import {rubles} from './cart-data.js';
import {enableDragScroll} from './drag-scroll.js';
import {roll} from './motion.js';

export function tile({name, portion, price, photo}) {
  const card = document.querySelector('#product').content.firstElementChild.cloneNode(true);
  const img = card.querySelector('img');
  img.src = photo;
  img.alt = name;
  card.querySelector('h3').textContent = name;
  card.querySelector('p').remove();
  if (portion) card.querySelector('small').textContent = portion;
  else card.querySelector('small').remove();
  if (price) card.querySelector('strong').textContent = rubles(price);
  else card.querySelector('strong').remove();
  return card;
}

function sideTile({id, name, price}, values, refresh) {
  const card = tile({name, price, photo: `assets/dish/${id}.png`});
  function render() {
    const output = card.querySelector('output');
    const count = values[id] || '';
    roll(output, count, count > Number(output.textContent));
    card.classList.toggle('selected', values[id] > 0);
  }
  for (const [selector, delta, label] of [['.minus', -1, 'Убрать: '], ['.plus', 1, 'Добавить: ']]) {
    const button = card.querySelector(selector);
    button.ariaLabel = label + name;
    button.onclick = () => {
      values[id] = Math.max(0, (values[id] ?? 0) + delta);
      render();
      refresh();
    };
  }
  render();
  return card;
}

// Fills the lists of the set card. Accessories are the counts kept in the cart line.
export function renderSet(content, contents, accessories, refresh) {
  const isRoll = ({name}) => /ролл|кимпаб/i.test(name);
  content.querySelector('.set-title').textContent = contents.every(isRoll) ? 'Роллы, входящие в состав сета' : 'Входит в состав сета';
  const included = content.querySelector('.set-contents');
  // Three tiles of the usual width would fit completely and hide that the list scrolls.
  included.classList.toggle('wide', contents.length < 4);
  included.replaceChildren(...contents.map(entry => {
    const card = tile(entry);
    card.querySelector('.counter').remove();
    return card;
  }));
  const sides = content.querySelector('.set-sides');
  sides.replaceChildren(...accompaniments.map(side => sideTile(side, accessories, refresh)));
  for (const list of [included, sides]) {
    if (!list.dataset.drag) enableDragScroll(list);
    list.dataset.drag = 'on';
  }
}
