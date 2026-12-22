export const phoneMask = '(000) 000-00-00';
export const phoneLength = phoneMask.replace(/\D/g, '').length;

// Splits the mask into the part already typed and the remaining placeholder.
export function splitPhone(digits) {
  let used = 0, end = 0;
  const filled = [...phoneMask].map((char, index) => {
    if (char !== '0' || used === digits.length) return char;
    end = index + 1;
    return digits[used++];
  }).join('');
  return {typed: filled.slice(0, end), rest: filled.slice(end)};
}

// The kiosk screen is public, so only the last four digits are shown.
export const hiddenPhone = digits => `+7 ••• •••-${digits.slice(6, 8)}-${digits.slice(8)}`;
