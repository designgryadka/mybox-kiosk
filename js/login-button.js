import {readCart} from './cart-data.js';
import {customerName} from './loyalty.js';
import {loginFromUrl} from './version.js';

// Adds the log in button before the language. After logging in it shows the name and leads to the number to correct it.
// "page" is where the login returns to: catalog or cart.
export function mountLoginButton(language, page) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'login-button';
  button.onclick = () => location.assign(loginFromUrl(page));
  language.before(button);

  function render() {
    const known = Boolean(readCart().phone);
    button.textContent = known ? customerName : 'Авторизоваться';
    if (known) button.setAttribute('aria-label', customerName + ', изменить номер телефона');
    else button.removeAttribute('aria-label');
  }
  render();
  addEventListener('pageshow', event => { if (event.persisted) render(); });
}
