// Lager data/kart.json: Atlanterhavet med dagens grenser. node lag_kart.mjs
import fs from 'fs'; const v = JSON.parse(fs.readFileSync(new URL('../../../public/data/world/countries-50m.json', import.meta.url))), T = v.transform, R = Math.PI / 180;
const A = v.arcs.map((a) => { let x = 0, y = 0; return a.map((q) => { x += q[0]; y += q[1]; return [x * T.scale[0] + T.translate[0], y * T.scale[1] + T.translate[1]]; }); });
const ring = (r) => { const ut = []; for (const i of r) { const a = i < 0 ? [...A[~i]].reverse() : A[i]; ut.push(...(ut.length ? a.slice(1) : a)); } return ut; };
// Lamberts kjegleprojeksjon, midt i Europa
const f1 = 35 * R, f2 = 62 * R, f0 = 50 * R, tn = (f) => Math.tan(Math.PI / 4 + f / 2), nn = Math.log(Math.cos(f1) / Math.cos(f2)) / Math.log(tn(f2) / tn(f1)), FF = (Math.cos(f1) * tn(f1) ** nn) / nn, r0 = FF / tn(f0) ** nn;
const pr = ([l, b]) => { const f = Math.max(b, 25) * R, r = FF / tn(f) ** nn, th = nn * (l + 28) * R; return [r * Math.sin(th) * 1500, (r0 - r * Math.cos(th)) * -1500]; };
const areal = (r) => Math.abs(r.reduce((s, q, i) => { const w = r[(i + 1) % r.length]; return s + q[0] * w[1] - w[0] * q[1]; }, 0) / 2), tynn = (r, e) => { const ut = [r[0]]; for (const q of r) { const a = ut.at(-1); if (Math.hypot(a[0] - q[0], a[1] - q[1]) > e) ut.push(q); } return ut; };
const land = {}; for (const f of v.objects.countries.geometries) { const S = (f.type === 'Polygon' ? [f.arcs] : f.arcs || []).map((p) => ring(p[0])).filter((r) => r.some(([l, b]) => l > -110 && l < 60 && b > 15)).map((r) => tynn(r.map(pr), 2.4).map((q) => q.map((c) => +c.toFixed(1)))).filter((r) => r.length > 3 && areal(r) > 25); const k = { Norway: 'norge', Germany: 'tyskland', 'United Kingdom': 'uk' }[f.properties.name] ?? 'andre'; if (S.length) land[k] = (land[k] ?? '') + S.map((r) => 'M' + r.map((q) => q.join(',')).join('L') + 'Z').join(''); }
const S = Object.fromEntries(Object.entries({ london: [-0.1, 51.5], liverpool: [-3, 53.4], oslo: [10.7, 59.9], norge: [9, 61], tyskland: [10, 51.5], newyork: [-74, 40.7], halifax: [-63.6, 44.6], atlant: [-35, 48] }).map(([k, q]) => [k, pr(q).map(Math.round)]));
fs.mkdirSync(new URL('data/', import.meta.url), { recursive: true }); fs.writeFileSync(new URL('data/kart.json', import.meta.url), JSON.stringify({ land, S })); console.log(S, JSON.stringify(land).length);

