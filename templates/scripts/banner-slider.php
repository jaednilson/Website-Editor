<script>
(() => {
  if (customElements.get('banner-slider')) return;

  class BannerSlider extends HTMLElement {
    connectedCallback() {
      this.slides = Array.from(this.children);
      if (this.slides.length < 2) return;
      this.index = Math.max(0, this.slides.findIndex((slide) => slide.classList.contains('is-current')));
      this.slides.forEach((slide, i) => {
        slide.classList.remove('is-entering', 'is-leaving');
        slide.classList.toggle('is-current', i === this.index);
        slide.inert = i !== this.index;
      });
      this.events = new AbortController();
      const options = { signal: this.events.signal };
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.motion.addEventListener('change', () => {
        if (this.motion.matches) this.slides.forEach((slide) => slide.classList.remove('is-entering', 'is-leaving'));
        this.schedule();
      }, options);
      this.ownerDocument.addEventListener('visibilitychange', () => this.schedule(), options);
      this.addEventListener('focusin', () => this.schedule(), options);
      this.addEventListener('focusout', () => queueMicrotask(() => this.schedule()), options);
      this.addEventListener('animationend', (event) => {
        if (event.animationName === 'banner-slider-enter') event.target.classList.remove('is-entering');
        if (event.animationName === 'banner-slider-leave') event.target.classList.remove('is-leaving');
      }, options);
      this.schedule();
    }

    disconnectedCallback() {
      clearTimeout(this.timer);
      this.events?.abort();
    }

    schedule() {
      clearTimeout(this.timer);
      if (!this.isConnected || this.motion.matches || this.ownerDocument.hidden || this.matches(':focus-within')) return;
      const nextIndex = (this.index + 1) % this.slides.length;
      const next = this.slides[nextIndex];
      const image = next.querySelector('img');
      if (image) image.loading = 'eager';
      this.timer = setTimeout(() => {
        const current = this.slides[this.index];
        current.classList.remove('is-current', 'is-entering');
        current.classList.add('is-leaving');
        current.inert = true;
        next.classList.remove('is-leaving');
        next.classList.add('is-current', 'is-entering');
        next.inert = false;
        this.index = nextIndex;
        this.schedule();
      }, 3000);
    }
  }

  customElements.define('banner-slider', BannerSlider);
})();
</script>
