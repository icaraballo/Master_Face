// Copia el juego (la web de la carpeta de arriba) a www/, que es lo que Capacitor mete en la app.
// La web es el original: aquí no se edita nada. La web carga Tailwind de internet; en la app los estilos
// van compilados dentro, para que funcione sin conexión.
import { execSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const destino = join(aqui, 'www');
const CDN = /<script src="https:\/\/cdn\.tailwindcss\.com[^"]*"><\/script>\s*/;

const web = (f) => join(aqui, '..', f);
const original = readFileSync(web('index.html'), 'utf8');
if (!CDN.test(original)) { console.error('No encuentro el <script> de Tailwind en index.html.'); process.exit(1); }
// El CDN añade sus estilos al final del <head>: el <link> va en el mismo sitio para que manden igual.
const html = original.replace(CDN, '').replace('</head>', '  <link rel="stylesheet" href="estilos.css">\n</head>');
if (/<(script|link)[^>]+(src|href)="https?:/.test(html)) { console.error('index.html carga algo de internet: la app no funcionaría sin red.'); process.exit(1); }

// La versión tiene que ser la misma en todas partes, y con sus novedades escritas ([] si no hay nada que contar).
const version = (original.match(/<span>v([\d.]+)<\/span>/) || [])[1] || '?';
const novedades = readFileSync(web('novedades.js'), 'utf8');
const otras = {
  'novedades.js': (novedades.match(/VERSION = '([\d.]+)'/) || [])[1],
  'version.json': JSON.parse(readFileSync(web('version.json'), 'utf8')).version,
  'android/app/build.gradle': (readFileSync(join(aqui, 'android', 'app', 'build.gradle'), 'utf8').match(/versionName "([\d.]+)"/) || [])[1],
};
for (const [f, v] of Object.entries(otras)) if (v !== version) { console.error(`index.html va por la v${version} y ${f} dice v${v}: pon la misma.`); process.exit(1); }
if (!novedades.includes(`'${version}': [`)) { console.error(`Faltan las novedades de la v${version} en novedades.js.`); process.exit(1); }

rmSync(destino, { recursive: true, force: true });
mkdirSync(destino);
writeFileSync(join(destino, 'index.html'), html);
for (const f of ['privacidad.html', 'avisos-version.js', 'novedades.js']) copyFileSync(web(f), join(destino, f));
writeFileSync(join(destino, 'entrada.css'), '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
execSync('npx tailwindcss -i www/entrada.css -o www/estilos.css --content www/index.html --minify', { cwd: aqui, stdio: 'inherit' });
rmSync(join(destino, 'entrada.css'));
console.log(`Copiado Master Face v${version} a www/`);
