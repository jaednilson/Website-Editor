import archivoBlack from '@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2';
import bebasNeue from '@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff2';
import caveat from '@fontsource/caveat/files/caveat-latin-700-normal.woff2';
import exo from '@fontsource/exo/files/exo-latin-700-normal.woff2';
import inter from '@fontsource/inter/files/inter-latin-700-normal.woff2';
import lato from '@fontsource/lato/files/lato-latin-700-normal.woff2';
import lora from '@fontsource/lora/files/lora-latin-700-normal.woff2';
import merriweather from '@fontsource/merriweather/files/merriweather-latin-700-normal.woff2';
import montserrat from '@fontsource/montserrat/files/montserrat-latin-700-normal.woff2';
import nunito from '@fontsource/nunito/files/nunito-latin-700-normal.woff2';
import openSans from '@fontsource/open-sans/files/open-sans-latin-700-normal.woff2';
import oswald from '@fontsource/oswald/files/oswald-latin-700-normal.woff2';
import playfairDisplay from '@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2';
import poppins from '@fontsource/poppins/files/poppins-latin-700-normal.woff2';
import roboto from '@fontsource/roboto/files/roboto-latin-700-normal.woff2';
import spaceMono from '@fontsource/space-mono/files/space-mono-latin-700-normal.woff2';
import sunflower from '@fontsource/sunflower/files/sunflower-latin-700-normal.woff2';
import workSans from '@fontsource/work-sans/files/work-sans-latin-700-normal.woff2';

// As amostras têm famílias próprias para evitar a troca da fonte na página em edição.
export const GOOGLE_FONT_PRESETS = [
  ['Archivo Black', archivoBlack, 400],
  ['Bebas Neue', bebasNeue, 400],
  ['Caveat', caveat],
  ['Exo', exo],
  ['Inter', inter],
  ['Lato', lato],
  ['Lora', lora],
  ['Merriweather', merriweather],
  ['Montserrat', montserrat],
  ['Nunito', nunito],
  ['Open Sans', openSans],
  ['Oswald', oswald],
  ['Playfair Display', playfairDisplay],
  ['Poppins', poppins],
  ['Roboto', roboto],
  ['Space Mono', spaceMono],
  ['Sunflower', sunflower],
  ['Work Sans', workSans],
].map(([name, url, weight = 700]) => ({ name, url, weight, sampleFamily: `"Amostra ${name}"` }));

export const FONT_SAMPLE_CSS = GOOGLE_FONT_PRESETS.map(({ sampleFamily, url, weight }) => `
  @font-face {
    font-family: ${sampleFamily};
    font-weight: ${weight};
    src: url("${url}") format("woff2");
    font-display: swap;
  }
`).join('');
