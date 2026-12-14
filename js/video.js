import './order.js';

const order = document.querySelector('#order');
for (const button of document.querySelectorAll('[aria-controls="order"]')) {
  button.onclick = () => order.showModal();
}
order.addEventListener('click', event => {
  if (event.target === order) order.close();
});
