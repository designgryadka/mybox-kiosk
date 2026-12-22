// Digit keys shared by the phone and the confirmation code. Returns the erase key.
export function createKeypad(root, press) {
  let erase;
  for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'Backspace']) {
    const button = document.createElement(key ? 'button' : 'i');
    if (key === 'Backspace') {
      button.className = 'erase';
      button.ariaLabel = 'Удалить цифру';
      erase = button;
    } else button.textContent = key;
    if (key) {
      button.type = 'button';
      button.onclick = () => press(key);
    }
    root.append(button);
  }
  return erase;
}
