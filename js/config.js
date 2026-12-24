export const config = Object.freeze({
  dwell: 3000,
  transition: 800,
  swipeThreshold: 35,
  motion: {
    easing: 'cubic-bezier(.42, 0, .58, 1)',
    spacing: 902,
    sideScale: 0.94,
    drop: -96,
    tilt: 2
  },
  banners: [
    { src: 'assets/images/Banner-2.png', label: 'С днём рождения MYBOX', inset: 44.47, offerId: 'birthday' },
    { src: 'assets/images/Banner-3.png', label: 'Фруктовая мотивация' },
    { src: 'assets/images/Banner-4.png', label: 'Тубус-ролл — ешь без палочек' },
    { src: 'assets/images/Banner-1.png', label: 'Два ролла в подарок' }
  ]
});

export const homeSlideDuration = 5000;
// The first screen changes slides slower and softer than the promo header of the catalog.
export const homeSlideMotion = {duration: 900, easing: 'cubic-bezier(.5, 0, .15, 1)'};
