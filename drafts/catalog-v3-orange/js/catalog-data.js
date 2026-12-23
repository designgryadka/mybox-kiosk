import {useModalDish, useHorizontalMenu, useSets, useWideCards} from './version.js';
import {sets} from './sets.js';

// Legacy sample used by the prefilled basket.
export const product = {
  name: 'Ролл Грин манго',
  portion: '8 шт / 231 г',
  description: 'Острый привет для смелых! Лосось, масаго и соус Шрирача врываются в классический дуэт с тамаго и огурцом.',
  price: 460,
  previous: 520
};

// Shows every dish as available for the demo. The unavailable marks stay in js/rolls.js and js/sets.js.
export const allAvailable = true;

// Cards two columns wide and their photos. In a row of three they must not start in the last column.
export const wideCards = useWideCards ? {
  tempuraShrimp: 'assets/catalog/webp/tempuraShrimpWide.webp',
  setFireParty: 'assets/catalog/webp/sets/fireParty.webp',
  setHundredPlus: 'assets/catalog/webp/sets/hundredPlusWide.webp',
  setTempura: 'assets/catalog/webp/sets/tempura.webp'
} : {};

export const sections = [
  { title: 'Фирменные роллы', items: ['californiaShrimp', 'californiaClassic', 'spicyTartar'] },
  { title: 'Роллы в тубусе', items: ['tubePhilly', 'tubeCalifornia', 'tubeChicken'] },
  { title: 'Горячие роллы', items: ['tempuraShrimp', 'tempuraChicken', 'tempuraEel', 'tempuraSalmon', ...(useWideCards ? [] : ['berries'])] },
  { title: 'Запеченные роллы', items: [
    'chickenBacon', 'boldBacon', 'passionateTuna', 'tenderShrimp', 'smokySalmon', 'cheeseMango',
    'tsypa', 'kyoto', 'samurai', 'hotPhilly', 'crabPhilly', 'nagato'
  ] }
];

// Returns the index the category button scrolls to.
const addSection = section => sections.push(section) - 1;
const setsSection = useSets ? addSection({title: 'Сеты', items: Object.keys(sets)}) : undefined;
const wokSection = useModalDish ? addSection({title: 'Лапша вок', items: ['wokChicken']}) : undefined;

// Numeric icons are zero-based cells in the 3×3 category grid.
export const categories = [
  ['Фирменные\nроллы', 'signature', 0],
  ['Роллы\nв тубусе', 'tube', 1],
  ['Роллы на\nкаждый день', 0],
  ['Горячие\nроллы', 1, 2],
  ['Запеченные\nроллы', 'baked-category', 3],
  ['Классические\nроллы', 2],
  ['Суши', 3],
  ['Сеты', 'sets', setsSection],
  ['Поке\nи салаты', 'poke'],
  ['Лапша вок', 'wok', wokSection],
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
  nagato: {sale: true},
  // The site shows the benefit of these sets without an old price.
  setFireParty: {value: 15},
  setHotSamurai: {value: 15},
  setHeartyHit: {value: 15},
  setFanAsian: {value: 15}
};
