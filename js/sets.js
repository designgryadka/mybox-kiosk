import {setDetails} from './set-details.js';

// Sets from mybox.ru/stroitel, 23.12.2026.
function set(photo, name, pieces, grams, price, options = {}) {
  return { name, portion: `${pieces} шт / ${grams} г`, price,
    photo: `assets/catalog/webp/sets/${photo}.webp`, ...setDetails[photo], ...options };
}

export const sets = {
  setFireParty: set('fireParty', 'Сет Огонь-пати: роллы и закуски', 43, 1333, 3480),
  setHotSamurai: set('hotSamurai', 'Сет Горячий самурай', 48, 1387, 2690),
  setHeartyHit: set('heartyHit', 'Сет Сытный хит', 48, 1266, 2185),
  setFanAsian: set('fanAsian', 'Сет Фаназиатский драйв', 40, 1166, 2430, { spicy: true }),
  setDoubleAttraction: set('doubleAttraction', 'Сет Двойное притяжение', 24, 720, 1345, { spicy: true, badge: 'NEW', unavailable: true }),
  setWarmCharm: set('warmCharm', 'Сет Теплый шарм', 16, 485, 1045, { badge: 'NEW', unavailable: true }),
  setForEveryone: set('forEveryone', 'Сет На всех острый', 48, 1060, 1480, { spicy: true }),
  setForEvening: set('forEvening', 'Сет На вечер', 24, 560, 930, { spicy: true }),
  setForCompany: set('forCompany', 'Сет На компанию', 32, 855, 1500, { spicy: true }),
  setUltra: set('ultra', 'Сет Ультра', 40, 1115, 1780, { spicy: true }),
  setGalaxy: set('galaxy', 'Сет Галактика', 64, 1775, 3340, { spicy: true }),
  setFamily: set('family', 'Сет Семейный', 72, 1660, 3325),
  setForFriends: set('forFriends', 'Сет Для своих', 42, 1135, 2225),
  setBigCity: set('bigCity', 'Сет Большой город', 40, 1025, 2000),
  setQueen: set('queen', 'Сет Царица', 40, 950, 1885),
  setHundredPlus: set('hundredPlus', 'Сет Сотня Плюс', 104, 2400, 4920),
  setBakedHit: set('bakedHit', 'Сет Хит запечённый', 32, 980, 1745),
  setAfrica: set('africa', 'Сет Африка', 32, 830, 1630),
  setInteresting: set('interesting', 'Сет Интересный', 32, 900, 1545),
  setPhilly: set('philly', 'Сет Филадельфия', 24, 695, 1465),
  setFire: set('fire', 'Сет Огонь', 24, 765, 1350),
  setBestCouple: set('bestCouple', 'Сет Лучшая пара', 24, 670, 1295),
  setTempura: set('tempura', 'Темпура-сет', 24, 670, 1250),
  setAllMine: set('allMine', 'Сет Всё моё — и точка острый', 20, 605, 1110, { spicy: true }),
  setClassic: set('classic', 'Сет Классик', 32, 390, 1030),
  setMyRules: set('myRules', 'Сет Моя еда — мои правила острый', 14, 385, 765, { spicy: true })
};
