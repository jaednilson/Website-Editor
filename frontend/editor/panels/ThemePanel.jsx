import { colorGroups } from '../lib/colorGroups.js';
import { automaticThemeColor } from '../lib/themeColor.js';
import { ColorField } from '../ui/index.js';

export default function ThemePanel({ draft, update, site, errors }) {
  return (
    <ColorField component="edweb_cores_nohover" label="Cor do tema" value={draft.themeColor} automaticColor={automaticThemeColor(draft)}
      groups={colorGroups(site, { showContrast: false })}
      specials={[{ value: '', name: 'Automático' }]} error={errors.themeColor}
      hint="Define a cor da interface do navegador. No modo automático, acompanha a cor predominante do logotipo."
      onChange={(color) => update('themeColor', color)} />
  );
}
