import {accompaniments, ingredients} from './dish-options.js';
import {isV2} from './version.js';
import { rolls } from './rolls.js';
import { unitPrice } from './cart-data.js';
import { extras, extraPrice, exclusions } from './catalog-data.js';

const dish = document.querySelector('#dish');
const gallery = dish.querySelector('.gallery');
const confirm = dish.querySelector('.confirm');
const extraTemplate = document.querySelector('#extra');

function stepper(element, initial, min, onChange) {
  let value = initial;
  const output = element.querySelector('output');
  output.value = value;
  for (const button of element.querySelectorAll('[data-step]')) {
    button.onclick = () => {
      value = Math.max(min, value + Number(button.dataset.step));
      output.value = value;
      onChange(value);
    };
  }
  return element.querySelector('[data-step="1"]').onclick;
}

function option([id, label], i, counts, refresh) {
  const tile = extraTemplate.content.firstElementChild.cloneNode(true);
  const controls = tile.querySelector('.stepper');
  const pick = tile.querySelector('.pick');
  pick.querySelector('img').src = `assets/dish/${id}.webp`;
  const price = document.createElement('b');
  price.textContent = `+${extraPrice} ₽`;
  pick.querySelector('span').append(label, price);
  controls.querySelector('[data-step="-1"]').ariaLabel = 'Убрать: ' + label;
  controls.querySelector('[data-step="1"]').ariaLabel = 'Добавить: ' + label;
  function render(value) {
    counts[i] = value;
    refresh();
    controls.hidden = !value;
    tile.classList.toggle('chosen', value > 0);
  }
  if (!isV2) {
    function toggle(value) {
      render(value);
      controls.hidden = true;
      pick.setAttribute('aria-pressed', String(!!value));
      price.textContent = value ? 'Убрать' : '+' + extraPrice + ' ₽';
    }
    toggle(counts[i]);
    pick.onclick = () => toggle(counts[i] ? 0 : 1);
    return tile;
  }
  render(counts[i]);
  pick.onclick = stepper(controls, counts[i], 0, render);
  return tile;
}

function sideTile({id, name, price}, values, refresh) {
  const tile = document.querySelector('#accompaniment').content.firstElementChild.cloneNode(true);
  tile.querySelector('img').src = 'assets/dish/' + id + '.png';
  tile.querySelector('span').textContent = name;
  tile.querySelector('strong').textContent = price + ' ₽';
  const controls = tile.querySelector('.stepper');
  controls.firstElementChild.ariaLabel = 'Убрать: ' + name;
  controls.lastElementChild.ariaLabel = 'Добавить: ' + name;
  controls.classList.toggle('empty', !values[id]);
  stepper(controls, values[id] ?? 0, 0, value => {
    values[id] = value;
    controls.classList.toggle('empty', !value);
    refresh();
  });
  return tile;
}

export function openDish(item, onSave) {
  const product = rolls[item.name];
  const wok = isV2;
  const rollContent = dish.querySelector('.roll-content');
  const wokContent = dish.querySelector('.wok-content');
  const content = wok ? wokContent : rollContent;
  dish.classList.toggle('wok-modal', wok);
  dish.setAttribute('aria-labelledby', wok ? 'wok-title' : 'dish-title');
  dish.querySelector('.back').hidden = wok;
  dish.querySelector('.wok-close').hidden = !wok;
  rollContent.hidden = wok;
  wokContent.hidden = !wok;
  const counts = item.extras?.slice() ?? extras.map(() => 0);
  const accessories = {...item.accessories};
  const removed = new Set(item.removed);
  dish.classList.toggle('in-cart', !!item.count);
  let quantity = wok ? (item.count ?? 0) + 1 : item.count || 1;
  function refresh() {
    confirm.querySelector('output').value = (wok ? 1 : quantity) * unitPrice(item.name, {extras: counts, accessories}) + ' ₽';
  }
  if (wok) {
    if (!content.childElementCount) {
      content.append(document.querySelector('#wok-details').content.cloneNode(true));
    }
    content.querySelector('.wok-options').hidden = !product.noodles;
    content.querySelector('.roll-options').hidden = !!product.noodles;
    if (product.noodles) {
      for (const radio of content.querySelectorAll('input')) radio.checked = radio.value === (item.noodle ?? 'egg');
      content.querySelector('.exclusions').replaceChildren(...exclusions.map(label => {
        const button = document.createElement('button');
        button.textContent = label;
        button.setAttribute('aria-pressed', String(item.removed?.includes(label) ?? false));
        button.onclick = () => button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
        return button;
      }));
    }
  } else {
    const list = ingredients[item.name] ?? [];
    content.querySelector('.ingredients').textContent = list.length ? list.join(', ') + ' (неполный состав)' : 'Данные не указаны';
    const exclude = content.querySelector('.exclusions');
    exclude.parentElement.hidden = list.length < 2;
    exclude.replaceChildren(...list.slice(1).map(label => {
      const button = document.createElement('button');
      button.textContent = label;
      button.setAttribute('aria-pressed', String(removed.has(label)));
      button.onclick = () => {
        if (!removed.delete(label)) removed.add(label);
        button.setAttribute('aria-pressed', String(removed.has(label)));
      };
      return button;
    }));
    content.querySelector('.accompaniments').replaceChildren(...accompaniments.map(side => sideTile(side, accessories, refresh)));
    if (!gallery.childElementCount) {
      gallery.append(document.querySelector('#dish-photos').content.cloneNode(true));
    }
    gallery.querySelector('.pepper').hidden = !product.spicy;
    const badges = gallery.querySelectorAll('.badges span');
    badges[0].hidden = product.badge !== 'NEW';
    badges[1].hidden = product.badge !== 'ХИТ';
  }
  if (!product.noodles) {
    content.querySelector('.extras').replaceChildren(...extras.map((entry, i) => option(entry, i, counts, refresh)));
  }
  const photo = content.querySelector('.gallery img, .wok-photo');
  photo.src = product.photo;
  photo.alt = product.name;
  content.querySelector('h1').textContent = product.name;
  content.querySelector('.facts').textContent = product.portion;
  content.querySelector('.dish-body p').textContent = product.description;
  if (product.noodles) {
    const calories = document.createElement('span');
    calories.textContent = '254.8 ккал';
    content.querySelector('.facts').append(calories);
  }
  refresh();
  stepper(dish.querySelector('footer .stepper'), quantity, 1, value => { quantity = value; refresh(); });
  confirm.onclick = () => {
    if (product.noodles) {
      item.noodle = content.querySelector('input:checked').value;
      item.removed = Array.from(content.querySelectorAll('.exclusions [aria-pressed=true]'), el => el.textContent);
    }
    if (!wok) Object.assign(item, {accessories, removed: [...removed]});
    Object.assign(item, {count: quantity, extras: counts});
    onSave();
    dish.close();
  };
  dish.showModal();
  content.scrollTop = 0;
  gallery.scrollLeft = 0;
  if (!wok) content.querySelector('.extras').scrollLeft = 0;
}

for (const button of dish.querySelectorAll('.back, .wok-close')) button.onclick = () => dish.close();
gallery.onclick = event => {
  const slide = event.target.closest('.gallery > div');
  if (!slide) return;
  const next = slide === gallery.firstElementChild && gallery.scrollLeft < 1 ? slide.nextElementSibling : slide;
  gallery.scrollTo({
    left: next.offsetLeft - gallery.firstElementChild.offsetLeft,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
};
