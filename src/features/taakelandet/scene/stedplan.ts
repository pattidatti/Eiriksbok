// Tegningen av et sted: hva som står hvor, hva du kan gå på og inn i, og hvem som er der. Både basene og gårdene
// settes sammen med dette.

import * as T from 'three';
import { bakke } from '../regler/kart';
import type { Flate } from '../regler/flater';
import type { Sone, Vegg } from './by';
import { HUSENE, INFO, K } from './hus';
import type { Utseende } from './figur';
import type { Rolle } from './roller';
import type { Skiltplass } from './skilt';
import { HALLER, HALLHOYDE, TORGHUS, type Hallnavn } from './torgdeler';
import type { Toystoff } from './toystoff';

export type Plassering = {
    m: string;
    x: number;
    z: number;
    r?: number;
    s?: number;
    y?: number;
    c?: string;
};
const HUSMAL: Record<string, [number, number, number]> = {
    bod: [3.2, 1.4, 2.6],
    trolltelt: [3.6, 3.6, 3.4],
    totem: [1.2, 1.2, 6],
    gryte: [1.6, 1.4, 1.2],
    ovn: [2.2, 2, 1.6],
    smie: [1.8, 1.4, 2],
    arbeidsbenk: [2.2, 1, 1.05],
    vogn: [2, 3, 1.4],
    bronn: [2.3, 2.3, 1],
    palisade: [4, 0.7, 3],
    sperring: [6, 1.1, 1.6],
    tonne: [0.9, 0.9, 0.95],
    kasse: [0.9, 0.9, 0.85],
    sekker: [1.6, 1, 0.7],
    hoy: [1.5, 1.05, 0.8],
    ved: [2.5, 0.9, 1.35],
    krakk: [1.9, 0.5, 0.45],
    langbord: [1.9, 0.85, 0.87],
    kiste: [1.2, 0.8, 0.9],
    kar: [1.15, 1.15, 0.55],
    hagetre: [0.6, 0.6, 1.8],
};
/** Hvor folk står og sitter, og hva de gjør der. */
export type Landsbyjobb = {
    slag: 'smed' | 'selge' | 'kokk' | 'sitte' | 'feie' | 'prate' | 'vakt';
    x: number;
    z: number;
    r: number;
    /** Føttene, for den som står oppe på en mur. */
    y?: number;
    rolle?: Rolle;
    /** Den som har et navn alle kjenner. */
    hvem?: { navn: string; rolle: string };
    ser?: Utseende;
    /** Det personen sier når du kommer bort, etter tur. */
    sier?: string[];
};
/** Et sted å tegne: et av stedene på kartet, eller en gård i nærheten. */
export type Tegnested = {
    i: number;
    x: number;
    z: number;
    land: string;
    hus: number;
    stengt: boolean;
};
export type Plan = {
    ting: Plassering[];
    vegger: Vegg[];
    /** Tak du kan gå på, og vegger du kan klatre i. */
    flater: Flate[];
    soner: Sone[];
    lykter: T.Vector3[];
    baal: T.Vector3[];
    piper: [number, number, number][];
    folk: Landsbyjobb[];
    honer: [number, number][];
    toy: Toystoff | null;
    /** Skiltene over det du kan bruke. */
    skilt: Skiltplass[];
    /** Nivået på stedet. Det bestemmer hva vaktene har på seg. */
    lag: number;
};
export const tomPlan = (): Plan => ({
    ting: [],
    vegger: [],
    flater: [],
    soner: [],
    lykter: [],
    baal: [],
    piper: [],
    folk: [],
    honer: [],
    toy: null,
    skilt: [],
    lag: 1,
});
/** Målene på et hus. Det må være bygd én gang først, og det blir det her. */
export const husmaal = (navn: string) => {
    if (!INFO[navn]) {
        K.fin = false;
        (HUSENE[navn] ?? TORGHUS[navn])().dispose();
        K.fin = true;
    }
    return INFO[navn];
};
/** Fargene på flagget i hver del av landet. */
export const FLAGG: Record<string, [string, string]> = {
    dal: ['#5f9a63', '#fff4dc'],
    skog: ['#3f7a48', '#ffcf5a'],
    kyst: ['#3f7fa8', '#fff4dc'],
    fjell: ['#7f8fc0', '#ffffff'],
    ild: ['#d8703a', '#4a2f42'],
    taake: ['#7a5fa8', '#d9c4ea'],
};

export type Verktoy = ReturnType<typeof verktoy>;
/** Det som trengs for å sette ut ting på et sted, og holde orden på vegger, tak, lys og røyk. */
export const verktoy = (s: { x: number; z: number }, ut: Plan) => {
    /** Et punkt i forhold til noe som står i x, z og er snudd `v`. */
    const ved = (x: number, z: number, v: number, dx: number, dz: number): [number, number] => [
        x + Math.cos(v) * dx + Math.sin(v) * dz,
        z - Math.sin(v) * dx + Math.cos(v) * dz,
    ];
    const settPaa = (m: string, x: number, z: number, vri: number, c?: string, st = 1) => {
        ut.ting.push({ m, x, z, r: vri, c, s: st });
        const h = HUSMAL[m];
        if (h)
            ut.vegger.push({
                x,
                z,
                hl: (h[0] * st) / 2,
                hb: (h[1] * st) / 2,
                r: vri,
                y1: bakke(x, z) + h[2] * st,
            });
    };
    const paa = (a: number, d: number): [number, number] => [
        s.x + Math.sin(a) * d,
        s.z + Math.cos(a) * d,
    ];
    const sett = (m: string, a: number, d: number, vri: number, c?: string, st = 1) => {
        const [x, z] = paa(a, d);
        settPaa(m, x, z, vri, c, st);
        return [x, z] as [number, number];
    };
    /** Taket, lyktene og pipa på et hus. */
    const oppe = (navn: string, x: number, z: number, vri: number, y: number) => {
        const info = husmaal(navn);
        for (const f of info.flater) {
            const [fx, fz] = ved(x, z, vri, f.x, f.z);
            ut.flater.push({ ...f, x: fx, z: fz, r: f.r + vri, y: f.y + y });
        }
        for (const [lx, ly, lz] of info.lykter) {
            const [e, f] = ved(x, z, vri, lx, lz);
            ut.lykter.push(new T.Vector3(e, y + ly, f));
        }
        if (info.pipe) {
            const [e, f] = ved(x, z, vri, info.pipe[0], info.pipe[2]);
            ut.piper.push([e, y + info.pipe[1], f]);
        }
        return info;
    };
    /** Et helt hus. Du kan gå på taket, men ikke inn. */
    const hus = (navn: string, x: number, z: number, vri: number, farge?: string) => {
        const y = bakke(x, z);
        settPaa(navn, x, z, vri, farge);
        const info = oppe(navn, x, z, vri, y);
        ut.vegger.push({
            x,
            z,
            hl: info.l / 2,
            hb: info.b / 2,
            r: vri,
            y1: y + info.topp - 0.15,
        });
        return info;
    };
    /** En hall: tak og tre vegger, så du går rett inn til det som står der. */
    const hall = (navn: Hallnavn, a: number, d: number) => {
        const [x, z] = paa(a, d),
            vri = a + Math.PI,
            y = bakke(x, z),
            { l, b, stolper } = HALLER[navn],
            inn = (dx: number, dz: number) => ved(x, z, vri, dx, dz),
            vegg = (dx: number, dz: number, hl: number, hb: number, h: number) => {
                const [vx, vz] = inn(dx, dz);
                ut.vegger.push({ x: vx, z: vz, hl, hb, r: vri, y1: y + h });
            };
        ut.ting.push({ m: navn, x, z, r: vri });
        oppe(navn, x, z, vri, y);
        ut.flater.push({ x, z, hl: l / 2, hb: b / 2, r: vri, y: y + 0.17 });
        for (const dx of stolper) vegg(dx, b / 2 - 0.25, 0.25, 0.25, HALLHOYDE);
        vegg(0, -b / 2 + 0.15, l / 2, 0.2, HALLHOYDE);
        for (const q of [-1, 1]) vegg(q * (l / 2 - 0.12), -b * 0.19, 0.2, b * 0.31, HALLHOYDE);
        return { vri, y, inn, vegg, kant: b / 2 + 1.05, pos: [x, z] as [number, number] };
    };
    return { ved, settPaa, paa, sett, hus, hall, oppe };
};
