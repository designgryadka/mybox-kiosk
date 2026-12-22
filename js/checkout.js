import {readCart, totals} from './cart-data.js';
import {cartUrl, catalogUrl} from './version.js';
import {bindBack} from './back-link.js';
import {hiddenPhone} from './phone.js';

const find = selector => document.querySelector(selector);

function render() {
  const cart = readCart();
  const {count, price} = totals(cart);
  if (!count) location.replace(catalogUrl);
  const rows = [
    ['Позиций в заказе', count],
    ['Майбексы', cart.phone ? 'на номер ' + hiddenPhone(cart.phone) : 'без начисления']
  ];
  if (cart.promo) rows.push(['Промокод', cart.promo]);
  rows.push(['Итого', price + ' ₽']);
  find('.summary').replaceChildren(...rows.map(([name, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = name;
    detail.textContent = value;
    row.append(term, detail);
    return row;
  }));
}

addEventListener('pageshow', event => { if (event.persisted) render(); });
bindBack(find('footer a'), cartUrl);
find('.to-menu').onclick = () => location.assign(catalogUrl);
render();
