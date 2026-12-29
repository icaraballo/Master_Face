// Dibuja los originales del icono y la pantalla de arranque (una cara hecha por el propio juego) en
// ../assets/, de donde `npx -p @capacitor/assets@4.0.0 capacitor-assets generate --android` saca todos los tamaños.
// Uso: node iconos/dibujar.mjs  (necesita Chrome; ruta en CHROME o la de Windows por defecto)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const salida = join(aqui, '..', 'assets');
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONDO = '#1C1917';
const CARA = { skinId: 1, faceShape: 'oval', eyeShape: 'almond', eyeColor: 'green', eyebrows: 'soft',
  nose: 'button', mouth: 'smile', hairStyle: 'curlyShort', hairColor: 'auburn', mark: 'freckles' };

const juego = readFileSync(join(aqui, '..', '..', 'index.html'), 'utf8')
  .replace(/<script src="https:[^>]*><\/script>/, '');
mkdirSync(salida, { recursive: true });

// lado: tamaño de la imagen; circulo: qué parte ocupa la cara; fondo: color o null (transparente).
function dibujar(nombre, lado, circulo, fondo) {
  const d = Math.round(lado * circulo);
  const script = `<script>
    const piel = SKINS[${CARA.skinId}];
    const dna = { ...createRandomDNA(mulberry32(7), ${CARA.skinId}), ...${JSON.stringify(CARA)},
      skinBase: piel.base, skinShade: piel.shade, skinBlush: piel.blush, skinLip: piel.lip };
    document.body.className = '';
    document.body.style.cssText = 'margin:0;width:${lado}px;height:${lado}px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:${fondo || 'transparent'}';
    document.documentElement.style.cssText = 'height:auto;background:transparent';
    document.body.innerHTML = ${circulo}
      ? '<div style="width:${d}px;height:${d}px;border-radius:50%;overflow:hidden;background:#F2EDE4">' + renderPortraitSVG(dna, 'easy', '1 4 158 158') + '</div>'
      : '';
  </script>`;
  const f = join(tmpdir(), `mf-${nombre}.html`);
  writeFileSync(f, juego.replace('</body>', () => `${script}</body>`));
  execFileSync(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
    `--window-size=${lado},${lado}`, `--screenshot=${join(salida, nombre)}`, pathToFileURL(f).href], { stdio: 'ignore' });
  rmSync(f);
  console.log(`assets/${nombre}`);
}

dibujar('icon-only.png', 1024, 0.82, FONDO);        // icono clásico (móviles antiguos) y el de Play
dibujar('icon-foreground.png', 1024, 0.70, null);   // capa delantera del icono adaptable: cabe en la zona segura
dibujar('icon-background.png', 1024, 0, FONDO);     // capa trasera: sólo el fondo
dibujar('splash.png', 2732, 0.18, FONDO);           // pantalla de arranque
dibujar('splash-dark.png', 2732, 0.18, FONDO);
