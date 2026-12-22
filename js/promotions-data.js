const work = {
  src: 'assets/catalog/promos/work.webp',
  alt: 'Хорошо поработали — вкусно посидели',
  background: '#fa5703'
};

// Each entry can independently override src, alt and background.
export const promotions = [{...work}, {...work}, {...work}, {...work}];
