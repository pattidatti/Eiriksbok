// Er dette et hus? Klossene må henge sammen, og det må finnes ett rom med vegger helt rundt, dør og tak.
// Alt som telles her, kan bare bli mer når du bygger noe nytt. Ingen skal se tallet gå ned av å legge et tak.

import { ETASJE, KLOSS, RUTER, erGulv, kantene, pakkOpp, type Kloss } from './klosser';

/** Så mye du blir bedt om før vi ser etter hull. Et mindre hus som er tett, er også et hus. */
export const VEGGER = 4;
export const TAK = 1;
export type Huset = {
    vegger: number;
    dor: number;
    tak: number;
    /** Ett rom med vegger helt rundt, en dør og tak over alt sammen. */
    tett: boolean;
    /** Det som mangler på rommet når alle delene er der. */
    raad: string;
};

const erVegg = (k: Kloss) => KLOSS[k.t].sort === 'kant' && KLOSS[k.t].hoy >= ETASJE;
const erDor = (k: Kloss) => k.t === 'dor' || k.t === 'steindor';
const erTak = (k: Kloss) => k.t === 'tak' || k.t === 'spir';
/** Bakken er sjelden helt flat, så to klosser kan stå et par steg skjevt og likevel høre sammen. */
const jevnt = (a: number, b: number) => Math.abs(a - b) <= 2;
const kantnr = (i: number, j: number, r: number) => (i * 64 + j) * 2 + (r % 2);
const rutenr = (i: number, j: number) => i * 64 + j;
const ender = ({ i, j, r }: Kloss) => [rutenr(i, j), r % 2 ? rutenr(i, j + 1) : rutenr(i + 1, j)];
const rundt = (k: Kloss, v: Kloss) =>
    kantene(k.i, k.j).some(([a, b, c]) => a === v.i && b === v.j && c === v.r % 2);

const henger = (a: Kloss, b: Kloss): boolean => {
    const va = erVegg(a),
        vb = erVegg(b);
    if (va && vb) {
        const e = ender(b);
        return Math.abs(a.h - b.h) <= ETASJE && ender(a).some((q) => e.includes(q));
    }
    if (vb) return henger(b, a);
    if (va)
        return rundt(b, a) && (erTak(b) ? jevnt(b.h, a.h + ETASJE) : Math.abs(b.h - a.h) <= ETASJE);
    const d = Math.abs(a.i - b.i) + Math.abs(a.j - b.j);
    if (erTak(a) !== erTak(b)) return !d && jevnt(Math.abs(a.h - b.h), ETASJE);
    return d === 1 && jevnt(a.h, b.h);
};
/** Klossene delt opp i bygninger: alt som henger sammen, er én. */
const bygningene = (l: Kloss[]) => {
    const igjen = [...l],
        ut: Kloss[][] = [];
    while (igjen.length) {
        const flokk = [igjen.pop()!];
        for (let n = 0; n < flokk.length; n++)
            for (let q = igjen.length - 1; q >= 0; q--)
                if (henger(flokk[n], igjen[q])) flokk.push(...igjen.splice(q, 1));
        ut.push(flokk);
    }
    return ut;
};
const ulike = (l: number[]) => new Set(l).size;

type Mangel = { n: number; tekst: string };
/** Ser etter ett helt rom under takene i en bygning. Svarer med null når det er der, ellers med det som mangler. */
const mangelen = (l: Kloss[]): Mangel | null => {
    const vegger = new Map<number, Kloss[]>();
    for (const k of l)
        if (erVegg(k)) {
            const n = kantnr(k.i, k.j, k.r);
            vegger.set(n, [...(vegger.get(n) ?? []), k]);
        }
    const tak = l.filter(erTak);
    let best: Mangel | null = { n: 1e9, tekst: 'Legg tak over rommet' };
    const sett = new Set<Kloss>();
    for (const start of tak) {
        if (sett.has(start)) continue;
        const gulvet = start.h - ETASJE,
            veggVed = (n: number, h: number) => vegger.get(n)?.find((k) => jevnt(k.h, h)),
            takVed = (i: number, j: number) =>
                tak.find((k) => k.i === i && k.j === j && jevnt(k.h, start.h)),
            /** Går gjennom alle rutene du kommer til uten å gå gjennom en vegg. */
            gaa = (bareTak: boolean) => {
                const ruter = new Map([[rutenr(start.i, start.j), [start.i, start.j]]]);
                let hull = 0,
                    ute = false;
                const kant: number[] = [];
                for (const [, [i, j]] of ruter)
                    kantene(i, j).forEach(([a, b, c], nr) => {
                        const n = kantnr(a, b, c),
                            ni = i + [0, 0, -1, 1][nr],
                            nj = j + [-1, 1, 0, 0][nr];
                        if (veggVed(n, gulvet)) return kant.push(n);
                        if (ni < 0 || nj < 0 || ni >= RUTER || nj >= RUTER) {
                            ute = true;
                            hull++;
                        } else if (bareTak && !takVed(ni, nj)) hull++;
                        else ruter.set(rutenr(ni, nj), [ni, nj]);
                    });
                return { ruter: [...ruter.values()], hull, ute, kant };
            },
            under = gaa(true);
        for (const [i, j] of under.ruter) sett.add(takVed(i, j)!);
        const alt = gaa(false);
        let m: Mangel;
        if (!alt.ute) {
            const uten = alt.ruter.filter(([i, j]) => !takVed(i, j)).length;
            // Døra kan stå i en etasje lenger ned, når veggene går helt dit.
            let dor = false;
            for (let h = gulvet; !dor && alt.kant.every((n) => veggVed(n, h)); h -= ETASJE)
                dor = alt.kant.some((n) => erDor(veggVed(n, h)!));
            if (!uten && dor) return null;
            m = uten
                ? { n: uten, tekst: `Legg tak over hele rommet: ${uten} igjen` }
                : { n: 1, tekst: 'Bytt en av veggene med en dør' };
        } else m = { n: under.hull, tekst: `Tett hullene i veggen: ${under.hull} igjen` };
        if (m.n < best!.n) best = m;
    }
    return best;
};

const regn = (l: Kloss[]): Huset => {
    const ut: Huset = { vegger: 0, dor: 0, tak: 0, tett: false, raad: '' };
    let best = 1e9;
    for (const b of bygningene(l.filter((k) => erVegg(k) || erTak(k) || erGulv(k.t)))) {
        // To vegger oppå hverandre er én vegg. Ellers blir et tårn av vegger til et hus.
        const v = ulike(b.filter(erVegg).map((k) => kantnr(k.i, k.j, k.r))),
            dor = b.some(erDor) ? 1 : 0,
            tak = ulike(b.filter(erTak).map((k) => rutenr(k.i, k.j)));
        ut.vegger = Math.max(ut.vegger, v);
        const m = tak && dor ? mangelen(b) : { n: 1e9, tekst: '' };
        if (!m) return { vegger: VEGGER, dor: 1, tak: TAK, tett: true, raad: '' };
        // Døra og taket teller bare på huset du holder på med, ikke på et skur ved siden av.
        if (v < VEGGER) continue;
        ut.dor = Math.max(ut.dor, dor);
        if (!dor) continue;
        ut.tak = Math.max(ut.tak, Math.min(TAK, tak));
        if (tak >= TAK && m.n < best) {
            best = m.n;
            ut.raad = m.tekst;
        }
    }
    return ut;
};
let sist: { klosser: string; svar: Huset } = { klosser: '', svar: regn([]) };
/** Det beste huset på tomta. Regnes bare ut når klossene er endret, for skjermen spør hele tida. */
export const huset = (klosser = ''): Huset => {
    if (klosser !== sist.klosser) sist = { klosser, svar: regn(pakkOpp(klosser)) };
    return sist.svar;
};
