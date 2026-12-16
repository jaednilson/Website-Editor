import { useEffect, useRef, useState } from 'react';

/**
 * Barra de rolagem da página no editor (2026-12-16), à ESQUERDA da .window_edit encaixada (html.ed-sidebar):
 * a barra nativa do navegador fica escondida (ela ficaria na borda da tela, ao lado da janela), e a da própria
 * .window_edit passa a ser a da borda direita da tela. A página continua rolando pela janela do navegador
 * (window.scrollY): esta barra só mostra e controla essa rolagem — arrastar o polegar, clicar na trilha (uma tela
 * para cima/baixo) e a roda do mouse sobre ela. Visível só com a coluna encaixada (CSS: html.ed-sidebar).
 */
const MIN_THUMB = 32;

export default function PageScrollbar() {
  const track = useRef(null);
  const drag = useRef(null); // { startY, startScroll }
  const [geo, setGeo] = useState({ show: false, top: 0, height: 0 });

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const t = track.current;
      const doc = document.documentElement;
      const view = window.innerHeight;
      const total = Math.max(doc.scrollHeight, document.body.scrollHeight);
      const room = t ? t.clientHeight : view;
      if (total <= view + 1) {
        setGeo((g) => (g.show ? { show: false, top: 0, height: 0 } : g));
        return;
      }
      const height = Math.max(MIN_THUMB, Math.round(room * (view / total)));
      const max = total - view;
      const top = Math.round((room - height) * Math.min(1, Math.max(0, window.scrollY / max)));
      setGeo((g) => (g.show && g.top === top && g.height === height ? g : { show: true, top, height }));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // a página muda de altura com a prévia (blocos ligados/desligados, imagens carregando)
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro.disconnect();
    };
  }, []);

  /** Quanto a página rola por pixel de polegar. */
  const ratio = () => {
    const t = track.current;
    const total = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    const room = (t?.clientHeight ?? window.innerHeight) - geo.height;
    return room > 0 ? (total - window.innerHeight) / room : 0;
  };

  const onThumbDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, startScroll: window.scrollY, k: ratio() };
  };
  const onThumbMove = (e) => {
    const d = drag.current;
    if (!d) return;
    window.scrollTo({ top: d.startScroll + (e.clientY - d.startY) * d.k, behavior: 'instant' });
  };
  const onThumbUp = (e) => {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  // Clique na trilha: uma tela para cima ou para baixo (como a barra nativa)
  const onTrackDown = (e) => {
    if (e.button !== 0 || e.target !== track.current) return;
    const y = e.clientY - track.current.getBoundingClientRect().top;
    const page = window.innerHeight * 0.9;
    window.scrollBy({ top: y < geo.top ? -page : page, behavior: 'smooth' });
  };

  return (
    <div className={`ed-page-scroll${geo.show ? '' : ' is-hidden'}`} ref={track} aria-hidden="true"
      onPointerDown={onTrackDown} onWheel={(e) => window.scrollBy({ top: e.deltaY, behavior: 'instant' })}>
      <div className={`ed-page-scroll__thumb${drag.current ? ' is-dragging' : ''}`} style={{ top: geo.top, height: geo.height }}
        onPointerDown={onThumbDown} onPointerMove={onThumbMove} onPointerUp={onThumbUp} onPointerCancel={onThumbUp} />
    </div>
  );
}
