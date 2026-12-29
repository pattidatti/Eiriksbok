// Like store brøker. Samme torg som i «Hva er en brøk?». 12 ruter er ett helt brød, og hver bit er regnet ut som brøk av lengden.
// Skiltet snur seg når innholdet byttes, så det aldri viser noe usant midt i et bytte. Tall som ikke er regnet ut ennå, er «?».
import { klamp, mix, E, sprett, farge, spor } from '/stiler/oya.js';
import { F, sett, pr, flate, strek3, boks, skrift, gulvskrift, delt, brok, tavle, flagg, folk, gang, byen, byliv, hakk, smuler, tallknapp, faller, felt, SELMA, GJERT, VENNER } from '/stiler/modell.js';
import { kamera, hast } from '/motor/kamera.js';
const D = '/filmer/matte-like-broker/data/', hent = async (f) => (await fetch(D + f)).json(), TL = await hent('tidslinje.json'), O = await hent('ord.json'), M = await hent('munn.json'), R = TL.replikker, SL = TL.slutt, SNR = [2, 3, 5, 7, 12, 14, 16, 19, 21, 25, 28, 33, 36, 38, 40];
/** Når ordet blir sagt. n: hvilken forekomst. */
const W = (i, w, n = 0) => { const x = O[i].filter((o) => o[0] === w)[n]; if (!x) throw new Error(`Fant ikke «${w}» i replikk ${i}`); return R[i].start + x[1]; }, S = (i) => R[i].start, X = (i) => R[i].slutt;
const munn = (t) => { const r = R.find((q) => t >= q.start - 0.05 && t <= q.slutt + 0.1); return r && SNR.includes(r.nr) ? (+M[Math.round(t * 24)] || 0) / 9 : 0; };
const lerret = document.createElement('canvas'); lerret.width = 1920; lerret.height = 1080; const g = lerret.getContext('2d', { willReadFrequently: true }); let bak, by; const BY = { x: -1480, y: -640, w: 3360, h: 2620, k: 1.15 };
const puls = (t, a, d = 0.5) => { const u = (t - a) / d; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u); }, H = (t, a, d = 0.5) => puls(t, a - 0.04, d * 1.75) ** 0.6, inn = (t, a, b = 1e9, d = 0.45) => (t < a ? 0 : t < b ? Math.max(0, sprett(t, a, d)) : 1 - E(t, b, 0.3)), mellom = (t, a, b) => t >= a && t < b;

// ---------- Kamera: få, faste utsnitt ----------
const L = 12, X0 = 5, DZ = 0.9, YA = 8.25, YB = 10.15, HOVED = [30, 599, 0.88], SKILT = [-330, 330, 1.22];
const KP = [[0, 195, 690, 0.56], [1.0, 195, 690, 0.56], [S(1) + 0.6, ...HOVED], [S(26) - 0.6, ...HOVED], [S(26) + 2.0, ...SKILT], [X(27) + 0.1, ...SKILT], [X(28) + 0.4, ...HOVED], [X(41) - 0.6, ...HOVED], [SL - 0.1, 195, 680, 0.6]];
for (const h of hast(KP)) console.warn('Kamera haster', JSON.stringify(h)); const kam = kamera(KP);

// ---------- Disken: smal med én rad, bred med to ----------
const SMAL1 = X(8) + 0.15, BRED2 = S(14) - 0.5, SMAL3 = X(16) + 0.45, NED = S(32) - 0.35, OPP = X(33) + 0.65;
const bredde = (t) => mix(1.95, 3.85, 1 - E(t, SMAL1, 0.5) + E(t, BRED2, 0.5) - E(t, SMAL3, 0.5) + E(t, NED + 0.7, 0.1)), hoyde = (t) => DZ * (1 - E(t, NED, 0.7) + E(t, OPP, 0.6)), kant = (t) => 7.3 + bredde(t) + 0.3;
function disk(t) { const h = hoyde(t), b = bredde(t); if (h < 0.01) return; boks(4.5, 7.3, 0, 12.9, b, h, F.krem, { sk: 1, fin: 1 }); if (h > 0.5) for (let i = 0; i < 12; i++) strek3([[X0 + i + 0.5, 7.3 + b, h * 0.24], [X0 + i + 0.5, 7.3 + b, h * 0.76]], 'rgba(150,130,100,.28)', 3); }

const snitt = (x, y, z, a) => { g.save(); g.globalAlpha = 0.85 * a; strek3([-1, -0.92, -0.7, -0.4, 0, 0.4, 0.7, 0.92, 1].map((q) => [x, y + q * 0.77, z + 1.01 * (1 - q ** 4) ** 0.6]), '#5a2c1c', 6); g.restore(); };

// ---------- En rad med brød ----------
/** o.inn: når brødet lander. o.ut: når det løftes bort. o.n: antall like deler fra start. o.kutt: [[tid, antall], ...]. o.bit(i, n) gir { f, dz, a, dx }. o.gap(n): luft mellom bitene. */
function rad(t, y, o) {
    if (t < o.inn - 0.4 || t > o.ut + 0.5) return; let n = o.n ?? 1; for (const [a, m] of o.kutt ?? []) if (t >= a) n = m;
    const bort = E(t, o.ut, 0.45), hs = o.hs ?? 5, z = DZ + faller(t, o.inn, hs + 1) + bort * hs, B = [], gp = o.gap?.(n) ?? 0;
    delt(X0, y, z, L, n, (i) => { const b = o.bit?.(i, n) ?? {}, x = (i + 0.5) / n, dz = Math.min(b.dz ?? 0, (b.a ?? 1) < 1 ? 9 : t < S(8) - 0.5 ? 2 : x < 0.34 ? 0.8 : 1.9); B.push([dz, (b.a ?? 1) * (1 - bort)]); return { f: b.f ?? F.brod, dx: (i - (n - 1) / 2) * gp + (b.dx ?? 0), dz, a: (b.a ?? 1) * (1 - bort), loft: z - DZ + dz }; }, { snitt: n > 4 ? 0 : 12 });
    if (gp < 0.1) for (let i = 1; i < n; i++) if ((o.sa?.(i, n) ?? 1) > 0.02 && B[i][1] > 0.6 && B[i - 1][1] > 0.6 && Math.abs(B[i][0] - B[i - 1][0]) < 0.12) snitt(X0 + (i * L) / n + (i - n / 2) * gp + (o.sx?.(i) ?? 0), y, z + B[i][0], (1 - gp * 10) * (o.sa?.(i, n) ?? 1)); // kuttene skal synes også når bitene ligger inntil hverandre
    let f = o.n ?? 1; for (const [a, m] of o.kutt ?? []) { for (let i = 1; i < m; i++) if ((i * f) % m) { hakk(t, a, X0 + (i * L) / m, y, DZ); smuler(t, a, X0 + (i * L) / m, y, DZ); } f = m; }
}
const under = (i, n, brok) => (i + 1) / n <= brok + 1e-9; // ligger bit nummer i helt innenfor brøken?
const hjelpelinje = (x, a, f = F.blekk, y1 = 11.1) => { if (a <= 0.02) return; g.save(); g.globalAlpha = klamp(a); strek3([[x, 7.4, DZ + 0.01], [x, mix(7.4, y1, klamp(a)), DZ + 0.01]], f, 6, [5, 15]); g.restore(); };
const midt = (i, n, gp = 0) => X0 + ((i + 0.5) * L) / n + (i - (n - 1) / 2) * gp;

// ---------- 1: to halve brød ----------
const T1 = { a: W(0, 'brødbod') - 0.1, b: W(1, 'like') - 0.1, ka: W(2, 'halv') - 0.1, kb: W(3, 'får'), fa: W(2, 'halv') + 0.15, fb: W(3, 'altså') - 0.1, vekk: W(6, 'legger') - 0.1, tett: W(6, 'siden') - 0.3, ut: X(8) + 0.1 };
function del1(t) {
    if (t > T1.ut + 0.6) return; const vekk = E(t, T1.vekk, 0.5), tett = E(t, T1.tett, 0.4), lin = E(t, T1.tett + 0.4, 0.4) * (1 - E(t, T1.ut, 0.3)), hel = E(t, W(1, 'store') - 0.2, 0.3) * (1 - E(t, S(2) - 0.1, 0.3));
    hjelpelinje(5, Math.max(lin, hel)); hjelpelinje(11, lin); hjelpelinje(17, hel);
    const felles = 1.6 * H(t, T1.tett - 0.1, 0.55) + 1.0 * H(t, W(7, 'like') - 0.1, 0.5) + 0.8 * H(t, W(8, 'like', 1) - 0.1, 0.5);
    rad(t, YA, { inn: T1.a, ut: T1.ut, kutt: [[T1.ka, 2]], gap: (n) => (n > 1 ? 0.3 * E(t, T1.ka, 0.3) * (1 - tett) : 0), bit: (i, n) => n < 2 ? { dz: 0.8 * H(t, W(1, 'brødene'), 0.45) } : i ? { a: 1 - vekk, dz: vekk * 4 } : { f: farge(F.brod, F.mur, E(t, T1.fa, 0.25)), dz: felles + 2.0 * H(t, T1.fa + 0.2, 0.8) + 1.1 * H(t, W(4, 'ene'), 0.5) + 1.3 * H(t, W(5, 'ene'), 0.6) + 1.2 * H(t, W(8, 'halv') - 0.1, 0.5) + 1.4 * H(t, S(5), 0.5) } });
    rad(t, YB, { inn: T1.b, ut: T1.ut, kutt: [[T1.kb, 4]], gap: (n) => (n > 1 ? 0.26 * E(t, T1.kb, 0.3) * (1 - tett) : 0), bit: (i, n) => n < 2 ? {} : i > 1 ? { a: 1 - vekk, dz: vekk * 4 + 0.9 * H(t, W(3, 'fire') + i * 0.1, 0.4) } : { f: farge(F.brod, F.bla, E(t, T1.fb + i * 0.15, 0.1)), dz: felles + 0.9 * H(t, W(3, 'fire') + i * 0.1, 0.4) + 1.7 * H(t, W(3, 'firedeler') - 0.1 + i * 0.15, 0.6) + 1.2 * H(t, W(4, 'to') + i * 0.18, 0.5) + 1.4 * H(t, W(5, 'mye') - 0.2 + i * 0.1, 0.5) + 1.2 * H(t, W(8, 'firedeler') - 0.1 + i * 0.14, 0.5) } });
    const ut = T1.vekk - 0.1; tallknapp(midt(0, 2, 0.3), YA, DZ + 2.2, '1', inn(t, W(4, 'ene') + 0.1, ut)); for (let i = 0; i < 2; i++) tallknapp(midt(i, 4, 0.26), YB, DZ + 1.5, String(i + 1), inn(t, W(4, 'to') + 0.1 + i * 0.18, ut), F.bla);
}

// ---------- 2: hvorfor de er like ----------
const T2 = { a: W(9, 'hva') + 0.1, k2: W(10, 'to') - 0.05, rod: W(10, 'ene') - 0.1, k4: W(11, 'begge') + 0.1, b: W(14, 'skjer'), k6: W(15, 'seks') - 0.1, vekk: W(16, 'fortsatt') - 0.4, ut: X(16) + 0.3 };
function del2(t) {
    if (t < T2.a - 0.5 || t > T2.ut + 0.6) return; const vekk = E(t, T2.vekk, 0.45), tett = E(t, W(12, 'brød') - 0.45, 0.3), t2 = E(t, W(16, 'seksdeler') - 0.1, 0.35), bl = E(t, S(14) - 0.1, 0.4), lin = E(t, T2.vekk + 0.2, 0.4) * (1 - E(t, T2.ut, 0.3)); hjelpelinje(5, lin); hjelpelinje(11, lin);
    const sm = 1.1 * H(t, W(16, 'halvt') - 0.1, 0.55), gA = (n) => (n > 1 ? (n === 2 ? 0.3 * E(t, T2.k2, 0.3) : 0.26) * (1 - tett) : 0);
    rad(t, YA, { inn: T2.a, ut: T2.ut, kutt: [[T2.k2, 2], [T2.k4, 4]], gap: gA, bit: (i, n) => { const r = n > 1 && under(i, n, 0.5); return { f: r ? farge(farge(F.brod, F.mur, E(t, T2.rod, 0.25)), F.bla, bl) : F.brod, a: r || n < 2 ? 1 : 1 - vekk, dz: (r || n < 2 ? 0 : vekk * 4) + (r ? 1.8 * H(t, W(10, 'halv') - 0.2, 0.7) + sm : 0) + (n === 4 ? 1.1 * H(t, W(11, 'fire') - 0.1 + i * 0.13, 0.42) + (r ? 1.6 * H(t, W(11, 'to', 1) - 0.1 + i * 0.16, 0.55) : 0) + 1.2 * H(t, W(12, 'dobbelt') + i * 0.12, 0.45) + 0.9 * H(t, W(12, 'brød') - 0.3, 0.4) + 1.2 * H(t, W(13, 'dobbelt') + i * 0.14, 0.45) + (r ? 1.8 * H(t, W(13, 'dobbelt', 1) + i * 0.16, 0.6) : 0) : 0) }; } });
    rad(t, YB, { inn: T2.b, ut: T2.ut, n: 2, kutt: [[T2.k6, 6]], gap: (n) => (n === 2 ? 0.3 : 0.2) * (1 - t2), bit: (i, n) => { const r = under(i, n, 0.5); return { f: r ? F.mur : F.brod, a: r ? 1 : 1 - vekk, dz: (r ? sm : vekk * 4) + (n === 2 ? 1.0 * H(t, W(14, 'halve') + i * 0.18, 0.45) : 1.1 * H(t, W(15, 'biter') + i * 0.09, 0.4) + (r ? 1.6 * H(t, W(15, 'tre') - 0.1 + i * 0.15, 0.5) + 1.2 * H(t, W(16, 'tre') + i * 0.12, 0.45) : 0)) }; } });
    for (let i = 0; i < 4; i++) tallknapp(midt(i, 4, 0.26), YA, DZ + 1.6, String(i + 1), t < W(11, 'og') ? inn(t, W(11, 'fire') + i * 0.13, W(11, 'og') - 0.3) : i < 2 ? inn(t, W(11, 'to', 1) + i * 0.16, S(12) + 0.2) : 0, t < W(11, 'og') ? F.blekk : F.mur);
    for (let i = 0; i < 6; i++) tallknapp(midt(i, 6, 0.2), YB, DZ + 1.6, String(i + 1), t < W(15, 'og') ? inn(t, W(15, 'seks') + 0.1 + i * 0.09, W(15, 'og') - 0.3, 0.35) : i < 3 ? inn(t, W(15, 'tre') + i * 0.15, S(16) + 0.3) : 0, t < W(15, 'og') ? F.blekk : F.mur);
}

// ---------- 3 og 4: to tredeler av tolv skiver, og tilbake igjen ----------
const T3 = { a: W(18, 'brødet') - 0.1, luft: W(18, 'tolv') - 0.2, feil: W(19, 'tolvdeler') - 0.15, angre: W(21, 'bare'), bunke: W(22, 'tredel') - 0.15, rett: W(25, 'åtte') - 0.05, samle: W(29, 'samler'), hel: W(29, 'bunker') + 0.25, ut: NED - 0.2 };
function del3(t) {
    if (t < T3.a - 0.5 || t > T3.ut + 0.6) return; const n = t < T3.hel ? 12 : 3, sam = E(t, T3.samle, 0.5), luft = 0.1 * E(t, T3.luft, 0.35) * (1 - sam), bk = 0.42 * E(t, T3.bunke, 0.45);
    rad(t, YA, { inn: T3.a, ut: T3.ut, n, sa: (i, m) => (m === 3 ? 0 : (1 - luft * 10) * (i % 4 ? 1 : 1 - Math.min(1, bk * 5))), sx: (i) => (Math.floor(i / 4) - 1) * bk + (i - 6) * luft, bit: (i) => {
        const b = n === 12 ? Math.floor(i / 4) : i, k = i % 4, feil = i < 2 && n === 12 ? E(t, T3.feil + i * 0.15, 0.2) * (1 - E(t, T3.angre, 0.35)) : 0, r8 = n === 12 ? i < 8 : i < 2, rod = Math.max(feil, r8 ? E(t, n === 12 ? T3.rett + i * 0.07 : 0, 0.2) : 0);
        let dz = 0.9 * H(t, T3.hel - 0.3 + b * 0.06, 0.45);
        if (n === 12) dz += 1.1 * H(t, W(19, 'tolv') + i * 0.05, 0.5) + 1.0 * H(t, W(21, 'nei') + i * 0.03, 0.45) + 1.2 * H(t, W(23, 'nede') - 0.1 + b * 0.12, 0.45) + 1.1 * H(t, W(26, 'gang') + i * 0.05, 0.5) + 1.2 * H(t, W(26, 'samme') + i * 0.05, 0.5) + 1.3 * H(t, W(26, 'like') + i * 0.05, 0.6) + 1.2 * H(t, W(27, 'utvide') + i * 0.04, 0.5) + 0.8 * H(t, T3.luft + i * 0.05, 0.4) + (i < 2 ? 1.6 * H(t, T3.feil + i * 0.15, 0.6) + 1.5 * H(t, W(20, 'skiver') - 0.1, 0.7) : 0) + 1.2 * H(t, T3.bunke + 0.1 + b * 0.2, 0.5) + 1.0 * H(t, W(22, 'fire') - 0.05 + k * 0.13, 0.4) + 1.1 * H(t, W(23, 'fire') + b * 0.13, 0.5) + (r8 ? 1.1 * H(t, W(24, 'åtte') - 0.25 + i * 0.05, 0.45) + 1.3 * H(t, T3.rett + i * 0.07, 0.45) + 1.3 * H(t, W(25, 'åtte', 1) - 0.1, 0.5) : 0) + 1.0 * H(t, W(24, 'tolv') - 0.3 + i * 0.05, 0.45) + 1.0 * H(t, W(28, 'andre') + (11 - i) * 0.06, 0.45);
        else dz += 1.2 * H(t, W(30, 'åtte') + i * 0.12, 0.45) + 1.3 * H(t, W(31, 'forkorte') + i * 0.12, 0.5) + (i < 2 ? 1.3 * H(t, W(30, 'to') - 0.1 + i * 0.16, 0.5) + 1.6 * H(t, W(30, 'tredeler') - 0.1, 0.6) + 1.3 * H(t, W(31, 'stor') - 0.2, 0.6) : 0) + 1.1 * H(t, W(30, 'tre') - 0.1 + i * 0.16, 0.45) + 0.9 * H(t, W(31, 'mindre') + i * 0.12, 0.45);
        return { f: farge(F.brod, F.mur, rod), dx: (b - 1) * bk + (n === 12 ? (i - 5.5) * luft : 0), dz };
    } });
    const u = E(t, W(22, 'tredel'), 0.3) * (1 - E(t, X(22) + 0.2, 0.3)); if (u > 0) for (let b = 0; b < 3; b++) for (let k = 0; k < 4; k++) { const i = b * 4 + k; tallknapp(X0 + i + 0.5 + (b - 1) * bk + (i - 5.5) * luft, YA, DZ + 1.7, String(k + 1), 0.85 * inn(t, W(22, 'fire') - 0.05 + k * 0.13, X(22) + 0.2, 0.35)); }
}

// ---------- 6: din tur ----------
const T6 = { a: W(34, 'din') - 0.1, b: W(34, 'tur') + 0.1, k8: W(35, 'åttedeler') - 0.1, k4: W(35, 'firedeler') - 0.2, sju: W(36, 'sju', 1) - 0.1, vekk: W(37, 'men') - 0.2, for_: W(37, 'for') - 0.1, bort: W(38, 'gange') - 0.1, del: W(38, 'to') - 0.2, seks: W(39, 'seks') - 0.1, bytt: W(41, 'samme') - 0.1, ny: W(41, 'bare') + 0.1 };
function del6(t) {
    if (t < T6.a - 0.5) return; const vekk = E(t, T6.vekk, 0.45), lin = E(t, T6.vekk + 0.3, 0.4), gA = 0.26 * (1 - E(t, T6.vekk, 0.4)), siste = H(t, W(39, 'åttedeler') - 0.1, 0.6) * 1.2; hjelpelinje(5, lin); hjelpelinje(14, lin);
    if (t > T6.for_ - 0.1 && t < T6.bort + 0.5) { const e = E(t, T6.for_, 0.3) * (1 - E(t, T6.bort, 0.3)); g.save(); g.globalAlpha = e; flate([pr(14, YB - 0.85, DZ), pr(15.5, YB - 0.85, DZ), pr(15.5, YB + 0.85, DZ), pr(14, YB + 0.85, DZ)], 'rgba(233,169,58,.85)'); g.restore(); }
    const legg = (i, n) => 1.2 * H(t, W(40, 'like') - 0.1 + i * 0.05, 0.5) + 1.2 * H(t, W(40, 'mange') - 0.1 + i * 0.05, 0.5) + 1.2 * H(t, W(40, 'navn') + i * 0.05, 0.5), vent = (i, d) => (mellom(t, X(35) + 0.4, S(36) - 0.4) ? 0.55 * H((t - X(35) - 0.4 - i * d) % 2.2, 0, 0.5) : 0);
    rad(t, YA, { inn: T6.a, hs: 2.4, ut: 1e9, kutt: [[T6.k4, 4], [T6.del, 8]], gap: (n) => (n === 4 ? gA * E(t, T6.k4, 0.3) : n === 8 ? 0.16 * E(t, T6.del, 0.25) * (1 - E(t, W(38, 'åttedeler') + 0.1, 0.3)) : 0), bit: (i, n) => { if (n < 4) return {}; const r = under(i, n, 0.75); return { f: r ? farge(F.brod, F.bla, E(t, T6.k4 + 0.2 + i * 0.12, 0.1)) : F.brod, a: r ? 1 : 1 - vekk, dz: (r ? siste + legg(i) : vekk * 4) + (n === 4 ? 1.3 * H(t, S(36) + i * 0.12, 0.45) + 1.2 * H(t, W(36, 'tre') + i * 0.12, 0.45) * (i < 3) : 0) + (n === 4 ? (r ? 1.4 * H(t, T6.k4 + 0.25 + i * 0.14, 0.5) + vent(i, 0.25) + 1.0 * H(t, W(38, 'hver') - 0.1 + i * 0.12, 0.45) : 0) : 1.1 * H(t, T6.del + 0.15 + i * 0.09, 0.45)) }; } });
    rad(t, YB, { inn: T6.b, hs: 2.2, ut: T6.bytt, kutt: [[T6.k8, 8]], gap: (n) => (n > 1 ? 0.16 * E(t, T6.k8, 0.3) * (1 - E(t, T6.vekk, 0.4)) : 0), bit: (i, n) => {
        if (n < 8) return {}; const sju = i < 7 ? E(t, T6.sju + i * 0.06, 0.2) * (1 - E(t, T6.bort, 0.3)) : 0, seks = i < 6 ? E(t, T6.seks + i * 0.09, 0.2) : 0, ut = i === 7 ? vekk : i === 6 ? E(t, T6.bort, 0.45) : 0;
        return { f: farge(F.brod, F.mur, Math.max(sju, seks)), a: 1 - ut, dz: ut * 4 + 0.9 * H(t, T6.k8 + 0.1 + i * 0.05, 0.4) + (i < 7 ? 1.3 * H(t, T6.sju + i * 0.06, 0.5) : 0) + (i === 6 ? 1.7 * H(t, T6.for_ - 0.1, 0.8) + 0.8 * H(t, W(37, 'mye') + 0.1, 0.4) : 0) + (i < 6 ? 1.2 * H(t, T6.seks + i * 0.09, 0.45) + siste + legg(i + 1) : 0) + 1.2 * H(t, W(36, 'åtte') - 0.1 + i * 0.06, 0.5) + 1.1 * H(t, W(37, 'la') + i * 0.04, 0.45) * (i < 7) + 0.8 * vent(i, 0.1) };
    } });
    rad(t, YB, { inn: T6.ny, hs: 1.4, ut: 1e9, n: 12, bit: (i) => (i < 9 ? { f: F.mur, dz: 0.9 * H(t, W(41, 'tallene') + 0.1 + i * 0.05, 0.4), dx: 0 } : { a: 0 }) });
    for (let i = 0; i < 7; i++) tallknapp(midt(i, 8, 0.16), YB, DZ + 1.6, String(i + 1), 0.9 * inn(t, T6.sju + 0.05 + i * 0.06, S(37), 0.3), F.mur); for (let i = 0; i < 6; i++) tallknapp(midt(i, 8), YB, DZ + 1.6, String(i + 1), 0.9 * inn(t, T6.seks + i * 0.09, W(39, 'svaret') - 0.2, 0.3), F.mur);
    [['3', '4', F.bla, 'like', 6.6], ['6', '8', F.mur, 'mange', 9.5], ['9', '12', '#5f8a5c', 'navn', 12.4]].forEach(([a, b, f, w, x]) => flagg(x, YA, DZ + 0.95, 200, a, b, f, inn(t, W(40, w) - 0.1, S(41) + 0.1), { t, w: 124, h: 144, px: 58 }));
}

// ---------- Rutene på gulvet: det samme en gang til ----------
const GRAA = '#c9d2dc', rodRad = (t) => (t < S(9) ? 0 : 1);
/** Største av flere lange blink. L: [[tid, forsinkelse per bit], ...] */
const lys = (t, i, ...L) => Math.max(0, ...L.map(([a, d = 0]) => puls(t, a - 0.1 + i * d, 0.95) ** 0.6));
function gulvfelt(t) {
    const y = kant(t), hoy = mix(1.0, 1.72, klamp((3.85 - bredde(t)) / 1.9)), rute = (x0, x1, j, f, a, u = 1, q = 0) => { const m = 0.1 * q * Math.min(2, x1 - x0); felt(x0 + m, x1 - m, y + j * (hoy + 0.08), y + j * (hoy + 0.08) + hoy, farge(f, F.blekk, 0.85 * q), a, u); };
    const tekst = (s, x, j, a) => { if (a <= 0.02) return; g.save(); g.globalAlpha = klamp(a); const px = hoy > 1.4 ? 76 : 54, b = (s.length * 0.17 * px) / 54, y0 = y + j * (hoy + 0.08); flate([pr(x - b, y0 + 0.08), pr(x + b, y0 + 0.08), pr(x + b, y0 + hoy - 0.08), pr(x - b, y0 + hoy - 0.08)], j === rodRad(t) ? F.mur : F.bla); gulvskrift(s, x, y0 + hoy / 2 + 0.22 * (px / 54), px, '#fff'); g.restore(); };
    if (t < T1.ut + 0.6) { // hvert brød har sin stripe: like lange, og delt som brødet
        const ut = 1 - E(t, T1.ut, 0.4), vekk = E(t, T1.vekk + 0.2, 0.4), nA = t < T1.ka ? 1 : 2, nB = t < T1.kb ? 1 : 4;
        for (let i = 0; i < nA; i++) { const w = L / nA, r = nA > 1 && !i, q = r ? lys(t, 0, [W(4, 'ene')], [W(5, 'ene')], [W(7, 'like')], [W(8, 'halv')], [W(8, 'like', 1)]) : nA < 2 ? lys(t, 0, [W(1, 'store')]) : 0; rute(X0 + i * w, X0 + (i + 1) * w, 0, r ? farge(GRAA, F.mur, E(t, T1.fa, 0.25)) : GRAA, 0.85 * ut * (r || nA < 2 ? 1 : 1 - vekk), E(t, T1.a + 0.2, 0.5), q); }
        for (let i = 0; i < nB; i++) { const w = L / nB, r = nB > 1 && i < 2, q = r ? lys(t, i, [W(3, 'firedeler'), 0.15], [W(4, 'to'), 0.18], [W(5, 'mye'), 0.1], [W(7, 'like') + 0.2, 0.1], [W(8, 'firedeler'), 0.14], [W(8, 'like', 1)]) : nB < 2 ? lys(t, 0, [W(1, 'store')]) : lys(t, i, [W(3, 'fire'), 0.1]) * (t < T1.vekk ? 1 : 0); rute(X0 + i * w, X0 + (i + 1) * w, 1, r ? farge(GRAA, F.bla, E(t, T1.fb + i * 0.15, 0.12)) : GRAA, 0.85 * ut * (r || nB < 2 ? 1 : 1 - vekk), E(t, T1.b + 0.2, 0.5), q); }
        const m = E(t, W(7, 'akkurat') + 0.1, 0.3) * ut * (1 - E(t, S(8) - 0.2, 0.3)); tekst('6 ruter', 8, 0, m); tekst('6 ruter', 8, 1, m);
    }
    if (mellom(t, T2.k2 - 0.2, T2.ut + 0.6)) { // delene på gulvet deles når brødet deles
        const ut = 1 - E(t, T2.ut, 0.4), n = t < T2.k4 ? 2 : 4, bl = E(t, S(14) - 0.1, 0.1), vekk = E(t, T2.vekk, 0.4), rod = E(t, T2.rod, 0.35); for (let i = 0; i < n; i++) { const r = under(i, n, 0.5), w = L / n, q = Math.max(n === 2 && r ? lys(t, 0, [W(10, 'halv')]) : 0, n === 4 ? lys(t, i, [W(11, 'fire'), 0.13], [W(12, 'dobbelt'), 0.12], [W(13, 'dobbelt'), 0.14]) : 0, n === 4 && r ? lys(t, i, [W(11, 'to', 1), 0.16], [W(13, 'dobbelt', 1), 0.16]) : 0); rute(X0 + i * w, X0 + (i + 1) * w, 0, r ? farge(farge(GRAA, F.mur, rod), F.bla, bl) : GRAA, 0.85 * ut * (r ? 1 : 1 - vekk), E(t, T2.k2 - 0.1, 0.4), q); }
        if (t > T2.b - 0.1) { const m = t < T2.k6 ? 2 : 6; for (let i = 0; i < m; i++) { const r = under(i, m, 0.5), w = L / m, q = Math.max(m === 2 ? lys(t, i, [W(14, 'halve'), 0.18]) : lys(t, i, [W(15, 'biter'), 0.09]), m === 6 && r ? lys(t, i, [W(15, 'tre'), 0.15], [W(16, 'halvt')]) : 0); rute(X0 + i * w, X0 + (i + 1) * w, 1, r ? F.mur : GRAA, 0.85 * ut * (r ? 1 : 1 - vekk), E(t, T2.b, 0.35), q); } }
    }
    if (mellom(t, S(17), T3.ut + 0.5)) { // øverst det hun vil ha, under det hun får
        const ut = 1 - E(t, T3.ut, 0.4), a = W(17, 'tredeler') - 0.2; for (let i = 0; i < 3; i++) { const q = Math.max(i < 2 ? lys(t, i, [W(20, 'mindre'), 0.12], [W(20, 'tredeler'), 0.12], [W(25, 'skiver'), 0.1], [W(26, 'like'), 0.1], [W(30, 'tredeler'), 0.1], [W(31, 'stor'), 0.1]) : 0, lys(t, i, [W(22, 'tredel'), 0.2], [W(23, 'fire'), 0.13])); rute(5 + i * 4, 9 + i * 4, 0, farge(GRAA, F.bla, i < 2 ? E(t, a + 0.35 + i * 0.2, 0.3) : 0), 0.85 * ut, E(t, a - 0.2 + i * 0.12, 0.35), q); }
        const n = t < T3.hel ? 12 : 3; for (let i = 0; i < n; i++) { const w = L / n, feil = i < 2 && n === 12 ? E(t, T3.feil + 0.2 + i * 0.15, 0.2) * (1 - E(t, T3.angre, 0.3)) : 0, rod = (i + 1) * w <= 8 ? E(t, n === 12 ? T3.rett + i * 0.07 : 0, 0.2) : 0, k = i % 4, b = Math.floor(i / 4);
            const q = n === 12 ? Math.max(lys(t, i, [W(18, 'tolv'), 0.05], [W(19, 'tolv'), 0.05], [W(24, 'tolv'), 0.05], [W(26, 'samme'), 0.05]), lys(t, k, [W(22, 'fire'), 0.13]), lys(t, b, [W(23, 'nede'), 0.12]), i < 8 ? lys(t, i, [W(24, 'åtte'), 0.05], [W(25, 'åtte', 1), 0.05]) : 0, i < 2 ? lys(t, i, [W(20, 'skiver'), 0.1]) : 0) : Math.max(lys(t, i, [W(30, 'tre'), 0.16], [W(31, 'mindre'), 0.12]), i < 2 ? lys(t, i, [W(30, 'to'), 0.16], [W(30, 'tredeler')], [W(31, 'stor')]) : 0); rute(5 + i * w, 5 + (i + 1) * w, 1, farge(GRAA, F.mur, Math.max(feil, rod)), 0.85 * ut, E(t, T3.a + 0.2 + i * 0.03, 0.3), q); }
        tekst('hun vil ha', 9, 0, E(t, a + 0.8, 0.3) * ut); tekst('hun får', 9, 1, E(t, T3.rett + 0.7, 0.3) * ut);
    }
    if (t > T6.k8) { const vekk = E(t, T6.vekk, 0.4), n = t < T6.k4 ? 1 : t < T6.del ? 4 : 8, b = t > T6.ny - 0.2, tid = [W(40, 'like')], tid2 = [W(40, 'mange')], tid3 = [W(40, 'navn')];
        for (let i = 0; i < n; i++) { const w = L / n, r = n > 1 && under(i, n, 0.75), q = r ? lys(t, i, [W(35, 'firedeler'), 0.14], tid, tid3, [W(39, 'åttedeler')], ...(n === 4 ? [[W(36, 'tre'), 0.12], [W(38, 'hver'), 0.12]] : [[W(38, 'to'), 0.08]])) : 0; rute(5 + i * w, 5 + (i + 1) * w, 0, r ? F.bla : GRAA, 0.85 * (r || n < 4 ? 1 : 1 - vekk), E(t, T6.k8, 0.35), q); }
        const m = b ? 12 : 8; for (let i = 0; i < m; i++) { const w = L / m, sju = !b && i < 7 ? E(t, T6.sju + i * 0.06, 0.2) * (1 - E(t, T6.bort, 0.3)) : 0, seks = b ? +(i < 9) : i < 6 ? E(t, T6.seks + i * 0.09, 0.2) : 0, hele = b ? 0 : puls(t, W(39, 'åtte') - 0.1, 0.9), vis = b ? +(i < 9) : i === 7 ? Math.max(1 - vekk, hele) : i === 6 ? Math.max(1 - E(t, T6.bort, 0.3), hele) : 1, q = b ? lys(t, i, [W(41, 'tallene'), 0.05]) * (i < 9) : Math.max(lys(t, i, [W(35, 'åttedeler'), 0.05], [W(36, 'åtte'), 0.05], [W(39, 'åtte'), 0.03]), i < 6 ? lys(t, i, tid2, tid3, [W(39, 'åttedeler')]) : 0); rute(5 + i * w, 5 + (i + 1) * w, 1, farge(farge(GRAA, F.mur, Math.max(sju, seks)), i === 6 ? F.gull : F.mur, i === 6 ? E(t, T6.for_, 0.2) * (1 - E(t, T6.bort, 0.3)) : 0), 0.85 * vis, E(t, T6.k8 + i * 0.04, 0.3) || +b, q); } }
}

// ---------- Skjermen med serien: tolv episoder ----------
const T5 = { inn: S(32) - 0.1, seks: W(32, 'seks') - 0.2, tolv: S(32) + 0.4, del: W(33, 'halvveis') - 0.15, ut: OPP - 0.45 };
function skjerm(t) {
    const k = inn(t, T5.inn, T5.ut, 0.6); if (k < 0.01) return; const [A, B] = pr(13.45, 7.85); g.save(); g.translate(A, B); g.fillStyle = 'rgba(88,70,48,.18)'; g.beginPath(); g.ellipse(50, 0, 430 * k, 34, 0.05, 0, 7); g.fill(); g.scale(k, k); g.fillStyle = F.blekk; g.beginPath(); g.roundRect(-150, -26, 300, 26, 10); g.fill(); g.fillRect(-26, -80, 52, 60); g.beginPath(); g.roundRect(-440, -620, 880, 550, 26); g.fill();
    g.save(); g.beginPath(); g.roundRect(-420, -600, 840, 396, 12); g.clip(); const ep = klamp(Math.floor((t - T5.seks) / 0.27), -1, 5), H = ['#8fb7c9', '#e9c9a2', '#b7a3cc', '#aebf98', '#e8a48f', '#7f97ab'][Math.max(0, ep)]; g.fillStyle = H; g.fillRect(-420, -600, 840, 396); // en liten sjørøverserie: skipet seiler videre for hver episode
    g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(250 - Math.max(0, ep) * 70, -500, 46, 0, 7); g.fill(); const sx = -330 + (t - T5.inn) * 62, sy = -300 + Math.sin(t * 2.2) * 9; g.save(); g.translate(sx, sy); g.rotate(Math.sin(t * 2.2 + 1) * 0.05); g.fillStyle = F.blekk; g.fillRect(-5, -190, 10, 180); g.beginPath(); g.moveTo(5, -180); g.quadraticCurveTo(100, -100, 5, -40); g.closePath(); g.fillStyle = F.mur; g.fill(); g.fillStyle = '#7a5a3a'; g.beginPath(); g.moveTo(-110, -30); g.lineTo(120, -30); g.lineTo(80, 40); g.lineTo(-80, 40); g.closePath(); g.fill(); g.restore();
    for (const [y, f, v] of [[-270, tint(H, -0.18), 1], [-240, tint(H, -0.3), -1.4]]) { g.fillStyle = f; g.beginPath(); g.moveTo(-430, -190); for (let x = -430; x <= 430; x += 20) g.lineTo(x, y + Math.sin(x * 0.02 + t * 2 * v) * 10); g.lineTo(430, -190); g.closePath(); g.fill(); } g.restore();
    const e = E(t, T5.del, 0.35), W0 = 840; for (let i = 0; i < 12; i++) { const sluk = (i % 6 === 5 ? 5 : 5 * (1 - e)), x = -420 + (i * W0) / 12, w = W0 / 12 - sluk + (e > 0.99 && i % 6 < 5 ? 1 : 0), u = inn(t, T5.tolv + i * 0.03, 1e9, 0.3) || 0.0; g.fillStyle = '#e8e1d2'; g.fillRect(x, -180 + 40 * (1 - Math.min(1, u)), w, 84 * Math.min(1, u)); if (i < 6) { const f = E(t, T5.seks + i * 0.27, 0.2), h = 84 * (1 + 0.2 * puls(t, T5.seks + i * 0.27, 0.3)); g.fillStyle = F.mur; if (f > 0) g.fillRect(x, -138 - (h / 2) * f, w, h * f); } if (e < 0.98) { g.save(); g.globalAlpha = 1 - e; skrift(String(i + 1), x + w / 2, -120, 44, i < 6 && t > T5.seks + i * 0.27 ? '#fff' : F.blekk); g.restore(); } }
    if (e > 0.1) { g.save(); g.globalAlpha = e; skrift('sett', -210, -120, 52, '#fff'); skrift('igjen', 210, -120, 52, F.blekk); g.restore(); } g.restore();
}
const tint = (h, m) => farge(h, '#1f2b3d', -m);

// ---------- Skiltet ----------
const LAPP = (s, x, y, k, f = F.gull) => { if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = f; g.beginPath(); g.roundRect(-50, -34, 100, 68, 34); g.fill(); skrift(s, 0, 18, 52, '#fff'); g.restore(); };
const pop = (t, a, fn, x, y) => { const q = 1 + 0.16 * puls(t, a, 0.4); g.save(); g.translate(x, y); g.scale(q, q); fn(); g.restore(); };
/** Venstre brøk, lappene (alltid ved begge tallene samtidig), tegnet og høyre brøk. */
function regnestykke(t, v, o) {
    const visH = o.h ? (o.ha === undefined ? 1 : inn(t, o.ha)) : 0, vx = o.h ? (o.op ? (v[1].length > 1 ? -182 : -205) : -140) : 0, hx = o.op ? 185 : 140, px = 146;
    pop(t, o.pv ?? -9, () => brok(0, -8, ...v, px), vx, 0); if (o.op) { const k = inn(t, o.oa); LAPP(o.op, vx + 125, -66, k * (1 + 0.3 * puls(t, o.pl ?? -9, 0.5))); LAPP(o.op, vx + 125, 88, k * (1 + 0.3 * puls(t, o.pl ?? -9, 0.5))); }
    if (visH > 0.01) { pop(t, o.pt ?? -9, () => { skrift('=', 0, 34, 104, F.blekk); if (o.ulik) { g.strokeStyle = F.mur; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, 44); g.lineTo(20, -38); g.stroke(); } }, o.op ? (v[1].length > 1 ? 46 : 22) : 0, 0); g.save(); g.translate(hx, 0); g.scale(visH, visH); const T = o.ta !== undefined && t < o.ta ? '?' : o.h[0], N = o.na !== undefined && t < o.na ? '?' : o.h[1], qT = 1 + 0.35 * puls(t, o.ta ?? -9, 0.4), qN = 1 + 0.35 * puls(t, o.na ?? -9, 0.4); brok(0, -8, '', '', px, { us: 1 }); g.save(); g.translate(0, -85); g.scale(qT, qT); brok(0, 77, T, '', px, { us: 0 }); g.restore(); g.save(); g.translate(0, 75); g.scale(qN, qN); brok(0, -83, '', N, px, { us: 0 }); g.restore(); g.restore(); }
}
const SK = [ // [når skiltet snur, hva det viser]
    [-9, () => { skrift('Åpner', 0, -20, 100, F.blekk); skrift('i morgen', 0, 80, 84, F.mur); }],
    [W(0, 'åpnet') - 0.1, () => { skrift('Selmas brød', 0, -20, 92, F.blekk); skrift('Åpent!', 0, 86, 96, F.mur); }],
    [S(8) - 0.5, (t) => regnestykke(t, ['1', '2'], { h: ['2', '4'], ha: W(8, 'firedeler') - 0.2, pv: W(8, 'halv') - 0.1, pt: W(8, 'like', 1) - 0.1 })],
    [W(10, 'ene') - 0.2, (t) => regnestykke(t, ['1', '2'], { pv: W(10, 'halv') - 0.1 })],
    [W(11, 'to', 1) - 0.3, (t) => regnestykke(t, ['2', '4'], {})],
    [S(13) - 0.1, (t) => regnestykke(t, ['1', '2'], { op: '· 2', oa: W(13, 'dobbelt') - 0.05, pl: W(13, 'dobbelt', 1), h: ['2', '4'] })],
    [W(14, 'hver') - 0.2, (t) => regnestykke(t, ['1', '2'], { op: '· 3', oa: W(14, 'tre') - 0.1, h: ['3', '6'], ta: W(15, 'tre') - 0.05, na: W(15, 'tre') - 0.05, pt: W(16, 'halvt') - 0.1 })],
    [W(17, 'to') - 0.2, (t) => regnestykke(t, ['2', '3'], { pv: W(17, 'tredeler') })],
    [W(18, 'hvor') - 0.3, (t) => regnestykke(t, ['2', '3'], { h: ['8', '12'], ta: W(24, 'åtte') - 0.1, op: '· 4', oa: W(23, 'fire') - 0.1, pl: t < S(26) ? W(23, 'både') : W(26, 'samme') - 0.1, pt: t < S(26) ? -9 : W(26, 'like') - 0.1 })],
    [W(28, 'andre') - 0.2, (t) => regnestykke(t, ['8', '12'], { op: ': 4', oa: S(30) - 0.35, pl: W(30, 'fire'), h: ['2', '3'], ha: S(30) - 0.2, ta: W(30, 'to') - 0.05, na: W(30, 'tre') - 0.05, pt: W(31, 'like') - 0.1 })],
    [W(32, 'seks') - 0.3, (t) => regnestykke(t, ['6', '12'], { op: ': 6', oa: W(33, 'begge') - 0.1, h: ['1', '2'], ha: W(33, 'seks') - 0.2, ta: W(33, 'halvveis') - 0.1, na: W(33, 'halvveis') - 0.1 })],
    [S(34) - 0.4, () => { skrift('Din tur!', 0, 36, 130, F.mur); }],
    [W(35, 'åttedeler') - 0.3, (t) => regnestykke(t, ['3', '4'], { h: ['?', '8'], pv: W(35, 'firedeler'), pt: W(35, 'like') })],
    [W(37, 'til') - 0.2, (t) => regnestykke(t, ['3', '4'], { op: '+ 4', oa: W(37, 'fire') - 0.1, ulik: 1, h: ['7', '8'], pt: W(37, 'for') - 0.1 })],
    [S(38) + 0.1, (t) => regnestykke(t, ['3', '4'], { op: '· 2', oa: W(38, 'to') - 0.1, pl: W(39, 'to'), h: ['6', '8'], ta: W(39, 'seks') - 0.1, na: W(39, 'åtte') - 0.1, pt: W(39, 'svaret') })],
    [W(41, 'bare') - 0.3, (t) => { brok(-200, -6, '3', '4', 118); skrift('=', -108, 26, 84, F.blekk); brok(-10, -6, '6', '8', 118); skrift('=', 82, 26, 84, F.blekk); brok(196, -6, '9', '12', 118); }],
];
function skiltet(t) {
    const k = Math.max(1 - E(t, S(2) - 0.4, 0.3), inn(t, S(8) - 0.5)); if (k <= 0.01) return; let i = 0; while (i < SK.length - 1 && t >= SK[i + 1][0]) i++;
    let snu = 1; const d1 = t - SK[i][0], d2 = i < SK.length - 1 ? SK[i + 1][0] - t : 9; if (d1 < 0.17) snu = Math.sin((d1 / 0.17) * Math.PI * 0.5); if (d2 < 0.17) snu = Math.min(snu, Math.sin((d2 / 0.17) * Math.PI * 0.5));
    tavle(2.0, 8.3, 600, 360, 110, () => SK[i][1](t), { k, snu: Math.max(0.04, snu) });
    const [A, B] = pr(2.0, 8.3); for (const [s, a, b] of [['utvide', W(27, 'utvide') - 0.15, W(28, 'andre') - 0.3], ['forkorte', W(31, 'forkorte') - 0.15, S(32) - 0.1]]) { const q = inn(t, a, b); if (q > 0.01) { g.save(); g.translate(A, B - 62); g.scale(q, q); g.fillStyle = F.gull; g.beginPath(); g.roundRect(-165, -50, 330, 100, 20); g.fill(); skrift(s, 0, 22, 70, '#fff'); g.restore(); } }
}
const lite = (t, x, y, a, b, f, k) => tavle(x, y, 150, 186, 44, () => brok(0, -2, a, b, b.length > 1 ? 74 : 82, { ft: f, fn: f, fs: f }), { k });
const smaaskilt = (t) => { lite(t, 3.55, 7.7, '1', '2', F.mur, inn(t, T1.fa, S(8) - 0.75)); lite(t, 3.3, 9.6, '2', '12', F.mur, inn(t, T3.feil, T3.angre)); };
const smaaskiltB = (t) => { lite(t, 3.3, 10.75, '2', '4', F.bla, inn(t, T1.fb + 0.2, S(8) - 0.75)); lite(t, 3.3, 10.75, '7', '8', F.mur, inn(t, T6.sju, S(38) - 0.1)); };

// ---------- Folk ----------
const fart = (T, t) => (spor(t + 0.04, T).x - spor(t - 0.04, T).x) / 0.08, HV = { hh: [40, -133], vh: [-40, -133], hf: [0, 0], vf: [0, 0], len: 0, hode: 0, blikk: [0, 0], smil: 1, bryn: 0, stor: 0, lukket: 0, hopp: 0, huk: 0 }, JUBEL = { hh: [82, -372], vh: [-82, -372], smil: 3, stor: 0.6 };
const blunk = (t, i) => ((t * 0.37 + i * 0.41) % 1 < 0.035 ? 1 : 0), TENK = { ...HV, hh: [40, -254], hode: 0.1, bryn: 4, blikk: [-3, 6] }, SER = { ...HV, blikk: [2, 6] }, SKILTBLIKK = { ...HV, blikk: [-7, -1], hode: -0.06, smil: 1.5 };
const kutter = (a) => [[a - 0.3, { ...HV, hh: [80, -330], blikk: [3, 5] }, 0.2], [a - 0.05, { hh: [96, -152], len: 0.08 }, 0.1], [a + 0.3, { ...SER, smil: 2 }, 0.3]];
const HOPP = [[W(7, 'akkurat'), 50], [W(12, 'dobbelt'), 40], [W(16, 'tre'), 40], [W(16, 'halvt'), 60], [W(25, 'åtte'), 70], [W(33, 'halvveis'), 60], [W(36, 'sju', 1), 46], [W(38, 'gange'), 60], [W(40, 'like'), 40]];
const SP = [[0, { ...HV, hh: [84, -250], vh: [-84, -250], smil: 2 }], [W(0, 'åpnet') - 0.1, { ...HV, vh: [-96, -300], blikk: [-6, 0], smil: 3 }, 0.3], [T1.a - 0.2, { ...HV, smil: 2, blikk: [4, 5] }, 0.3], [S(2) - 0.1, { hh: [84, -230], vh: [-60, -180] }, 0.3], ...kutter(T1.ka), [W(2, 'ett'), { hh: [92, -210], vh: [-70, -210], blikk: [6, 1], smil: 3 }, 0.3], ...kutter(T1.kb), [W(3, 'firedeler') - 0.1, { ...HV, hh: [92, -200], blikk: [6, 2], smil: 3 }, 0.3],
    [S(4), { ...HV, blikk: [7, 0], smil: 0, bryn: 4 }, 0.4], [S(5) - 0.1, { hh: [30, -250], vh: [-40, -160], stor: 0.8, smil: -1, bryn: 6, blikk: [-2, 6] }, 0.3], [W(5, 'mye') - 0.2, { hode: 0.12, blikk: [5, 5] }, 0.3], [S(6), { ...HV, blikk: [7, 2] }, 0.4], [W(7, 'akkurat') - 0.1, JUBEL, 0.25], [W(7, 'hvordan') - 0.1, { ...HV, hh: [84, -230], vh: [-84, -230], hode: 0.1, bryn: 4 }, 0.3], [S(8), SKILTBLIKK, 0.4], [S(9), { ...HV, blikk: [7, 2] }, 0.4], [T2.rod - 0.1, { hh: [90, -160], blikk: [3, 6], smil: 2 }, 0.3], [T2.k4 - 0.2, { ...HV, stor: 0.6, blikk: [5, 5] }, 0.3],
    [S(12) - 0.1, JUBEL, 0.25], [W(12, 'men') - 0.1, { ...HV, hh: [84, -220], vh: [-84, -220], hode: 0.1, stor: 0.6 }, 0.3], [S(13), SKILTBLIKK, 0.4], [W(13, 'dobbelt', 1), { ...SER, smil: 2 }, 0.4], [S(14) - 0.1, { ...TENK, smil: 2 }, 0.3], [W(14, 'tre') - 0.2, { ...HV, hh: [90, -190], blikk: [3, 6] }, 0.3], [S(15), { ...SER, stor: 0.6 }, 0.3], [S(16) - 0.1, { ...HV, hh: [92, -220], smil: 3 }, 0.3], [W(16, 'halvt') - 0.15, JUBEL, 0.25], [S(17) - 0.2, { ...HV, blikk: [7, 0] }, 0.4], [S(18), SER, 0.4],
    [W(18, 'hvor'), { ...TENK, blikk: [-6, -1] }, 0.4], [S(19) - 0.1, { ...HV, vh: [-96, -290], blikk: [-6, 0], smil: 2 }, 0.3], [W(19, 'to') - 0.1, { ...HV, hh: [90, -160], blikk: [2, 6], smil: 3 }, 0.3], [S(20), { ...SER, smil: 0, stor: 0.5, bryn: 3 }, 0.4], [S(21) - 0.1, { hh: [34, -340], vh: [-34, -340], smil: -1, stor: 1, bryn: 6, blikk: [0, 0] }, 0.25], [W(21, 'nederst') - 0.2, { ...HV, vh: [-98, -200], blikk: [-7, 2], bryn: 4 }, 0.3], [S(22), SER, 0.4], [S(23), SKILTBLIKK, 0.4], [S(25) - 0.1, JUBEL, 0.25], [W(25, 'da'), { ...HV, hh: [90, -170], blikk: [4, 5], smil: 3 }, 0.3],
    [S(26), SKILTBLIKK, 0.4], [S(28) - 0.1, { ...TENK, blikk: [0, 0], smil: 2 }, 0.3], [W(28, 'andre') - 0.1, { ...HV, vh: [-100, -240], blikk: [-6, 1], smil: 2 }, 0.3], [S(29), SER, 0.4], [S(30), SKILTBLIKK, 0.4], [S(32), { ...HV, blikk: [7, 1], smil: 2 }, 0.4], [S(33) - 0.1, { ...HV, vh: [-96, -290], blikk: [-6, 0], smil: 2 }, 0.3], [W(33, 'halvveis') - 0.15, JUBEL, 0.25], [S(34), { ...HV, hh: [94, -240], blikk: [0, 0], smil: 2 }, 0.4], [S(35), SER, 0.4], [X(35) + 0.3, TENK, 0.4], [X(35) + 2.4, { hode: -0.08, blikk: [3, 6] }, 0.4],
    [S(36) - 0.1, { ...TENK, blikk: [-5, -4], hode: -0.06 }, 0.3], [W(36, 'og'), { hh: [40, -300], blikk: [4, -5] }, 0.3], [T6.sju - 0.1, { ...JUBEL }, 0.25], [S(37), { ...SKILTBLIKK, smil: 0 }, 0.4], [T6.for_, { ...HV, stor: 1, smil: -1, bryn: 5, blikk: [5, 6] }, 0.3], [S(38) - 0.1, { hh: [34, -330], vh: [-40, -133], stor: 1, smil: 1 }, 0.25], [W(38, 'gange') - 0.1, JUBEL, 0.25], [W(38, 'hver') - 0.1, { ...HV, hh: [90, -170], blikk: [3, 6], smil: 2 }, 0.3], [S(39), SKILTBLIKK, 0.4], [W(39, 'svaret'), { ...SER, smil: 3 }, 0.4], [S(40) - 0.1, { ...HV, hh: [92, -260], vh: [-92, -260], smil: 3, blikk: [2, 3] }, 0.3], [S(41), { ...SER, smil: 2 }, 0.4], [W(41, 'tallene'), { ...SKILTBLIKK, smil: 3 }, 0.4], [X(41) + 0.2, { ...JUBEL }, 0.3], [X(41) + 1.4, { ...HV, smil: 3 }, 0.4]];
const knivTid = [[S(2), T1.ka + 0.6], [T1.kb - 0.5, T1.kb + 0.6]];
const kniv2D = ([a, b], len = 0) => { g.save(); g.translate(a, b); g.rotate(-0.5 + len * 6); g.fillStyle = F.blekk; g.fillRect(-7, -34, 14, 48); g.fillStyle = '#dfe5ea'; g.beginPath(); g.moveTo(-10, -34); g.lineTo(-10, -128); g.quadraticCurveTo(14, -118, 14, -34); g.fill(); g.restore(); };
function selma(t) {
    const q = spor(t, SP); let hopp = 0; for (const [a, h] of HOPP) hopp += h * puls(t, a - 0.05, 0.42); const k = knivTid.some(([a, b]) => mellom(t, a, b));
    folk(SELMA, { ...q, x: 5.6, y: 6.5, hopp, munn: munn(t), lukket: blunk(t, 0), ih: k ? (p) => kniv2D(p, q.len) : undefined });
}
const VX = [[[0, { x: 21.5 }], [W(1, 'to') - 0.9, { x: 10.8 }, 1.4], [X(16) + 0.2, { x: 24 }, 1.8]], [[0, { x: 23.5 }], [W(1, 'to') - 0.7, { x: 14.4 }, 1.4], [X(16) + 0.1, { x: 26 }, 1.8]], [[0, { x: 24 }], [S(17) - 0.2, { x: 13.4 }, 1.5], [X(31) + 0.1, { x: 25 }, 1.8]]];
const VP = [
    [[0, { ...HV, blikk: [-5, 3], smil: 2 }], [W(2, 'halv'), { hh: [70, -200], smil: 3 }, 0.3], [S(3) + 0.6, { ...HV, blikk: [2, 5] }, 0.4], [W(4, 'sur') - 0.25, { hh: [-22, -196], vh: [22, -190], smil: -3, bryn: -8, blikk: [6, 3], hode: 0.06 }, 0.3], [W(6, 'siden'), { bryn: 0, smil: 0, blikk: [-3, 6], stor: 0.5 }, 0.4], [W(7, 'akkurat'), { ...HV, stor: 0.8, smil: 1, blikk: [-3, 6] }, 0.3], [S(8), { ...HV, blikk: [-7, 0], smil: 2 }, 0.4], [S(9), { ...HV, blikk: [-3, 5] }, 0.4], [W(16, 'halvt') - 0.1, JUBEL, 0.25], [X(16), HV, 0.3]],
    [[0, { ...HV, blikk: [-5, 3], smil: 2 }], [W(3, 'firedeler') - 0.1, { hh: [70, -200], smil: 3 }, 0.3], [S(4), { ...HV, smil: 2, blikk: [-6, 1] }, 0.3], [W(4, 'fikk'), { hh: [84, -230], vh: [-84, -230], smil: 0, bryn: 4 }, 0.3], [S(6), { ...HV, blikk: [-4, 6] }, 0.4], [W(7, 'akkurat'), { stor: 0.8, smil: 2 }, 0.3], [S(9), { ...HV, blikk: [-4, 5] }, 0.4], [W(16, 'halvt'), JUBEL, 0.25], [X(16), HV, 0.3]],
    [[0, { ...HV, blikk: [-5, 3], smil: 2 }], [W(17, 'to') - 0.1, { hh: [80, -260] }, 0.3], [S(18), { ...HV, blikk: [-4, 5], smil: 2 }, 0.4], [S(20) - 0.1, { hh: [80, -200], vh: [-80, -200], smil: -2, stor: 0.8, bryn: 6, blikk: [-5, 6] }, 0.3], [S(21), { hh: [-22, -196], vh: [22, -190], smil: -1, bryn: 0, stor: 0 }, 0.4], [S(22), { ...HV, blikk: [-5, 5] }, 0.4], [W(25, 'åtte') + 0.1, JUBEL, 0.25], [S(26), { ...HV, blikk: [-6, 2], smil: 2 }, 0.4]]];
const venn = (t, i) => { const p = spor(t, VX[i]); if (p.x > 21.2) return; folk(VENNER[i], { ...spor(t, VP[i]), ...gang(p.x, fart(VX[i], t)), x: p.x, y: 6.5, hopp: 44 * (i < 2 ? puls(t, W(16, 'halvt') + i * 0.1, 0.45) : puls(t, W(25, 'åtte') + 0.1, 0.45) + puls(t, W(25, 'åtte', 1), 0.45)), lukket: blunk(t, i + 1) }); };
// Gjert står til høyre når han kutter, og ved skiltet når det regnes
const GX = [[0, { x: 24, y: 7.2 }], [W(6, 'gjert') - 0.9, { x: 18.1 }, 1.3], [X(16) + 0.2, { x: 24 }, 1.6], [X(16) + 2.0, { x: -2.5, y: 11.75 }, 0.02], [S(17) + 1.6, { x: 0.12 }, 1.4]];
const maler = (a) => [[a - 0.25, { ...HV, hh: [120, -230], blikk: [7, -1] }, 0.25], [a + 0.25, { hh: [112, -190] }, 0.25], [a + 0.7, { ...HV, blikk: [6, 1] }, 0.35]], hugg = (a) => [[a - 0.35, { ...HV, vh: [-86, -320], blikk: [-6, 4] }, 0.25], [a - 0.04, { vh: [-100, -150] }, 0.1], [a + 0.3, { ...HV, blikk: [-6, 3] }, 0.35]];
const GP = [[0, { ...HV, blikk: [-5, 3] }], [W(6, 'legger') - 0.2, { hh: [-60, -200], vh: [-104, -200] }, 0.3], [T1.tett, { hh: [-50, -150], vh: [-104, -150] }, 0.3], [S(7), { ...HV, blikk: [-6, 1] }, 0.4], [W(9, 'skjer'), { vh: [-86, -320] }, 0.4], ...hugg(T2.k2), ...hugg(T2.k4), [W(13, 'alt') - 0.1, { vh: [-104, -230] }, 0.3], [S(14), { ...HV, blikk: [-6, 1] }, 0.4], ...hugg(T2.k6), [S(16), { ...HV, blikk: [-6, 1] }, 0.4], ...maler(W(18, 'hvor')), [S(20), { ...HV, blikk: [7, 1], hode: 0.08 }, 0.4], [T3.bunke - 0.1, { hh: [110, -200] }, 0.3], ...maler(W(23, 'fire')), ...maler(W(24, 'åtte')), [W(26, 'samme') - 0.2, { hh: [124, -250], blikk: [7, -1] }, 0.3], [W(27, 'utvide'), { hh: [110, -150] }, 0.3], [S(28), { ...HV, blikk: [7, 0] }, 0.4], [T3.samle - 0.1, { hh: [110, -240], vh: [-60, -240] }, 0.3], [T3.hel - 0.1, { hh: [60, -180], vh: [-30, -180] }, 0.3], ...maler(S(30) + 0.1), ...maler(W(30, 'tre')), [W(31, 'forkorte'), { hh: [110, -150] }, 0.3], [S(32), { ...HV, blikk: [7, 1] }, 0.4], ...maler(W(33, 'begge')), [W(34, 'din') - 0.1, { hh: [100, -250], blikk: [0, 0] }, 0.3], ...maler(W(35, 'åttedeler')), [S(36), { ...HV, blikk: [7, 1] }, 0.4], [T6.sju + 0.2, { hode: 0.1, bryn: 5 }, 0.3], ...maler(W(37, 'fire')), ...maler(W(38, 'to')), ...maler(W(39, 'åtte')), [S(40), { ...HV, blikk: [7, 1] }, 0.4], ...maler(W(41, 'bare')), [X(41) + 0.2, { ...HV, hh: [70, -330] }, 0.3]];
const pensel = ([a, b]) => { g.save(); g.translate(a, b); g.rotate(0.9); g.fillStyle = '#b98a55'; g.fillRect(-4, -44, 8, 56); g.fillStyle = F.mur; g.beginPath(); g.roundRect(-9, -66, 18, 26, 6); g.fill(); g.restore(); };
const gjert = (t) => { const p = spor(t, GX); if (p.x > 21.6 || p.x < -2) return; const inne = klamp((p.x + 2) / 1.2), k = mellom(t, S(9), S(16)); folk(GJERT, { ...spor(t, GP), ...gang(p.x, fart(GX, t)), x: p.x, y: p.y, a: p.y > 9 ? inne : 1, lukket: blunk(t, 5), iv: k ? (q) => kniv2D(q) : undefined, ih: p.y > 9 ? pensel : undefined }); };

export async function start() {
    const f = new FontFace('Outfit', 'url(/stiler/fonter/outfit.woff2)', { weight: '100 900' }); await f.load(); document.fonts.add(f);
    by = document.createElement('canvas'); by.width = BY.w * BY.k; by.height = BY.h * BY.k; const q = by.getContext('2d', { willReadFrequently: true }); q.setTransform(BY.k, 0, 0, BY.k, -BY.x * BY.k, -BY.y * BY.k); sett(q); byen();
    bak = document.createElement('canvas'); bak.width = 1920; bak.height = 1080; const k = bak.getContext('2d', { willReadFrequently: true }), G = k.createRadialGradient(820, 380, 80, 960, 540, 1250); G.addColorStop(0, '#fbf4e6'); G.addColorStop(0.55, '#efe2cb'); G.addColorStop(1, '#d8c3a2'); k.fillStyle = G; k.fillRect(0, 0, 1920, 1080);
}
export function tegn(t) {
    sett(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(bak, 0, 0); const [x, y, z] = kam(t); g.setTransform(z, 0, 0, z, 960 - x * z, 540 - y * z); g.imageSmoothingQuality = 'high'; g.drawImage(by, BY.x, BY.y, BY.w, BY.h); byliv(t); gulvfelt(t);
    skiltet(t); selma(t); for (let i = 0; i < 3; i++) venn(t, i); if (spor(t, GX).y < 9) gjert(t); smaaskilt(t); disk(t); del1(t); del2(t); del3(t); del6(t); skjerm(t); if (spor(t, GX).y >= 9) gjert(t); smaaskiltB(t);
    g.setTransform(1, 0, 0, 1, 0, 0); return lerret;
}
