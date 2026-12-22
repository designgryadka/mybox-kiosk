// Falling snow on the checkout sky. Two canvases, one behind the mascots and a
// sparse one in front of them, take the place of the flakes drawn in the design.
const layers = [
  {canvas: '.snow-back', count: 130, size: [2, 13], speed: [14, 34], opacity: [.45, .9]},
  {canvas: '.snow-front', count: 16, size: [9, 20], speed: [38, 60], opacity: [.6, .95]}
];
const height = 700;
const width = 1080;
// Smaller flakes are dots, the arms would not be visible.
const crystalFrom = 7;

const between = ([from, to], share) => from + (to - from) * share;

function createFlake({size, speed, opacity}) {
  // Small flakes prevail. They look farther away, so they are slower and dimmer.
  const near = Math.random() ** 2.2;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: between(size, near),
    speed: between(speed, near),
    opacity: between(opacity, near),
    sway: 8 + Math.random() * 18,
    pace: .25 + Math.random() * .35,
    phase: Math.random() * 2 * Math.PI,
    spin: (Math.random() - .5) * .5
  };
}

function drawFlake(context, flake, time) {
  const margin = flake.size;
  const span = height + 2 * margin;
  const swing = flake.phase + time * flake.pace;
  const radius = flake.size / 2;
  context.save();
  context.globalAlpha = flake.opacity;
  context.translate(flake.x + Math.sin(swing) * flake.sway, (flake.y + time * flake.speed) % span - margin);
  context.beginPath();
  if (flake.size < crystalFrom) {
    context.arc(0, 0, radius / 1.6, 0, 2 * Math.PI);
    context.fill();
  } else {
    context.rotate(flake.phase + time * flake.spin);
    for (let arm = 0; arm < 6; arm++) {
      context.moveTo(0, 0);
      context.lineTo(0, -radius);
      context.rotate(Math.PI / 3);
    }
    context.lineWidth = flake.size / 10;
    context.stroke();
  }
  context.restore();
}

const scene = document.querySelector('.scene');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const snow = layers.map(layer => ({
  context: document.querySelector(layer.canvas).getContext('2d'),
  flakes: Array.from({length: layer.count}, () => createFlake(layer))
}));
let frame = 0;
let visible = true;

function draw(now) {
  for (const {context, flakes} of snow) {
    const {canvas} = context;
    const scale = canvas.width / width;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    context.fillStyle = context.strokeStyle = '#eef0ff';
    context.lineCap = 'round';
    for (const flake of flakes) drawFlake(context, flake, now / 1000);
  }
}

function tick(now) {
  draw(now);
  frame = requestAnimationFrame(tick);
}

function update() {
  cancelAnimationFrame(frame);
  if (visible && !still.matches) frame = requestAnimationFrame(tick);
  else draw(performance.now());
}

new ResizeObserver(() => {
  for (const {context: {canvas}} of snow) {
    canvas.width = Math.round(canvas.clientWidth * devicePixelRatio);
    canvas.height = Math.round(canvas.clientHeight * devicePixelRatio);
  }
  draw(performance.now());
}).observe(scene);
// Nothing is drawn while the sky is scrolled out of view.
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(scene);
still.addEventListener('change', update);
