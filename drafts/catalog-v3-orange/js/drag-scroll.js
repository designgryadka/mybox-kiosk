// Touch screens swipe a horizontal list natively, this adds the same for a mouse.
export function enableDragScroll(list) {
  let start = null;
  let dragged = false;
  list.addEventListener('pointerdown', event => {
    dragged = false;
    if (event.pointerType === 'mouse' && event.button === 0) start = {x: event.clientX, left: list.scrollLeft};
  });
  list.addEventListener('pointermove', event => {
    if (!start) return;
    const shift = event.clientX - start.x;
    if (!dragged && Math.abs(shift) > 6) {
      dragged = true;
      list.setPointerCapture(event.pointerId);
    }
    if (dragged) list.scrollLeft = start.left - shift;
  });
  for (const type of ['pointerup', 'pointercancel']) list.addEventListener(type, () => { start = null; });
  list.addEventListener('dragstart', event => event.preventDefault());
  // Releasing the mouse over a button after a drag must not press it.
  list.addEventListener('click', event => {
    if (!dragged) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
}
