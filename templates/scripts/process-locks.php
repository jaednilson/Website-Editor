<script>
if (!customElements.get('process-locks')) {
  customElements.define('process-locks', class extends HTMLElement {
    connectedCallback() {
      this.buttons = [...this.querySelectorAll('[data-step]')];
      this.pictures = [...this.querySelectorAll('[data-step-image]')];
      this.onClick = event => {
        const index = this.buttons.indexOf(event.target.closest('[data-step]'));
        if (index >= 0) this.show(index);
      };
      this.addEventListener('click', this.onClick);
      this.show(0);
    }
    disconnectedCallback() {
      clearTimeout(this.timer);
      this.removeEventListener('click', this.onClick);
    }
    show(index) {
      clearTimeout(this.timer);
      this.buttons.forEach((button, i) => {
        button.setAttribute('aria-current', i === index ? 'step' : 'false');
        button.parentElement.classList.toggle('is-current', i === index);
      });
      this.pictures.forEach((picture, i) => {
        picture.classList.toggle('was-current', this.hasAttribute('data-transition') && i === this.current && i !== index && !!this.pictures[index]?.querySelector('img'));
        picture.hidden = i !== index;
      });
      this.current = index;
      const last = index === this.buttons.length - 1;
      if (this.buttons.length > 1) {
        this.timer = setTimeout(() => this.show(last ? 0 : index + 1), last ? 3000 : 5000);
      }
    }
  });
}
</script>
