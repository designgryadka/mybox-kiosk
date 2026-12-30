import {createKeyboard, letters} from './keyboard.js';
import {shake} from './motion.js';

const dialog = document.querySelector('.mail');
const field = dialog.querySelector('input');
const hint = dialog.querySelector('p');
const intro = hint.textContent;
let save;

function showHint(text, wrong) {
  hint.textContent = text;
  dialog.classList.toggle('wrong', wrong);
}

createKeyboard(dialog.querySelector('.keyboard'), field, [...letters, '-_@.'], key => key.toLowerCase());
field.oninput = () => showHint(intro, false);
dialog.querySelector('.wipe').onclick = () => {
  field.value = '';
  field.oninput();
  field.focus();
};
dialog.querySelector('.cross').onclick = () => dialog.close();
dialog.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const email = field.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email)) {
    shake(field.parentElement);
    return showHint('Проверь адрес, например name@mail.ru', true);
  }
  save(email);
  dialog.close();
};

export function editMail(email, onSave) {
  save = onSave;
  field.value = email;
  showHint(intro, false);
  dialog.showModal();
  field.focus();
  field.setSelectionRange(email.length, email.length);
}
