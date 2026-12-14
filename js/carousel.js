export class Carousel {
  constructor(root, progress, config) {
    this.root = root;
    this.progress = progress;
    this.config = config;
    this.index = 0;
    this.cards = [];
    this.segments = [];
    this.offsets = [];
    this.readyAt = 0;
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
      const img = new Image();
      img.src = banner.src;
      img.alt = banner.label;
      img.draggable = false;
      card.append(img);
      card.addEventListener('click', event => {
        if (event.detail && this.swiped) return;
        if (i !== this.index) this.go(i);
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

  position(card, offset) {
    const distance = Math.abs(offset);
    card.style.setProperty('--x', `${offset * this.config.spacing}cqw`);
    card.style.setProperty('--y', `${distance === 0 ? 0 : 1.1}cqw`);
    card.style.setProperty('--angle', `${offset * 5}deg`);
    card.style.setProperty('--scale', distance === 0 ? 1 : .94);
    card.style.setProperty('--opacity', distance > 1 ? 0 : 1);
    card.style.setProperty('--z', 3 - distance);
  }

  render() {
    const n = this.cards.length;
    this.cards.forEach((card, i) => {
      const previous = this.offsets[i];
      let d = (i - this.index + n) % n;
      if (d > n / 2) d -= n;
      // The opposite card can exit on either side. Keep it on its current side.
      if (d === n / 2 && previous < 0) d = -d;
      if (Math.abs(previous) > 1 && Math.abs(d) <= 1 && previous * d < 0) {
        // Move the hidden card to the entry edge before starting its transition.
        card.classList.add('no-motion');
        this.position(card, -previous);
        void card.offsetWidth;
      }
      const crossesCenter = previous * d === -1;
      card.classList.toggle('no-motion', previous === undefined || crossesCenter);
      this.position(card, d);
      const hidden = Math.abs(d) > 1;
      card.tabIndex = hidden ? -1 : 0;
      card.style.pointerEvents = hidden ? 'none' : '';
      this.offsets[i] = d;
    });
    this.segments.forEach((segment, i) => {
      segment.classList.toggle('active', i === this.index);
      segment.setAttribute('aria-current', String(i === this.index));
    });
  }

  stop() {
    clearTimeout(this.timer);
    this.animation?.cancel();
    this.animation = null;
  }

  schedule() {
    this.stop();
    if (document.hidden) return;
    this.timer = setTimeout(() => {
      const fill = this.segments[this.index].firstElementChild;
      const animation = fill.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: this.config.dwell, fill: 'forwards', easing: 'linear' }
      );
      this.animation = animation;
      animation.onfinish = () => {
        if (this.animation === animation) this.go(this.index + 1);
      };
    }, Math.max(0, this.readyAt - performance.now()));
  }

  go(index) {
    const n = this.cards.length;
    const next = (index % n + n) % n;
    if (next !== this.index) {
      this.index = next;
      this.render();
      this.readyAt = performance.now() + this.config.transition;
    }
    this.schedule();
  }
}
