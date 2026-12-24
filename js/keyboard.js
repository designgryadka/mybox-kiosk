export const russian = ['ЙЦУКЕНГШЩЗХЪ', 'ФЫВАПРОЛДЖЭ', 'ЯЧСМИТЬБЮ⌫', ' '];
// Promo codes mix digits and Russian letters, Ё included.
export const promoKeys = ['1234567890', 'ЙЦУКЕНГШЩЗХЪ', 'ФЫВАПРОЛДЖЭ', 'ЯЧСМИТЬБЮЁ⌫'];
export const letters = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM⌫'];

// Fills the root with rows of keys that type into the field at the caret.
export function createKeyboard(root, field, rows, typed = key => key) {
  for (const keys of rows) {
    const row = document.createElement('div');
    for (const label of keys) {
      const key = document.createElement('button');
      key.type = 'button';
      const erase = label === '⌫';
      if (erase) {
        key.ariaLabel = 'Удалить символ';
        key.className = 'erase';
      } else if (label === ' ') {
        key.textContent = 'Пробел';
        key.className = 'space';
      } else key.textContent = label;
      key.onclick = () => {
        const start = field.selectionStart;
        const end = field.selectionEnd;
        const from = erase && start === end ? Math.max(0, start - 1) : start;
        field.setRangeText(erase ? '' : typed(label), from, end, 'end');
        field.dispatchEvent(new Event('input'));
        field.focus();
      };
      row.append(key);
    }
    root.append(row);
  }
}
