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

export const categories = [
  ['Фирменные\nроллы', 'signature', 0],
  ['Запеченные\nроллы', 'baked-category', 2],
  ['Роллы\nв тубусе', 'tube'],
  ['Лапша вок', 'wok'],
  ['Сеты', 'sets'],
  ['Поке\nи салаты', 'poke'],
  ['Суп', 'soup'],
  ['Онигири', 'onigiri'],
  ['Напитки', 'bottle'],
  ['Напитки', 'drinks']
];

export const initialBasket = {
  previews: ['baked', 'salmon', 'shrimp', 'roe', 'tuna'],
  total: 2540
};
