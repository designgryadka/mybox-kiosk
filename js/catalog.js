import { openDish, extraCost } from './dish.js';
import { categories, sections, product, initialBasket } from './catalog-data.js';

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const search = document.querySelector('#search');
const dialog = document.querySelector('.catalog > dialog');
const path = name => `assets/catalog/webp/${name}.webp`;
const money = price => `${price} ₽`;
const cards = [];
const groups = [];
const template = document.querySelector('#product');

function image(name) {
  const img = new Image();
  img.src = path(name);
  img.alt = '';
  return img;
}

function updateBasket() {
  const change = cards.reduce((sum, item) => sum + (item.count - item.initial) * product.price + item.count * extraCost(item), 0);
  const total = money(initialBasket.total + change);
  const previews = [...initialBasket.previews];
  for (const item of cards) {
    if (item.count > item.initial) previews.unshift(item.name);
  }
  document.querySelector('.thumbnails').replaceChildren(...previews.slice(0, 5).reverse().map(image));
  document.querySelector('.basket output').textContent = total;
  const summary = dialog.querySelector('.summary');
  summary.replaceChildren(...previews.map(image));
  summary.append(`Итого: ${total}`);
}

function makeProduct(name) {
  const card = template.content.firstElementChild.cloneNode(true);
  const initial = name === 'mango' ? 1 : 0;
  const item = { name, card, initial, count: initial };
  cards.push(item);
  card.querySelector('img').src = path(name);
  const open = card.querySelector('.open-dish');
  open.textContent = product.name;
  open.onclick = () => openDish(item, () => {
    render();
    updateBasket();
  });
  card.querySelector('small').textContent = product.portion;
  card.querySelector('p').textContent = product.description;
  card.querySelector('strong').textContent = money(product.price);
  card.querySelector('del').textContent = money(product.previous);
  if (name === 'baked') card.classList.add('discount');
  function render() {
    card.querySelector('output').textContent = item.count || '';
    card.classList.toggle('selected', item.count > 0);
  }
  for (const delta of [-1, 1]) {
    card.querySelector(delta > 0 ? '.plus' : '.minus').onclick = () => {
      item.count = Math.max(0, item.count + delta);
      render();
      updateBasket();
    };
  }
  render();
  return card;
}

function promo(name) {
  const tile = document.createElement('div');
  tile.className = 'promo ' + name;
  tile.append(image(name));
  const title = name === 'hits' ? 'Главные хиты' : 'Освежающие новинки';
  if (name === 'berries') tile.firstChild.alt = title;
  else {
    const label = document.createElement('span');
    label.textContent = title;
    tile.append(label);
  }
  return tile;
}

for (const {title, items} of sections) {
  const section = document.createElement('section');
  const heading = document.createElement('h2');
  heading.textContent = title;
  section.append(heading);
  for (const name of items) {
    section.append(['tea', 'berries', 'hits'].includes(name) ? promo(name) : makeProduct(name));
  }
  menu.append(section);
  groups.push(section);
}

const empty = document.createElement('p');
menu.append(empty);
empty.hidden = true;

function filter() {
  const query = search.value.trim().toLowerCase();
  for (const entry of nav.children) entry.setAttribute("aria-pressed", "false");
  groups.forEach((group, i) => {
    const content = [sections[i].title, product.name, product.description].join(' ').toLowerCase();
    group.hidden = !content.includes(query);
  });
  empty.hidden = groups.some(group => !group.hidden);
  empty.textContent = 'Ничего не найдено';
  menu.scrollTop = 0;
}
search.addEventListener('input', filter);

categories.forEach(([title, name, target], i) => {
  const button = document.createElement('button');
  const icon = document.createElement('span');
  if (typeof name === 'number') {
    icon.className = 'category-cell';
    icon.style.backgroundPosition = `${name % 3 * 50}% ${Math.floor(name / 3) * 50}%`;
  } else {
    icon.className = name;
    icon.append(image(name));
  }
  button.append(icon, title);
  button.setAttribute('aria-pressed', String(i === 0));
  button.onclick = () => {
    search.value = '';
    for (const entry of nav.children) entry.setAttribute('aria-pressed', String(entry === button));
    groups.forEach(group => { group.hidden = target === undefined; });
    empty.hidden = target !== undefined;
    if (!empty.hidden) empty.textContent = 'В этой категории пока нет блюд';
    else menu.scrollTo({ top: groups[target].offsetTop - groups[0].offsetTop, behavior: 'smooth' });
  };
  nav.append(button);
});

document.querySelector('.basket').onclick = () => dialog.showModal();
updateBasket();
