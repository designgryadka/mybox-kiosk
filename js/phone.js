// Juneau turns a hyphen between digits into this dash, but only in running text.
export const phoneMask = '(000) 000–00–00';
export const phoneLength = phoneMask.replace(/\D/g, '').length;

// Fills the mask from the left. Everything up to the last typed digit counts as typed.
export function fillMask(digits) {
  let used = 0;
  return [...phoneMask].map(char => {
    const slot = char === '0';
    const typed = used < digits.length;
    return {char: slot && typed ? digits[used++] : char, typed};
  });
}

export const formatPhone = digits => '+7 ' + fillMask(digits).map(({char}) => char).join('');
