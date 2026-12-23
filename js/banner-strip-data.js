const banner = (name, alt) => ({name, src: `assets/catalog/banners/${name}.webp`, alt});

// Shown from left to right. A picture fills a 280 × 348 card, position moves the crop of a wider one.
export const banners = [
  banner('moti', 'Фруктовая моти-вация. Попробуй сейчас'),
  // The text of this square picture sits a little to the left of its center.
  {...banner('new-year', 'Сертификаты MYBOX в подарок на Новый год'), position: '45% 50%'},
  banner('onigiri', 'Давай знакомиться вкусно. Онигири с крабом к первому заказу от 999 ₽, промокод ПЕРВЫЙ27'),
  banner('appetite', 'Аппетит растёт – выгода тоже! Роллы по спеццене'),
  banner('gift', 'Два ролла в подарок! Ролл Хоккайдо + Ролл Сансей при заказе от 2 500 ₽, промокод ПОРОЛЛИМСЯ'),
  banner('courier', 'Сам себе курьер. Выгода до 500 ₽'),
  banner('work', 'Хорошо поработали — вкусно посидели'),
  banner('tube', 'Тубус-ролл. Ешь без палочек')
];
