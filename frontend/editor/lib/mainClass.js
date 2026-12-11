/**
 * Classe que identifica um elemento no Inspector Classes e no popup de CSS.
 * Pula as classes genéricas (usadas em muitos lugares do site), que não dizem qual é o elemento:
 * <div class="container site-header__inner"> → site-header__inner (e não container).
 * Sem outra classe, fica a genérica mesmo.
 */
export const GENERIC_CLASS = /^(?:container|btn|btn--[\w-]+|sr-only|visually-hidden|icon|is-[\w-]+|has-[\w-]+|js-[\w-]+)$/;

export const classesOf = (el) => (el?.getAttribute?.('class') ?? '').trim().split(/\s+/).filter(Boolean); // inclui SVG

export function mainClass(el, prefer = []) {
  const classes = classesOf(el);
  return prefer.find((c) => classes.includes(c)) ?? classes.find((c) => !GENERIC_CLASS.test(c)) ?? classes[0] ?? null;
}
