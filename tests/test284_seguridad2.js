// 15/12 · Seguridad 2: contraseña mínima de 8 al crear la cuenta y «Borrar mi cuenta» limpia también avisos_enviados y trayecto_uso.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'); let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const a = fs.readFileSync(path.join(R, 'auth-signup.js'), 'utf8');
ok(/password\.length < 8/.test(a) && /Mínimo 8 caracteres/.test(a) && !/Mínimo 6|al menos 6/.test(a), 'alta: la contraseña pide al menos 8 caracteres (y el texto lo dice)');
const f = fs.readFileSync(path.join(R, 'supabase', 'functions', 'borrar-cuenta', 'index.ts'), 'utf8');
ok((f.match(/from\('avisos_enviados'\)\.delete\(\)\.eq\('user_id', id\)/g) || []).length === 2 && (f.match(/from\('trayecto_uso'\)\.delete\(\)\.eq\('user_id', id\)/g) || []).length === 2, 'borrar cuenta limpia avisos_enviados y trayecto_uso (antes y después del borrado suave)');
ok(/deleteUser\(id, true\)/.test(f) && !/deleteUser\(id, false\)/.test(f), 'el borrado de la cuenta sigue siendo suave');
ok(fs.existsSync(path.join(R, 'supabase', 'migrations', '2026-12-14_seguridad_cerrar_funciones_y_anon.sql')), 'el archivo de la migración de seguridad ya está en el repositorio');
process.exit(fails ? 1 : 0);
