// Egyetlen HTML-fájlba csomagolja a kipróbálható változatot: node tools/foter/demo.mjs kimenet.html
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const gy = path.resolve(import.meta.dirname, '../..'); const K = path.join(gy, 'public/assets/korter/foter');
const R = fs.readFileSync(path.join(gy, 'supabase/65_birodalom43.sql'), 'utf8').split('$j$')[1]; const KEP = Object.fromEntries(fs.readdirSync(K).map((f) => [f.replace('.webp', ''), `data:image/webp;base64,${fs.readFileSync(path.join(K, f)).toString('base64')}`]));
const r = await build({ entryPoints: [path.join(gy, 'tools/foter/demo.js')], bundle: true, minify: true, write: false, format: 'iife', charset: 'utf8', plugins: [{ name: 'adat', setup(b) { b.onResolve({ filter: /^(szabaly|kepek)$/ }, (a) => ({ path: a.path, namespace: 'adat' })); b.onLoad({ filter: /.*/, namespace: 'adat' }, (a) => ({ contents: a.path === 'szabaly' ? R : JSON.stringify(KEP), loader: 'json' })); } }] });
fs.writeFileSync(process.argv[2], fs.readFileSync(path.join(gy, 'tools/foter/demo.html'), 'utf8').replace('/*KOD*/', () => r.outputFiles[0].text.replaceAll('</script', '<\\/script')));
