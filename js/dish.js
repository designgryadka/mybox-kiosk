import {accompaniments, ingredients} from './dish-options.js';
import {useModalDish, useProductCard} from './version.js';
import { rolls } from './rolls.js';
import {renderSet} from './set-card.js';
import { unitPrice, rubles } from './cart-data.js';
import {roll} from './motion.js';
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
      const next = Math.max(min, value + Number(button.dataset.step));
      roll(output, next, next > value);
      value = next;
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
  price.textContent = '+' + rubles(extraPrice);
  pick.querySelector('span').append(label, price);
  controls.querySelector('[data-step="-1"]').ariaLabel = 'Убрать: ' + label;
  controls.querySelector('[data-step="1"]').ariaLabel = 'Добавить: ' + label;
  function render(value) {
    counts[i] = value;
    refresh();
    controls.hidden = !value;
    tile.classList.toggle('chosen', value > 0);
  }
  if (!useModalDish) {
    function toggle(value) {
      render(value);
      controls.hidden = true;
      pick.setAttribute('aria-pressed', String(!!value));
      price.textContent = value ? 'Убрать' : '+' + rubles(extraPrice);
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
  tile.querySelector('strong').textContent = rubles(price);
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
  const wok = useModalDish;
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
  const showsTotal = !wok || useProductCard;
  let quantity = showsTotal ? item.count || 1 : (item.count ?? 0) + 1;
  function save(count) {
    if (product.noodles) {
      item.noodle = content.querySelector('input:checked').value;
    }
    Object.assign(item, {count, extras: counts, accessories, removed: [...removed]});
    onSave();
  }
  function refresh() {
    confirm.querySelector('output').value = rubles((showsTotal ? quantity : 1) * unitPrice(item.name, {extras: counts, accessories}));
    // The V3 card has no separate confirmation once the dish is in the cart.
    if (useProductCard && item.count) save(quantity);
  }
  if (wok) {
    if (!content.childElementCount) {
      content.append(document.querySelector(useProductCard ? '#product-details' : '#wok-details').content.cloneNode(true));
    }
    if (useProductCard) {
      content.querySelector('.food-info').hidden = !product.ingredients;
      content.querySelector('.food-ingredients').textContent = product.ingredients;
      content.querySelector('.food-allergens').textContent = product.allergens;
      for (const block of content.querySelectorAll('.set-options')) block.hidden = !product.contents;
      if (product.contents) renderSet(content, product.contents, accessories, refresh);
    }
    content.querySelector('.wok-options').hidden = !product.noodles;
    content.querySelector('.roll-options').hidden = !!product.contents || !!product.noodles && !useProductCard;
    if (product.noodles) {
      for (const radio of content.querySelectorAll('input')) {
        radio.checked = radio.value === (item.noodle ?? 'egg');
        radio.onchange = refresh;
      }
    }
  } else {
    const list = ingredients[item.name] ?? [];
    content.querySelector('.ingredients').textContent = list.length ? list.join(', ') + ' (неполный состав)' : 'Данные не указаны';
    if (!gallery.childElementCount) {
      gallery.append(document.querySelector('#dish-photos').content.cloneNode(true));
    }
    gallery.querySelector('.pepper').hidden = !product.spicy;
    const badges = gallery.querySelectorAll('.badges span');
    badges[0].hidden = product.badge !== 'NEW';
    badges[1].hidden = product.badge !== 'ХИТ';
  }
  const removable = product.noodles ? exclusions : (ingredients[item.name] ?? []).slice(1);
  const exclude = content.querySelector('.exclusions');
  exclude.parentElement.hidden = !removable.length;
  exclude.replaceChildren(...removable.map(label => {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-pressed', String(removed.has(label)));
    button.onclick = () => {
      if (!removed.delete(label)) removed.add(label);
      button.setAttribute('aria-pressed', String(removed.has(label)));
      refresh();
    };
    return button;
  }));
  const sides = content.querySelector('.accompaniments');
  sides?.replaceChildren(...accompaniments.map(side => sideTile(side, accessories, refresh)));
  if (!product.noodles || useProductCard) {
    const tiles = extras.map((entry, i) => option(entry, i, counts, refresh));
    // The V3 layout shows the last two extras in reverse order. Saved counts keep the shared order.
    if (useProductCard) tiles.push(tiles.splice(-2, 1)[0]);
    content.querySelector('.extras').replaceChildren(...tiles);
  }
  const photo = content.querySelector('.gallery img, .wok-photo');
  photo.src = useProductCard && product.cardPhoto || product.photo;
  photo.alt = product.name;
  content.querySelector('h1').textContent = product.name;
  content.querySelector('.facts').textContent = product.portion;
  content.querySelector('.dish-body p').textContent = product.description;
  if (product.calories) {
    const calories = document.createElement('span');
    calories.textContent = product.calories;
    const icon = new Image();
    icon.src = 'assets/dish/info.svg';
    icon.alt = '';
    content.querySelector('.facts').append(calories, icon);
  }
  refresh();
  const footerStepper = dish.querySelector('footer .stepper');
  function changeQuantity(value) {
    quantity = value;
    if (!value) {
      // Stepping below one takes the dish out of the cart and brings back the price button.
      save(0);
      dish.classList.remove('in-cart');
      quantity = 1;
      stepper(footerStepper, quantity, 0, changeQuantity);
    }
    refresh();
  }
  stepper(footerStepper, quantity, useProductCard ? 0 : 1, changeQuantity);
  confirm.onclick = () => {
    if (useProductCard && !item.count) {
      save(quantity);
      dish.classList.add('in-cart');
      return;
    }
    save(quantity);
    dish.close();
  };
  dish.showModal();
  content.scrollTop = 0;
  if (sides) sides.scrollLeft = 0;
  for (const shelf of content.querySelectorAll('.shelf')) shelf.scrollLeft = 0;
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
