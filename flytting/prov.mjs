// Prøver flyttingen i en ekte nettleser, uten nett: blir gamle lenker sendt riktig, og følger
// det eleven har lagret med? Kjør: node flytting/prov.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const G = 'https://bok.haaland.de', N = 'https://xn--lrmeg-sra.no', P = 'progress-store-v1';
const rot = new URL('..', import.meta.url);
const les = (f) => readFileSync(new URL(f, rot), 'utf8');
if (les('flytting/bok.haaland.de/index.html') !== les('flytting/bok.haaland.de/404.html'))
    throw new Error('index.html og 404.html skal være like');

const nettleser = await chromium.launch(process.env.CHROME_STI ? { executablePath: process.env.CHROME_STI } : {});
let feil = 0;
async function prov(navn, { gammelt = {}, nytt = {}, start, slutt, sjekk = () => true }) {
    const k = await nettleser.newContext();
    let stille = true;
    await k.route('**/*', (r) => {
        const u = new URL(r.request().url());
        const html =
            stille || (u.origin === N && u.pathname !== '/flytt.html') ? '<p>boken</p>'
            : u.origin === N ? les('public/flytt.html') : les('flytting/bok.haaland.de/404.html');
        return r.fulfill({ contentType: 'text/html', body: html });
    });
    const s = await k.newPage();
    for (const [v, d] of [[G, gammelt], [N, nytt]]) {
        await s.goto(v);
        await s.evaluate((x) => Object.entries(x).forEach(([a, b]) => localStorage.setItem(a, b)), d);
    }
    stille = false;
    await s.goto(start).catch(() => {});
    await s.waitForURL(slutt, { timeout: 8000 }).catch(() => {});
    const lager = s.url().startsWith(N) ? await s.evaluate(() => ({ ...localStorage })) : {};
    const ok = s.url() === slutt && sjekk(lager);
    if (!ok) feil++;
    console.log(`${ok ? 'ok  ' : 'FEIL'} ${navn}${ok ? '' : ` -> ${s.url().slice(0, 120)}`}`);
    await k.close();
}
const xp = (n) => JSON.stringify({ state: { totalXp: n }, version: 1 });
const tull = (n) => Array.from({ length: n }, () => Math.random().toString(36)[2] ?? 'a').join('');

await prov('gammel lenke uten noe lagret', { start: `${G}/historie/vikingtiden?a=1#b`, slutt: `${N}/historie/vikingtiden?a=1#b` });
await prov('det lagrede følger med, med æøå', {
    gammelt: { [P]: xp(500), notat: 'Blåbær på øya 🎈', 'firebase:x': '1' }, start: `${G}/film/kanal/oya/a?x=1&y=2#z=3`, slutt: `${N}/film/kanal/oya/a?x=1&y=2#z=3`,
    sjekk: (l) => l[P] === xp(500) && l.notat === 'Blåbær på øya 🎈' && !l['firebase:x'] && !!l['flyttet-fra-bok'],
});
await prov('flest poeng vinner, resten på ny adresse blir stående', {
    gammelt: { [P]: xp(500), a: 'gammel' }, nytt: { [P]: xp(10), a: 'ny' }, start: `${G}/`, slutt: `${N}/`, sjekk: (l) => l[P] === xp(500) && l.a === 'ny',
});
await prov('færre poeng på gammel adresse endrer ingenting', { gammelt: { [P]: xp(5) }, nytt: { [P]: xp(10) }, start: `${G}/`, slutt: `${N}/`, sjekk: (l) => l[P] === xp(10) });
await prov('hentes bare én gang', { gammelt: { a: '1' }, nytt: { 'flyttet-fra-bok': 'x' }, start: `${G}/`, slutt: `${N}/`, sjekk: (l) => l.a === undefined });
await prov('alt for mye lagret: poengene kommer med', {
    gammelt: { [P]: xp(7), stor: tull(3_000_000) }, start: `${G}/spill`, slutt: `${N}/spill`, sjekk: (l) => l[P] === xp(7) && !l.stor,
});
const falsk = Buffer.from(JSON.stringify({ a: 'falsk' })).toString('base64url');
await prov('andre kan ikke legge inn noe', { start: `${N}/flytt.html#til=/spill&d=${falsk}`, slutt: `${N}/spill`, sjekk: (l) => l.a === undefined });
await prov('kan ikke sende eleven til en fremmed side', { start: `${N}/flytt.html#til=https://example.com/x`, slutt: `${N}/` });
await nettleser.close();
process.exit(feil ? 1 : 0);
