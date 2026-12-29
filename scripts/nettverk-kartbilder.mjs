// Maler det store kartet i Kjøpmannen ferdig, så elevens maskin slipper. Kjøres når kartet eller tegningene er endret.
// Krever Vite-dev-server:  node scripts/nettverk-kartbilder.mjs [http://localhost:5173]
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const adresse = process.argv[2] ?? 'http://localhost:5173';
const MAPPE = join(import.meta.dirname, '../src/games/nettverk/kart/verden');

const nettleser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
const side = await nettleser.newPage();
await side.goto(adresse, { waitUntil: 'domcontentloaded' });
const bilder = await side.evaluate(async () => {
    const { malHansakart, malSlitasje, KARTSKRIFT } =
        await import('/src/games/nettverk/hansaKart.ts');
    const { malVinter, vinterfelt, IS_FRA, PYNT } = await import('/src/games/nettverk/sildTegn.ts');
    const { Verden } = await import('/src/games/nettverk/verden/verden.ts');
    const { FERDIG } = await import('/src/games/nettverk/ferdigkart.ts');
    for (const f of [`20px ${KARTSKRIFT}`, `italic 20px ${KARTSKRIFT}`])
        await document.fonts.load(f, 'Østersjøen');
    const [x0, y0, x1, y1] = FERDIG.felt;
    const kart = new Verden(undefined, 1).kart.kart;
    const land = new Path2D(kart.land);
    const lerret = (b, h) =>
        Object.assign(document.createElement('canvas'), { width: b, height: h });
    const ut = [];
    const ta = async (navn, l, k) => {
        const blob = await new Promise((f) => l.toBlob(f, 'image/webp', k));
        const b = new Uint8Array(await blob.arrayBuffer());
        let s = '';
        for (let i = 0; i < b.length; i += 8192)
            s += String.fromCharCode(...b.subarray(i, i + 8192));
        ut.push([navn, btoa(s)]);
    };
    const s = FERDIG.skala;
    const hele = lerret((x1 - x0) * s, (y1 - y0) * s);
    const c = hele.getContext('2d', { alpha: false });
    c.setTransform(s, 0, 0, s, -x0 * s, -y0 * s);
    malHansakart(c, land, { x0, y0, x1, y1 }, PYNT.verden);
    malSlitasje(c, hele.width, hele.height, 1, true);
    const n = FERDIG.flis * s;
    for (let j = 0; j * n < hele.height; j++)
        for (let i = 0; i * n < hele.width; i++) {
            const f = lerret(Math.min(n, hele.width - i * n), Math.min(n, hele.height - j * n));
            f.getContext('2d', { alpha: false }).drawImage(hele, -i * n, -j * n);
            await ta(`${i}-${j}`, f, 0.76);
        }
    const o = lerret(hele.width * FERDIG.oversikt, hele.height * FERDIG.oversikt);
    const g = o.getContext('2d', { alpha: false });
    g.imageSmoothingQuality = 'high';
    g.drawImage(hele, 0, 0, o.width, o.height);
    await ta('oversikt', o, 0.7);
    await ta('vinter', malVinter(land, IS_FRA.verden, vinterfelt(kart.bredde, kart.hoyde)), 0.7);
    return ut;
});
await nettleser.close();
mkdirSync(MAPPE, { recursive: true });
for (const f of readdirSync(MAPPE)) if (f.endsWith('.webp')) rmSync(join(MAPPE, f));
let sum = 0;
for (const [navn, data] of bilder) {
    const b = Buffer.from(data, 'base64');
    sum += b.length;
    writeFileSync(join(MAPPE, `${navn}.webp`), b);
    if (!/^\d/.test(navn)) console.log(navn, Math.round(b.length / 1024), 'kB');
}
console.log(bilder.length, 'bilder,', Math.round(sum / 1024), 'kB til sammen');
