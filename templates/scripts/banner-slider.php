<script>
(() => {
  if (customElements.get('banner-slider')) return;

  class BannerSlider extends HTMLElement {
    connectedCallback() {
      // Só os slides: setas e bolinhas também ficam dentro do <banner-slider>
      this.all = Array.from(this.querySelectorAll(':scope > .banner-slider__slide'));
      this.bullets = Array.from(this.querySelectorAll('[data-slider-go]'));
      if (!this.all.length) return;
      this.events = new AbortController();
      const options = { signal: this.events.signal };
      // Slides por dispositivo (Media › Mobile): data-slide-device = só naquele dispositivo
      this.mobileQuery = matchMedia('(max-width: 767.98px)');
      this.mobileQuery.addEventListener('change', () => { this.pickSlides(); this.syncVideo(); this.schedule(); }, options);
      this.pickSlides();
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
          // A bolinha aponta para o slide na ordem completa; vira a posição entre os slides do dispositivo
          const target = this.slides.indexOf(this.all[Number(control.dataset.sliderGo)]);
          if (target >= 0) this.show(target, target < this.index);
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
      this.slides?.[this.index]?.querySelectorAll('video').forEach((video) => video.pause());
    }

    /** Dispositivo atual: o editor marca data-ed-device; no site, a largura da tela. */
    isMobile() {
      const device = this.ownerDocument.documentElement.dataset.edDevice;
      return device ? device === 'mobile' : this.mobileQuery.matches;
    }

    /**
     * Editor (2026-12-12): slide aberto em Slider rotativo › Media (data-ed-slide no <html> do editor; na prévia
     * de celular, o do editor). Fica parado nele, também depois de o editor redesenhar o Banner. No site: null.
     */
    edSlide() {
      let value = this.ownerDocument.documentElement.dataset.edSlide;
      try {
        if (value === undefined && window.frameElement) value = window.parent.document.documentElement.dataset.edSlide;
      } catch { /* outra origem */ }
      return value === undefined ? null : Number(value);
    }

    /** O editor abriu ou fechou um slide no painel. */
    edRefresh() {
      if (!this.all?.length) return;
      this.pickSlides();
      this.syncVideo();
      this.schedule();
    }

    /** Escolhe os slides do dispositivo e volta para o primeiro se o atual não existir nele. */
    pickSlides() {
      const device = this.isMobile() ? 'mobile' : 'desktop';
      const pin = this.edSlide();
      const current = (pin === null ? null : this.all[pin]) ?? this.slides?.[this.index] ?? this.all.find((slide) => slide.classList.contains('is-current'));
      this.slides = this.all.filter((slide) => !slide.dataset.slideDevice || slide.dataset.slideDevice === device);
      this.index = Math.max(0, this.slides.indexOf(current));
      this.all.forEach((slide) => {
        const on = slide === this.slides[this.index];
        slide.classList.remove('is-entering', 'is-leaving');
        slide.classList.toggle('is-current', on);
        slide.inert = !on;
        if (!on) slide.querySelectorAll('video').forEach((video) => video.pause());
      });
      this.toggleAttribute('data-single', this.slides.length < 2);
      const shown = this.all.indexOf(this.slides[this.index]);
      this.bullets.forEach((bullet) => {
        if (Number(bullet.dataset.sliderGo) === shown) bullet.setAttribute('aria-current', 'true');
        else bullet.removeAttribute('aria-current');
      });
    }

    /** A imagem do slide no dispositivo atual (com uma camada por dispositivo, só a dele: a outra não é baixada). */
    imageOf(slide) {
      const layer = slide?.querySelector(`[data-media-device="${this.isMobile() ? 'mobile' : 'desktop'}"]`);
      return (layer ?? slide)?.querySelector('img') ?? null;
    }

    /** O vídeo visível do slide (pode haver um por dispositivo). */
    videoOf(slide) {
      return Array.from(slide?.querySelectorAll('video') ?? []).find((video) => video.getClientRects().length) ?? null;
    }

    watchCaptionBounds() {
      this.captionObserver = new ResizeObserver((entries) => {
        const captions = new Set(entries.map(({ target }) => target.closest('.banner_slider_textos')));
        for (const caption of captions) {
          if (!caption) continue;
          const bounds = caption.getBoundingClientRect();
          const scrollable = Array.from(caption.children).some((child) => {
            const box = child.getBoundingClientRect();
            return box.bottom > bounds.bottom + 1 || box.right > bounds.right + 1;
          });
          caption.classList.toggle('fits-content', !scrollable);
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
      const video = this.videoOf(this.slides[this.index]);
      if (!video) return;
      if (this.motion.matches || this.ownerDocument.hidden) video.pause();
      else video.play().catch(() => {});
    }

    /** Vai para o slide nextIndex; back = true anima no sentido contrário (seta anterior). */
    show(nextIndex, back = false) {
      if (nextIndex === this.index || !this.slides[nextIndex]) return this.schedule();
      const current = this.slides[this.index];
      const next = this.slides[nextIndex];
      const image = this.imageOf(next);
      if (image) image.loading = 'eager';
      this.toggleAttribute('data-back', back);
      current.querySelectorAll('video').forEach((video) => video.pause());
      current.classList.remove('is-current', 'is-entering');
      current.classList.add('is-leaving');
      current.inert = true;
      next.classList.remove('is-leaving');
      next.classList.add('is-current', 'is-entering');
      next.inert = false;
      this.index = nextIndex;
      // Pode haver dois conjuntos de bolinhas (Desktop e Mobile): vale o número do slide na ordem completa
      const shown = this.all.indexOf(next);
      this.bullets.forEach((bullet) => {
        if (Number(bullet.dataset.sliderGo) === shown) bullet.setAttribute('aria-current', 'true');
        else bullet.removeAttribute('aria-current');
      });
      const video = this.videoOf(next);
      if (video?.currentTime) video.currentTime = 0;
      this.syncVideo();
      this.schedule();
    }

    schedule() {
      clearTimeout(this.timer);
      // Pausa com o foco do teclado dentro do slider (o clique do mouse nas setas não pausa)
      if (!this.isConnected || this.slides.length < 2 || this.motion.matches || this.ownerDocument.hidden || this.querySelector(':focus-visible')) return;
      if (this.edSlide() !== null) return; // editor: parado no slide aberto no painel
      const nextIndex = (this.index + 1) % this.slides.length;
      const image = this.imageOf(this.slides[nextIndex]);
      if (image) image.loading = 'eager';
      // Tempo de cada slide (Slider rotativo › Navegação), em ms; padrão 3 s
      const interval = Number(this.dataset.interval) || 3000;
      this.timer = setTimeout(() => this.show(nextIndex, false), interval);
    }
  }

  customElements.define('banner-slider', BannerSlider);
})();
</script>
