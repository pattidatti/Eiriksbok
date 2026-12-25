// node motor/render.mjs <film> bilder 3,40,60 [--w 960 --n 6 --ut ark.png]  (kontaktark)
// node motor/render.mjs <film> film <fra> <til> <ut.mp4> [--n 10]
// node motor/render.mjs <film> miniatyr   (tegner filmer/<film>/miniatyr.js til miniatyr.jpg, og viser den liten i miniatyr-prove.png i mappa du står i)
// FFMPEG=<sti>, UTEN_GPU=1 når maskinen ikke har skjermkort
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright'); const H = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [film, modus, ...arg] = process.argv.slice(2); const flagg = (k, d) => { const i = arg.indexOf('--' + k); return i < 0 ? d : +arg[i + 1]; };
const w = flagg('w', modus === 'bilder' ? 960 : 1920), h = (w * 9) / 16, N = flagg('n', modus === 'film' ? 12 : 6);
const ff = process.env.FFMPEG || 'ffmpeg'; const gpu = !process.env.UTEN_GPU;
const typer = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' }; let motta;
const srv = http.createServer((q, s) => { if (q.method === 'POST') { const b = []; q.on('data', (d) => b.push(d)); q.on('end', async () => { await motta(Buffer.concat(b), q.url); s.end('ok'); }); return; } let f = decodeURIComponent(q.url.split('?')[0]); f = f.startsWith('/three/') ? path.join(H, '../node_modules/three/build', f.slice(7)) : path.join(H, f); fs.readFile(f, (e, d) => { if (e) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', typer[path.extname(f)] ?? 'application/octet-stream'); s.end(d); }); }).listen(0);
const port = srv.address().port;
const b = await chromium.launch({ args: gpu ? ['--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-watchdog'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'], env: gpu ? { ...process.env, GALLIUM_DRIVER: 'd3d12' } : process.env }); const p = await b.newPage();
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|404/.test(m.text()) && console.log(m.text().slice(0, 1500))); p.on('pageerror', (e) => (console.log('FEIL', e.message, e.stack?.slice(0, 600)), process.exit(1)));
await p.goto(`http://localhost:${port}/motor/film.html?film=${film}&w=${w}${modus === 'miniatyr' ? '&fil=miniatyr' : ''}`); await p.waitForFunction('window.klar', null, { timeout: gpu ? 40000 : 180000 });
const inn = ['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', '24', '-i', '-']; const start = Date.now();
const kjor = async (ff_, tider) => { motta = (d) => new Promise((r) => (ff_.stdin.write(d) ? r() : ff_.stdin.once('drain', r))); let i = 0, etter = 0; for (const t of tider) { await p.evaluate(([t, N]) => window.bilde(t, N, '/b'), [t, N]); if (!i) etter = Date.now(); if (++i % 240 === 0) console.log(`${i}/${tider.length} ${((Date.now() - start) / i).toFixed(0)} ms/bilde`); } ff_.stdin.end(); await new Promise((r) => ff_.on('close', r)); console.log(`${tider.length} bilder, ${((Date.now() - start) / tider.length).toFixed(0)} ms/bilde (${((Date.now() - etter) / Math.max(1, tider.length - 1)).toFixed(0)} uten det første)`); };
if (modus === 'miniatyr') {
    const ut = path.join(H, 'filmer', film, 'miniatyr.jpg'); await kjor(spawn(ff, ['-loglevel', 'error', '-y', ...inn, '-vf', 'vflip,scale=1280:720:flags=lanczos', '-frames:v', '1', '-q:v', '3', ut], { stdio: ['pipe', 'inherit', 'inherit'] }), [0]);
    // slik ser eleven den: stort kort, vanlig kort på mobil og «Neste»-lista
    await new Promise((r) => spawn(ff, ['-loglevel', 'error', '-y', '-i', ut, '-filter_complex', '[0]split=3[a][b][c];[a]scale=720:-1,pad=1240:425:10:10:white[A];[b]scale=320:-1[B];[c]scale=160:-1[C];[A][B]overlay=740:10[D];[D][C]overlay=740:210', '-frames:v', '1', 'miniatyr-prove.png'], { stdio: 'inherit' }).on('close', r));
} else if (modus === 'bilder') { const t = arg[0].split(',').map(Number), kol = flagg('kol', t.length > 4 ? 3 : t.length > 1 ? 2 : 1); const ut = path.resolve(arg.includes('--ut') ? arg[arg.indexOf('--ut') + 1] : 'ark.png'); await kjor(spawn(ff, ['-loglevel', 'error', '-y', ...inn, '-vf', `vflip,tile=${kol}x${Math.ceil(t.length / kol)}:padding=4`, '-frames:v', '1', ut], { stdio: ['pipe', 'inherit', 'inherit'] }), t); }
else { const [fra, til] = [+arg[0], +arg[1]], t = []; for (let i = Math.round(fra * 24); i < Math.round(til * 24); i++) t.push(i / 24); await kjor(spawn(ff, ['-loglevel', 'error', '-y', ...inn, '-vf', 'vflip', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-g', '48', arg[2]], { stdio: ['pipe', 'inherit', 'inherit'] }), t); }
await b.close(); srv.close();
