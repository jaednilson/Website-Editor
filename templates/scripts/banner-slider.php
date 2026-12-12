<script>
(() => {
  if (customElements.get('banner-slider')) return;

  class BannerSlider extends HTMLElement {
    connectedCallback() {
      // Só os slides: setas e bolinhas também ficam dentro do <banner-slider>
      this.slides = Array.from(this.querySelectorAll(':scope > .banner-slider__slide'));
      this.bullets = Array.from(this.querySelectorAll('[data-slider-go]'));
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
      // Setas (anterior/próximo) e bolinhas: a contagem de 3 s recomeça depois do clique
      this.addEventListener('click', (event) => {
        const control = event.target.closest('[data-slider-prev], [data-slider-next], [data-slider-go]');
        if (!control || !this.contains(control)) return;
        const total = this.slides.length;
        if (control.hasAttribute('data-slider-prev')) this.show((this.index - 1 + total) % total, true);
        else if (control.hasAttribute('data-slider-next')) this.show((this.index + 1) % total, false);
        else {
          const target = Number(control.dataset.sliderGo);
          if (Number.isInteger(target) && target >= 0 && target < total) this.show(target, target < this.index);
        }
      }, options);
      this.addEventListener('focusin', () => this.schedule(), options);
      this.addEventListener('focusout', () => queueMicrotask(() => this.schedule()), options);
      this.addEventListener('animationend', (event) => {
        if (!event.target.matches('.banner-slider__surface')) return;
        // Qualquer transição (Navegação › Transição dos slides): o slide atual terminou de entrar; o outro, de sair
        const slide = event.target.parentElement;
        if (slide.classList.contains('is-current')) slide.classList.remove('is-entering');
        else slide.classList.remove('is-leaving');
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

    /** Vai para o slide nextIndex; back = true anima no sentido contrário (seta anterior). */
    show(nextIndex, back = false) {
      if (nextIndex === this.index || !this.slides[nextIndex]) return this.schedule();
      const current = this.slides[this.index];
      const next = this.slides[nextIndex];
      const image = next.querySelector('img');
      if (image) image.loading = 'eager';
      this.toggleAttribute('data-back', back);
      current.querySelector('video')?.pause();
      current.classList.remove('is-current', 'is-entering');
      current.classList.add('is-leaving');
      current.inert = true;
      next.classList.remove('is-leaving');
      next.classList.add('is-current', 'is-entering');
      next.inert = false;
      this.index = nextIndex;
      // Pode haver dois conjuntos de bolinhas (Desktop e Mobile): vale o número do slide, não a ordem
      this.bullets.forEach((bullet) => {
        if (Number(bullet.dataset.sliderGo) === nextIndex) bullet.setAttribute('aria-current', 'true');
        else bullet.removeAttribute('aria-current');
      });
      const video = next.querySelector('video');
      if (video?.currentTime) video.currentTime = 0;
      this.syncVideo();
      this.schedule();
    }

    schedule() {
      clearTimeout(this.timer);
      // Pausa com o foco do teclado dentro do slider (o clique do mouse nas setas não pausa)
      if (!this.isConnected || this.slides.length < 2 || this.motion.matches || this.ownerDocument.hidden || this.querySelector(':focus-visible')) return;
      const nextIndex = (this.index + 1) % this.slides.length;
      const image = this.slides[nextIndex].querySelector('img');
      if (image) image.loading = 'eager';
      // Tempo de cada slide (Slider rotativo › Navegação), em ms; padrão 3 s
      const interval = Number(this.dataset.interval) || 3000;
      this.timer = setTimeout(() => this.show(nextIndex, false), interval);
    }
  }

  customElements.define('banner-slider', BannerSlider);
})();
</script>
