export class Carousel {
  constructor(root, progress, config) {
    this.root = root;
    this.progress = progress;
    this.config = config;
    this.index = 0;
    this.cards = [];
    this.segments = [];
    this.moves = [];
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    this.build();
    this.render();
    this.schedule();
  }

  build() {
    this.config.banners.forEach((banner, i) => {
      const card = document.createElement('button');
      card.className = 'card';
      card.type = 'button';
      card.setAttribute('aria-label', banner.label);
      if (banner.template) {
        card.classList.add('feature');
        card.append(document.getElementById(banner.template).content.cloneNode(true));
      } else {
        const img = new Image();
        img.src = banner.src;
        img.alt = banner.label;
        img.draggable = false;
        if (banner.inset) img.style.setProperty("--inset", banner.inset);
        card.append(img);
      }
      const offer = banner.offerId && document.getElementById(banner.offerId);
      if (offer) {
        card.setAttribute('aria-haspopup', 'dialog');
        card.setAttribute('aria-controls', offer.id);
      }
      card.addEventListener('click', event => {
        if (event.detail && this.swiped) return;
        if (i !== this.index) this.go(i);
        else if (offer) this.showOffer(offer);
      });
      this.root.append(card);
      this.cards.push(card);

      const segment = document.createElement('button');
      segment.type = 'button';
      segment.className = 'segment';
      segment.setAttribute('aria-label', `Баннер ${i + 1}`);
      segment.innerHTML = '<span class="fill"></span>';
      segment.addEventListener('click', () => this.go(i));
      this.progress.append(segment);
      this.segments.push(segment);
    });

    this.root.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      this.pointer = { id: event.pointerId, x: event.clientX };
      this.swiped = false;
      event.target.setPointerCapture(event.pointerId);
    });
    this.root.addEventListener('pointerup', event => {
      if (this.pointer?.id !== event.pointerId) return;
      const dx = event.clientX - this.pointer.x;
      this.pointer = null;
      if (Math.abs(dx) > this.config.swipeThreshold) {
        this.swiped = true;
        this.go(this.index + (dx < 0 ? 1 : -1));
      }
    });
    this.root.addEventListener('lostpointercapture', event => {
      if (this.pointer?.id === event.pointerId) this.pointer = null;
    });
    const navigate = event => {
      if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        this.go(this.index + (event.key === 'ArrowRight' ? 1 : -1));
      }
    };
    this.root.addEventListener('keydown', navigate);
    this.progress.addEventListener('keydown', navigate);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stop();
      else this.schedule();
    });
  }

  // Signed shortest distance on the ring, including fractional positions.
  distance(delta) {
    const n = this.cards.length;
    return delta - n * Math.round(delta / n);
  }

  transform(d) {
    const { spacing, sideScale, drop, tilt } = this.config.motion;
    const depth = 1 - Math.cos(Math.min(Math.abs(d), 1) * Math.PI / 2);
    const scale = 1 - (1 - sideScale) * depth;
    const x = d * spacing;
    const y = depth * drop;
    return `translate(calc(-50% + ${x} * var(--u)), calc(${y} * var(--u))) rotate(${-d * tilt}deg) scale(${scale})`;
  }

  trajectory(start, travel) {
    const frames = [];
    const steps = Math.ceil(Math.abs(travel) * 24);
    let previous = start;
    for (let i = 0; i <= steps; i++) {
      const offset = i / steps;
      const d = this.distance(start - travel * offset);
      // Switch edges offscreen, with no interpolation across the viewport.
      if (Math.abs(d - previous) > 1) {
        frames.push({ offset, transform: this.transform(previous) });
      }
      frames.push({ offset, transform: this.transform(d) });
      previous = d;
    }
    return frames;
  }

  render(from = this.index) {
    const travel = this.distance(this.index - from);
    const animate = !this.reducedMotion.matches && Math.abs(travel) > 0.001;
    this.moves.forEach(move => move.cancel());
    this.moves = [];
    this.from = from;
    this.travel = travel;
    this.cards.forEach((card, i) => {
      const d = this.distance(i - this.index);
      card.style.transform = this.transform(d);
      const hidden = Math.abs(d) > 1;
      card.tabIndex = hidden ? -1 : 0;
      card.style.pointerEvents = hidden ? 'none' : '';
      if (animate) {
        const frames = this.trajectory(this.distance(i - from), travel);
        this.moves.push(card.animate(frames, {
          duration: this.config.transition * Math.max(1, Math.sqrt(Math.abs(travel))),
          easing: this.config.motion.easing
        }));
      }
    });
    this.segments.forEach((segment, i) => {
      segment.classList.toggle('active', i === this.index);
      segment.setAttribute('aria-current', String(i === this.index));
    });
  }

  showOffer(offer) {
    offer.showModal();
    this.paused = true;
    this.animation?.pause();
    offer.addEventListener('close', () => {
      this.paused = false;
      if (document.hidden) return;
      if (this.animation?.playState === 'paused') this.animation.play();
      else this.schedule();
    }, {once: true});
  }

  stop() {
    if (this.moves.length) this.moves[0].onfinish = null;
    this.animation?.cancel();
    this.animation = null;
  }

  schedule() {
    this.stop();
    if (document.hidden || this.paused) return;
    const move = this.moves[0];
    if (move && move.playState !== 'finished') {
      move.onfinish = () => this.schedule();
      return;
    }
    const fill = this.segments[this.index].firstElementChild;
    const animation = fill.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: this.config.banners[this.index].dwell ?? this.config.dwell, fill: 'forwards', easing: 'linear' }
    );
    this.animation = animation;
    animation.onfinish = () => {
      if (!this.paused && this.animation === animation) this.go(this.index + 1);
    };
  }

  go(index) {
    const n = this.cards.length;
    const next = (index % n + n) % n;
    if (next !== this.index) {
      // Resume from the eased position when a gesture interrupts a move.
      const progress = this.moves[0]?.effect.getComputedTiming().progress ?? 1;
      const from = this.from + this.travel * progress;
      this.index = next;
      this.render(from);
    }
    this.schedule();
  }
}
