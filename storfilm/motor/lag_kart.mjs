// Lager data/kart.json: land rundt Nord-Atlanteren som flater på havet, pluss navngitte steder.
import fs from 'fs'; import { feature } from 'topojson-client'; import { geoAzimuthalEqualArea, geoPath } from 'd3-geo';
const v = JSON.parse(fs.readFileSync(new URL('../../public/data/world/countries-50m.json', import.meta.url)));
const pr = geoAzimuthalEqualArea().rotate([34, -51]).scale(230).translate([0, 0]).clipExtent([[-330, -230], [330, 230]]).precision(0.3);
const areal = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const land = []; for (const f of feature(v, v.objects.countries).features) {
    const ringer = []; let r = null; geoPath(pr, { beginPath() {}, moveTo(x, y) { r = [[x, y]]; }, lineTo(x, y) { const a = r[r.length - 1]; if (Math.hypot(a[0] - x, a[1] - y) > 0.45) r.push([x, y]); }, closePath() { if (r.length > 3 && Math.abs(areal(r)) > 1.2) ringer.push(r); }, arc() {} })(f);
    if (ringer.length) land.push({ id: f.id, navn: f.properties.name, ringer: ringer.map((q) => q.map((p) => p.map((c) => +c.toFixed(2)))) });
}
const s = { southampton: [-1.4, 50.9], cherbourg: [-1.62, 49.64], queenstown: [-8.3, 51.85], newyork: [-74, 40.6], titanic: [-49.95, 41.73], oslo: [10.7, 59.6], bergen: [5.3, 60.4], stavanger: [5.6, 58.95], kristiansand: [8, 58.1], trondheim: [10, 63.5], land1: [-52, 46.8] };
fs.writeFileSync(process.argv[2], JSON.stringify({ land, steder: Object.fromEntries(Object.entries(s).map(([k, p]) => [k, pr(p).map((c) => +c.toFixed(2))])) }));
console.log(land.length, 'land', fs.statSync(process.argv[2]).size, 'byte', Object.fromEntries(Object.entries(s).map(([k, p]) => [k, pr(p).map(Math.round)])));
