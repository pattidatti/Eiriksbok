// Siste sjekk før siden legges ut: virker det ferdige bygget i en ekte nettleser?
//
// Bygget kan være helt grønt og siden likevel blank. Det skjedde da Vite 8 ble prøvd
// i desember 2026: filene ble kjørt i feil rekkefølge, og ingenting kom på skjermen.
// Derfor gjør skriptet to ting med dist/:
//
//   1. åpner noen sider og ser at de har innhold og ikke krasjer
//   2. laster alle kodefilene, så en feil på en side vi ikke åpner, også blir funnet
//
// Det snakker aldri med nettet utenfor. Da teller ikke besøkene i statistikken, og en
// treg tjener hos andre kan ikke stoppe en deploy.
//
//   npm run build && node scripts/sjekk-side.mjs
//
// Kjøres i deploy.yml. Avslutter med 1 når noe er galt, og da legges siden ikke ut.

import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';

const DIST = resolve(process.argv[2] ?? 'dist');

/** Side -> minste antall tegn på skjermen. Tallene ligger godt under det sidene har i dag. */
const SIDER = {
    '/': 300,
    '/historie': 500,
    '/historie/vikingtiden/rikssamlingen': 3000,
    '/tidslinje': 5000,
    '/oving': 300,
    '/spill': 500,
    '/musikk/studio': 500,
    '/krle/sammenlign': 800,
    '/oving/spill/watt-lab': 100,
};

/** Tekst som bare står på feilsidene i ErrorBoundary.tsx og NotFoundPage.tsx. */
const FEILSIDER = ['det oppstod en feil', 'Fant ikke siden'];

const TYPER = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.wasm': 'application/wasm',
};

if (!existsSync(join(DIST, 'index.html'))) {
    console.error(`Fant ikke ${join(DIST, 'index.html')}. Kjør npm run build først.`);
    process.exit(1);
}

/** Svarer som GitHub Pages: fila, så fila med .html bak, ellers 404.html med status 404. */
const tjener = createServer((req, res) => {
    const sti = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let fil = resolve(join(DIST, sti));
    if (fil !== DIST && !fil.startsWith(DIST + sep)) fil = DIST;
    if (sti !== '/' && existsSync(`${fil}.html`)) fil = `${fil}.html`;
    else if (existsSync(fil) && statSync(fil).isDirectory()) fil = join(fil, 'index.html');
    const finnes = existsSync(fil);
    if (!finnes) fil = join(DIST, '404.html');
    res.writeHead(finnes ? 200 : 404, {
        'Content-Type': TYPER[extname(fil)] ?? 'application/octet-stream',
    });
    res.end(readFileSync(fil));
});
await new Promise((klar) => tjener.listen(0, '127.0.0.1', klar));
const base = `http://127.0.0.1:${tjener.address().port}`;

// GitHub har Chrome installert fra før, så der slipper vi å laste ned en nettleser.
const valg = { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] };
if (process.env.GITHUB_ACTIONS) valg.channel = 'chrome';
if (process.env.CHROME_STI) valg.executablePath = process.env.CHROME_STI;
const nettleser = await chromium.launch(valg);

/** Åpner siden og venter til den har nok tekst. Gir en liste over det som er galt. */
async function provSide(sti, minst) {
    const side = await nettleser.newPage({ viewport: { width: 1366, height: 768 } });
    const feil = [];
    side.on('pageerror', (e) => feil.push(`krasj: ${e.message.slice(0, 200)}`));
    try {
        await side.goto(base + sti, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await side
            .waitForFunction((n) => document.body.innerText.trim().length >= n, minst, {
                timeout: 20000,
            })
            .catch(() => {});
        // En krasj kan komme rett etter at teksten er på plass.
        await side.waitForTimeout(500);
        const tekst = (await side.evaluate(() => document.body.innerText)).trim();
        const tegn = tekst.length;
        // Appen fanger noen krasj selv og viser en feilside i stedet (ErrorBoundary, 404).
        const feilside = FEILSIDER.find((t) => tekst.includes(t));
        if (feilside) feil.push(`viser feilsiden «${feilside}»`);
        if (tegn < minst) feil.push(`bare ${tegn} tegn på skjermen, ventet minst ${minst}`);
    } catch (e) {
        feil.push(`lot seg ikke åpne: ${e.message.slice(0, 200)}`);
    }
    await side.close();
    return feil;
}

/** Laster alle kodefilene inn i forsiden. Bakgrunnsprosessene kan ikke lastes slik. */
async function provAlleFiler() {
    const filer = readdirSync(join(DIST, 'assets')).filter(
        (f) => f.endsWith('.js') && !/worker|worklet|arbeider/.test(f)
    );
    const side = await nettleser.newPage();
    try {
        await side.goto(base, { waitUntil: 'load', timeout: 20000 });
        const feil = await side.evaluate(async (navn) => {
            const ko = [...navn];
            const galt = [];
            const last = async () => {
                while (ko.length) {
                    const f = ko.pop();
                    await import(`/assets/${f}`).catch((e) =>
                        galt.push(`${f}: ${String(e).slice(0, 200)}`)
                    );
                }
            };
            await Promise.all(Array.from({ length: 24 }, last));
            return galt;
        }, filer);
        return { antall: filer.length, feil };
    } catch (e) {
        return { antall: filer.length, feil: [e.message.slice(0, 200)] };
    } finally {
        await side.close();
    }
}

/** Ett nytt forsøk, så en treg maskin alene ikke stopper en deploy. */
async function medNyttForsok(navn, prov) {
    const forste = await prov();
    if (!forste.length) return [];
    console.log(`prøver på nytt: ${navn} (${forste[0]})`);
    return prov();
}

const start = Date.now();
let galt = 0;
const meld = (navn, feil) => {
    console.log(`${feil.length ? 'FEIL' : 'ok  '} ${navn}`);
    for (const f of feil.slice(0, 10)) console.log(`       ${f}`);
    if (feil.length) {
        galt++;
        if (process.env.GITHUB_ACTIONS) console.log(`::error::${navn}: ${feil[0]}`);
    }
};

const ko = Object.entries(SIDER);
await Promise.all(
    Array.from({ length: 3 }, async () => {
        while (ko.length) {
            const [sti, minst] = ko.shift();
            meld(sti, await medNyttForsok(sti, () => provSide(sti, minst)));
        }
    })
);

let antall = 0;
const filfeil = await medNyttForsok('kodefilene', async () => {
    const svar = await provAlleFiler();
    antall = svar.antall;
    return svar.feil;
});
meld(`${antall} kodefiler`, filfeil);

await nettleser.close();
tjener.close();
console.log(
    `${galt ? `${galt} ting er galt. Siden legges ikke ut.` : 'Siden virker.'} (${Math.round((Date.now() - start) / 1000)} s)`
);
process.exit(galt ? 1 : 0);
