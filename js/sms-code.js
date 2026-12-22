import {createKeypad} from './keypad.js';
import {homeUrl} from './version.js';

const length = 4;
// Leaves the last digit on screen for a moment before the window closes.
const pause = 350;

const dialog = document.createElement('dialog');
dialog.className = 'kiosk catalog cart number-step sms';
dialog.setAttribute('aria-labelledby', 'sms-title');
dialog.tabIndex = -1;
dialog.innerHTML = `
  <div class="bar">
    <a class="home-link" href="${homeUrl}" aria-label="На первый экран"><img src="assets/images/Logo.svg" alt="MYBOX"></a>
    <div class="language"><img src="assets/images/country.svg" alt="">RU</div>
  </div>
  <div class="sms-title">
    <h2 id="sms-title">Введите 4-значный код подтверждения</h2>
    <p role="status"></p>
  </div>
  <div class="cells" role="img">${'<i></i>'.repeat(length)}</div>
  <div class="keypad"></div>
  <footer>
    <button type="button" class="back" aria-label="Назад"></button>
    <button type="button" class="resend tonal">Отправить ещё раз</button>
  </footer>`;
document.body.append(dialog);

const find = selector => dialog.querySelector(selector);
const erase = createKeypad(find('.keypad'), press);
let code = '';
let timer;
let finish;

function draw() {
  [...find('.cells').children].forEach((cell, index) => {
    cell.textContent = code[index] ?? '';
    cell.classList.toggle('current', index === code.length);
  });
  find('.cells').ariaLabel = `Введено цифр: ${code.length} из ${length}`;
  erase.disabled = !code;
}

function press(key) {
  if (code.length === length) return;
  code = key === 'Backspace' ? code.slice(0, -1) : code + key;
  draw();
  // The server will check the code here. In the prototype any four digits fit.
  if (code.length === length) timer = setTimeout(() => dialog.close('confirmed'), pause);
}

// Works wherever the focus is and hides the digits from the page behind.
function type(event) {
  if (!/^\d$/.test(event.key) && event.key !== 'Backspace') return;
  event.stopImmediatePropagation();
  press(event.key);
}

function restart(intro) {
  clearTimeout(timer);
  code = '';
  find('p').textContent = intro + ' вам смс-сообщением на номер, привязанный к аккаунту';
  draw();
}

find('.back').onclick = () => dialog.close();
find('.resend').onclick = () => restart('Новый код отправлен');
dialog.onclose = () => {
  clearTimeout(timer);
  removeEventListener('keydown', type, true);
  finish(dialog.returnValue === 'confirmed');
};

// Resolves to true after four digits and to false when the window is left.
export function confirmBySms() {
  restart('Этот код пришёл');
  dialog.returnValue = '';
  addEventListener('keydown', type, true);
  dialog.showModal();
  dialog.focus();
  return new Promise(resolve => { finish = resolve; });
}
