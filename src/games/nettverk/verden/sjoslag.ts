// Et sjøslag, som rene regler. Skipene seiler, skyter med bue og går om bord i hverandre. Vinden er det viktigste:
// den gir fart, og pilene når lenger når den er bak. Et skip som taper kampen på dekk, blir tatt og bytter side.
// De tre ordrene slår hverandre i ring: Går fienden om bord, er det best å lenke skipene sammen. Ligger fienden
// lenket, er det best å skyte. Skyter fienden, er det best å gå om bord.
// Slaget går av seg selv når admiralen styrer. Eleven kan gi ordre til alle, eller dra ett skip mot et mål.
import type { Knep, Skipstype } from './tilstand';

export type Ordre = 'skyt' | 'bord' | 'lenk' | 'trekk';
/** Slik tenker en admiral: ordren han liker best, og hvor ofte han ser hva fienden gjør og svarer på det. */
export interface Stil {
    liker: Ordre;
    lur: number;
}
export interface Slagskip {
    id: number;
    navn: string;
    side: 0 | 1;
    type: Skipstype;
    x: number;
    y: number;
    /** Retningen baugen peker, i radianer, og farten nå. */
    v: number;
    fart: number;
    /** Folk om bord nå, og ved starten. */
    mann: number;
    maks: number;
    /** Fienden eller stedet eleven har pekt på. */
    maal?: number;
    sted?: { x: number; y: number };
    /** Skipet det er bundet fast til. */
    kamp?: number;
    /** Sekunder til neste skur av piler, og så lenge folkene er blinde eller seilet brenner. */
    lade: number;
    blind?: number;
    brann?: number;
    /** Ute av slaget: tatt av fienden, sunket eller sluppet unna. */
    ute?: 'tatt' | 'sunket' | 'flyktet';
}
export interface Slag {
    skip: Slagskip[];
    tid: number;
    /** Retningen vinden blåser mot, og hvor sterk den er, fra 0 til 1. */
    vind: number;
    styrke: number;
    ordre: [Ordre, Ordre];
    stil: [Stil, Stil];
    /** Tida admiralene tenker seg om neste gang. */
    tenk: [number, number];
    knep: [Knep | null, Knep | null];
    /** Så lenge hornet virker. */
    mot: [number, number];
    /** Kan skipene skyte med kanoner? */
    kanon: boolean;
    fro: number;
    /** Hvem som vant: 0 er den første siden, 1 den andre og 2 er ingen. */
    ferdig?: 0 | 1 | 2;
}
export type Slaghendelse =
    | { type: 'piler'; fra: number; til: number; lengde: number }
    | { type: 'kanon'; fra: number; til: number; lengde: number }
    | { type: 'krok' | 'tatt' | 'sunket' | 'flyktet' | 'brann'; skip: number; av?: number }
    | { type: 'knep'; side: 0 | 1; knep: Knep; bra: boolean };

export const FELT = { b: 1200, h: 600 };
export const SKIPSTYPER: Record<
    Skipstype,
    {
        navn: string;
        mann: number;
        fart: number;
        hoyde: number;
        /** Hvor mye skipet er avhengig av vinden. Et skip med årer er det lite. */
        vind: number;
        tekst: string;
    }
> = {
    snekke: {
        navn: 'Snekke',
        mann: 24,
        fart: 74,
        hoyde: 0,
        vind: 0.35,
        tekst: 'Lav og rask. Folkene ror når vinden står imot.',
    },
    kogge: {
        navn: 'Kogge',
        mann: 44,
        fart: 58,
        hoyde: 1,
        vind: 1,
        tekst: 'Høye tårn foran og bak. Bueskytterne ser rett ned på fienden.',
    },
    holk: {
        navn: 'Holk',
        mann: 70,
        fart: 50,
        hoyde: 2,
        vind: 1,
        tekst: 'Et stort skip med mange folk om bord. Det er ikke lett å stoppe.',
    },
};
export const STALL = {
    rekkevidde: 175,
    /** Sekunder mellom hver skur, og hvor mange hver bueskytter treffer. */
    skur: 1.5,
    treff: 0.044,
    /** Folk som faller i sekundet på dekk, for hver fiende. */
    dekk: 0.085,
    /** Så mye bedre folkene slåss på dekk når skipene er lenket, og så mye mer pilene treffer da. */
    lenket: 2.8,
    blink: 1.7,
    /** Folk som faller i det skipet treffer i full fart. */
    stot: 6,
    naer: 40,
    blind: 8,
    natt: 100,
};

const tall = (s: Slag) => {
    s.fro = (s.fro * 16807) % 2147483647;
    return s.fro / 2147483647;
};
const avstand = (a: Slagskip, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const vinkel = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.atan2(b.y - a.y, b.x - a.x);
const medvind = (s: Slag, a: number) => Math.cos(a - s.vind) * s.styrke;
export const inne = (x: Slagskip) => !x.ute;
export const folk = (s: Slag, side: 0 | 1) =>
    s.skip.reduce((n, x) => n + (x.side === side && inne(x) ? x.mann : 0), 0);
export const finn = (s: Slag, id: number | undefined) => s.skip.find((x) => x.id === id);

export interface Styrke {
    skip: { id: number; navn: string; type: Skipstype; hel: number }[];
    knep: Knep | null;
    stil: Stil;
}
/** Stiller opp de to flåtene. `hel` er hvor stor del av folkene som er friske. */
export function nyttSlag(a: Styrke, b: Styrke, fro: number, kanon = false): Slag {
    const s: Slag = {
        skip: [],
        tid: 0,
        vind: 0,
        styrke: 0,
        ordre: [a.stil.liker, b.stil.liker],
        stil: [a.stil, b.stil],
        tenk: [8, 10],
        knep: [a.knep, b.knep],
        mot: [0, 0],
        kanon,
        fro: Math.max(1, Math.floor(fro) % 2147483647),
    };
    for (let i = 0; i < 4; i++) tall(s);
    s.vind = tall(s) * Math.PI * 2 - Math.PI;
    s.styrke = 0.45 + tall(s) * 0.55;
    ([a, b] as const).forEach((f, side) => {
        const n = f.skip.length;
        f.skip.forEach((x, i) => {
            const d = SKIPSTYPER[x.type];
            const rad = n > 5 ? i % 2 : 0;
            const inn = 120 + rad * 90;
            s.skip.push({
                id: x.id,
                navn: x.navn,
                side: side as 0 | 1,
                type: x.type,
                x: side ? FELT.b - inn : inn,
                y: (FELT.h * (i + 0.5)) / n + (tall(s) - 0.5) * 16,
                v: side ? Math.PI : 0,
                fart: 0,
                mann: Math.max(4, d.mann * x.hel),
                maks: d.mann,
                lade: tall(s) * STALL.skur,
            });
        });
    });
    return s;
}

/** Hvor langt pilene når fra a mot b. */
export function rekkevidde(s: Slag, a: Slagskip, b: { x: number; y: number }) {
    return (
        (STALL.rekkevidde + SKIPSTYPER[a.type].hoyde * 22) * (1 + medvind(s, vinkel(a, b)) * 0.25)
    );
}
const seilfart = (s: Slag, x: Slagskip, v: number) => {
    const d = SKIPSTYPER[x.type];
    let n = d.fart * (1 + medvind(s, v) * 0.35 * d.vind);
    // Den som skal om bord, setter alle seil. Den som skyter, må holde skipet i ro
    n *= s.ordre[x.side] === 'bord' || x.maal !== undefined ? 1.35 : 0.8;
    if (s.mot[x.side] > 0) n *= 1.4;
    if (x.brann) n *= 0.45;
    return n;
};
/** Den beste ordren mot det fienden gjør. */
export const SVAR: Record<Ordre, Ordre> = {
    skyt: 'bord',
    bord: 'lenk',
    lenk: 'skyt',
    trekk: 'bord',
};
/** Admiralen som tenker selv. Er slaget tapt, prøver han å komme seg unna. */
function hode(s: Slag, side: 0 | 1): Ordre {
    const [vi, de] = [folk(s, side), folk(s, side ? 0 : 1)];
    const start = s.skip.reduce((n, x) => n + (x.side === side ? x.maks : 0), 0);
    if (vi < start * 0.28 && vi < de * 0.45) return 'trekk';
    const { liker, lur } = s.stil[side];
    return tall(s) < lur ? SVAR[s.ordre[side ? 0 : 1]] : liker;
}
/** Er det lurt å bruke knepet nå? */
export function knepNaa(s: Slag, side: 0 | 1): boolean {
    const k = s.knep[side];
    if (!k) return false;
    if (k === 'horn') return s.skip.some((x) => x.side === side && inne(x) && x.kamp !== undefined);
    return kalkmaal(s, side).length > 1 || (kalkmaal(s, side).length > 0 && s.tid > 14);
}
/** Fiendene kalken eller ilden når nå: de som er nær nok, og ligger i le av et av skipene. */
export function kalkmaal(s: Slag, side: 0 | 1): Slagskip[] {
    const vaare = s.skip.filter((x) => x.side === side && inne(x));
    return s.skip.filter(
        (x) =>
            x.side !== side &&
            inne(x) &&
            vaare.some((v) => avstand(v, x) < 190 && medvind(s, vinkel(v, x)) > -0.1)
    );
}
export function brukKnep(s: Slag, side: 0 | 1, ut: Slaghendelse[]): boolean {
    const k = s.knep[side];
    if (!k || s.ferdig !== undefined) return false;
    let bra = true;
    if (k === 'horn') s.mot[side] = 9;
    else {
        const traff = kalkmaal(s, side);
        bra = traff.length > 0;
        // Vinden sto imot: da blåser det tilbake på dem som kastet
        const rammet = bra ? traff : s.skip.filter((x) => x.side === side && inne(x)).slice(0, 2);
        for (const x of rammet) {
            if (k === 'kalk') x.blind = bra ? STALL.blind : 3;
            else {
                x.brann = bra ? 7 : 3;
                ut.push({ type: 'brann', skip: x.id });
            }
        }
    }
    s.knep[side] = null;
    ut.push({ type: 'knep', side, knep: k, bra });
    return true;
}

/** Plassen i rekka når skipene lenkes sammen: side om side rundt midten av flåten. */
function plassen(s: Slag, x: Slagskip) {
    const l = s.skip.filter((y) => y.side === x.side && inne(y)).sort((a, b) => a.y - b.y);
    const midt = (hva: 'x' | 'y') => l.reduce((n, y) => n + y[hva], 0) / l.length;
    return { x: midt('x'), y: midt('y') + (l.indexOf(x) - (l.length - 1) / 2) * 48 };
}
/** Er skipet lenket til et annet nå? Er det alene igjen, gjør folkene seg klare ved rekka i stedet. */
export const lenket = (s: Slag, x: Slagskip) =>
    s.ordre[x.side] === 'lenk' &&
    s.skip.every((y) => y === x || y.side !== x.side || !inne(y) || avstand(x, y) >= 72) ===
        !s.skip.some((y) => y !== x && y.side === x.side && inne(y));

/** Stedet skipet vil være nå. */
function vil(s: Slag, x: Slagskip, mot: Slagskip): { x: number; y: number } {
    const ordre = s.ordre[x.side];
    if (x.maal === undefined && x.sted) return x.sted;
    if (x.maal !== undefined && ordre !== 'trekk') return mot;
    if (ordre === 'trekk') return { x: x.side ? FELT.b + 200 : -200, y: x.y };
    if (ordre === 'bord') return mot;
    // Hold avstand, helst med vinden i ryggen
    if (ordre === 'lenk') return plassen(s, x);
    const r = rekkevidde(s, x, mot) * 0.78;
    const bak = s.vind + Math.PI;
    const fra = vinkel(mot, x);
    const sving = Math.atan2(Math.sin(bak - fra), Math.cos(bak - fra));
    const a = fra + Math.max(-0.7, Math.min(0.7, sving));
    return { x: mot.x + Math.cos(a) * r, y: mot.y + Math.sin(a) * r };
}

export function slagsteg(s: Slag, dt: number, ut: Slaghendelse[] = [], autopilot = [true, true]) {
    if (s.ferdig !== undefined) return;
    s.tid += dt;
    // Vinden dreier sakte
    s.vind += Math.sin(s.tid * 0.13 + (s.fro % 7)) * 0.05 * dt;
    for (const side of [0, 1] as const) {
        s.mot[side] = Math.max(0, s.mot[side] - dt);
        if (!autopilot[side]) continue;
        // En admiral skifter ikke mening hele tida
        if (s.tid > s.tenk[side]) {
            s.ordre[side] = hode(s, side);
            s.tenk[side] = s.tid + 9 + tall(s) * 5;
        }
        if (s.tid > 4 && knepNaa(s, side)) brukKnep(s, side, ut);
    }
    const med = s.skip.filter(inne);
    const tap = new Map<Slagskip, number>();
    const ram = (x: Slagskip, n: number) => tap.set(x, (tap.get(x) ?? 0) + n);
    for (const x of med) {
        if (x.blind && (x.blind -= dt) <= 0) delete x.blind;
        if (x.brann) {
            ram(x, dt * x.maks * 0.035);
            if ((x.brann -= dt) <= 0) delete x.brann;
        }
        const fiender = med.filter((y) => y.side !== x.side);
        if (!fiender.length) continue;
        let mot = finn(s, x.maal);
        if (!mot || !inne(mot) || mot.side === x.side) {
            delete x.maal;
            // Den nærmeste, men helst en som er svak, og ikke en som to alt slåss mot
            const verdi = (y: Slagskip) =>
                avstand(x, y) +
                y.mann * 1.6 +
                med.filter((z) => z !== x && z.kamp === y.id).length * 70;
            mot = fiender.reduce((a, b) => (verdi(b) < verdi(a) ? b : a));
        }
        const bundet = finn(s, x.kamp);
        if (bundet && inne(bundet) && bundet.side !== x.side) {
            // På dekk: den høyeste borden og de fleste folkene vinner
            const h = SKIPSTYPER[x.type].hoyde - SKIPSTYPER[bundet.type].hoyde;
            const mot_ = s.mot[x.side] > 0 ? 1.45 : 1;
            ram(
                bundet,
                dt *
                    x.mann *
                    STALL.dekk *
                    (1 + h * 0.14) *
                    mot_ *
                    (x.blind ? 0.3 : 1) *
                    (lenket(s, x) ? STALL.lenket : 1)
            );
            x.fart = 0;
            continue;
        }
        delete x.kamp;
        const vei = vil(s, x, mot);
        const a = vinkel(x, vei);
        const l = avstand(x, vei);
        // Skipet svinger mot målet, og glir litt når det snur
        const snu = Math.atan2(Math.sin(a - x.v), Math.cos(a - x.v));
        x.v += Math.max(-1.6 * dt, Math.min(1.6 * dt, snu));
        const maks = l < 14 ? 0 : seilfart(s, x, x.v) * Math.min(1, l / 40);
        x.fart += (maks - x.fart) * Math.min(1, dt * 1.6);
        x.x += Math.cos(x.v) * x.fart * dt;
        x.y += Math.sin(x.v) * x.fart * dt;
        x.y = Math.max(24, Math.min(FELT.h - 24, x.y));
        if (s.ordre[x.side] === 'trekk') {
            if (x.x < -30 || x.x > FELT.b + 30) {
                x.ute = 'flyktet';
                ut.push({ type: 'flyktet', skip: x.id });
                continue;
            }
        } else x.x = Math.max(24, Math.min(FELT.b - 24, x.x));
        if (x.sted && avstand(x, x.sted) < 18) delete x.sted;
        // Krokene kastes når skipet er nær nok og vil om bord
        const naer = fiender.reduce((p, q) => (avstand(x, q) < avstand(x, p) ? q : p));
        const vilBord = s.ordre[x.side] === 'bord' || x.maal === naer.id;
        if (vilBord && s.ordre[x.side] !== 'trekk' && avstand(x, naer) < STALL.naer) {
            x.kamp = naer.id;
            if (naer.kamp === undefined) naer.kamp = x.id;
            // Med full fart smeller det i baugen, og folk faller over bord
            for (const [a, b] of [
                [x, naer],
                [naer, x],
            ])
                ram(
                    b,
                    ((STALL.stot * a.maks) / 44) *
                        (a.fart / 74) ** 2 *
                        (0.6 + tall(s) * 0.8) *
                        (lenket(s, b) ? 0.3 : 1)
                );
            ut.push({ type: 'krok', skip: x.id, av: naer.id });
            continue;
        }
        // Bueskytterne
        x.lade -= dt;
        if (x.lade > 0 || x.blind) continue;
        const skudd = avstand(x, mot) < rekkevidde(s, x, mot) ? mot : naer;
        const langt = avstand(x, skudd);
        if (langt > rekkevidde(s, x, skudd)) continue;
        x.lade = STALL.skur;
        const h = SKIPSTYPER[x.type].hoyde - SKIPSTYPER[skudd.type].hoyde;
        // Piler med vinden bak treffer hardere, og mot vinden faller de i sjøen
        const vind = 1 + medvind(s, vinkel(x, skudd)) * 0.22;
        const kanon = s.kanon && x.type === 'holk';
        ram(
            skudd,
            x.mann *
                STALL.treff *
                (1 + h * 0.2) *
                vind *
                (0.6 + tall(s) * 0.8) *
                (kanon ? 1.5 : 1) *
                (lenket(s, skudd) ? STALL.blink : 1)
        );
        ut.push({ type: kanon ? 'kanon' : 'piler', fra: x.id, til: skudd.id, lengde: langt });
    }
    // Skipene legger seg ikke oppå hverandre
    for (const a of med)
        for (const b of med) {
            if (a.id >= b.id || a.kamp === b.id || b.kamp === a.id) continue;
            const l = avstand(a, b);
            if (l > 46 || !l) continue;
            const [dx, dy] = [
                ((a.x - b.x) / l) * (46 - l) * 2 * dt,
                ((a.y - b.y) / l) * (46 - l) * 2 * dt,
            ];
            if (a.kamp === undefined) [a.x, a.y] = [a.x + dx, a.y + dy];
            if (b.kamp === undefined) [b.x, b.y] = [b.x - dx, b.y - dy];
        }
    for (const [x, n] of tap) x.mann -= n;
    for (const x of med) {
        if (x.mann > 2 || !inne(x)) continue;
        x.mann = 0;
        const vinner = med.find(
            (y) => inne(y) && y.mann > 0 && y.side !== x.side && y.kamp === x.id
        );
        // Uten noen om bord driver skipet av. Noen ganger går det rett ned
        x.ute = vinner || tall(s) > 0.45 ? 'tatt' : 'sunket';
        ut.push({ type: x.ute, skip: x.id, av: vinner?.id });
        for (const y of med) if (y.kamp === x.id) delete y.kamp;
    }
    const igjen = ([0, 1] as const).map((n) => s.skip.some((x) => x.side === n && inne(x)));
    if (!igjen[0] || !igjen[1]) s.ferdig = igjen[0] ? 0 : igjen[1] ? 1 : 2;
    else if (s.tid > STALL.natt) s.ferdig = 2;
}

/** Spiller slaget ferdig uten eleven. */
export function avgjor(s: Slag) {
    while (s.ferdig === undefined) slagsteg(s, 0.1);
    return s;
}
/** Hvor sterk en flåte er. Folkene teller mest, og store skip litt ekstra. */
export const kraft = (skip: { type: Skipstype; hel: number }[]) =>
    skip.reduce(
        (n, x) => n + SKIPSTYPER[x.type].mann * x.hel * (1 + SKIPSTYPER[x.type].hoyde * 0.12),
        0
    );
