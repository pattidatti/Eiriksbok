// Lager data/kart.json: alle land som ringer av [lengde, bredde], til den tegnede jordkloden. node lag_kart.mjs   (ingen pakker trengs)
import fs from 'fs'; const v = JSON.parse(fs.readFileSync(new URL('../../../public/data/world/countries-110m.json', import.meta.url))), T = v.transform;
const A = v.arcs.map((a) => { let x = 0, y = 0; return a.map((q) => { x += q[0]; y += q[1]; return T ? [x * T.scale[0] + T.translate[0], y * T.scale[1] + T.translate[1]] : q; }); });
const ring = (r) => { const ut = []; for (const i of r) { const a = i < 0 ? [...A[~i]].reverse() : A[i]; ut.push(...(ut.length ? a.slice(1) : a)); } return ut.map((q) => q.map((c) => +c.toFixed(1))); };
const land = {}; for (const f of v.objects.countries.geometries) land[f.properties.name] = (f.type === 'Polygon' ? [f.arcs] : f.arcs).map((p) => ring(p[0]));
fs.writeFileSync(new URL('data/kart.json', import.meta.url), JSON.stringify(land)); console.log(Object.keys(land).length, 'land', JSON.stringify(land).length, land.Antarctica.map((r) => r.length));
