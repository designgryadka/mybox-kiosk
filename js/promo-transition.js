// V3 banner change: the orange background dissolves, the old food and text leave,
// the new food grows from the bottom left corner and the text slides in after it.
const settle = 'cubic-bezier(.2, .8, .2, 1)';

export function layeredTransition(previous, slide, direction) {
  const [, oldFood, oldText] = previous.children;
  const [background, food, text] = slide.children;
  const leave = {duration: 280, easing: 'ease-in', fill: 'forwards'};
  const shift = x => 'translateX(' + x * direction + '%)';

  // The new slide stays above the old one until the change is over.
  slide.animate({zIndex: [1, 1]}, {duration: 900, fill: 'forwards'});
  oldFood.animate({opacity: [1, 0], transform: ['none', shift(-6)]}, leave);
  oldText.animate({opacity: [1, 0], transform: ['none', shift(-10)]}, leave);

  background.animate({opacity: [0, 1]}, {duration: 420, delay: 120, easing: 'ease-in-out', fill: 'backwards'});
  // The food touches the left and bottom edges, so it only scales from their corner.
  food.animate({opacity: [0, 1]}, {duration: 260, delay: 200, fill: 'backwards'});
  food.animate({transform: ['scale(.82)', 'none']}, {duration: 700, delay: 200, easing: settle, fill: 'backwards'});
  text.animate({opacity: [0, 1]}, {duration: 260, delay: 300, fill: 'backwards'});
  text.animate({transform: [shift(14), 'none']}, {duration: 600, delay: 300, easing: settle, fill: 'backwards'});

  return previous.animate({visibility: ['visible', 'visible']}, 900);
}
