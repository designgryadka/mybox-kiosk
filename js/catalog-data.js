import {useModalDish, useHorizontalMenu} from './version.js';

// Legacy sample used by the prefilled basket.
export const product = {
  name: 'Ролл Грин манго',
  portion: '8 шт / 231 г',
  description: 'Острый привет для смелых! Лосось, масаго и соус Шрирача врываются в классический дуэт с тамаго и огурцом.',
  price: 460,
  previous: 520
};

export const sections = [
  { title: 'Фирменные роллы', items: ['californiaShrimp', 'californiaClassic', 'spicyTartar'] },
  { title: 'Роллы в тубусе', items: ['tubePhilly', 'tubeCalifornia', 'tubeChicken'] },
  { title: 'Горячие роллы', items: ['tempuraShrimp', 'tempuraChicken', 'tempuraEel', 'tempuraSalmon', 'berries'] },
  { title: 'Запеченные роллы', items: [
    'chickenBacon', 'boldBacon', 'passionateTuna', 'tenderShrimp', 'smokySalmon', 'cheeseMango',
    'tsypa', 'kyoto', 'samurai', 'hotPhilly', 'crabPhilly', 'nagato'
  ] }
];

if (useModalDish) sections.push({title: 'Лапша вок', items: ['wokChicken']});

// Numeric icons are zero-based cells in the 3×3 category grid.
export const categories = [
  ['Фирменные\nроллы', 'signature', 0],
  ['Роллы\nв тубусе', 'tube', 1],
  ['Роллы на\nкаждый день', 0],
  ['Горячие\nроллы', 1, 2],
  ['Запеченные\nроллы', 'baked-category', 3],
  ['Классические\nроллы', 2],
  ['Суши', 3],
  ['Сеты', 'sets'],
  ['Поке\nи салаты', 'poke'],
  ['Лапша вок', 'wok', useModalDish ? 4 : undefined],
  ['Горячие\nблюда', 4],
  ['Закуски', 5],
  ['Супы', 'soup'],
  ['Онигири', 'onigiri'],
  ['Десерты', 6],
  ['Напитки', 'bottle'],
  ['Соусы', useHorizontalMenu ? 'sauces' : 7],
  ['Дополнительно', 8]
];

if (useHorizontalMenu) {
  const priority = ['baked-category', 'signature', 'tube', 'wok', 'sets', 'sauces', 'poke'];
  const rank = key => priority.includes(key) ? priority.indexOf(key) : priority.length;
  categories.sort((a, b) => rank(a[1]) - rank(b[1]));
}

export const extras = [
  ['chicken', 'Курица'], ['cheese', 'Сыр'], ['shrimp', 'Креветки'],
  ['mushrooms', 'Шампиньоны'], ['matcha', 'Матча чай'], ['extra', 'Еще сыр']
];
export const extraPrice = 90;
export const exclusions = ['Белый лук', 'Сладкий перец', 'Кунжут', 'Соус тереяки'];

export const noodleNames = {egg: 'Яичная лапша', glass: 'Стеклянная лапша', buckwheat: 'Гречневая лапша'};

// V2 demo offers. The catalog price is already the amount charged.
export const cardOffers = {
  californiaShrimp: {isNew: true, sale: true},
  spicyTartar: {sale: true},
  tubePhilly: {isNew: true},
  tubeChicken: {sale: true},
  tempuraChicken: {sale: true},
  tempuraSalmon: {isNew: true},
  chickenBacon: {sale: true},
  cheeseMango: {isNew: true, sale: true},
  kyoto: {sale: true},
  hotPhilly: {isNew: true},
  nagato: {sale: true}
};
