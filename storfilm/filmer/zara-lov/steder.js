// Øyene i «Jeg prøvde å vedta en lov på to minutter». Alle ligger i samme verden, og kameraet flyr mellom dem.
import { Sted, ordne, tone, blandf, til, kl, mix, myk, sprett, mini, figur, FOLK, tekst, krone, MORK, ROSA, GUL, GRONN, LILLA, BLA, ORANSJE } from '/stiler/zara.js';
const sin = Math.sin, PI = Math.PI;
export const SKOLE = new Sted(0, 0, 26), SLETTE = new Sted(2900, -250, 17), TING = new Sted(5900, -300, 21), JUKS = new Sted(5900, 2100, 27), TAARN = new Sted(8900, -150, 25), MAAL = new Sted(11800, 0, 26);
const OY = (b, d, gras = '#6cc66a') => [[-1, -1, -5, b + 2, d + 2, 3, '#a8704a'], [-1, -1, -2, b + 2, d + 2, 2, gras]];
const stein = (S, g, b, d) => S.rad(g, [[b * .3, d * .3, -11, b * .3, d * .3, 3, '#80533a'], [b * .16, d * .16, -8, b * .62, d * .62, 3, '#94613f']]);
const papir = (g, b, h, tall, u = 1) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, b, h); g.fillStyle = ROSA; g.fillRect(b * .1, h * .08, b * .8, h * .13); tekst(g, 'LOV', b / 2, h * .15, h * .12); tekst(g, 'Skolen', b / 2, h * .33, h * .15, MORK); tekst(g, 'begynner', b / 2, h * .46, h * .15, MORK); tekst(g, 'kl. ' + tall, b / 2, h * .72, h * .3 * u, MORK); };
/** Loven som en tynn kloss. tall: '10', '9' eller '5' */
export const lovark = (x, y, z, b, h, tall, u) => [x, y, z, b, .15, h, '#fffaf0', (S, k) => S.paa(S.g ?? S.G, k, 'v', (g) => papir(g, b, h, tall, u))];
export const medG = (g, ...S) => S.forEach((s) => (s.G = g));

// ---------- skolen ----------
export const DOR = { x: 9.4, y: 9, b: 4, h: 6.4 };
const tre = (x, y, f = '#4fae5a', s = 1) => [[x + .8 * s, y + .8 * s, 0, .9 * s, .9 * s, 2.4 * s, '#8a5a36'], [x, y, 2.4 * s, 2.5 * s, 2.5 * s, 2.2 * s, f], [x + .5 * s, y + .5 * s, 4.6 * s, 1.5 * s, 1.5 * s, 1.2 * s, tone(f, 1.1)]];
const vindu = (x) => [x, 9, 2.6, 2.4, .18, 3.2, '#fff', (S, k) => S.paa(S.G, k, 'v', (g) => { g.fillStyle = '#58b7e0'; g.fillRect(.2, .2, 2, 2.8); g.fillStyle = '#fff'; g.fillRect(1.1, .2, .18, 2.8); g.fillRect(.2, 1.4, 2, .18); })];
/** o: kl (timer, for eksempel 8.4), aapen (0..1), lov ('10' ...), arkfall, ugyldig (0..1), flagg, ringer */
export function skole(g, S, t, o = {}) {
    S.G = g; stein(S, g, 25, 21); S.rad(g, OY(25, 21)); S.rad(g, [[DOR.x - .3, 9, 0, DOR.b + .6, 12.9, .06, '#e8d9b4'], [17, 13, 0, 6.5, 6.5, .05, '#5db35c'], [17.6, 13.6, .05, 5.3, 5.3, .03, '#d9a06a']]); S.skygger(g, [[1, 1, 22, 8, 9], [2, 16.6, 1.6, 1.6, 5], [20.2, 11, 1, 1, 7]], 0, .2);
    const r = '#e2725b', a = o.aapen ?? 0, kk = o.kl ?? 8.4; S.rad(g, ordne([[1, 1, 0, 22, 8, 8.6, r], [.4, .4, 8.6, 23.2, 9.2, .9, '#fff3dc'], [8, 3, 9.5, 7, 5.6, 4.6, tone(r, 1.04), (S, k) => S.paa(g, k, 'v', (g) => { const x = 3.5, y = 2.35, R = 1.75; g.fillStyle = MORK; g.fillRect(x - R - .2, y - R - .2, 2 * R + .4, 2 * R + .4); g.fillStyle = '#fff'; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.fillStyle = MORK; for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(i * PI / 2); g.fillRect(-.12, -R + .1, .24, .36); g.restore(); } for (const [v, l, b] of [[kk / 12, .85, .3], [kk % 1, 1.3, .2]]) { g.save(); g.translate(x, y); g.rotate(v * PI * 2); g.fillRect(-b / 2, -l, b, l + .15); g.restore(); } })], [7.5, 2.6, 14.1, 8, 6.4, .8, '#fff3dc'], [10.6, 4.9, 14.9, 1.8, 1.8, 1.4, '#ffc933'],
        vindu(2), vindu(5.4), vindu(14.6), vindu(18.2), [DOR.x - .4, 9, 0, DOR.b + .8, .12, DOR.h + .5, '#fff3dc'], [DOR.x, 9.12, 0, DOR.b, .1, DOR.h, a > .05 ? '#3a2438' : '#3c6fa8']]));
    if (a < .98) S.kloss(g, [DOR.x, 9.22, 0, DOR.b * (1 - a), .2, DOR.h, '#3c78b8', (S, k) => S.paa(g, k, 'v', (g) => { g.fillStyle = '#2f5f94'; g.fillRect(.3, .4, k[3] - .6, 2.4); g.fillRect(.3, 3.3, k[3] - .6, 2.6); g.fillStyle = GUL; g.fillRect(k[3] - .7, 2.95, .4, .3); })]);
    if (o.lov) { const u = o.festet ?? 1, f = o.arkfall ?? 0; if (f < 1 && u >= 1) { const z = 1.9 - f * f * 1.8; S.kloss(g, [DOR.x + .5 + .5 * sin(f * 9) * f, 9.45 + f * 1.4, z, 3, .1, 3.8 * (1 - .75 * f), '#fffaf0', (S, k) => S.paa(g, k, 'v', (g) => { papir(g, 3, k[5], o.lov); if (o.ugyldig > 0) { const s = mix(3, 1, kl(o.ugyldig * 5)); g.globalAlpha = kl(o.ugyldig * 6); g.translate(1.5, 2.1); g.rotate(-.32); g.scale(s, s); g.fillStyle = '#e0243f'; g.fillRect(-2, -.55, 4, 1.1); tekst(g, 'UGYLDIG', 0, .04, .86); } })]); } }
    const v = sin(t * 2.2) * .25; S.rad(g, ordne([...tre(1.6, 16.2, '#4fae5a', 1.1), [20.4, 11.4, 0, .4, .4, 11, '#f4f4fa'], [20.8, 11.45 + v * .2, 7.8, 3.6, .2, 2.7, '#d8323f', (S, k) => S.paa(g, k, 'v', (g) => { g.fillStyle = '#fff'; g.fillRect(.95, 0, .85, 2.7); g.fillRect(0, .92, 3.6, .85); g.fillStyle = '#27418f'; g.fillRect(1.18, 0, .4, 2.7); g.fillRect(0, 1.14, 3.6, .4); })], ...(o.folk ?? [])]));
}

// ---------- sletta ----------
const N = 30, FOLKET = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const n = i * N + j; FOLKET.push({ x: 1 + i * 2.02 + .5 * til(n), y: 1 + j * 2.02 + .5 * til(n + .5), n, f: til(n + 77), k: ['#c8463e', '#3c6fd1', '#f2b233', '#8a5ad0', '#2fa58c', '#e87aa4', '#f4f4fa', '#54607c'][Math.floor(til(n + 31) * 8)] }); }
FOLKET.sort((a, b) => a.x + a.y - b.x - b.y); const VALGT = new Set([...FOLKET].sort((a, b) => til(a.n + 500) - til(b.n + 500)).slice(0, 169).map((p) => p.n));
const RING = Array.from({ length: 16 }, (_, i) => { const v = i / 16 * PI * 2; return { x: 30 + 9.5 * Math.cos(v), y: 30 + 9.5 * sin(v), i }; }).sort((a, b) => a.x + a.y - b.x - b.y);
/** o: ting (0..1: tinget i gamle dager står der), hopp, inn (0..1.3: folk regner ned), rop (0..1), bort (0..1: bare de 169 blir igjen), dra (0..1.6: de hopper av sted) */
export function slette(g, S, t, o) {
    S.G = g; stein(S, g, 62, 62); S.rad(g, OY(62, 62)); const R = []; for (let i = 0; i < 26; i++) R.push([til(i + 3) * 58, til(i + 90) * 58, 0, 3 + 4 * til(i), 3 + 4 * til(i + 8), .04, i % 2 ? '#7bd078' : '#5fb85e']); S.rad(g, R);
    if (o.ting > 0) { const u = o.ting; S.rad(g, [[24, 24, 0, 13, 13, .05 * u, '#d9b88a']]); const L = [], ST = '#a9a3b4'; for (const p of RING) { const h = o.hopp ? .8 * Math.abs(sin(t * 7 + p.i)) * o.hopp : 0; L.push([p.x * 1.32 - 9.6, p.y * 1.32 - 9.6, 0, 2, 2, 3.4 * u * (.8 + .4 * til(p.i)), ST]); if (u > .3) L.push(...mini(p.x - 1, p.y - 1, h, ['#8a5a36', '#6b7a4a', '#9c4a3a', '#5a6a8a'][p.i % 4], p.i, 1.9 * u)); } L.push([28.4, 28.4, 0, 4, 4, 1.8 * u, ST], ...mini(29.4, 29.4, 1.8 * u, '#b03a3a', 5, 1.9 * u)); S.rad(g, ordne(L)); }
    if (o.inn > 0) for (const p of FOLKET) {
        const u = o.inn * 1.3 - p.f, valgt = VALGT.has(p.n); if (u <= 0) continue; let z = 26 * (1 - kl(u / .22)) ** 1.6, x = p.x, y = p.y, s = 1.25; if (z > 0 && u < .02) continue; if (z <= 0 && o.rop) z = o.rop * .9 * Math.abs(sin(t * 8 + p.n * 1.7));
        if (o.bort) { if (!valgt) { s *= 1 - kl(o.bort * 2 - p.f); if (s < .1) continue; } }
        let klaer = p.k; if (valgt && o.bort) klaer = blandf(p.k, GUL, o.bort); if (valgt && o.dra) { const v = kl(o.dra * 1.6 - p.f * .6); if (v >= 1) continue; const q = v * v * (3 - 2 * v); x += 62 * q; y -= 70 * q; z += 34 * sin(v * PI); }
        for (const k of mini(x, y, z, klaer, p.n, s)) S.kloss(g, k);
    }
}

// ---------- Stortinget ----------
export const S0 = []; [13, 18, 22, 26, 30, 30, 30].forEach((n, j) => { for (let i = 0; i < n; i++) { const v = (i / (n - 1)) * PI * .5, r = 9 + j * 3.05; S0.push({ x: r * Math.cos(v) + .3, y: r * sin(v) + .3, v: i / (n - 1), j, i: S0.length }); } });
const PARTI = [[46, LILLA], [30, BLA], [28, ORANSJE], [24, ROSA], [22, '#b9a13c'], [19, '#4a5f9c']]; [...S0].sort((a, b) => b.v - a.v || a.j - b.j).forEach((s, i) => { s.nr = i; let p = 0, k = i; while (k >= PARTI[p][0]) k -= PARTI[p++][0]; s.parti = p; s.f = PARTI[p][1]; });
{ const a = S0.find((s) => s.nr === 84), b = S0.find((s) => s.j === 6 && s.i - 139 === 15); [a.nr, b.nr] = [b.nr, a.nr]; [a.parti, b.parti] = [b.parti, a.parti]; [a.f, b.f] = [b.f, a.f]; }
export const HUN = S0.find((s) => s.nr === 84); const REKKE = [...S0].sort((a, b) => a.x + a.y - b.x - b.y);
const love = (x, y, t, o) => { const f = '#d6d0c4', gj = .4 * (o.gjesp ?? 0); return [[x, y, 0, 3, 4.6, 1, '#b8b1a6'], [x + .5, y + .4, 1, 2, 3, 1.7, f], [x + .35, y + 2.7, 1, .8, 1.5, .7, f], [x + 1.85, y + 2.7, 1, .8, 1.5, .7, f], [x + .1, y + 2.1, 2.5, 2.8, 1.1, 2.7, tone(f, .84)], [x + .55, y + 3.2, 2.8, 1.9, .9, 1.9, f, (S, k) => S.paa(S.G, k, 'v', (g) => { const r = (a, b, c, d, e = MORK) => { g.fillStyle = e; g.fillRect(a, b, c, d); }, l = o.lukk ? .08 : .34; r(.3, .5, .3, l); r(1.3, .5, .3, l); r(.75, .9, .4, .25); r(.6, 1.3, .7, .12 + gj, gj > .1 ? '#8a2a3a' : MORK); })]]; };
/** o: aapen (0..1 taket løftes og veggene synker), stemt (hvor mange grønne), feire, liker (0..1: det første partiet hopper), parti (partiene hopper etter tur), folk (0..1), loft (0..1: hun fra Finnmark), hun (ansikt og armer), aar (0..4 årstider), buss (0..1), lover (0..1) */
export function storting(g, S, t, o = {}) {
    S.G = g; const A = o.aapen ?? 0, V = '#f0d9a0', sesong = ['#6cc66a', '#e0a03c', '#eef4fa', '#8fdc6a', '#6cc66a'], y = kl(o.aar ?? 0, 0, 4) * 4, i = Math.floor(y) % 4, gras = blandf(sesong[i], sesong[i + 1], myk(.55, 1, y % 1)); stein(S, g, 38, 38); S.rad(g, OY(38, 38, gras)); S.rad(g, [[0, 0, 0, 30.5, 30.5, .3, '#c9b48a'], [12, 30.5, 0, 6.5, 7.6, .06, '#e8d9b4']]); if (A < 1) S.skygger(g, [[-1, -1, 32, 32, 10 * (1 - A)]], 0, .2);
    if (A > 0) {
        const L = []; for (let x = 0; x < 30; x += 3) for (let y = 0; y < 30; y += 3) L.push([x, y, 0, 3, 3, .32, (x + y) % 2 ? '#c8463e' : '#d65a4c']); S.rad(g, L);
        for (let k = 0; k < 10; k++) { S.rad(g, [[k * 3, -1, 0, 3, 1, 9, k % 2 ? '#f3dfae' : '#ead095'], [-1, k * 3, 0, 1, 3, 9, k % 2 ? '#f3dfae' : '#ead095']]); if (k % 2) S.rad(g, [[k * 3 + .6, 0, 2.6, 1.8, .2, 4.6, BLA], [0, k * 3 + .6, 2.6, .2, 1.8, 4.6, BLA]]); }
        S.rad(g, [[2.4, 2.4, .3, 3.4, 3.4, 2.4, '#8a5a36'], ...mini(3, 3, 2.7, '#f2b233', 4, 1.6)]);
        for (const s of REKKE) { const ja = s.nr < (o.stemt ?? 0), u = kl((o.folk ?? 1) * 2 - til(s.i + 4)); if (u <= 0) continue; if (s === HUN && o.loft > 0) continue; const h = o.feire && ja ? 1.6 * o.feire * Math.abs(sin(t * 6 + s.i)) : o.liker && !s.parti ? .9 * o.liker * Math.abs(sin(t * 7 + s.i * .4)) : o.parti >= 0 ? 2.4 * Math.max(0, sin(kl((o.parti - s.parti * .55) / .9) * PI)) : 0; for (const k of mini(s.x, s.y, .3 + h + 9 * (1 - u) ** 2, ja ? GRONN : s.f, s.i)) S.kloss(g, k); }
    }
    if (A < .995) { // de to veggene foran, taket og den runde delen midt på
        const h = 9 * (1 - A), up = A * A * 34, L = []; for (let k = 0; k < 10; k++) { L.push([k * 3, 30, 0, 3, 1, h, k % 2 ? V : tone(V, .95)], [30, k * 3, 0, 1, 3, h, k % 2 ? V : tone(V, .95)]); if (h > 7.6 && (k < 3 || k > 6)) L.push([k * 3 + .6, 31, 2.4, 1.8, .12, 4.4, '#4a8fb8'], [k * 3 + .9, 31, 6.8, 1.2, .12, .5, '#4a8fb8']); if (h > 7.6) L.push([31, k * 3 + .6, 2.4, .12, 1.8, 4.4, '#3f7fa8']); } L.push([30, 30, 0, 1, 1, h, V]); S.rad(g, L);
        if (up < 33) { g.save(); g.globalAlpha = 1 - myk(.6, 1, A); S.rad(g, [[-1.4, -1.4, 9 + up, 33, 33, .9, '#fff3dc'], [1, 1, 9.9 + up, 28, 28, 1.2, '#7d8a9c']]); g.restore(); }
        const D = []; [[10.4, 31, 9.8, 2.2], [11.2, 33.2, 8.2, 1.4], [12.6, 34.6, 5.4, .9]].forEach(([x, y, b, d]) => D.push([x, y, 0, b, d, h * 1.12, V], [x - .15, y, h * 1.12, b + .3, d + .2, .7 * (1 - A), '#fff3dc'])); if (h > 7) D.push([14, 35.5, .5, 2.6, .15, 4.6, '#7a4a2c'], [11.5, 34.6, 2.4, .9, .1, 4.6, '#4a8fb8'], [18.2, 34.6, 2.4, .9, .1, 4.6, '#4a8fb8'], [11.4, 31.6, 11, 7.8, 2.4, 1.2, tone(V, 1.02)]); S.rad(g, ordne(D));
    }
    const ut = [...tre(1.5, 33.6, blandf(['#4fae5a', '#e8862c', '#dfe8f0', '#6fcf5c', '#4fae5a'][i], ['#e8862c', '#dfe8f0', '#6fcf5c', '#4fae5a', '#4fae5a'][i], myk(.55, 1, y % 1)), 1.2), ...tre(27.5, 33.6, blandf(['#4fae5a', '#e8862c', '#dfe8f0', '#6fcf5c', '#4fae5a'][i], ['#e8862c', '#dfe8f0', '#6fcf5c', '#4fae5a', '#4fae5a'][i], myk(.55, 1, y % 1)), 1.2), ...love(7.4, 33, t, o.love ?? {}), ...love(20.2, 33, t, o.love ?? {})];
    if (o.buss !== undefined && o.buss > 0 && o.buss < 1) { const x = mix(3, 34, o.buss * o.buss), sk = kl(o.buss * 8) * kl((1 - o.buss) * 8), F = (x, y, z, b, d, h, f, m) => ut.push([x, y, z, b * sk, d, h * sk, f, m]); F(x, 38.4, .7, 5.4, 1.5, 2.4, '#ffb52e', (S, k) => S.paa(g, k, 'v', (g) => { g.fillStyle = '#4a8fb8'; for (let q = 0; q < 4; q++) g.fillRect(.35 + q * 1.25, .4, .9, .9); })); F(x + .7, 38.5, 0, 1, 1.4, .7, MORK); F(x + 3.6, 38.5, 0, 1, 1.4, .7, MORK); for (let q = 0; q < 3; q++) ut.push(...mini(mix(1, 24 - q * 2.4, o.buss) - q * 1.7, 38.5, .5 * Math.abs(sin(t * 12 + q)), [ROSA, BLA, GRONN][q], q + 3, 1.1 * sk)); }
    S.rad(g, ordne(ut));
    if (o.loft > 0) { const h = 5.5 * sprett(o.loft), k = [HUN.x - .8, HUN.y - .8, .3, 3.2, 3.2, h, o.hun?.ja ? GRONN : HUN.f]; S.kloss(g, k); const [x, y] = S.p(HUN.x + .8, HUN.y + .8, .3 + h); figur(g, x, y, S.a * mix(.35, .95, kl(o.loft * 1.5)), { hvem: FOLK.finnmark, t, svev: true, ...o.hun }); }
}

// ---------- juksekoden ----------
export function troneoy(g, S, t, o = {}) {
    S.G = g; const G = '#ffc933', L = [], sk = o.smuldre ?? 0; for (let x = 0; x < 22; x += 2) for (let y = 0; y < 22; y += 2) { const f = Math.max(0, sk * 1.5 - .5 * til(x * 9 + y)); L.push([x, y, -1.6 - 60 * f * f, 2, 2, 1.6, (x + y) % 4 ? '#5a2f8f' : '#8a49c9']); } const ned = -60 * Math.max(0, sk * 1.5 - .3) ** 2;
    S.rad(g, L); if (ned < -58) return; S.skygger(g, [[3, 3, 6, 5, 8]], ned, .25);
    const T = []; for (const [x, y] of [[1, 1], [1, 18], [18, 1]]) T.push([x, y, ned, 2.4, 2.4, 1, G], [x + .4, y + .4, ned + 1, 1.6, 1.6, 6, '#c9a0ff'], [x, y, ned + 7, 2.4, 2.4, .8, G]);
    T.push([3, 3, ned, 7.5, 7.5, 1, '#c99a20'], [3.6, 3.6, ned + 1, 6, 1.2, 8.4, G], [4.4, 4.8, ned + 1, 4.4, 3, 2, ROSA], [3.6, 4.8, ned + 1, .8, 3, 3.6, G], [8.8, 4.8, ned + 1, .8, 3, 3.6, G], [3.6, 3.6, ned + 9.4, 1, 1.2, 1.2, G], [8.6, 3.6, ned + 9.4, 1, 1.2, 1.2, G], [5.9, 3.6, ned + 9.4, 1.4, 1.2, 1.8, G]); S.rad(g, ordne(T));
}

// ---------- tre tårn ----------
const TA = [[1, 17, '#f0d9a0', 'STORTINGET'], [9, 9, '#5b8fd8', 'REGJERINGEN'], [17, 1, '#d98a86', 'DOMSTOLENE']]; export const topp = (S, i) => S.p(TA[i][0] + 3.5, TA[i][1] + 3.5, 13.8);
/** o: lys [0..1, 0..1, 0..1], krone [0..1 for hvert tårn], laas (risting) */
export function taarn(g, S, t, o) {
    S.G = g; stein(S, g, 27, 27); S.rad(g, OY(27, 27)); S.skygger(g, TA.map(([x, y]) => [x, y, 7, 7, 13]), 0, .2); S.rad(g, [[10, 18, 0, 8, 3, .1, '#e8d9b4'], [18, 10, 0, 3, 8, .1, '#e8d9b4']]);
    TA.forEach(([x, y, f, navn], i) => {
        const l = o.lys[i], h = 12 + .5 * sin(kl(l) * PI), F = blandf(tone(f, .72), f, .25 + .75 * kl(l)); const T = [[x, y, 0, 7, 7, h, F, (S, k) => { S.paa(g, k, 'v', (g) => { g.fillStyle = kl(l) > .5 ? '#fff6c0' : '#3d4a6c'; for (let q = 0; q < 3; q++) for (const z of [4.3, 6.9]) if (!(i === 1 && z > 6)) g.fillRect(1 + q * 1.9, z, 1.2, 1.7); g.fillStyle = '#5b3a2c'; const b = i === 1 ? 3.4 : 2.2, dh = i === 1 ? 4.4 : 2.6; g.fillRect(3.5 - b / 2, h - dh, b, dh); if (l > 0) { g.globalAlpha = kl(l * 2); g.fillStyle = MORK; g.fillRect(.2, 1.1, 6.6, 1.7); tekst(g, navn, 3.5, 2, 1.12); g.globalAlpha = 1; } }); S.paa(g, k, 'h', (g) => { g.fillStyle = kl(l) > .5 ? '#fff6c0' : '#2f3a58'; for (let q = 0; q < 3; q++) for (const z of [4.3, 6.9]) g.fillRect(1 + q * 1.9, z, 1.2, 1.7); }); }], [x - .4, y - .4, h, 7.8, 7.8, .8, '#fff3dc']];
        if (i === 1) { const w = .25 * sin(t * 45) * (o.laas ?? 0); T.push([x + 2.7 + w, y + 7, 1.2, 1.7, .5, 1.6, '#ffc933', (S, k) => S.paa(g, k, 'v', (g) => { g.fillStyle = MORK; g.fillRect(.68, .45, .34, .7); })], [x + 2.9 + w, y + 7.1, 2.8, .3, .3, .9, '#b9b4c6'], [x + 3.9 + w, y + 7.1, 2.8, .3, .3, .9, '#b9b4c6'], [x + 2.9 + w, y + 7.1, 3.7, 1.3, .3, .3, '#b9b4c6']); }
        S.rad(g, ordne(T)); const u = sprett(l * 1.2), k = o.krone[i], q = 2.2 * k; if (u > .02) { // tegnet på taket: arket, tannhjulet og klubba
            const z = h + 1.3 + .25 * sin(t * 2.3 + i), c = [x + 3.5, y + 3.5]; if (i === 0) S.kloss(g, lovark(c[0] - 1.6 * u, c[1], z, 3.2 * u, 4 * u, '9'));
            if (i === 1) S.kloss(g, [c[0] - 1.9 * u, c[1], z, 3.8 * u, .7, 3.8 * u, '#dfe5f0', (S, k) => S.paa(g, k, 'v', (g) => { g.scale(u, u); g.fillStyle = F; g.fillRect(0, 0, 3.8, 3.8); g.translate(1.9, 1.9); g.rotate(t * .9); g.fillStyle = '#fff'; for (let q = 0; q < 4; q++) { g.rotate(PI / 4); g.fillRect(-1.75, -.38, 3.5, .76); } g.fillRect(-1.15, -1.15, 2.3, 2.3); g.fillStyle = F; g.fillRect(-.5, -.5, 1, 1); })]);
            if (i === 2) { const sl = Math.max(0, sin(t * 4)) * .9 * (l < 3 ? 1 : 0); S.rad(g, [[c[0] - 1.6 * u, c[1] - 1, z - .6, 3.2 * u, 2.4 * u, .5, '#7a4a2c'], [c[0] - .2, c[1] - .2, z + .3 + sl, 3.4 * u, .5, .5, '#b5783f'], [c[0] - 1.5 * u, c[1] - .8, z - .1 + sl, 1.5 * u, 1.8 * u, 1.5 * u, '#8a5228']]); }
        }
        if (q > .05) S.rad(g, krone(x + 3.5 - .5 * q, y + 7.6 - q, h + .8, k * .9));
    });
}
