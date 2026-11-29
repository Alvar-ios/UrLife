#!/usr/bin/env node
// PREPARADO, SIN ACTIVAR. Junta la web y la app en una sola carpeta para publicar en Vercel:
//   la web en la raíz (palomapp.es/) y la app en /app/ (palomapp.es/app/), como propone docs/56 §6.
// Hoy Vercel sigue publicando la app en la raíz como siempre: este archivo no lo usa nadie
// hasta que el dueño decida el enrutado (preguntas 1-3 de docs/56). Cómo activarlo: web/README.md.
// Uso de prueba: node web/montar.js [--salida=carpeta]   (por defecto, publicar/)
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const arg = (k, def) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : def; };
const SALIDA = path.resolve(arg('salida', path.join(RAIZ, 'publicar')));

// 1 · La web, en la raíz.
require('./construir.js')({ salida: SALIDA, base: '/', appUrl: 'https://www.palomapp.es/app/' });

// 2 · La app, tal cual, dentro de /app/ (usa rutas relativas, así que funciona igual ahí).
fs.mkdirSync(path.join(SALIDA, 'app'), { recursive: true });
const APP = ['index.html', 'app.js', 'app.css', 'look.css', 'data-layer.js', 'auth-signup.js', 'captcha.js', 'config.js', 'i18n.js', 'i18n-en.js'];
for (const f of APP) fs.copyFileSync(path.join(RAIZ, f), path.join(SALIDA, 'app', f));
for (const d of ['logos', 'marca', 'fonts']) fs.cpSync(path.join(RAIZ, d), path.join(SALIDA, 'app', d), { recursive: true });
// Que Google no indexe la pantalla de entrar.
const ia = path.join(SALIDA, 'app', 'index.html');
fs.writeFileSync(ia, fs.readFileSync(ia, 'utf8').replace('<head>', '<head>\n<meta name="robots" content="noindex">'));

// 3 · Las páginas de hoy siguen en la raíz con la misma dirección (salen en Google Play y el App Store).
for (const f of ['privacidad.html', 'borrar-cuenta.html', 'soporte.html', 'bienvenido.html', 'importar.html', 'panel.html']) {
  if (fs.existsSync(path.join(RAIZ, f))) fs.copyFileSync(path.join(RAIZ, f), path.join(SALIDA, f));
}

// 4 · Salto a la app para quien llega a la raíz y debería estar en ella (docs/56 §6):
//     vuelve de un correo de Supabase (#access_token, type=, error), tiene ya la sesión abierta
//     (clave sb-…-auth-token en el navegador) o abre el icono de la pantalla de inicio (pantalla completa).
//     «?web» en la dirección deja ver la web aunque tengas sesión.
const SALTO = `<script>(function(){try{var l=location,h=l.hash||'',q=l.search||'';if(/[?&]web\\b/.test(q))return;
var ir=/access_token|type=|error/.test(h)||/[?&](unirse|soy|borrar-cuenta|code)=?/.test(q);
if(!ir){for(var i=0;i<localStorage.length;i++){if(/^sb-.*-auth-token$/.test(localStorage.key(i))){ir=true;break}}}
if(!ir&&(matchMedia('(display-mode: standalone)').matches||navigator.standalone))ir=true;
if(ir)l.replace('/app/'+q+h)}catch(e){}})();</script>`;
const ix = path.join(SALIDA, 'index.html');
fs.writeFileSync(ix, fs.readFileSync(ix, 'utf8').replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + SALTO));

console.log('Web + app montadas en ' + path.relative(process.cwd(), SALIDA) + ' (web en /, app en /app/)');
