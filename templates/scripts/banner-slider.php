<script>
(() => {
  if (customElements.get('banner-slider')) return;

  class BannerSlider extends HTMLElement {
    connectedCallback() {
      this.slides = Array.from(this.children);
      if (!this.slides.length) return;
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
        this.syncVideo();
        this.schedule();
      }, options);
      this.ownerDocument.addEventListener('visibilitychange', () => {
        this.syncVideo();
        this.schedule();
      }, options);
      this.addEventListener('focusin', () => this.schedule(), options);
      this.addEventListener('focusout', () => queueMicrotask(() => this.schedule()), options);
      this.addEventListener('animationend', (event) => {
        if (!event.target.matches('.banner-slider__surface')) return;
        const slide = event.target.parentElement;
        if (event.animationName === 'banner-slider-enter') slide.classList.remove('is-entering');
        if (event.animationName === 'banner-slider-leave') slide.classList.remove('is-leaving');
      }, options);
      this.watchCaptionBounds();
      this.syncVideo();
      this.schedule();
    }

    disconnectedCallback() {
      clearTimeout(this.timer);
      this.events?.abort();
      this.captionObserver?.disconnect();
      this.slides?.[this.index]?.querySelector('video')?.pause();
    }

    watchCaptionBounds() {
      this.captionObserver = new ResizeObserver((entries) => {
        const captions = new Set(entries.map(({ target }) => target.closest('.banner_slider_textos')));
        for (const caption of captions) {
          if (!caption) continue;
          const scrollable = caption.scrollHeight > caption.clientHeight || caption.scrollWidth > caption.clientWidth;
          caption.classList.toggle('is-scrollable', scrollable);
          if (scrollable) caption.tabIndex = 0;
          else caption.removeAttribute('tabindex');
        }
      });
      // Observe também o conteúdo: a caixa pode continuar do mesmo tamanho quando o texto cresce.
      this.querySelectorAll('.banner_slider_textos, .banner_slider_textos > *')
        .forEach((element) => this.captionObserver.observe(element));
    }

    syncVideo() {
      const video = this.slides[this.index]?.querySelector('video');
      if (!video) return;
      if (this.motion.matches || this.ownerDocument.hidden) video.pause();
      else video.play().catch(() => {});
    }

    schedule() {
      clearTimeout(this.timer);
      if (!this.isConnected || this.slides.length < 2 || this.motion.matches || this.ownerDocument.hidden || this.matches(':focus-within')) return;
      const nextIndex = (this.index + 1) % this.slides.length;
      const next = this.slides[nextIndex];
      const image = next.querySelector('img');
      if (image) image.loading = 'eager';
      this.timer = setTimeout(() => {
        const current = this.slides[this.index];
        current.querySelector('video')?.pause();
        current.classList.remove('is-current', 'is-entering');
        current.classList.add('is-leaving');
        current.inert = true;
        next.classList.remove('is-leaving');
        next.classList.add('is-current', 'is-entering');
        next.inert = false;
        this.index = nextIndex;
        const video = next.querySelector('video');
        if (video?.currentTime) video.currentTime = 0;
        this.syncVideo();
        this.schedule();
      }, 3000);
    }
  }

  customElements.define('banner-slider', BannerSlider);
})();
</script>
