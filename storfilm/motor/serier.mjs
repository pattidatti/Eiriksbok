#!/usr/bin/env node
// Leser planene i docs/serier/ og skriver src/features/film/serier.json, som kanalsidene til Øya og Mattebyen viser.
//   node storfilm/motor/serier.mjs          kjøres også av publiser.mjs
import fs from 'node:fs'; import path from 'node:path';
const ROT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), les = (f) => fs.readFileSync(path.join(ROT, 'docs/serier', f), 'utf8');
/** Delene i en plan: overskriften, avsnittet under og radene i tabellen. */
function deler(tekst, overskrift, rad) {
    return tekst.split(/^## /m).slice(1).flatMap((d) => {
        const navn = d.split('\n')[0].match(overskrift)?.[1]; if (!navn) return [];
        const om = d.split('\n').slice(1).join('\n').trim().split(/\n\s*\n/)[0].replace(/\s+/g, ' ');
        const poster = d.split('\n').filter((l) => l.startsWith('|')).slice(2).map((l) => rad(l.split('|').slice(1, -1).map((c) => c.trim())));
        return [{ navn, om, poster }];
    });
}
const ut = {
    oya: deler(les('oya.md'), /^Del \d+: (.+)$/, ([nr, tittel, om]) => ({ nr, tittel, om })),
    matte: deler(les('mattebyen.md'), /^(.+) \([A-Z]\)$/, ([nr, tittel, trinn, forst]) => ({ nr, tittel, trinn, forst: forst.match(/[A-Z]\d+/g) ?? [] })),
};
for (const [id, d] of Object.entries(ut)) {
    const nr = d.flatMap((x) => x.poster.map((p) => p.nr)), har = new Set(nr); if (!nr.length || har.size !== nr.length) throw new Error(`${id}: ingen poster, eller samme nummer to ganger`);
    for (const p of d.flatMap((x) => x.poster)) { if (!p.tittel) throw new Error(`${id} ${p.nr} mangler tittel`); for (const f of p.forst ?? []) if (!har.has(f)) throw new Error(`${id} ${p.nr} viser til ${f}, som ikke finnes`); }
    console.log(`${id}: ${d.length} deler, ${nr.length} filmer`);
}
fs.writeFileSync(path.join(ROT, 'src/features/film/serier.json'), JSON.stringify(ut, null, 1) + '\n');
