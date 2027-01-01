// Festningene på skjermen: murene, portene og hallen, beskjedene når en ring er tatt, livet til sjefen, og den
// store kista. Hvem som bor der og når de kommer tilbake, står i regler/festninger.ts og regler/reir.ts.

import { KNEPLYD, KNEPSYN, langsSonen } from './scene/knepsyn';
import type { Knep } from './regler/knep';
import * as T from 'three';
import { lyd } from './lyd';
import { iLava, tilHula, tilPlan } from './regler/borgplan';
import {
    FESTNINGER,
    PORT,
    dagnummer,
    delVed,
    iFestning,
    rekkevidde,
    ryddet,
    salen,
    tattIDag,
    type Festning,
} from './regler/festninger';
import type { Flate, Vegg } from './regler/flater';
import { bakke, gulv } from './regler/kart';
import {
    BOLGELANG,
    NOSTELANG,
    SJEFER,
    STOKKLANG,
    soner,
    sjefen,
    storslag,
    tryggeSoner,
    varseltid,
    type Kryp,
    type Sone,
    type Storslag,
} from './regler/kryp';
import { gjor } from './regler/spiller';
import { klem } from './regler/tall';
import { byggBorg, type Borgbygg, type Del, type Plass } from './scene/borgbygg';
import { Mange, felles, kvalitet, stoff } from './scene/bygg';
import * as is from './scene/festis';
import { festport, hallsoyle, rotter, rullestokk, trone, vakttaarn } from './scene/festmodeller';
import * as slagg from './scene/festslagg';
import * as vev from './scene/festvev';
import { HUSMODELLER } from './scene/husdeler';
import * as vrak from './scene/festvrak';
import { lysstoff, soylen } from './scene/funn';
import { kistekasse, kistelokk } from './scene/funnmodeller';
import { Flekker, Ildsted, type Ildfarge } from './scene/ild';
import { Lava } from './scene/lava';
import { baalmodell } from './scene/leirmodeller';
import { palisade, trolltelt } from './scene/modeller2';
import { Myk } from './scene/myk';
import type { Spill } from './spill';

/** Så langt unna ser du festningen. */
const SYN = 420,
    /** Palisadene er de samme som i leirene, bare større. */
    MURSTOR = 1.7;
type Bygd = {
    f: Festning;
    deler: Record<string, Del>;
    vegger: Vegg[];
    flater: Flate[];
    baal: Plass[];
    kiste: Plass;
    /** Midten av salen, der røyken stiger. */
    sal: { x: number; y: number; z: number; r: number };
} & Partial<Pick<Borgbygg, 'skjaer' | 'lys' | 'flekker' | 'lava'>>;
/** Fargen på røyken over salen (nær og på avstand), på det som spruter når sjefen slår, og på ilden. */
const PREG: Record<string, { royk: [string, string]; stov: string[]; ild: Ildfarge }> = {
    skog: { royk: ['#a79ca8', '#5f586a'], stov: ['#6b5138', '#8a6a48', '#4a3626'], ild: 0 },
    kyst: { royk: ['#9fc9bd', '#4f8f86'], stov: ['#d8fff4', '#6cc6c4', '#ffffff'], ild: 1 },
    fjell: { royk: ['#e6f6ff', '#b5dcf0'], stov: ['#ffffff', '#bfe9ff', '#8fd4f2'], ild: 2 },
    ild: { royk: ['#7a5a58', '#4a2f38'], stov: ['#ffb347', '#ff6a1f', '#4a4150'], ild: 0 },
    taake: { royk: ['#b9a6dc', '#6f55a0'], stov: ['#c08cff', '#ded6ea', '#3b2b5c'], ild: 3 },
};
/** Det som driver i lufta i hver borg: farge, størrelse, fart oppover og hvor mye det gløder. */
const LUFT: Record<
    string,
    { farger: string[]; s: number; opp: number; glo: boolean; dis: string; tett: number }
> = {
    kyst: {
        farger: ['#7dffc4', '#c8fff0'],
        s: 0.07,
        opp: 0.25,
        glo: true,
        dis: '#a9c9c6',
        tett: 0.17,
    },
    fjell: {
        farger: ['#dff6ff', '#8fe0ff'],
        s: 0.055,
        opp: -0.45,
        glo: true,
        dis: '#dff2ff',
        tett: 0.15,
    },
    ild: {
        farger: ['#ff7a2a', '#ffc04a'],
        s: 0.065,
        opp: 1.5,
        glo: true,
        dis: '#6a4a48',
        tett: 0.16,
    },
    taake: {
        farger: ['#c79aff', '#efe2ff'],
        s: 0.075,
        opp: 0.16,
        glo: true,
        dis: '#b9a9d6',
        tett: 0.24,
    },
};
/** Det som står under navnet når sjefen reiser seg. */
const TITTEL: Record<string, string> = {
    barke: 'Eldre enn skogen',
    draug: 'Han gikk aldri fra borde',
    fimbul: 'Vinteren har fått tenner',
    slagg: 'Født i ovnen',
    vev: 'Hun har ventet på deg',
};
/** Teltene og bålene i Barkeborgen: retning, meter fra midten og størrelse. */
const TELT: [number, number][] = [
        [1.12, 33.2],
        [1.95, 33],
        [-0.5, 33],
        [-1.4, 32.6],
        [-2.3, 33],
        [2.45 + Math.PI, 32.8],
        [3.25, 22],
        [1.9, 21.8],
        [0.9, 21.6],
        [0, 22],
        [5.6, 21.8],
    ],
    BAAL: [number, number, number][] = [
        [0.75, 28.6, 0.9],
        [-0.9, 28.6, 0.9],
        [1.5, 28.6, 0.9],
        [2.9, 17.2, 0.9],
        [4.75, 21.8, 1],
    ];
/** Barkeborgen: tre palisader av tømmer inni hverandre. */
const byggPalisader = (f: Festning): Omit<Bygd, 'f' | 'sal'> => {
    const ringer = f.palisader!,
        HALL = ringer[2].porter[0] + Math.PI,
        vegger: Vegg[] = [],
        sett = (v: number, d: number, s = 1, snu = 0, ned = 0.1): Plass & { s: number } => {
            const p = iFestning(f, v, d);
            return { x: p.x, z: p.z, y: bakke(p.x, p.z) - ned, r: p.r + snu, s };
        },
        vegg = (p: Plass, hl: number, hb: number, h: number) =>
            void vegger.push({ x: p.x, z: p.z, r: p.r, hl, hb, y0: p.y - 3, y1: p.y + h }),
        mur: Plass[] = [],
        porter: Plass[] = [],
        hallport: Plass[] = [],
        taarn: Plass[] = [];
    for (const [i, q] of ringer.entries()) {
        const apen = PORT / q.r,
            rest = Math.PI * 2 - 2 * apen,
            n = Math.round((rest * q.r) / (4 * MURSTOR - 0.45));
        for (const v of q.porter) {
            for (let k = 0; k < n; k++) {
                // Murene synker litt i bakken, så det aldri er en glipe under dem.
                const p = sett(v + apen + ((k + 0.5) / n) * rest, q.r, MURSTOR, 0, 0.7);
                mur.push(p);
                vegg(p, (rest * q.r) / n / 2 + 0.05, 0.4, 5.9);
            }
            // Porten vender ut mot den som kommer.
            (i === 2 ? hallport : porter).push(sett(v, q.r, i === 2 ? 0.95 : 1));
            for (const s of [-1, 1]) {
                vegg(sett(v + (s * 3.75) / q.r, q.r), 0.95, 0.55, 6);
                if (i === 2) continue;
                const t = sett(v + (s * 7.4) / q.r, q.r - 3.1);
                taarn.push(t);
                vegg(t, 1.5, 1.5, 6);
            }
        }
    }
    const telt = TELT.map(([v, d]) => sett(v, d, 1.05, Math.PI)),
        soyler = [0.62, 1.25, 1.9, 2.55].flatMap((v) =>
            [-1, 1].map((s) => sett(ringer[2].porter[0] + s * v, ringer[2].r - 2.4, 1, Math.PI))
        ),
        baal = [...BAAL.map(([v, d, s]) => sett(v, d, s, 0, 0)), sett(HALL, 0.01, 1.5, 0, 0)],
        tr = sett(HALL, ringer[2].r - 3.6, 1, Math.PI),
        kiste = sett(HALL + 0.42, ringer[2].r - 3.4, 1.5, Math.PI, 0);
    for (const t of telt) vegg(t, 1.5, 1.5, 3);
    for (const q of soyler) vegg(q, 0.6, 0.6, 5);
    vegg(tr, 1.9, 1.5, 3);
    vegg(kiste, 0.9, 0.7, 1.2);
    return {
        deler: {
            mur: { form: palisade, plasser: mur },
            porter: { form: () => festport(true), plasser: porter },
            hallport: { form: () => festport(false), plasser: hallport },
            taarn: { form: vakttaarn, plasser: taarn },
            telt: { form: trolltelt, plasser: telt, naer: true },
            soyler: { form: hallsoyle, plasser: soyler },
            baal: { form: baalmodell, plasser: baal, naer: true },
            trone: { form: trone, plasser: [tr] },
        },
        vegger,
        flater: [],
        baal,
        kiste,
    };
};
const byggFestning = (f: Festning): Bygd => {
    const h = salen(f);
    return {
        f,
        ...(f.borg ? byggBorg(f.borg) : byggPalisader(f)),
        sal: { x: h.x, y: gulv(h.x, h.z), z: h.z, r: h.r },
    };
};
/** Tingene som farer over bakken når et stort slag treffer. De er bare til pynt: slaget har alt truffet. */
type Pynteslag =
    'rot' | 'is' | 'glo' | 'skygge' | 'stein' | 'streng' | 'stokk' | 'bolge' | 'anker' | 'noste';
type Pynt = {
    slag: Pynteslag;
    x: number;
    z: number;
    r: number;
    t: number;
    s: number;
    vent: number;
};
/** Så lenge de ligger framme. */
const VARER: Record<Pynteslag, number> = {
    rot: 1.5,
    is: 1.6,
    glo: 1.1,
    skygge: 1.2,
    stein: 1.2,
    streng: 0.9,
    stokk: 0.75,
    bolge: 0.95,
    anker: 0.6,
    noste: 1.15,
};
const LYDEN: Record<Storslag, Parameters<typeof lyd>[0]> = {
    rot: 'knak',
    stokk: 'hardt',
    bolge: 'skvulp',
    anker: 'hardt',
    sprang: 'dunk',
    rimpust: 'knak',
    glohagl: 'hardt',
    sprekk: 'knak',
    vev: 'sving',
    skjul: 'brol',
    ringdans: 'sving',
    virvel: 'sving',
    ildsving: 'brann',
    ildspor: 'brann',
    flom: 'skvulp',
    kulper: 'skvulp',
    noster: 'dunk',
    garn: 'sving',
    ...KNEPLYD,
};

export class Festningene {
    private s: Spill;
    private her: Bygd | null = null;
    private vegg = stoff({}, 'vegg');
    /** Det samme, men uten mose: is, silke og stein som er varm. */
    private ren = stoff({}, 'vegg');
    /** Isen er blank og klar. */
    private isen = stoff({}, 'vegg');
    /** Til det som farer opp av bakken når sjefen slår. */
    private slagstoff = stoff();
    private flekk: Flekker;
    /** Lys som legges oppå: skjæret rundt lyktene, og gnister og snøkorn i lufta. */
    private glod: Myk;
    private lava: Lava | null = null;
    /** Når sjefen sist reiste seg mot deg. */
    private motte = -999;
    /** Delene til hver borg du har vært nær, så de bare bygges én gang. */
    private bygde = new Map<string, Mange>();
    /** Delene som ikke er bygd ennå. Én blir ferdig i hvert bilde, så spillet aldri stopper opp. */
    private ko: string[] = [];
    private kasse: Mange;
    private lokk: Mange;
    private kistelys: Mange;
    private slagene: Partial<Record<Pynteslag, Mange>> = {};
    private taake: Myk;
    private royk: Myk;
    private pynt: Pynt[] = [];
    private vent = 0;
    private apnes = -1;
    private bar = false;
    /** Ringene vi har sett noen i, og de vi har sagt er tatt. */
    private sett = new Set<number>();
    private tomme = new Set<number>();
    private levdeSist = -99;
    readonly baal: Ildsted[] = [];
    /** Lykter, krystaller og lava som lyser opp rommene, også om dagen. */
    readonly lys: Ildsted[] = [];
    constructor(s: Spill) {
        this.s = s;
        this.ren.userData.ren = this.slagstoff.userData.ren = 1;
        this.isen.userData.ren = 2;
        const m = stoff();
        this.kasse = new Mange(s.ute, kistekasse(), 1, m).hvert();
        this.lokk = new Mange(s.ute, kistelokk(), 1, m).hvert();
        this.kistelys = new Mange(
            s.ute,
            new T.PlaneGeometry(1, 1).translate(0, 0.5, 0),
            1,
            lysstoff(soylen()),
            false
        );
        this.kistelys.m.renderOrder = 3;
        this.royk = new Myk(s.ute, 40, { kant: 0 });
        this.taake = new Myk(s.ute, 130, { kant: 0 });
        this.glod = new Myk(s.ute, 190, { lys: true, kant: 0 });
        this.flekk = new Flekker(s.ute, 16);
        const ellers = s.natur.utenGress;
        s.natur.utenGress = (x, z) => {
            const f = this.her?.f;
            if (f) {
                const d = Math.hypot(f.x - x, f.z - z),
                    r = rekkevidde(f);
                // I gården er alt tråkket ned. Utenfor står det tuster igjen.
                if (
                    d < r + 5 &&
                    (delVed(f, x, z) > (f.borg ? -1 : 0) ||
                        Math.abs((x * 7.3 + z * 3.1) % 1) < 0.72)
                )
                    return true;
            }
            return ellers?.(x, z) ?? false;
        };
    }
    private byggNeste() {
        const { her, s } = this,
            navn = this.ko.shift();
        if (!her || !navn) return;
        const d = her.deler[navn],
            id = `${her.f.id}:${navn}`;
        if (!this.bygde.has(id))
            this.bygde.set(
                id,
                new Mange(
                    s.ute,
                    d.form(),
                    d.plasser.length,
                    her.f.id === 'fjell' ? this.isen : her.f.borg ? this.ren : this.vegg
                ).hvert()
            );
    }
    private slagdel(q: Pynteslag) {
        const lag: Record<Pynteslag, [() => T.BufferGeometry, number]> = {
            rot: [rotter, 20],
            is: [is.istapper, 30],
            glo: [slagg.glotunge, 48],
            skygge: [vev.skygge, 40],
            stein: [slagg.glostein, 20],
            streng: [vev.streng, 16],
            stokk: [rullestokk, 4],
            bolge: [vrak.bolge, 8],
            anker: [() => vrak.anker(1.9), 2],
            noste: [HUSMODELLER.rullenoste, 5],
        };
        return (this.slagene[q] ??= new Mange(
            this.s.ute,
            lag[q][0](),
            lag[q][1],
            this.slagstoff
        ).hvert());
    }
    /** Punkter langs en bane eller i en vifte, der noe skyter opp av bakken utover fra sjefen. */
    private langs(q: Sone, slag: Pynteslag, tett: number, s = 1): Pynt[] {
        const ut: Pynt[] = [];
        if (q.form === 'ring') return [{ slag, x: q.x, z: q.z, r: q.r, t: 0, s, vent: 0 }];
        for (let d = 2.4; d < q.l; d += tett) {
            const halv = q.form === 'vifte' ? q.halv : 0,
                n = Math.max(1, Math.round((2 * halv * d) / tett));
            for (let i = 0; i < n; i++) {
                const v = q.v + (n > 1 ? (i / (n - 1) - 0.5) * 2 * halv * 0.88 : 0);
                ut.push({
                    slag,
                    x: q.x + Math.sin(v) * d,
                    z: q.z + Math.cos(v) * d,
                    r: d * 3 + i,
                    t: 0,
                    s: s * (0.75 + ((d * 7 + i * 3) % 1) * 0.4),
                    vent: d * 0.012,
                });
            }
        }
        return ut;
    }
    /** Et knep fra et vanlig monster: det samme, men mindre og rett på bakken der det traff. */
    knep(k: Kryp, navn: Knep) {
        const { s } = this,
            { slag, tett, s: st, farger, glo, opp } = KNEPSYN[navn],
            v = klem(1.2 - Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z) / 28, 0, 1),
            alle = soner(k);
        if (slag) for (const q of alle) this.pynt.push(...this.langs(q, slag, tett ?? 1.6, st));
        for (const q of alle)
            for (const [x, z] of langsSonen(q))
                s.effekter.sprut(x, gulv(x, z) + 0.2, z, alle.length > 2 ? 4 : 6, farger, {
                    fart: 3,
                    opp: opp ?? 4.5,
                    s: 0.2,
                    glo,
                });
        if (navn !== 'tromme') s.kamera.stot(0.14 * v);
        lyd(KNEPLYD[navn], 0.7 * v);
    }
    /** Sjefen kom med et stort slag. Røttene spretter opp, bølgene går, eller mørket griper. */
    smell(k: Kryp) {
        const { s } = this,
            navn = storslag(k)?.navn;
        if (!navn) return;
        if (navn in KNEPSYN) return this.knep(k, navn as Knep);
        const alle = soner(k),
            trygge = tryggeSoner(k),
            stov =
                PREG[
                    FESTNINGER.find((f) => f.sjef === k.verv)?.id ??
                        (k.verv === 'gneist' ? 'ild' : k.verv === 'anders' ? 'kyst' : 'skog')
                ].stov,
            en = (slag: Pynteslag, r = k.r): Pynt => ({
                slag,
                x: k.x,
                z: k.z,
                r,
                t: 0,
                s: 1,
                vent: 0,
            }),
            nye: Pynt[] = [];
        for (const [i, q] of alle.entries())
            if (navn === 'stokk') nye.push(en('stokk'));
            else if (navn === 'bolge') nye.push(en('bolge', q.form === 'bane' ? q.v : 0));
            else if (navn === 'flom') nye.push({ ...en('bolge'), x: q.x, z: q.z });
            else if (navn === 'noster') nye.push(en('noste', q.form === 'bane' ? q.v : 0));
            else if (navn === 'anker') nye.push(en('anker'));
            else if (navn === 'rot') nye.push({ ...en('rot', k.r + i), x: q.x, z: q.z, s: 1.05 });
            else if (navn === 'glohagl')
                nye.push(
                    { ...en('glo', i), x: q.x, z: q.z, s: 1 },
                    { ...en('stein', i), x: q.x, z: q.z }
                );
            else if (navn === 'sprekk')
                nye.push(...(q.form === 'ring' ? [] : this.langs(q, 'glo', 2)));
            else if (navn === 'ildsving' || navn === 'ildspor')
                nye.push(...this.langs(q, 'glo', navn === 'ildspor' ? 1.7 : 2.3, 0.85));
            else if (navn === 'rimpust') nye.push(...this.langs(q, 'is', 2.9, 0.7));
            else if (navn === 'sprang')
                for (let n = 0; n < 9; n++) {
                    const v = n * 0.698;
                    nye.push({
                        ...en('is', n),
                        x: q.x + Math.sin(v) * 3.2,
                        z: q.z + Math.cos(v) * 3.2,
                        s: 0.85,
                    });
                }
            else if (navn === 'vev' && q.form === 'bane') nye.push(en('streng', q.v));
            else if (navn === 'skjul' && q.form === 'ring')
                for (let n = 0; n < 60 && nye.length < 40; n++) {
                    const d = 2.5 + Math.sqrt(n / 60) * 15,
                        x = q.x + Math.sin(n * 2.4) * d,
                        z = q.z + Math.cos(n * 2.4) * d;
                    if (trygge.some((t) => Math.hypot(t.x - x, t.z - z) < 3.6)) continue;
                    nye.push({ ...en('skygge', n), x, z, s: 0.8 + (n % 4) * 0.15, vent: d * 0.01 });
                }
        this.pynt.push(...nye);
        s.kamera.stot(0.3 * klem(1.4 - Math.hypot(k.x - s.jeg.x, k.z - s.jeg.z) / 30, 0, 1));
        lyd(LYDEN[navn], 0.9);
        lyd('dunk', 0.9);
        const steder = nye.filter(
            (q) => !['stokk', 'streng', 'anker', 'bolge', 'noste'].includes(q.slag)
        );
        // Vannet spruter høyt opp av hver kulp.
        for (const q of navn === 'kulper' ? alle : [])
            for (let n = 0; n < 4; n++)
                s.effekter.sprut(
                    q.x + Math.sin(n * 1.571) * n * 0.45,
                    gulv(q.x, q.z) + 0.2,
                    q.z + Math.cos(n * 1.571) * n * 0.45,
                    9,
                    n % 2 ? '#e4f2f4' : '#7fb4c4',
                    { fart: 2.6, opp: 11, s: 0.34 }
                );
        // Garnet pisker opp støvet i de to ringene hun svinger det i.
        if (navn === 'garn')
            for (let n = 0; n < 22; n++) {
                const v = n * 2.4,
                    d = n < 6 ? 1.2 + n * 0.4 : 7.6 + ((n * 5) % 11) * 0.5,
                    [x, z] = [k.x + Math.sin(v) * d, k.z + Math.cos(v) * d];
                s.effekter.sprut(x, gulv(x, z) + 0.3, z, 5, ['#c8432f', '#e8b04a', '#efeaf6'], {
                    fart: 3,
                    opp: 5,
                    s: 0.28,
                });
            }
        for (const q of steder.length
            ? steder.filter((_, i) => i % 3 === 0 || steder.length < 12)
            : [en('is')])
            s.effekter.sprut(q.x, gulv(q.x, q.z) + 0.2, q.z, 9, stov, {
                fart: 4,
                opp: 7,
                s: 0.24,
                glo: ['glohagl', 'sprekk', 'ildsving', 'ildspor'].includes(navn),
            });
    }
    private finn() {
        const { s } = this,
            j = s.jeg,
            f =
                FESTNINGER.find(
                    (q) => Math.hypot(q.x - j.x, q.z - j.z) < SYN + (this.her ? 40 : 0)
                ) ?? null;
        if (f === (this.her?.f ?? null)) return;
        s.hoyder.sett('leir:festning', null);
        this.her = f && byggFestning(f);
        this.baal.length = this.lys.length = 0;
        if (this.lava) this.lava.m.visible = f?.id === 'ild';
        this.sett.clear();
        this.tomme.clear();
        this.apnes = -1;
        if (!this.her || !f) return;
        this.ko = Object.keys(this.her.deler);
        for (const q of ryddet(f)) s.natur.rydd(q.x, q.z, q.d);
        s.natur.glemGress(f.x, f.z, rekkevidde(f) + 7);
        s.hoyder.sett('leir:festning', { vegger: this.her.vegger, flater: this.her.flater });
        for (const b of this.her.baal) {
            const st = typeof b.s === 'number' ? b.s : 1,
                q = new Ildsted(b.x, b.y + 0.55 * st + 0.1, b.z, st, 0.5);
            q.farge = PREG[f.id].ild;
            this.baal.push(q);
        }
        for (const b of this.her.lys ?? []) {
            const q = new Ildsted(b.x, b.y, b.z, 0);
            q.farge = PREG[f.id].ild;
            this.lys.push(q);
        }
        if (this.her.lava?.length) this.lava ??= new Lava(s.ute, this.her.lava);
    }
    steg(dt: number) {
        const { s } = this;
        for (const p of this.pynt) p.t += dt;
        this.pynt = this.pynt.filter((p) => p.t < VARER[p.slag] + p.vent);
        if (s.hule) return;
        if ((this.vent -= dt) < 0) {
            this.vent = 0.3;
            this.finn();
            if (this.her) this.folg(this.her);
        }
        this.brenn();
        const bo = this.her?.f.borg;
        s.himmel.iIsen = bo?.id === 'fjell' && tilHula(...tilPlan(bo, s.jeg.x, s.jeg.z), false) < 1;
        if (this.her && this.apnes >= 0) {
            const for_ = this.apnes;
            this.apnes += dt;
            if (for_ <= 0.75 && this.apnes > 0.75) this.spreng(this.her);
        }
    }
    /** Lavaen i Slaggverket brenner den som faller uti. */
    private brenn() {
        const { s } = this,
            f = this.her?.f,
            j = s.jeg;
        if (!f?.borg || f.id !== 'ild' || !iLava(...tilPlan(f.borg, j.x, j.z))) return;
        if (j.y > gulv(j.x, j.z) + 0.4 || s.nede > 0 || s.usaarbar > 0) return;
        s.skadet(Math.round(10 + f.niva * 0.6), j.x, j.z, 0);
        s.effekter.sprut(j.x, j.y + 0.3, j.z, 14, PREG.ild.stov, {
            fart: 2,
            opp: 6,
            s: 0.2,
            glo: true,
        });
        lyd('damp', 0.8);
    }
    private folg({ f, sal }: Bygd) {
        const { s } = this,
            { sp } = s,
            d = Math.hypot(f.x - s.jeg.x, f.z - s.jeg.z);
        if (d < 85 && s.nede <= 0 && !sp.gjort[`sett:festning:${f.id}`]) {
            gjor(sp, `sett:festning:${f.id}`);
            s.tavle.nyttSted(f.navn, `Festning, nivå ${f.niva}. Ta med noen venner!`);
        }
        const sjef = s.fiender.liste.find((k) => k.verv === f.sjef);
        if (sjef && sjef.t !== 'dod') this.levdeSist = s.naa;
        // Den som falt i kampen, får også sin del når vennene slår sjefen.
        else if (sjef && s.naa - this.levdeSist < 5 && d < 90) this.vant(f);
        const kamp =
            !!sjef &&
            sjef.t !== 'dod' &&
            s.nede <= 0 &&
            Math.hypot(sal.x - s.jeg.x, sal.z - s.jeg.z) < sal.r + 4;
        if (kamp)
            s.tavle.sett({
                sjef: {
                    navn: `${sjefen(sjef)!.navn}, nivå ${f.niva + 5}`,
                    liv: Math.ceil(sjef.liv),
                    maks: sjef.maks,
                },
            });
        else if (this.bar) s.tavle.sett({ sjef: null });
        if (kamp && !this.bar && s.naa - this.motte > 45) this.reiser(sjef, f);
        if (kamp) this.motte = s.naa;
        this.bar = kamp;
        if (d > rekkevidde(f) + 23 || s.nede > 0) return;
        const igjen = [0, 0, 0];
        for (const k of s.fiender.liste) {
            if (k.t === 'dod') continue;
            // Vaktene utenfor porten hører til den første delen.
            if (Math.hypot(k.hx - f.x, k.hz - f.z) < rekkevidde(f) + 22)
                igjen[Math.max(0, delVed(f, k.hx, k.hz))]++;
        }
        for (const n of [0, 1]) {
            if (igjen[n]) {
                this.sett.add(n);
                if (igjen[n] > 3) this.tomme.delete(n);
            } else if (this.sett.has(n) && !this.tomme.has(n)) {
                this.tomme.add(n);
                lyd('fro');
                s.tavle.si(
                    n
                        ? `${f.deler[1].tatt} Nå er det bare ${SJEFER[f.sjef].navn} igjen.`
                        : f.deler[0].tatt,
                    'god'
                );
            }
        }
    }
    /** Første gang du kommer inn i salen: han brøler, bakken rister, og støvet står rundt ham. */
    private reiser(k: Kryp, f: Festning) {
        const { s } = this,
            y = gulv(k.x, k.z);
        s.tavle.nyttSted(SJEFER[f.sjef].navn, TITTEL[f.sjef]);
        lyd('brol', 1);
        lyd('dunk', 1);
        s.kamera.stot(0.45);
        for (let i = 0; i < 8; i++)
            s.effekter.sprut(
                k.x + Math.sin(i * 0.785) * 2.4,
                y + 0.3,
                k.z + Math.cos(i * 0.785) * 2.4,
                7,
                PREG[f.id].stov,
                { fart: 5, opp: 6, s: 0.24, liv: 0.9, glo: f.id !== 'skog' }
            );
    }
    private vant(f: Festning) {
        const { s } = this,
            { sp } = s;
        if (tattIDag(sp.gjort, f)) return;
        gjor(sp, `festning:${f.id}`);
        gjor(sp, 'festning');
        sp.gjort[`festdag:${f.id}`] = dagnummer();
        sp.gjort[`festkiste:${f.id}`] = 1;
        s.gaKamp(20);
        s.tavle.sett({ sjef: null });
        s.tavle.nyttSted(`${SJEFER[f.sjef].navn} er slått`, `${f.navn} er tom til i morgen`);
        lyd('seier');
        s.lagre?.();
        s.nett?.lagre();
    }
    private laast(f: Festning) {
        return !this.s.sp.gjort[`festkiste:${f.id}`];
    }
    bruk() {
        const { s, her } = this,
            j = s.jeg;
        if (!her || this.apnes >= 0) return null;
        const { f, kiste: k } = her;
        if (Math.hypot(k.x - j.x, k.z - j.z) > 3.8 || Math.abs(k.y - j.y) > 3) return null;
        if (!this.laast(f))
            return {
                tekst: 'Åpne den store kista',
                gjor: () => {
                    this.apnes = 0;
                    j.vilR = Math.atan2(k.x - j.x, k.z - j.z);
                    lyd('kiste');
                },
            };
        const tatt = tattIDag(s.sp.gjort, f);
        return {
            tekst: tatt ? 'Kista er tom' : 'Kista er låst',
            gjor: () => {
                lyd('nei');
                s.tavle.si(
                    tatt
                        ? 'Du har tatt festningen i dag. I morgen er den full igjen.'
                        : `${SJEFER[f.sjef].navn} har nøkkelen.`
                );
            },
        };
    }
    private spreng({ f, kiste: k }: Bygd) {
        const { s } = this,
            y = k.y + 1.2,
            [fra, til] = f.penger;
        delete s.sp.gjort[`festkiste:${f.id}`];
        for (let i = 0; i < 4; i++)
            s.effekter.sprut(k.x, y + i * 0.5, k.z, 22, ['#ffcf4a', '#fff2b0', '#8fe0ff'], {
                fart: 6,
                opp: 10,
                s: 0.2,
                liv: 1.6,
                g: 9,
                glo: true,
            });
        s.kamera.stot(0.25);
        lyd('skatt');
        s.faPenger(Math.round(fra + Math.random() * (til - fra)), k.x, y + 0.6, k.z);
        for (const [ting, n] of f.ting) s.slippTing(ting, n, k.x, y, k.z);
        s.skatter.fra(`festning:${f.id}`, k.x, y, k.z);
        s.tavle.endret();
        s.lagre?.();
        s.nett?.lagre();
    }
    tegn() {
        this.byggNeste();
        const { s, her } = this,
            alle = [
                ...this.bygde.values(),
                this.kasse,
                this.lokk,
                this.kistelys,
                ...Object.values(this.slagene),
            ];
        for (const m of alle) m.tom();
        this.royk.tom();
        this.taake.tom();
        this.glod.tom();
        this.flekk.tom();
        if (her) {
            const c = s.kamera.c.position,
                d = Math.hypot(her.f.x - c.x, her.f.z - c.z);
            for (const [navn, del] of Object.entries(her.deler)) {
                const m = this.bygde.get(`${her.f.id}:${navn}`);
                if (!m || (del.naer && d > 200)) continue;
                for (const p of del.plasser) m.legg(p.x, p.y, p.z, p.r, p.s, p.rx, p.rz);
            }
            // Røyken fra hallen ses over hele skogen.
            for (let k = 0; k < 40; k++) {
                const g = (s.naa * 0.04 + k / 40) % 1;
                this.royk.legg(
                    her.sal.x + g * g * 14 + Math.sin(k * 2.1 + g * 5) * g * 2,
                    her.sal.y + 2 + g * 48,
                    her.sal.z + Math.cos(k * 1.7 + g * 4) * g * 2,
                    1.2 + g * 8,
                    PREG[her.f.id].royk[d > 60 ? 1 : 0],
                    0.6 * Math.min(1, g * 8) * (1 - g),
                    { r: k + g * 2 }
                );
            }
            if (d < 120) this.tegnKista(her, c);
            if (LUFT[her.f.id] && d < 130) this.stemning(her, c);
        }
        for (const k of s.fiender.liste) if (sjefen(k)) this.lader(k);
        for (const p of this.pynt) this.tegnPynt(p);
        for (const m of Object.values(this.slagene)) if (!alle.includes(m)) alle.push(m);
        for (const m of alle) m.ferdig();
        this.royk.ferdig();
        this.taake.ferdig();
        this.glod.ferdig();
        this.flekk.ferdig();
    }
    /** Lufta i borgen: skjær rundt lyktene, gnister eller snø som driver, og dis langs gulvet. */
    private stemning({ f, sal, skjaer = [], flekker = [] }: Bygd, c: T.Vector3) {
        const { s } = this,
            t = s.naa,
            L = LUFT[f.id],
            natt = felles.natt.value,
            enkel = kvalitet.niva < 1,
            brok = (n: number) => n - Math.floor(n);
        for (const [i, q] of skjaer.entries()) {
            const d = Math.hypot(q.x - c.x, q.y - c.y, q.z - c.z);
            if (d > 75) continue;
            // Lyktene flakrer litt, hver for seg. Helt inntil toner skjæret ut.
            const a = (0.42 + 0.3 * natt) * klem((75 - d) / 20, 0, 1) * klem((d - 2) / 5, 0, 1);
            this.glod.legg(
                q.x,
                q.y,
                q.z,
                q.s * (1 + 0.06 * Math.sin(t * (3 + (i % 5)) + i * 2)),
                q.farge,
                a,
                { glo: 1 }
            );
        }
        for (const q of flekker)
            if (Math.hypot(q.x - c.x, q.z - c.z) < 60)
                this.flekk.legg(f.id === 'fjell' ? 'is' : 'vann', q.x, q.y + 0.06, q.z, q.s, 1);
        if (Math.hypot(f.x - s.jeg.x, f.z - s.jeg.z) > rekkevidde(f) + 12) return;
        // Kornene fyller en boks rundt kameraet. Den som driver ut på den ene sida, kommer inn på den andre.
        const B = 26,
            H = 9,
            y0 = s.jeg.y;
        for (let i = 0; i < (enkel ? 24 : 60); i++) {
            const a = brok(i * 0.618034),
                b = brok(i * 0.754878),
                e = brok(i * 0.569841),
                x = brok(a + (Math.sin(t * 0.3 + i) * 0.5 - c.x) / B) - 0.5,
                z = brok(b + (Math.cos(t * 0.26 + i * 1.7) * 0.5 - c.z) / B) - 0.5,
                h = brok(e + (t * L.opp * (0.6 + a * 0.8)) / H),
                kant = klem((0.5 - Math.max(Math.abs(x), Math.abs(z))) * 8, 0, 1);
            this.glod.legg(
                c.x + x * B,
                y0 + h * H,
                c.z + z * B,
                L.s * (0.6 + b),
                L.farger[i % 2],
                kant *
                    Math.min(1, h * 6, (1 - h) * 4) *
                    (0.65 + 0.35 * Math.sin(t * 2.2 + i * 2.4)),
                { glo: 1 }
            );
        }
        // Dis som siger langs gulvet i salen og rundt deg.
        for (let i = 0; i < (enkel ? 6 : 16); i++) {
            const isal = i % 2 === 0,
                v = i * 2.4 + t * 0.02 * (i % 3 ? 1 : -1),
                d = isal ? sal.r * (0.35 + 0.6 * brok(i * 0.618)) : 7 + 9 * brok(i * 0.37),
                x = (isal ? sal.x : s.jeg.x) + Math.sin(v) * d,
                z = (isal ? sal.z : s.jeg.z) + Math.cos(v) * d,
                y = gulv(x, z);
            // På tårnet er kanten rett ved siden av veien. Dis hører til der du går, ikke ni meter under.
            if (Math.abs(y - s.jeg.y) > 3.5) continue;
            this.taake.legg(
                x,
                y + 0.5,
                z,
                2.4 + (i % 3) * 0.7,
                L.dis,
                L.tett * (0.7 + 0.3 * Math.sin(t * 0.4 + i)),
                {
                    r: i + t * 0.03,
                    lang: 0.5,
                }
            );
        }
    }
    /** Det du ser mens han lader opp: slagg på vei ned, eller mørket som stiger. */
    private lader(k: Kryp) {
        const navn = k.t === 'varsel' ? storslag(k)?.navn : undefined;
        if (navn === 'glohagl' && k.tid < 0.7)
            for (const [i, q] of soner(k).entries())
                this.slagdel('stein').legg(
                    q.x + k.tid * 6,
                    gulv(q.x, q.z) + k.tid * 34 + 0.5,
                    q.z,
                    i + k.tid * 9,
                    0.95,
                    k.tid * 7
                );
        if (navn !== 'skjul') return;
        const a = 1 - k.tid / varseltid(k),
            trygge = tryggeSoner(k);
        for (let n = 0; n < 88; n++) {
            const d = 1.5 + Math.sqrt(n / 88) * 16,
                v = n * 2.4 + a * 0.5,
                x = k.x + Math.sin(v) * d,
                z = k.z + Math.cos(v) * d;
            if (trygge.some((t) => Math.hypot(t.x - x, t.z - z) < 4)) continue;
            this.taake.legg(x, gulv(x, z) + 0.5 + (n % 3) * 0.35, z, 2.2 + a, '#3d2b5e', 0.42 * a, {
                r: n,
            });
        }
    }
    private tegnPynt(p: Pynt) {
        const t = p.t - p.vent;
        if (t < 0) return;
        const m = this.slagdel(p.slag),
            hele = VARER[p.slag],
            slutt = klem((hele - t) / 0.35, 0, 1);
        if (p.slag === 'noste') {
            // De ruller av gårde, og spretter litt på veien.
            const l = klem(t / (hele - 0.15), 0, 1) * NOSTELANG,
                x = p.x + Math.sin(p.r) * l,
                z = p.z + Math.cos(p.r) * l;
            m.legg(
                x,
                gulv(x, z) + 1.15 + Math.abs(Math.sin(t * 9)) * 0.5,
                z,
                p.r,
                Math.min(1, slutt * 2.3),
                l / 1.25
            );
        } else if (p.slag === 'stokk' || p.slag === 'bolge') {
            const stokk = p.slag === 'stokk',
                l = klem(t / (hele - 0.15), 0, 1) * (stokk ? STOKKLANG : BOLGELANG - 1),
                x = p.x + Math.sin(p.r) * l,
                z = p.z + Math.cos(p.r) * l;
            m.legg(
                x,
                gulv(x, z) + (stokk ? 0.8 : -0.1),
                z,
                p.r,
                Math.min(1, slutt * 2.3) * (stokk ? 1 : klem(0.5 + t * 3, 0, 1.05)),
                stokk ? l / 0.8 : 0
            );
        } else if (p.slag === 'anker') {
            // Rundt og rundt i ei lenke, rett over bakken.
            const v = p.r + (t / hele) * 7.5;
            for (let i = 0; i < 2; i++) {
                const a = v - i * 0.22,
                    x = p.x + Math.sin(a) * 6.6,
                    z = p.z + Math.cos(a) * 6.6;
                m.legg(x, gulv(x, z) + 1.2, z, a, (i ? 0.75 : 1) * slutt);
            }
        } else if (p.slag === 'streng')
            m.legg(p.x, gulv(p.x, p.z) + 0.15, p.z, p.r, [
                slutt,
                slutt,
                19 * klem(t / 0.12, 0.05, 1),
            ]);
        else if (p.slag === 'stein')
            m.legg(p.x, gulv(p.x, p.z) + 0.2 - (1 - slutt) * 1.2, p.z, p.r, 0.95);
        else {
            const opp = klem(t / 0.1, 0, 1) * klem((hele - t) / 0.6, 0, 1);
            m.legg(p.x, gulv(p.x, p.z) - (1 - opp) * 2.8 * p.s, p.z, p.r, p.s);
        }
    }
    private tegnKista({ f, kiste: k }: Bygd, c: T.Vector3) {
        const st = 1.5,
            klar = !this.laast(f),
            a = this.apnes,
            aapen =
                a >= 0 ? klem((a - 0.68) * 5, 0, 1) : !klar && tattIDag(this.s.sp.gjort, f) ? 1 : 0,
            rist = a >= 0 && a < 0.75 ? Math.sin(a * 60) * 0.05 : 0,
            r = k.r + rist;
        this.kasse.legg(k.x, k.y, k.z, r, st);
        this.lokk.legg(
            k.x - Math.sin(r) * 0.41 * st,
            k.y + 0.66 * st,
            k.z - Math.cos(r) * 0.41 * st,
            r,
            st,
            -1.95 * (1 - (1 - aapen) ** 3)
        );
        if (klar)
            this.kistelys.legg(k.x, k.y + 0.3, k.z, Math.atan2(c.x - k.x, c.z - k.z), [3.4, 16, 1]);
        if (a > 2.4) this.apnes = -1;
    }
    dispose() {
        this.royk.dispose();
        this.taake.dispose();
        this.glod.dispose();
    }
}
