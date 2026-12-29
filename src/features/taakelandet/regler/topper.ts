// Toppene: noe å finne på hver høye klippe, og en rekke lysringer derfra til neste sted.
// Ringene faller akkurat så mye som glidevingen gjør. Der landet er for høyt, står det en vind som løfter.

import { FUNNSLAG, funnRundt, opptatt } from './funn';
import { formerNaer, type Form } from './former';
import { bakke, elvVed, hoyde, veiVed } from './kart';
import { rutetall } from './tall';

type P3 = [x: number, y: number, z: number];
export type Topp = {
    id: string;
    slag: 'spir' | 'bord';
    x: number;
    y: number;
    z: number;
    /** Hvor høyt den rager over landet rundt. */
    h: number;
    form: Form;
};
export type Vind = { x: number; y: number; z: number; r: number; topp: number };
export type Rute = {
    id: string;
    ringer: P3[];
    /** Vinden som bærer deg videre når du er for lav. */
    vind: Vind | null;
};
/** Meter mellom ringene, og hvor mye du synker på veien fra en ring til den neste. */
const STEG = 25,
    FALL = 3.1;

const topp = (f: Form): Topp | null => {
    if ((f.slag !== 'spir' && f.slag !== 'bord') || f.h < 9) return null;
    // På søyla står du midt på. På berghylla ligger det ytterst, der utsikten er.
    const a = f.vei + 2.6,
        d = f.slag === 'spir' ? 0 : f.r * 0.62,
        x = f.x + Math.cos(a) * d,
        z = f.z + Math.sin(a) * d,
        y = bakke(x, z);
    if (y < f.topp - 6 || opptatt(x, z, 3)) return null;
    return { id: `${Math.round(f.x)},${Math.round(f.z)}`, slag: f.slag, x, y, z, h: f.h, form: f };
};
const minne = new Map<Form, Topp | null>();
export const toppAv = (f: Form) => {
    let t = minne.get(f);
    if (t === undefined) minne.set(f, (t = topp(f)));
    return t;
};
export const topperNaer = (x: number, z: number, d: number) =>
    formerNaer(x, z, d + 30)
        .map(toppAv)
        .filter((t): t is Topp => !!t && Math.hypot(t.x - x, t.z - z) < d);

/** Vind ved foten av de høyeste, så du kommer opp uten å klatre hele veien. */
const fot = (t: Topp): Vind | null => {
    if (t.h < 17 || rutetall(Math.round(t.x), Math.round(t.z), 61) > 0.75) return null;
    const f = t.form;
    for (let k = 0; k < 9; k++) {
        const a = f.vei + k * 0.698,
            d = f.slag === 'spir' ? 31 + (k % 3) * 3 : f.r * 1.25 + 14,
            x = f.x + Math.cos(a) * d,
            z = f.z + Math.sin(a) * d,
            y = bakke(x, z),
            e = elvVed(x, z);
        if (y < 1.5 || y > t.y - 12 || veiVed(x, z).d < 8 || e.d < e.bred + 8) continue;
        if (opptatt(x, z, 4)) continue;
        if (Math.abs(hoyde(x + 3, z) - hoyde(x - 3, z)) > 3) continue;
        if (Math.abs(hoyde(x, z + 3) - hoyde(x, z - 3)) > 3) continue;
        return { x, y, z, r: 7, topp: t.y + 8 };
    }
    return null;
};
const foter = new Map<string, Vind | null>();
export const fotvind = (t: Topp) => {
    let v = foter.get(t.id);
    if (v === undefined) foter.set(t.id, (v = fot(t)));
    return v;
};

/** Hvor ruta fra denne toppen ender: på den nærmeste toppen, eller ved noe å oppdage. */
const maalet = (t: Topp): { x: number; y: number; z: number; id: string } | null => {
    const andre = topperNaer(t.x, t.z, 400)
        .filter((o) => o.id !== t.id && Math.hypot(o.x - t.x, o.z - t.z) > 80)
        .sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z));
    for (const o of andre) {
        // Når to topper har hverandre som nærmeste, går ruta fra den høyeste.
        const tilbake = topperNaer(o.x, o.z, Math.hypot(o.x - t.x, o.z - t.z) - 1).filter(
            (q) => q.id !== o.id && Math.hypot(q.x - o.x, q.z - o.z) > 80
        );
        if (!tilbake.length && (o.y > t.y || (o.y === t.y && o.id > t.id))) continue;
        return o;
    }
    const f = funnRundt(t.x, t.z, 330)
        .filter((o) => Math.hypot(o.x - t.x, o.z - t.z) > 90 && o.slag !== 'himmeloy')
        .sort((a, b) => Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z))[0];
    if (!f) return null;
    // Den siste ringen henger foran funnet, ikke inne i det.
    const d = Math.hypot(f.x - t.x, f.z - t.z),
        k = (d - FUNNSLAG[f.slag].rad - 9) / d,
        x = t.x + (f.x - t.x) * k,
        z = t.z + (f.z - t.z) * k;
    return { x, y: bakke(x, z), z, id: f.id };
};
/** Hvor langt det er fra toppen til stupet i en retning. */
const kanten = (t: Topp, ux: number, uz: number) => {
    let d = 4;
    while (d < 70 && bakke(t.x + ux * d, t.z + uz * d) > t.y - 4) d += 2;
    return d;
};
const lagRute = (t: Topp): Rute | null => {
    const m = maalet(t);
    if (!m) return null;
    const dx = m.x - t.x,
        dz = m.z - t.z,
        d = Math.hypot(dx, dz),
        // Første ring henger rett utenfor kanten, der den lokker deg til å hoppe.
        start = kanten(t, dx / d, dz / d) + 7,
        n = Math.floor((d - start) / STEG) + 1;
    if (n < 3) return null;
    const p: { x: number; z: number; lavest: number }[] = [];
    for (let k = 0; k < n; k++) {
        const u = k === n - 1 ? 1 : (start + k * STEG) / d,
            // Litt buet, så du ser ringene bak hverandre.
            b =
                Math.sin(u * Math.PI) *
                Math.min(26, d * 0.1) *
                (rutetall(n, Math.round(d), 5) < 0.5 ? 1 : -1),
            x = t.x + dx * u - (dz / d) * b,
            z = t.z + dz * u + (dx / d) * b;
        p.push({ x, z, lavest: bakke(x, z) + (k === n - 1 ? 3.4 : k ? 7 : 3) });
    }
    // Hvor høyt du må være ved hver ring for å klare resten uten hjelp.
    const krav = p.map((q) => q.lavest);
    for (let k = n - 2; k >= 0; k--) krav[k] = Math.max(krav[k], krav[k + 1] + FALL);
    let y = t.y + 1.6,
        vind: Vind | null = null;
    const ringer: P3[] = [];
    for (let k = 0; k < n; k++) {
        const q = p[k];
        if (y < q.lavest || (k === n - 1 && y < krav[k])) {
            // For lavt. Vinden settes ved ringen før, og løfter så høyt at resten går av seg selv.
            if (vind || k < 1) return null;
            const forrige = p[k - 1],
                b = bakke(forrige.x, forrige.z),
                ny = krav[k - 1] + 1;
            if (ny - b > 62) return null;
            vind = { x: forrige.x, y: b, z: forrige.z, r: 8, topp: ny + 2.5 };
            ringer[k - 1] = [forrige.x, ny, forrige.z];
            y = ny - FALL;
        }
        ringer.push([q.x, y, q.z]);
        y -= FALL;
    }
    return { id: `r${t.id}`, ringer, vind };
};
const ruter = new Map<string, Rute | null>();
export const ruteFra = (t: Topp) => {
    let r = ruter.get(t.id);
    if (r === undefined) ruter.set(t.id, (r = lagRute(t)));
    return r;
};
