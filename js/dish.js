import { rolls } from './rolls.js';
import { unitPrice } from './cart-data.js';
import { extras, extraPrice } from './catalog-data.js';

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
  render(counts[i]);
  pick.onclick = stepper(controls, counts[i], 0, render);
  return tile;
}

export function openDish(item, onSave) {
  const product = rolls[item.name];
  const wok = !!product.modal;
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
  let quantity = item.count || 1;
  function refresh() {
    confirm.querySelector('output').value = quantity * unitPrice(item.name, {extras: counts}) + ' ₽';
  }
  if (wok) {
    if (!content.childElementCount) {
      content.append(document.querySelector('#wok-details').content.cloneNode(true));
    }
  } else {
    if (!gallery.childElementCount) {
      gallery.append(document.querySelector('#dish-photos').content.cloneNode(true));
    }
    content.querySelector('.extras').replaceChildren(...extras.map((entry, i) => option(entry, i, counts, refresh)));
    gallery.querySelector('.pepper').hidden = !product.spicy;
    const badges = gallery.querySelectorAll('.badges span');
    badges[0].hidden = product.badge !== 'NEW';
    badges[1].hidden = product.badge !== 'ХИТ';
  }
  const photo = content.querySelector('.gallery img, .wok-photo');
  photo.src = product.photo;
  photo.alt = product.name;
  content.querySelector('h1').textContent = product.name;
  content.querySelector('.facts').textContent = product.portion;
  content.querySelector('.dish-body p').textContent = product.description;
  refresh();
  stepper(dish.querySelector('footer .stepper'), quantity, 1, value => { quantity = value; refresh(); });
  confirm.onclick = () => {
    Object.assign(item, {count: quantity, extras: counts});
    onSave();
    dish.close();
  };
  dish.showModal();
  content.scrollTop = 0;
  gallery.scrollLeft = 0;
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
