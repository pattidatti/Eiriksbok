// Lager data/kart.json: tre utsnitt som polygoner i 480 x 270 piksler. node lag_kart.mjs <mappe med node_modules> (topojson-client)
import fs from 'fs'; import { createRequire } from 'module'; const { feature } = await import(createRequire(process.argv[2] + '/').resolve('topojson-client'));
const v = JSON.parse(fs.readFileSync(new URL('../../../public/data/world/countries-50m.json', import.meta.url))), G = v.objects.countries.geometries;
const UT = { vest: [-128.5, 43.3, 21, 26], hav: [-128, 74.5, 3, 4.5], nord: [-13, 68.6, 10, 20.5] }, B = { kjeller: [11.05, 59.97], london: [-0.12, 51.5], paris: [2.35, 48.86], la: [-118.45, 34.07], sb: [-119.85, 34.41], sri: [-122.18, 37.46], utah: [-111.85, 40.76], oslo: [10.75, 59.91] }, ut = {};
for (const [n, [lo0, la0, kx, ky]] of Object.entries(UT)) {
    const pr = ([lo, la]) => { const k = (x, m) => Math.max(-30, Math.min(m, Math.round(x * 2) / 2)); return [k((lo - lo0) * kx, 510), k((la0 - la) * ky, 300)]; }, r = { land: [], norge: [], usa: [], P: Object.fromEntries(Object.entries(B).map(([k, q]) => [k, pr(q)])) };
    for (const g of G) { const f = feature(v, g).geometry, navn = g.properties.name; for (const poly of f.type === 'Polygon' ? [f.coordinates] : f.coordinates) { const Q = []; for (const q of poly[0].map(([lo, la]) => pr([navn === 'Russia' && lo < 0 ? lo + 360 : lo, la]))) { const s = Q.at(-1); if (!s || s[0] !== q[0] || s[1] !== q[1]) Q.push(q); } const X = Q.map((q) => q[0]), Y = Q.map((q) => q[1]); if (Q.length < 3 || Math.max(...X) < -5 || Math.min(...X) > 485 || Math.max(...Y) < -5 || Math.min(...Y) > 275 || Math.max(...X) - Math.min(...X) > 6000) continue; r[navn === 'Norway' ? 'norge' : /United States/.test(navn) ? 'usa' : 'land'].push(Q); } }
    ut[n] = r;
}
fs.writeFileSync(new URL('data/kart.json', import.meta.url), JSON.stringify(ut)); console.log(JSON.stringify(ut).length, ut.vest.P, ut.hav.P.kjeller);
