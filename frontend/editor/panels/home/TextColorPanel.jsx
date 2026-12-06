import { useMemo } from 'react';
import { ColorField } from '../../ui/index.js';
import { colorGroups } from '../../lib/colorGroups.js';
import { contrast } from '../../lib/color.js';
import { getIn } from '../../lib/path.js';

const HEX = /^#[0-9a-f]{6}$/i;

/**
 * Estilo › Cor de um texto (título, texto...).
 * Automático ('') = a cor segue o fundo do bloco (branco em fundo escuro, escuro em fundo claro).
 * Sugestões com pouco contraste sobre o fundo do bloco ficam marcadas, com aviso de leitura.
 *  path: cor no rascunho · bgPath: fundo do bloco · noun: "o título", "o texto"...
 */
export default function TextColorPanel({ draft, site, update, errors, path, bgPath, noun = 'o texto' }) {
  const value = getIn(draft, path) ?? '';
  const bg = getIn(draft, bgPath);
  const logoImage = site?.header?.logo?.image;
  const groups = useMemo(() => {
    const low = (c) => HEX.test(bg ?? '') && contrast(c, bg) < 3;
    return colorGroups(site).map((g) => ({ ...g, items: g.items.map((s) => ({ ...s, low: low(s.value) })) }));
  }, [logoImage, bg]); // eslint-disable-line react-hooks/exhaustive-deps
  const ratio = HEX.test(value) && HEX.test(bg ?? '') ? contrast(value, bg) : null;
  return (
    <>
      <ColorField label={`Cor d${noun.startsWith('a ') ? 'a' : 'o'} ${noun.replace(/^(o|a) /, '')}`} value={value} groups={groups}
        specials={[{ value: '', name: 'Automático' }]} error={errors[path]}
        hint="Automático: branco em fundo escuro, escuro em fundo claro (segue o fundo do bloco)."
        onChange={(v) => update(path, v)} />
      {ratio !== null && ratio < 4.5 && (
        <p className="ed-warning" role="status">
          Pouco contraste com o fundo ({ratio.toFixed(1)}:1): {noun} pode ficar difícil de ler. O ideal é 4.5:1 ou mais.
        </p>
      )}
    </>
  );
}
