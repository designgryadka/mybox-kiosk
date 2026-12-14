// The design reuses the same example text for every product.
export const product = {
  name: 'Ролл Грин манго',
  portion: '8 шт / 231 г',
  description: 'Острый привет для смелых! Лосось, масаго и соус Шрирача врываются в классический дуэт с тамаго и огурцом.',
  price: 460,
  previous: 520
};

export const sections = [
  { title: 'Фирменные роллы', items: ['tea', 'mango', 'roe'] },
  { title: 'Горячие роллы', items: ['mango', 'berries', 'tuna', 'shrimp', 'tuna'] },
  { title: 'Запеченные роллы', items: ['nori', 'baked', 'hits', 'shrimp', 'tuna'] }
];

// Numeric icons are zero-based cells in the 3×3 category grid.
export const categories = [
  ['Фирменные\nроллы', 'signature', 0],
  ['Роллы\nв тубусе', 'tube'],
  ['Роллы на\nкаждый день', 0],
  ['Горячие\nроллы', 1, 1],
  ['Запеченные\nроллы', 'baked-category', 2],
  ['Классические\nроллы', 2],
  ['Суши', 3],
  ['Сеты', 'sets'],
  ['Поке\nи салаты', 'poke'],
  ['Лапша вок', 'wok'],
  ['Горячие\nблюда', 4],
  ['Закуски', 5],
  ['Супы', 'soup'],
  ['Онигири', 'onigiri'],
  ['Десерты', 6],
  ['Напитки', 'bottle'],
  ['Соусы', 7],
  ['Дополнительно', 8]
];

export const initialBasket = {
  previews: ['baked', 'salmon', 'shrimp', 'roe', 'tuna'],
  total: 2540
};

export const extras = [
  ['chicken', 'Курица'], ['cheese', 'Сыр'], ['shrimp', 'Креветки'],
  ['mushrooms', 'Шампиньоны'], ['matcha', 'Матча чай'], ['extra', 'Еще сыр']
];
export const extraPrice = 90;
export const exclusions = ['Белый лук', 'Сладкий перец', 'Кунжут', 'Соус тереяки'];
