export const config = Object.freeze({
  dwell: 3000,
  transition: 800,
  swipeThreshold: 35,
  motion: {
    easing: 'cubic-bezier(.42, 0, .58, 1)',
    spacing: 1080,
    sideScale: 0.94,
    drop: 22,
    tilt: 2
  },
  banners: [
    { template: 'soup', label: 'Согрейте себя зимой. Суп Том Ям с курицей и креветками, 570 ₽', dwell: 10084, offerId: 'order' },
    { src: 'assets/images/Banner-2.png', label: 'С днём рождения MYBOX', inset: 44.47, offerId: 'birthday' },
    { src: 'assets/images/Banner-3.png', label: 'Фруктовая мотивация' },
    { src: 'assets/images/Banner-4.png', label: 'Тубус-ролл — ешь без палочек' }
  ]
});
