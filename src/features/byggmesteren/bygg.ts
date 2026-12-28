// Det eleven gjør mens stillaset står: feste, bøye, gjøre tykkere, og bygge likt på begge sider.
// Rene funksjoner som gir en ny liste, så angre bare er å ta fram den forrige.

import type { Brett } from './brett';
import {
    avstand,
    delOpp,
    innenfor,
    loddrett,
    naermestPaa,
    steinbruk,
    tyngdepunkt,
    underlagPoly,
    VEGG,
} from './geometri';
import type { Del, Punkt } from './typer';

export const TYKKELSER = [0.4, 0.6, 0.8, 1.2, 1.6, 2, 2.4];
export const KORTEST = 0.8;

const rund = (v: number, til: number) => Math.round(v / til) * til;
const likt = (p: Punkt, q: Punkt) => avstand(p, q) < 0.03;

/** Trekker et punkt til nærmeste gode feste: en ende, bakken, siden av en stein, eller rutenettet. */
export const fest = (
    p: Punkt,
    brett: Brett,
    deler: Del[],
    unntatt: number[] = [],
    /** Rekkevidden i meter. Skjermen gjør den større når brettet tegnes smått. */
    rekke = 0.6
): Punkt => {
    const andre = deler.filter((d) => !unntatt.includes(d.id));
    let best = rekke;
    let funn: Punkt | null = null;
    for (const q of [...brett.fester, ...andre.flatMap((d) => [d.a, d.b])]) {
        // Foten av en vegg er ikke et feste. Der skal pilaren stå ved siden av.
        if (q.y < 0.05 && !brett.fester.includes(q)) continue;
        const d = avstand(p, q);
        if (d < best) {
            best = d;
            funn = q;
        }
    }
    if (funn) return { ...funn };
    const bunn = underlagPoly(brett.bakke, p.x);
    if (bunn !== null && Math.abs(p.y - bunn) < Math.max(0.5, rekke * 0.8))
        return { x: rund(p.x, 0.25), y: bunn };
    best = rekke * 0.75;
    for (const d of andre) {
        for (const stein of delOpp(d).steiner) {
            // Bare langsidene, ikke fugene mellom steinene.
            for (const [i, j] of [
                [0, 1],
                [2, 3],
            ]) {
                const r = naermestPaa([stein[i], stein[j]], p);
                if (Math.abs(r.d) < best) {
                    best = Math.abs(r.d);
                    funn = r.p;
                }
            }
        }
    }
    if (funn) return { ...funn };
    return { x: rund(p.x, 0.5), y: rund(p.y, 0.5) };
};

/** Nesten loddrett blir helt loddrett. */
export const rettOpp = (d: Del): Del => {
    const dx = Math.abs(d.b.x - d.a.x);
    if (dx === 0 || dx > 0.3 + 0.05 * Math.abs(d.b.y - d.a.y)) return d;
    return Math.abs(d.b.y - d.a.y) < 0.6 ? d : { ...d, b: { x: d.a.x, y: d.b.y } };
};

/**
 * Med speil holder det å dra til midten i samme høyde: da går delen helt over til den andre siden.
 * To halve som møtes høyere oppe, blir en spissbue som før.
 */
export const heltOver = (d: Del): Del =>
    Math.abs(d.b.x) < 0.8 && Math.abs(d.a.x) > 1.5 && Math.abs(d.b.y - d.a.y) < 1
        ? { ...d, b: { x: -d.a.x, y: d.a.y } }
        : d;

const speilvendt = (d: Del): Pick<Del, 'a' | 'b' | 'bue' | 't'> => ({
    a: { x: -d.a.x, y: d.a.y },
    b: { x: -d.b.x, y: d.b.y },
    bue: Math.abs(d.a.x - d.b.x) < 1e-6 ? -d.bue : d.bue,
    t: d.t,
});

/** Midten av en stående del, også når en vegg har vokst utover. */
const senter = (d: Del) => d.a.x + (d.fast ?? 0) * ((d.t - (d.t0 ?? VEGG)) / 2);

/** En pilar som nesten står inntil en vegg, settes helt inntil. */
const leggInntil = (d: Del, deler: Del[]): Del => {
    if (d.fast || !loddrett(d) || Math.abs(d.a.x - d.b.x) > 0.01) return d;
    for (const v of deler) {
        if (v.id === d.id || !loddrett(v) || (!v.fast && v.id > d.id)) continue;
        const topp = Math.min(Math.max(v.a.y, v.b.y), Math.max(d.a.y, d.b.y));
        const bunn = Math.max(Math.min(v.a.y, v.b.y), Math.min(d.a.y, d.b.y));
        if (topp - bunn < 0.5) continue;
        const side = v.fast ?? (Math.sign(senter(d) - senter(v)) || 1);
        const glipe = side * (senter(d) - senter(v)) - (d.t + v.t) / 2;
        if (glipe > 0.45 || glipe < -1.3 || glipe === 0) continue;
        const x = senter(v) + (side * (d.t + v.t)) / 2;
        return { ...d, a: { x, y: d.a.y }, b: { x, y: d.b.y } };
    }
    return d;
};

/** Flytter endene som satt fast i et punkt, så buen blir med når pilaren flyttes. */
const taMed = (deler: Del[], fra: Del, til: Del): Del[] => {
    const flytt = (p: Punkt) =>
        likt(p, fra.a) && fra.a.y > 0.05
            ? { ...til.a }
            : likt(p, fra.b) && fra.b.y > 0.05
              ? { ...til.b }
              : p;
    // En ende som hviler mot siden av en stående del, følger med når den blir tykkere.
    const side = (p: Punkt) => {
        if (!loddrett(fra) || !loddrett(til) || p.y < 0.05) return p;
        if (p.y > Math.max(fra.a.y, fra.b.y) || p.y < Math.min(fra.a.y, fra.b.y)) return p;
        const foer = p.x - senter(fra);
        if (Math.abs(Math.abs(foer) - fra.t / 2) > 0.03) return p;
        return { x: senter(til) + (Math.sign(foer) * til.t) / 2, y: p.y };
    };
    return deler.map((d) =>
        d.id === til.id || d.fast || d.laast
            ? d
            : { ...d, a: side(flytt(d.a)), b: side(flytt(d.b)) }
    );
};

const settInn = (deler: Del[], ny: Del): Del[] => {
    const gammel = deler.find((d) => d.id === ny.id);
    let ut = gammel ? deler.map((d) => (d.id === ny.id ? ny : d)) : [...deler, ny];
    if (gammel) ut = taMed(ut, gammel, ny);
    for (const d of ut) {
        const inntil = leggInntil(d, ut);
        if (inntil === d) continue;
        ut = taMed(
            ut.map((e) => (e.id === d.id ? inntil : e)),
            d,
            inntil
        );
    }
    return ut;
};

/** Legger til eller endrer en del. Med speil blir den andre siden lik. */
export const endre = (deler: Del[], ny: Del, speil: boolean): Del[] => {
    let ut = settInn(deler, ny);
    if (!speil) return ut;
    const her = ut.find((d) => d.id === ny.id)!;
    let makker = ut.find((d) => d.id === her.tvilling);
    // En del over midten har ingen makker.
    const kryss = her.a.x * her.b.x < -0.01 || Math.abs(her.a.x) + Math.abs(her.b.x) < 0.02;
    if (kryss) return makker ? ut.filter((d) => d.id !== makker!.id) : ut;
    if (!makker) {
        const id = nesteId(ut);
        makker = { ...her, id, tvilling: her.id };
        ut = ut.map((d) => (d.id === her.id ? { ...d, tvilling: id } : d));
    }
    ut = settInn(ut, { ...makker, ...speilvendt(her) });
    return ut;
};

export const fjern = (deler: Del[], id: number, speil: boolean): Del[] => {
    const d = deler.find((k) => k.id === id);
    if (!d || d.t0) return deler;
    return deler.filter((k) => k.id !== id && !(speil && k.id === d.tvilling));
};

export const nesteId = (deler: Del[]) => deler.reduce((m, d) => Math.max(m, d.id), 0) + 1;

export const brukt = (deler: Del[]) => deler.reduce((s, d) => s + steinbruk(d), 0);

/** Buen eleven drar fram: hele desimetre, og rett når den nesten er rett. */
export const rundBue = (d: Del, bue: number) => {
    const l = avstand(d.a, d.b);
    const b = Math.max(-0.4 * l, Math.min(0.9 * l, rund(bue, 0.1)));
    return Math.abs(b) < 0.15 ? 0 : b;
};

/** Står delen der det ikke er lov å bygge? */
export const paaForbudt = (d: Del, brett: Brett) =>
    !d.t0 &&
    delOpp(d).steiner.some((s) => {
        const c = tyngdepunkt(s);
        return (
            brett.bakke.some((b) => innenfor(b, c)) ||
            [...s, c].some((p) =>
                brett.soner.some(
                    (z) =>
                        p.x > z.x0 + 0.1 && p.x < z.x1 - 0.1 && p.y > z.y0 - 0.1 && p.y < z.y1 - 0.1
                )
            )
        );
    });
