// 15/12 · Seguridad 3: cabeceras de la web (frame-ancestors en serio y CSP «solo avisar»), tope diario del trayecto y registro de la copia sin cifras.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'); let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const v = JSON.parse(fs.readFileSync(path.join(R, 'vercel.json'), 'utf8'));
const H = Object.fromEntries(((v.headers || []).find((h) => h.source === '/(.*)') || { headers: [] }).headers.map((h) => [h.key, h.value]));
ok(H['Content-Security-Policy'] === "frame-ancestors 'self'", 'ninguna otra web puede meter PalomApp dentro de la suya (frame-ancestors)');
const ro = H['Content-Security-Policy-Report-Only'] || '';
ok(/default-src 'self'/.test(ro) && /object-src 'none'/.test(ro) && /base-uri 'self'/.test(ro) && /frame-ancestors 'self'/.test(ro), 'CSP completa en modo «solo avisar» (no bloquea nada todavía)');
ok(/supabase\.co/.test(ro) && /challenges\.cloudflare\.com/.test(ro) && /cdn\.jsdelivr\.net/.test(ro) && /fonts\.googleapis\.com/.test(ro), 'la CSP deja pasar lo que la app usa (Supabase, captcha, supabase-js, letras)');
ok(H['X-Content-Type-Options'] === 'nosniff' && !!H['Referrer-Policy'], 'nosniff y política de referente');
ok(Array.isArray(v.redirects) && v.redirects.length > 5, 'las redirecciones siguen ahí');
const t = fs.readFileSync(path.join(R, 'supabase', 'functions', 'trayecto', 'index.ts'), 'utf8');
ok(/const TOPE[^=]*= \{ buscar: \d+, distancia: \d+, refrescar: \d+ \}/.test(t) && /pasaTope\(uid, b\.accion\)/.test(t) && /error: 'limite'/.test(t), 'trayecto: tope diario por persona, con el aviso «limite» que la app ya entiende');
ok(/from\('trayecto_uso'\)\.insert\(\{ user_id: uid, accion \}\)/.test(t) && /if \(error\) \{[^}]*return true;/.test(t), 'trayecto: apunta cada uso y, si no puede contar, no bloquea a nadie');
const w = fs.readFileSync(path.join(R, '.github', 'workflows', 'backup-semanal.yml'), 'utf8');
ok(!/filas restauradas/.test(w) && !/Filas guardadas en la copia, por tabla/.test(w), 'copia de seguridad: el registro público ya no dice cuántas filas ni cuentas hay');
ok(/BACKUP_PASSPHRASE\) es corta/.test(w) && /\$\{#PASS\}" -ge 20/.test(w), 'copia de seguridad: avisa si la contraseña tiene menos de 20 caracteres');
process.exit(fails ? 1 : 0);
