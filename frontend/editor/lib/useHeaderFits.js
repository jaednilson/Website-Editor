import { useEffect, useState } from 'react';
import { getHeader } from './headerDom.js';

/**
 * O header cabe em uma linha dentro dos limites da página? O servidor informa em
 * data-ed-fits (HeaderLayout) e o valor acompanha as trocas de HTML da prévia.
 */
export function useHeaderFits() {
  const [fits, setFits] = useState(true);
  useEffect(() => {
    const read = () => setFits(getHeader()?.dataset.edFits !== '0');
    read();
    const t = setInterval(read, 400);
    return () => clearInterval(t);
  }, []);
  return fits;
}

export const NOT_FITTING_TEXT =
  'Os elementos não cabem em uma linha dentro dos limites da página (1200 px): o header está usando o menu ☰ em todas as telas. Reduza a largura ou a fonte dos botões, ou desligue um elemento.';
