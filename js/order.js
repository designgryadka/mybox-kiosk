import {catalogUrl} from './version.js';

const status = document.querySelector('#status');
document.querySelectorAll('[data-order]').forEach(button => {
  let release;
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    clearTimeout(release);
    button.classList.add('pressed');
  });
  button.addEventListener('pointerup', () => {
    // Keep feedback visible even for a very short tap.
    release = setTimeout(() => button.classList.remove('pressed'), 100);
  });
  button.addEventListener('pointercancel', () => button.classList.remove('pressed'));
  button.addEventListener('pointerleave', event => {
    if (event.buttons) button.classList.remove('pressed');
  });
  button.addEventListener('click', () => {
    button.closest('dialog')?.close();
    window.location.assign(catalogUrl);
  });
});
document.querySelector('.language').addEventListener('click', () => {
  status.textContent = 'Доступный язык: русский';
});
