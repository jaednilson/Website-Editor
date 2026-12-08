import { useState } from 'react';
import { ImageUpload, RangeField } from '../ui/index.js';

/**
 * Update logo › Mobile: usa o mesmo logo do desktop ou um logo próprio para o celular
 * (ex.: só o símbolo). O celular baixa só a imagem dele (<picture>), sem custo extra.
 */
export default function LogoMobilePanel({ draft, update, api, errors, images, limits }) {
  const logo = draft.logo;
  const [own, setOwn] = useState(Boolean(logo.imageMobile));

  if (!logo.image) {
    return (
      <p className="ed-field__hint">
        O logotipo do desktop está em modo texto, e o celular usa o mesmo texto.
        Para ter um logo próprio no celular, selecione <strong>Desktop</strong> no cabeçalho desta janela e envie primeiro a imagem.
      </p>
    );
  }

  return (
    <>
      <div className="ed-toggle-group" role="radiogroup" aria-label="Logotipo no celular">
        <button type="button" role="radio" className="ed-chip" aria-checked={!own} aria-pressed={!own}
          onClick={() => { setOwn(false); update('logo.imageMobile', null); }}>
          Mesmo logo do desktop
        </button>
        <button type="button" role="radio" className="ed-chip" aria-checked={own} aria-pressed={own}
          onClick={() => setOwn(true)}>
          Logo próprio do celular
        </button>
      </div>

      {own ? (
        <>
          <ImageUpload
            api={api}
            preset="logo"
            policy={images.logo}
            value={logo.imageMobile}
            error={errors['logo.imageMobile']}
            removeLabel="Remover"
            previewTitle="Logo atual"
            uploadTitle="Carregar Logo"
            emptyPreview={<span>Envie o logo do celular</span>}
            onChange={(media) => update('logo.imageMobile', media)}
          />
          <p className="ed-field__hint">
            Dica: no celular o espaço é pequeno; versões só com o símbolo ou com o nome mais curto
            costumam funcionar melhor. O texto alternativo é o mesmo do desktop.
          </p>
        </>
      ) : (
        <div className="ed-logo-preview">
          {logo.image?.variants?.length > 0 && <img src={logo.image.variants[0].src} alt="" />}
        </div>
      )}
      <RangeField label="Altura" unit="px" min={limits.logoHeightMobileMin} max={limits.logoHeightMobileMax}
        value={logo.displayHeightMobile} onChange={(v) => update('logo.displayHeightMobile', v)} />
      <p className="ed-field__hint">Para ver o resultado no editor, deixe a janela do navegador estreita (como um celular).</p>
    </>
  );
}
