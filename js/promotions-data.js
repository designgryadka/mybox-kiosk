import {useLayeredPromo} from './version.js';

const work = {
  src: 'assets/catalog/promos/work.webp',
  alt: 'Хорошо поработали — вкусно посидели',
  background: '#fa5703'
};

// Figma 439:26196. The layers lie on top of each other: background, food, text.
const layered = (name, alt, backdrop = name) => ({
  alt,
  layers: [backdrop + '-bg', name + '-food', name + '-text'].map(file => 'assets/catalog/promos/' + file + '.webp')
});

// Each entry can independently override its images and alt.
export const promotions = useLayeredPromo ? [
  layered('work', work.alt),
  layered('moti', 'Фруктовая моти-вация. Попробуй сейчас'),
  layered('rolls', 'Аппетит растёт – выгода тоже! Роллы по спеццене', 'plain'),
  layered('gift', 'Два ролла в подарок! Ролл Хоккайдо + Ролл Сансей при заказе от 2 500 ₽, промокод ПОРОЛЛИМСЯ', 'plain')
] : [{...work}, {...work}, {...work}, {...work}];
