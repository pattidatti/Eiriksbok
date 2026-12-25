// Folk og guder i vikingtidsdrakt, satt sammen av deler. 100 enheter = 1 enhet i boka. (0,0) er mellom føttene.
import { PAL as P, tilfeldig, gruppe, flate, strek, sirkel, ellipse, klippet, tykk, aarer, bord, rettbord, lokk, lokker, langs } from '../../motor/papirtegning.js';
const f = (x) => Math.round(x * 10) / 10;
export const HAAR = { rod: ['#a23a20', '#c4562d', '#d8713a'], gra: ['#8f9391', '#b9bab2', '#dedbd0'], blond: ['#b9822f', '#dca749', '#efc875'], brun: ['#4d2f1d', '#6a4329', '#855737'], hvit: ['#c9c6ba', '#e4e0d3', '#f7f2e6'], svart: ['#2a2322', '#3d3431', '#54463f'] };

/** Knyttneve rundt et skaft. Skaftet går langs lokal y. side = 1: håndbaken mot høyre. */
export function neve(x, y, rot, s = 1, hud = P.hud, side = 1) {
    let g = flate('M-6 -25C18 -30 36 -20 37 0C38 20 20 29 -4 26Z', hud, 3.5); for (let i = 0; i < 4; i++) g += `<rect x="-21" y="${-27 + i * 13.4}" width="36" height="14.5" rx="7.2" fill="${hud}" stroke="${P.blekk}" stroke-width="3"/>`;
    g += flate('M20 -22C10 -34 -6 -40 -17 -36C-22 -30 -14 -24 -4 -24C4 -20 12 -14 20 -22Z', hud, 3); return gruppe(g, { x, y, rot, sx: s * side, sy: s });
}
/** Åpen hånd sett fra siden, peker langs lokal x. */
export function hand(x, y, rot, s = 1, hud = P.hud, side = 1) { return gruppe(flate('M-8 -17C10 -20 22 -20 32 -17L60 -14C66 -13 66 -5 60 -4L66 -3C72 -1 71 7 65 7L61 8C65 11 62 18 56 17L34 18C20 22 4 20 -8 16Z', hud, 3) + flate('M8 -14C16 -30 30 -36 40 -33C44 -28 34 -22 28 -12Z', hud, 3) + strek('M40 -5L60 -4M40 7L61 8', P.blekk, 2), { x, y, rot, sx: s, sy: s * side }); }
/** Arm: skulder, albue, hånd. Ermet får borde ved håndleddet. */
export function arm(S, A, H, { b0 = 38, b1 = 25, farge = P.rust, bordtype = 'rute', b = {}, h = 24, folder = 'rgba(40,15,8,.35)' } = {}) {
    const k = [S, A, H], br = (u) => b0 + (b1 - b0) * u + 5 * Math.sin(u * Math.PI * 1.2); let s = sirkel(S[0], S[1], b0, farge, 8) + tykk(k, br, farge, 4) + sirkel(S[0], S[1], b0 - 1, farge); s += aarer(k, br, 3, folder, 2.2, 30, 0.1, 0.66);
    const p = langs(k, 40), a = p[36], w = br(0.9) - 1; s += rettbord(a[0] + Math.sin(a[2]) * w, a[1] - Math.cos(a[2]) * w, a[0] - Math.sin(a[2]) * w, a[1] + Math.cos(a[2]) * w, h, bordtype, b); return s;
}
export function splint(x, y, r = 11) { return sirkel(x, y, r, '#b98a3a', 3) + sirkel(x - r * 0.2, y - r * 0.25, r * 0.55, '#e8c777') + strek(`M${x - r * 0.5} ${y + r * 0.35}L${x + r * 0.5} ${y - r * 0.35}`, '#6e4a18', 2.2); }

/** Hode forfra. Sentrum er mellom øynene, bredde ca 96. */
export function hode({ har = 'brun', skjegg = 1, bart = 1, oye = P.bla, lukket = 0, brynvink = 0, hud = P.hud, blikk = 0, hatt = '', kvinne = 0, flette = 0, langt = 1, gammel = 0, smil = 0, frø = 1, skjeggLengde = 1, skjeggBredde = 1 } = {}) {
    const H = HAAR[har], r = tilfeldig(frø * 31 + 5), st = 'rgba(35,15,8,.5)'; let s = '';
    // hår bak
    if (langt) { const L = []; for (let i = 0; i < 5; i++) for (const m of [-1, 1]) L.push([m * (42 - i * 2), -34 + i * 5, m * (66 - i * 9 + r(-3, 3)), (kvinne ? 130 : 92) * langt - i * 6 + r(-6, 6), 20, m * (0.12 + 0.03 * i)]); s += lokker(L, [H[0], H[0], H[1], H[1]], st); }
    // ører, ansikt
    s += ellipse(-50, 6, 9, 15, hud, 3.5, -8) + ellipse(50, 6, 9, 15, hud, 3.5, 8);
    const kj = kvinne ? 'M-47 -36C-52 8 -38 44 -14 60C-6 65 6 65 14 60C38 44 52 8 47 -36C40 -74 -40 -74 -47 -36Z' : 'M-49 -36C-53 10 -44 46 -20 64C-8 71 8 71 20 64C44 46 53 10 49 -36C42 -76 -42 -76 -49 -36Z';
    s += klippet(kj, hud, `<path d="M16 -80C30 -30 26 20 6 80H70V-80Z" fill="${P.hudskygge}" opacity=".38"/>` + ellipse(-30, 24, 13, 9, '#d9694a').replace('/>', ' opacity=".32"/>') + ellipse(30, 24, 13, 9, '#d9694a').replace('/>', ' opacity=".32"/>') + `<path d="M-50 -38C-20 -26 20 -26 50 -38V-80H-50Z" fill="${P.hudskygge}" opacity=".35"/>`, 4);
    // øyne
    for (const m of [-1, 1]) {
        if (lukket === m) { s += strek(`M${m * 33} 0Q${m * 21} 9 ${m * 9} 1`, P.blekk, 4.5) + strek(`M${m * 27} -24L${m * 17} 20M${m * 21} -24L${m * 12} 16`, '#a35a42', 3); }
        else s += `<path d="M${m * 34} 1Q${m * 22} -13 ${m * 8} 1Q${m * 21} 9 ${m * 34} 1Z" fill="#fffaf0"/>` + sirkel(m * 21 + blikk, -1.5, 6.8, oye) + sirkel(m * 21 + blikk, -1.5, 3.2, '#17110f') + sirkel(m * 21 + blikk - 2.4, -4, 1.8, '#fff') + strek(`M${m * 36} 2Q${m * 22} -15 ${m * 7} 1`, P.blekk, 4.6) + strek(`M${m * 31} 6Q${m * 21} 11 ${m * 12} 6`, 'rgba(60,25,15,.55)', 2);
        const bv = -brynvink * m; s += gruppe(flate(kvinne ? 'M-17 1Q-2 -9 18 0Q0 -4 -17 1Z' : 'M-19 4C-12 -9 6 -12 20 -3C12 -1 6 2 -4 3C-10 5 -15 7 -19 4Z', kvinne ? H[0] : H[0], 2), { x: m * 22, y: -20 + Math.max(0, brynvink) * 0.38, rot: bv, sx: -m, sy: 1 + Math.max(0, brynvink) * 0.02 });
        if (gammel) s += strek(`M${m * 38} 10Q${m * 30} 16 ${m * 22} 17M${m * 42} -4L${m * 47} -8M${m * 42} 0L${m * 48} 0`, 'rgba(110,50,30,.55)', 2);
    }
    if (gammel) s += strek('M-22 -42Q0 -36 22 -42M-16 -51Q0 -46 16 -51', 'rgba(110,50,30,.5)', 2.4);
    // nese og munn
    s += kvinne ? strek('M-4 -10C-6 6 -11 15 -7 19Q0 24 8 19', P.blekk, 3) : flate('M-7 -12C-8 4 -17 15 -13 22C-8 28 9 28 14 22C17 15 8 4 7 -12', hud, 0) + strek('M-6 -12C-7 4 -17 14 -13 21C-9 27 -5 23 0 26C5 23 10 27 14 21', P.blekk, 3.2) + `<path d="M3 -10C5 4 14 15 13 20C9 25 5 22 1 25Z" fill="${P.hudskygge}" opacity=".7"/>`;
    if (kvinne) s += flate('M-13 36Q-5 31 0 34Q5 31 13 36Q0 46 -13 36Z', '#b9503c', 2) + strek(`M-15 ${36 - smil * 2}Q0 ${39 + smil * 3} 15 ${36 - smil * 2}`, P.blekk, 2.4);
    if (skjegg) {
        const L = [], q = skjeggLengde, b = skjeggBredde; for (let i = 0; i < 6; i++) for (const m of [-1, 1]) { const u = i / 5; L.push([m * (47 - u * 30), 22 + u * 28, m * (58 - u * 50) * b + r(-3, 3), (92 + u * 82) * q + r(-6, 6), 15 + u * 5, m * (0.16 - u * 0.05)]); }
        s += lokker(L, [H[0], H[0], H[1], H[0], H[1], H[1], H[2], H[1]], st); s += lokk(0, 50, r(-4, 4), 186 * q, 19, 0.05, H[2], st);
        s += flate('M-13 40Q0 34 13 40Q0 52 -13 40Z', '#7b2f22', 2.5);
    } else if (!kvinne) s += strek(`M-15 ${42 - smil * 3}Q0 ${44 + smil * 5} 15 ${42 - smil * 3}`, P.blekk, 3.4);
    if (bart) for (const m of [-1, 1]) s += lokk(m * 1, 29, m * 50, 62, 12, m * -0.34, H[1], st);
    // hår foran
    if (!hatt) {
        s += flate('M-53 -10C-66 -62 -44 -96 0 -97C44 -96 66 -62 53 -10C48 -30 40 -44 22 -56Q0 -66 -22 -56C-40 -44 -48 -30 -53 -10Z', H[0], 4);
        const L = []; for (let i = 0; i < 4; i++) for (const m of [-1, 1]) L.push([m * (2 + i * 1), -92 + i * 7, m * (60 - i * 7), 14 - i * 17, 17 - i * 1.5, m * -0.36]); s += L.map(([a, b, c, d, e, g], i) => lokk(a, b, c, d, e, g, H[1 + ((i >> 1) % 2)], st)).join('');
    }
    if (flette) for (const m of [-1, 1]) for (let i = 0; i < 8 * flette; i++) s += flate(`M-13 -4C-15 8 -6 20 4 20C14 14 15 2 12 -6Z`, i % 2 ? H[1] : H[2], 2.6).replace('/>', ` transform="translate(${m * 56 + (i % 2 ? 4 : -4)} ${34 + i * 15}) scale(${i % 2 ? 1 : -1} 1)"/>`);
    return s + hatt;
}
/** Sko og leggviklinger (vikingtiden: skinnsko og ullbånd rundt leggen). */
export function bein(x, topp, { b = 27, bukse = P.brun, vikle = P.sand, sko = P.morkbrun, m = 1 } = {}) {
    let s = flate(`M${x - b} ${topp}L${x - b * 0.8} -18H${x + b * 0.8}L${x + b} ${topp}Z`, bukse, 4); const kn = -98, id = klippet(`M${x - b * 0.9} ${kn}L${x - b * 0.78} -16H${x + b * 0.78}L${x + b * 0.9} ${kn}Z`, vikle, Array.from({ length: 7 }, (_, i) => strek(`M${x - 40} ${kn + 4 + i * 14}L${x + 40} ${kn - 8 + i * 14 + 14}`, 'rgba(60,35,20,.75)', 3)).join(''), 3.5);
    return s + id + flate(`M${x - 24 * m} -20C${x - 30 * m} -6 ${x - 28 * m} 0 ${x - 20 * m} 0H${x + 38 * m}C${x + 46 * m} -2 ${x + 42 * m} -14 ${x + 20 * m} -24Z`, sko, 4) + strek(`M${x - 24 * m} -7H${x + 40 * m}`, 'rgba(255,220,160,.35)', 2.4) + strek(`M${x - 22 * m} -17Q${x} -10 ${x + 18 * m} -20`, P.sand, 3);
}
/** Kjortel til knærne, med folder, border og belte. */
export function kjortel({ sk = 100, midje = 74, fald = 122, topp = -455, bunn = -178, farge = P.rust, mork = P.morkrust, bordtype = 'rute', b = {}, hb = 30, belte = P.morkbrun, beltey = -318, spenne = 1, hals = 1, mage = 0 } = {}) {
    const d = `M-34 ${topp - 12}C-60 ${topp - 10} ${-sk} ${topp - 4} ${-sk - 4} ${topp + 34}C${-sk + 2} ${topp + 80} ${-midje - mage} ${beltey - 30} ${-midje} ${beltey}C${-midje - 22} ${beltey + 40} ${-fald + 4} ${bunn - 50} ${-fald} ${bunn}Q0 ${bunn + 30} ${fald} ${bunn}C${fald - 4} ${bunn - 50} ${midje + 22} ${beltey + 40} ${midje} ${beltey}C${midje + mage} ${beltey - 30} ${sk - 2} ${topp + 80} ${sk + 4} ${topp + 34}C${sk} ${topp - 4} 60 ${topp - 10} 34 ${topp - 12}Q0 ${topp + 18} -34 ${topp - 12}Z`;
    let i = `<path d="M${midje * 0.3} ${topp}C${midje * 0.55} ${beltey} ${fald * 0.45} ${bunn} ${fald * 0.4} ${bunn + 60}H${fald + 60}V${topp - 20}Z" fill="${mork}" opacity=".5"/>`;
    for (let k = -4; k <= 4; k++) { const x = (k / 4.4) * midje, x2 = (k / 4.4) * fald * 1.02; i += strek(`M${f(x)} ${beltey + 14}Q${f(x * 1.12)} ${beltey + 60} ${f(x2)} ${bunn + 10}`, k % 2 ? 'rgba(30,10,5,.4)' : 'rgba(255,225,180,.16)', k % 2 ? 3 : 4); }
    i += strek(`M${-sk + 26} ${topp + 60}Q${-midje + 30} ${topp + 90} ${-midje + 22} ${beltey - 16}M${sk - 26} ${topp + 60}Q${midje - 30} ${topp + 90} ${midje - 22} ${beltey - 16}`, 'rgba(30,10,5,.35)', 3);
    i += bord([[-fald - 6, bunn - hb * 0.55], [0, bunn + 30 - hb * 0.55], [fald + 6, bunn - hb * 0.55]], hb, bordtype, b); if (hals) i += bord([[-46, topp - 20], [0, topp + 42], [46, topp - 20]], 20, 'tann', b) + rettbord(0, topp + 12, 0, topp + 86, 20, 'prikk', b);
    let s = klippet(d, farge, i, 4.5);
    if (belte) { s += flate(`M${-midje - 7} ${beltey - 13}Q0 ${beltey + 5} ${midje + 7} ${beltey - 13}L${midje + 9} ${beltey + 11}Q0 ${beltey + 29} ${-midje - 9} ${beltey + 11}Z`, belte, 4) + strek(`M${-midje} ${beltey - 6}Q0 ${beltey + 11} ${midje} ${beltey - 6}M${-midje} ${beltey + 6}Q0 ${beltey + 23} ${midje} ${beltey + 6}`, 'rgba(255,220,160,.35)', 2, 'stroke-dasharray="6 5"'); if (spenne) s += flate(`M-20 ${beltey - 12}H18V${beltey + 26}H-20Z`, P.gull, 4) + flate(`M-9 ${beltey - 2}H7V${beltey + 16}H-9Z`, belte, 3) + flate(`M26 ${beltey + 12}L42 ${beltey + 10}L46 ${beltey + 74}L36 ${beltey + 84}L28 ${beltey + 74}Z`, belte, 3.5) + sirkel(37, beltey + 70, 4, P.gull); } return s;
}
/** Rund bøylespenne. */
export function spenne(x, y, r = 17) { return sirkel(x, y, r, 'none').replace('stroke-width="0"', '') + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${P.blekk}" stroke-width="${r * 0.62}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${P.gull}" stroke-width="${r * 0.36}"/>` + strek(`M${x - r * 1.5} ${y + r * 1.4}L${x + r * 0.8} ${y - r * 1.1}`, P.blekk, 7) + strek(`M${x - r * 1.5} ${y + r * 1.4}L${x + r * 0.8} ${y - r * 1.1}`, P.lys, 3); }
/** Kappe bak kroppen. */
export function kappeBak({ b0 = 104, b1 = 165, topp = -462, bunn = -70, farge = P.bla, mork = P.natt, bordtype = 'flett', b = {}, hb = 30 } = {}) {
    const d = `M${-b0 + 34} ${topp - 14}C${-b0 - 22} ${topp + 6} ${-b0 - 26} ${topp + 130} ${-b1} ${bunn - 30}Q${-b1 * 0.55} ${bunn + 26} ${-b1 * 0.2} ${bunn}Q${b1 * 0.3} ${bunn + 34} ${b1} ${bunn - 30}C${b0 + 26} ${topp + 130} ${b0 + 22} ${topp + 6} ${b0 - 34} ${topp - 14}Z`; let i = '';
    for (let k = -6; k <= 6; k++) i += strek(`M${k * b0 * 0.15} ${topp}Q${k * b0 * 0.17} ${(topp + bunn) / 2} ${k * b1 * 0.165} ${bunn + 30}`, k % 2 ? mork : 'rgba(255,255,255,.12)', k % 2 ? 7 : 3); i += bord([[[-b1 - 6, bunn - 42], [-b1 * 0.55, bunn + 12], [-b1 * 0.2, bunn - 14]], [[-b1 * 0.2, bunn - 14], [b1 * 0.3, bunn + 20], [b1 + 6, bunn - 42]]], hb, bordtype, b); return klippet(d, farge, i, 4.5);
}
/** Rundt skjold med bukkel. */
export function skjold(x, y, r, { a = P.rust, b = P.krem, deler = 4, vri = 0 } = {}) { let s = ''; for (let i = 0; i < deler * 2; i++) { const v0 = (i / deler) * Math.PI + vri, v1 = v0 + Math.PI / deler, vm = (v0 + v1) / 2, sv = 0.35; s += `<path d="M0 0Q${f(Math.cos(v0 + sv) * r * 0.55)} ${f(Math.sin(v0 + sv) * r * 0.55)} ${f(Math.cos(v0) * r)} ${f(Math.sin(v0) * r)}A${r} ${r} 0 0 1 ${f(Math.cos(v1) * r)} ${f(Math.sin(v1) * r)}Q${f(Math.cos(v1 + sv) * r * 0.55)} ${f(Math.sin(v1 + sv) * r * 0.55)} 0 0Z" fill="${i % 2 ? b : a}" stroke="${P.blekk}" stroke-width="2"/>`; }
    s += `<circle r="${r}" fill="none" stroke="${P.blekk}" stroke-width="${r * 0.17}"/><circle r="${r}" fill="none" stroke="${P.lysbrun}" stroke-width="${r * 0.1}"/>`; for (let i = 0; i < 16; i++) s += sirkel(Math.cos(i * 0.3927) * r, Math.sin(i * 0.3927) * r, r * 0.028, P.krem); return gruppe(s + sirkel(0, 0, r * 0.25, P.gra, 3.5) + sirkel(-r * 0.05, -r * 0.06, r * 0.13, P.lysgra) + sirkel(0, 0, r * 0.31, 'none', 2.5), { x, y }); }
/** Rund hjelm med brillevern, som Gjermundbu-hjelmen. Ingen horn. */
export function hjelm() { return flate('M-55 -14C-58 -66 -32 -104 0 -112C32 -104 58 -66 55 -14C30 -24 -30 -24 -55 -14Z', '#9a9d9b', 4) + `<path d="M12 -106C36 -92 54 -60 54 -16L26 -21C30 -56 24 -86 12 -106Z" fill="#6c7274" opacity=".7"/>` + flate('M-6 -112V-22H6V-112Z', '#c6c4b8', 3) + flate('M-57 -30Q0 -46 57 -30L56 -10Q0 -26 -56 -10Z', '#c6c4b8', 3.5) + flate('M-5 -20H5L7 20Q0 26 -7 20Z', '#c6c4b8', 3) + strek('M-44 -12C-46 14 -12 16 -8 -8M44 -12C46 14 12 16 8 -8', P.blekk, 9) + strek('M-44 -12C-46 14 -12 16 -8 -8M44 -12C46 14 12 16 8 -8', '#c6c4b8', 5) + [-40, -20, 20, 40].map((x) => sirkel(x, -27 - (40 - Math.abs(x)) * 0.1, 2.6, P.morkgra)).join(''); }
/** Ringbrynje som fyll: rader av små buer. */
export const brynje = (x0, y0, x1, y1, r = 7) => { let s = ''; for (let j = 0, y = y0; y < y1; y += r, j++) { let d = ''; for (let x = x0 + (j % 2) * r; x < x1; x += 2 * r) d += `M${x} ${y}a${r} ${r} 0 0 0 ${2 * r} 0`; s += strek(d, j % 2 ? '#4b5052' : '#c9c9c0', 2); } return s; };

/** Et vanlig menneske. Bruk dette til folk i mengden. */
export function person({ kvinne = 0, farge = P.mose, mork = P.morkmose, kappe = null, har = 'brun', skjegg = !kvinne, hodeO = {}, bordtype = 'tann', b = {}, armer = '', foran = '', bak = '', bukse = P.brun, tork = null, hodedx = 0, hodetilt = 0, hatt = '' } = {}) {
    let s = bak; if (kappe) s += kappeBak({ farge: kappe, mork: 'rgba(0,0,0,.3)', bunn: kvinne ? -40 : -110, bordtype: 'prikk', hb: 20, b0: 96, b1: 135 });
    if (kvinne) { // særk under, selekjole med skålspenner og perler over
        s += flate('M-20 -20L-26 0H-4L-2 -20ZM20 -20L26 0H4L2 -20Z', P.morkbrun, 4); s += kjortel({ sk: 80, midje: 62, fald: 124, bunn: -22, farge: P.krem, mork: '#c9b48c', belte: null, bordtype: 'prikk', hb: 16, b: { bunn: P.sand, a: P.rust, b: P.rust }, hals: 0 });
        s += klippet('M-58 -420L58 -420C60 -380 66 -330 62 -310C78 -230 104 -120 110 -52Q0 -22 -110 -52C-104 -120 -78 -230 -62 -310C-66 -330 -60 -380 -58 -420Z', farge, `<path d="M20 -430C40 -300 50 -140 40 0H140V-430Z" fill="${mork}" opacity=".5"/>` + [-3, -2, -1, 0, 1, 2, 3].map((k) => strek(`M${k * 15} -300Q${k * 19} -180 ${k * 32} -30`, k % 2 ? 'rgba(20,10,5,.35)' : 'rgba(255,240,200,.18)', 3)).join('') + rettbord(-70, -408, 70, -408, 24, bordtype, b) + bord([[-116, -68], [0, -38], [116, -68]], 26, bordtype, b), 4);
        s += strek('M-42 -414L-50 -462M42 -414L50 -462', P.blekk, 13) + strek('M-42 -414L-50 -462M42 -414L50 -462', farge, 8); for (let j = 0; j < 2; j++) for (let i = 0; i <= 10; i++) { const u = i / 10; s += sirkel(-42 + 84 * u, -404 + Math.sin(u * Math.PI) * (22 + j * 20), 5, [P.rust, P.gull, P.lysbla, P.krem][(i + j) % 4], 1.6); } for (const m of [-1, 1]) s += ellipse(m * 43, -410, 13, 19, P.gull, 3) + ellipse(m * 43, -410, 6, 10, P.oker, 2);
    } else s += bein(-42, -190, { bukse, m: -1 }) + bein(42, -190, { bukse }) + kjortel({ sk: 88, midje: 68, fald: 108, farge, mork, bordtype, b, hb: 24 });
    if (kappe && !kvinne) s += spenne(58, -436, 13); s += flate('M-22 -486V-456Q0 -434 22 -456V-486Z', P.hudskygge, 3.5); s += armer; const t = tork ? flate('M-54 -6C-66 -66 -40 -96 0 -98C40 -96 66 -66 54 -6C62 30 70 62 58 86C40 70 46 20 40 -30C20 -54 -20 -54 -40 -30C-46 20 -40 70 -58 86C-70 62 -62 30 -54 -6Z', tork, 4) + strek('M-46 -30C-40 -62 -20 -76 0 -76M46 -30C40 -62 20 -76 0 -76', 'rgba(60,30,15,.4)', 2.5) : hatt;
    return s + gruppe(hode({ har, skjegg, bart: skjegg, kvinne, hatt: t, langt: tork ? 0 : 1, skjeggLengde: 0.62, skjeggBredde: 0.85, ...hodeO }), { x: hodedx, y: -530, rot: hodetilt }) + foran;
}
