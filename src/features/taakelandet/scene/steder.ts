// Stedene ute i landet. De ser ut slik verden har gjort dem: leir når monstrene har tatt dem,
// og hus når mange nok har gått forbi.

import { delteHjorner } from './hjorner';
import * as T from 'three';
import { STED, bakke, leirplass } from '../regler/kart';
import { jevn, lagTilfeldig, vinkel } from '../regler/tall';
import type { Verden } from '../regler/verden';
import { felles, fro, kvalitet, ny, stoff } from './bygg';
import * as ben from './benker';
import * as del from './bydeler';
import { ball, stang } from './former';
import { HUSENE, INFO, K } from './hus';
import { fjernKroner, settEfoy, settKroner } from './kroner';
import { Landsbyliv } from './landsbyliv';
import { BASEMODELLER } from './baser';
import { lagBase } from './basetegning';
import { lagSkilt } from './skilt';
import {
    FLAGG,
    husmaal,
    tomPlan,
    verktoy,
    type Plan,
    type Plassering,
    type Tegnested,
} from './stedplan';
import { TORGHUS } from './torgdeler';
import { Toystoff, blafrestoff } from './toystoff';
import { benkild, Ildsted } from './ild';
import * as mod2 from './modeller2';
import { Klynge, forberedForm } from './klynge';
import { Myk } from './myk';
import { MOBLER } from './mobler';
import { Utkikk } from './utkikk';

const LAGE: Record<string, () => T.BufferGeometry> = {
    ...HUSENE,
    ...TORGHUS,
    ...BASEMODELLER,
    ovn: ben.ovn,
    smie: ben.smie,
    gryte: ben.gryte,
    arbeidsbenk: ben.benk,
    bod: del.bod('frukt'),
    bronn: del.bronn,
    lykt: del.lykt,
    tonne: del.tonne,
    kasse: del.kasse,
    vogn: del.vogn,
    baal: ben.baal,
    kiste: ben.kiste,
    krakk: del.krakk,
    kar: del.blomsterkar,
    ved: del.vedstabel,
    sekker: del.saltsekker,
    hoy: del.hoy,
    hagetre: del.hagetre(),
    tavle: del.tavle,
    palisade: mod2.palisade,
    totem: mod2.totem,
    trolltelt: mod2.trolltelt,
    sperring: mod2.sperring,
    telt: mod2.telt,
    gjerde: mod2.gjerde,
    mur: mod2.steinmur,
    port: mod2.borgport,
    taarn: mod2.taarn,
    aaker: mod2.aaker,
    hode: mod2.haugkallhode,
    skilt: mod2.skilt,
    stolpe: mod2.hjornestolpe,
    ...MOBLER,
};
export type { Landsbyjobb, Plassering, Tegnested } from './stedplan';
const ferdige = new Map<string, T.BufferGeometry>();
/** Hver modell bygges én gang og brukes om igjen. */
export const modellen = (navn: string) => {
    let g = ferdige.get(navn);
    if (!g) ferdige.set(navn, (g = LAGE[navn]()));
    return g;
};
const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    P = new T.Vector3(),
    S = new T.Vector3(),
    OPP = new T.Vector3(0, 1, 0),
    F = new T.Color();
/** Setter ut modellene, ett tegnekall for hver slags. */
export const settUt = (l: Plassering[], mat: T.Material) => {
    const g = new T.Group(),
        slag = new Map<string, Plassering[]>();
    for (const p of l) {
        const q = slag.get(p.m);
        if (q) q.push(p);
        else slag.set(p.m, [p]);
    }
    for (const [navn, q] of slag) {
        const m = new T.InstancedMesh(delteHjorner(modellen(navn)), mat, q.length);
        m.castShadow = m.receiveShadow = true;
        q.forEach((p, i) => {
            m.setMatrixAt(
                i,
                M.compose(
                    P.set(p.x, p.y ?? bakke(p.x, p.z), p.z),
                    Q.setFromAxisAngle(OPP, p.r ?? 0),
                    S.setScalar(p.s ?? 1)
                )
            );
            m.setColorAt(i, F.set(p.c ?? '#ffffff'));
        });
        m.computeBoundingSphere();
        g.add(m);
    }
    return g;
};
const PIPEROYK = new T.Color('#f0ecf8');
export const fjern = (g: T.Group | null) => {
    if (!g) return;
    g.removeFromParent();
    for (const m of g.children) (m as T.InstancedMesh).dispose();
};

const VIMPLER = ['#c8503a', '#ffcf5a', '#3f7fa8', '#5f9a63', '#fff4dc'],
    VASK = ['#fff8ea', '#f0b8a8', '#bcd8ea', '#ffe3a0', '#cfe3bf', '#d9c4ea'];
/** Husene står halvt i ruiner så lenge monstrene er der. De har sunket så mange meter, og er svarte av sot. */
const RUIN = 2.1,
    SOT = '#6a5a63';
/** En gård i Dalen, eller det monstrene har gjort med den. Basene tegnes i basetegning.ts. */
const lagGaarden = (s: Tegnested): Plan => {
    const { i, hus, stengt } = s,
        ut = tomPlan(),
        veier: number[] = [],
        fri = (a: number, d: number) => veier.every((v) => Math.abs(vinkel(a, v)) > d),
        r = lagTilfeldig(i * 131 + 17);
    const { ved, settPaa, sett, hus: settHus } = verktoy(s, ut);
    /* plassene det er rom for et hus, mellom veiene */
    const plasser: number[] = [];
    for (let k = 0; k < 24 && plasser.length < 6; k++) {
        const a = (k * 7 * Math.PI) / 12 + i;
        if (fri(a, 0.42) && plasser.every((p) => Math.abs(vinkel(p, a)) > 0.44)) plasser.push(a);
    }
    const FARGER = ['#c8503a', '#ffcf5a', '#3f7fa8', '#5f9a63', '#4f8a7a', '#8a5a94'],
        LITE = ['lite', 'lite2', 'lite3'],
        HOYT = ['hoyt', 'hoyt2', 'hoyt3'],
        antall = Math.min([0, 1, 4, 6][hus], plasser.length),
        gavl: [number, number, number][] = [];
    if (!stengt || hus) ut.toy = new Toystoff();
    for (let k = 0; k < antall; k++) {
        const a = plasser[k],
            navn = k % 3 === 2 ? HOYT[(k + i) % 3] : LITE[(k + i) % 3],
            vri = a + Math.PI + (r() - 0.5) * 0.24,
            x = s.x + Math.sin(a) * 21,
            z = s.z + Math.cos(a) * 21,
            y = bakke(x, z);
        if (stengt) {
            ut.ting.push({ m: navn, x, z, r: vri, c: SOT, y: y - RUIN });
            const info = husmaal(navn),
                y1 = y + info.topp - 0.15 - RUIN;
            ut.vegger.push({ x, z, hl: info.l / 2, hb: info.b / 2, r: vri, y1 });
            // Taket er der fortsatt. Uten det gikk kameraet inn på loftet midt i kampen.
            for (const f of info.flater) {
                const [fx, fz] = ved(x, z, vri, f.x, f.z);
                ut.flater.push({ ...f, x: fx, z: fz, r: f.r + vri, y: f.y + y - RUIN });
            }
            continue;
        }
        const info = settHus(navn, x, z, vri, FARGER[(k + i) % 6]);
        const [gx, gz] = ved(x, z, vri, 0, info.b / 2 + 0.2);
        gavl.push([gx, y + info.topp - 0.1, gz]);
        const side = r() < 0.5 ? -1 : 1,
            rot = r(),
            hage = r(),
            snu = r();
        // Rot langs veggen, blomster ved døra, og en liten hage bak.
        const vegg = ved(x, z, vri, side * (info.l / 2 + 0.85), hage - 0.5);
        settPaa(
            rot < 0.35 ? 'ved' : rot < 0.6 ? 'tonne' : rot < 0.8 ? 'sekker' : 'hoy',
            ...vegg,
            rot < 0.35 ? vri + Math.PI / 2 : vri
        );
        settPaa('kar', ...ved(x, z, vri, -info.l * 0.36, info.b / 2 + 0.95), 0, undefined, 0.75);
        if (k % 2 === 0)
            settPaa(
                'hagetre',
                ...ved(x, z, vri, -side * 3.9, -1.5 - hage),
                snu * 6,
                ['#8fc060', '#f7c3d3', '#a5cf6b', '#ffe1ea'][Math.floor(snu * 4)],
                0.95 + hage * 0.3
            );
        if (k % 3 === 0) {
            // Kasser bak huset, som en trapp opp til taket.
            const zb = -info.b / 2 - 1.05;
            settPaa('kasse', ...ved(x, z, vri, -1.4, zb), vri + 0.1);
            settPaa('kasse', ...ved(x, z, vri, -0.3, zb), vri - 0.1, undefined, 1.75);
            ut.honer.push(ved(x, z, vri, side * 1.2, info.b / 2 + 2.6));
        }
        if (k % 3 === 1) {
            const f = ved(x, z, vri, 0.8, info.b / 2 + 2);
            ut.folk.push({ slag: k === 1 ? 'feie' : 'prate', x: f[0], z: f[1], r: vri });
        }
        // Klesvask fra hushjørnet til en stolpe.
        if (k % 3 === 2 || (k === 0 && hus > 1)) {
            const p0 = ved(x, z, vri, -side * (info.l / 2 + 0.1), 0.6),
                p1 = ved(x, z, vri, -side * (info.l / 2 + 5.4), 1.4);
            if (
                veier.every((v) => Math.abs(vinkel(Math.atan2(p1[0] - s.x, p1[1] - s.z), v)) > 0.2)
            ) {
                settPaa('stang', ...p1, 0, undefined, 0.44);
                ut.toy!.vask(
                    [p0[0], y + 2.8, p0[1]],
                    [p1[0], bakke(...p1) + 2.8, p1[1]],
                    5,
                    VASK,
                    k + i
                );
            }
        }
    }
    if (stengt) {
        sett('totem', 0.4, 1.2, veier[0] ?? 0);
        const [bx, bz] = sett('baal', 2.6, 6, 0, undefined, 2);
        ut.toy ??= new Toystoff();
        ut.baal.push(new Ildsted(bx, bakke(bx, bz) + 1, bz, 2, 0.75));
        for (let k = 0; k < 12; k++) {
            const a = (k / 12) * 6.283 + i;
            if (k % 3 === 0 && fri(a, 0.5)) sett('trolltelt', a, 11.5, a + Math.PI);
        }
        for (let k = 0; k < 40; k++) {
            const a = (k / 40) * 6.283;
            // De rakk bare å sette opp stykker av muren, så du kommer inn fra alle kanter.
            const staar = (k + i) % 8 < 4;
            if (fri(a, 0.2) && staar) sett('palisade', a, 27.5, a);
        }
        for (const v of veier) {
            sett('sperring', v + 0.07, 28, v);
            const [x, z] = sett('baal', v - 0.32, 25, 0, undefined, 1.2);
            ut.baal.push(new Ildsted(x, bakke(x, z) + 0.7, z, 1.2, 0.5));
        }
        return ut;
    }
    const benk = (m: 'arbeidsbenk' | 'gryte' | 'ovn' | 'smie', a: number, d: number) => {
        const [x, z] = sett(m, a, d, a + Math.PI);
        ut.soner.push({
            slag: 'benk',
            benk: m,
            x: x - Math.sin(a) * 1.9,
            z: z - Math.cos(a) * 1.9,
            r: 2.1,
        });
        if (m !== 'arbeidsbenk') ut.baal.push(benkild(m, x, bakke(x, z), z, a + Math.PI));
        const v = a + Math.PI;
        if (m === 'smie') {
            const [e, f] = ved(x, z, v, 1.75, 1.5);
            ut.folk.push({ slag: 'smed', rolle: 'smed', x: e, z: f, r: v + Math.PI });
        } else if (m === 'gryte') {
            const [e, f] = ved(x, z, v, -1.3, -0.5);
            ut.folk.push({ slag: 'kokk', rolle: 'kokk', x: e, z: f, r: Math.atan2(x - e, z - f) });
        }
    };
    const [bx, bz] = sett('baal', 0, 0, 0, undefined, 1.25);
    ut.baal.push(new Ildsted(bx, bakke(bx, bz) + 0.6, bz, 1.25, 0.42));
    veier.forEach((v, k) => {
        if (k > 2 && hus < 2) return;
        const [x, z] = sett('lykt', v + 0.26, 15, v);
        ut.lykter.push(new T.Vector3(x, bakke(x, z) + 2.9, z));
    });
    // Krakker rundt bålet, og et flagg som viser hvilken del av landet du er i.
    const kr = plasser.length ? plasser : [i];
    for (let k = 0; k < Math.min(3, 1 + hus); k++) {
        const a = kr[k % kr.length] + (k >= kr.length ? 0.7 : 0),
            [x, z] = sett('krakk', a, 3, a + Math.PI);
        if (hus && k !== 1)
            ut.folk.push({
                slag: 'sitte',
                x: x - Math.sin(a) * 0.05,
                z: z - Math.cos(a) * 0.05,
                r: a + Math.PI,
            });
    }
    const fa = kr[0] + 0.3,
        [fx, fz] = sett('stang', fa, 6.5, 0),
        fy = bakke(fx, fz),
        fl = FLAGG[s.land] ?? FLAGG.dal;
    ut.vegger.push({ x: fx, z: fz, hl: 0.15, hb: 0.15, r: 0, y1: fy + 7 });
    ut.toy!.flagg(fx, fy + 6.75, fz, 2.3, 1.35, fl[0], fl[1]);
    if (hus)
        gavl.slice(0, 5).forEach((g) => {
            const l = Math.hypot(g[0] - fx, g[2] - fz);
            ut.toy!.vimpler(
                [fx, fy + 6.2, fz],
                [g[0], g[1], g[2]],
                l * 0.09,
                Math.round(l / 0.62),
                VIMPLER
            );
        });
    const mellom = (k: number) =>
        (plasser[k % Math.max(1, plasser.length)] ?? k) + (k >= plasser.length ? 0.5 : 0);
    if (hus >= 1) {
        benk('arbeidsbenk', mellom(0) + 0.1, 10);
        sett('tonne', mellom(0) + 0.32, 16.5, 0);
        sett('kasse', mellom(0) + 0.4, 15.6, 0.5);
    }
    if (hus >= 2) {
        benk('gryte', mellom(1), 9.5);
        const ba = mellom(2),
            [ox, oz] = sett('bod', ba, 11, ba + Math.PI, '#ffcf5a');
        ut.soner.push({
            slag: 'marked',
            x: ox - Math.sin(ba) * 1.6,
            z: oz - Math.cos(ba) * 1.6,
            r: 2.3,
        });
        ut.folk.push({
            slag: 'selge',
            x: ox + Math.sin(ba) * 0.95,
            z: oz + Math.cos(ba) * 0.95,
            r: ba + Math.PI,
        });
        const [tx, tz] = sett('tavle', fa + 0.55, 6.2, fa + 0.55 + Math.PI);
        ut.soner.push({
            slag: 'tavle',
            x: tx - Math.sin(fa + 0.55) * 1.3,
            z: tz - Math.cos(fa + 0.55) * 1.3,
            r: 1.9,
        });
        const a = mellom(3),
            [x, z] = sett('vogn', a, 12, a + 1.2);
        ut.soner.push({ slag: 'skyss', x, z, r: 4.2 });
        // Kusken står ved vogna og ser inn mot plassen.
        ut.folk.push({
            slag: 'prate',
            x: x - Math.sin(a) * 1.9 + Math.cos(a) * 0.9,
            z: z - Math.cos(a) * 1.9 - Math.sin(a) * 0.9,
            r: a + Math.PI,
            rolle: 'kusk',
        });
    }
    if (hus >= 3) {
        sett('bronn', fa - 0.75, 7.4, fa);
        benk('ovn', mellom(4), 10.5);
        benk('smie', mellom(5), 10.5);
    }
    return ut;
};

/** Flaggstanga: høy, med gullkule på toppen og stein rundt foten. */
const stang7 = () => {
    fro(120);
    const b = ny();
    stang(b, [0, -0.3, 0], [0, 7, 0], 0.11, 0.06, '#8a5f3e', K.fin ? 8 : 4);
    ball(b, 0.15, '#f3c350', 0, 7.1, 0, 0, 0, 0, 1, K.fin ? 1 : 0);
    if (K.fin)
        for (let k = 0; k < 6; k++)
            b.legg(
                new T.DodecahedronGeometry(0.24, 0),
                k % 2 ? '#a9a2b8' : '#8f8a9e',
                Math.sin(k * 1.05) * 0.28,
                0.06,
                Math.cos(k * 1.05) * 0.28,
                k,
                k
            );
    return b.geo(0.1);
};
LAGE.stang = stang7;

type Reising = {
    g: T.Group;
    k: Klynge;
    x: number;
    y: number;
    z: number;
    start: number;
    smalt: boolean;
    stort: boolean;
};
export class Steder {
    i = -1;
    plan: Plan = tomPlan();
    private nokkel = '?';
    private g: Klynge | null = null;
    private til: T.Object3D;
    private mat = stoff();
    private royk: Myk;
    private toy: T.Mesh | null = null;
    private skilt: T.Mesh | null = null;
    private skiltmat = stoff();
    private kroner: T.InstancedMesh | null = null;
    private efoy: T.InstancedMesh | null = null;
    private toymat = blafrestoff();
    readonly liv: Landsbyliv;
    /** Gårdene i nærheten, i tillegg til stedene på kartet. */
    garder: () => Tegnested[] = () => [];
    /** Det som er bygd her nå. */
    sted: Tegnested | null = null;
    /** Neste gang stedet bygges, reiser husene seg ett for ett mens du ser på. */
    feir = false;
    /** Sier fra når et hus smeller på plass. */
    smell: (x: number, y: number, z: number, stort: boolean) => void = () => {};
    private reiser: { t: number; l: Reising[] } | null = null;
    /** Den svarte røyken som letter etter at monstrene er jaget: hvor lenge det er siden, i sekunder. */
    private letter: { x: number; z: number; t: number } | null = null;
    private sist = 0;
    /** Leiren der alle begynner. Den står der alltid. */
    private utkikk: Utkikk;
    constructor(til: T.Object3D) {
        this.til = til;
        // Et skilt rett foran linsa skal ikke dekke halve bildet.
        this.skiltmat.userData.naert = { value: 4.6 };
        this.royk = new Myk(til, 90, { kant: 0 });
        this.liv = new Landsbyliv(til, this.mat);
        this.utkikk = new Utkikk(til, this.mat, LAGE, this.toymat);
    }
    /** Svart røyk over en leir. Den ses langt unna, så du vet hva du går mot. */
    private svart(sx: number, sz: number, lett: number) {
        const x = sx + Math.sin(2.6) * 6,
            z = sz + Math.cos(2.6) * 6,
            y = bakke(x, z) + 2.5 + lett * 46,
            t = felles.tid.value * 0.055;
        for (let k = 0; k < 60; k++) {
            const f = (t + k / 60) % 1,
                b = 0.5 + 0.5 * Math.sin(k * 5.3),
                // Når den slipper taket, blir den lys og blåser bort.
                l = lett * 0.75;
            this.royk.legg(
                x + f * f * 15 + Math.sin(k * 2.1 + f * 5) * (0.5 + f * 2 + lett * 5),
                y + f * 44,
                z + Math.cos(k * 1.7 + f * 4) * (0.5 + f * 2 + lett * 5),
                1.5 + f * 7 + lett * 4,
                F.setRGB(
                    0.09 + b * 0.05 + f * 0.13 + l,
                    0.06 + b * 0.04 + f * 0.11 + l,
                    0.14 + b * 0.05 + f * 0.16 + l
                ),
                0.8 * Math.min(1, f * 14) * (1 - f) ** 0.8 * (1 - lett),
                { r: k + f * 2 }
            );
        }
    }
    /** Leiren er slått. Den svarte røyken letter og blåser bort. */
    lettRoyken(p: { x: number; z: number }) {
        this.letter = { x: p.x, z: p.z, t: 0 };
    }
    /** Husene som reiser seg: opp fra bakken med en liten sprett, ett om gangen. */
    private reisSeg(dt: number) {
        const q = this.reiser;
        if (!q) return;
        q.t += dt;
        let igjen = false;
        for (const h of q.l) {
            const u = (q.t - h.start) / 0.75;
            h.g.visible = u > 0;
            if (u < 1) igjen = true;
            const k =
                u <= 0 ? 0.01 : u >= 1 ? 1 : 1 - Math.cos(u * 7.5) * Math.exp(-u * 4.2) * 0.75;
            h.g.scale.y = k;
            h.g.position.y = h.y * (1 - k);
            if (u > 0.16 && !h.smalt) {
                h.smalt = true;
                this.smell(h.x, h.y, h.z, h.stort);
            }
        }
        if (igjen) return;
        // Alt står. Da kan det tegnes som ett igjen.
        this.rivReising();
        this.bygg();
    }
    private rivReising() {
        for (const h of this.reiser?.l ?? []) {
            h.k.dispose();
            h.g.removeFromParent();
        }
        this.reiser = null;
    }
    /** Lager husene på forhånd, først de grove som ses langveisfra, så de fine. */
    *forbered() {
        for (const fin of [false, true])
            for (const [navn, lag] of Object.entries({ ...HUSENE, ...TORGHUS, ...BASEMODELLER }))
                yield forberedForm(navn, lag, fin);
    }
    tegn(kam: T.Camera) {
        const naa = felles.tid.value,
            dt = Math.min(0.1, Math.max(0, naa - this.sist));
        this.sist = naa;
        this.reisSeg(dt);
        this.g?.velg(kam);
        for (const h of this.reiser?.l ?? []) h.k.velg(kam);
        this.utkikk.tegn(kam);
        this.royk.tom();
        if (this.letter && (this.letter.t += dt) > 7) this.letter = null;
        if (this.letter) this.svart(this.letter.x, this.letter.z, jevn(this.letter.t, 0, 7));
        else if (this.sted?.stengt) {
            const p = this.i > 0 ? leirplass(this.i) : this.sted;
            this.svart(p.x, p.z, 0);
        }
        if (!this.reiser) {
            // Røyk fra pipene, hvit og lett.
            const t = felles.tid.value * 0.11;
            this.plan.piper.forEach(([x, y, z], i) => {
                if (Math.hypot(x - kam.position.x, z - kam.position.z) > 140) return;
                for (let k = 0; k < 9; k++) {
                    const f = (t * (0.9 + (i % 3) * 0.1) + k / 9 + i * 0.37) % 1;
                    this.royk.legg(
                        x + f * f * 3 + Math.sin(f * 5 + i + k) * 0.2,
                        y + 0.1 + f * 5,
                        z + f * 0.8 + Math.cos(f * 4 + k) * 0.15,
                        0.24 + f * 0.95,
                        PIPEROYK,
                        0.5 * Math.min(1, f * 7) * (1 - f),
                        { r: k + f * 2 }
                    );
                }
            });
        }
        this.royk.ferdig();
    }
    /** Tak og vegger du kan stå på og klatre i. */
    get former() {
        return { flater: this.plan.flater, vegger: this.plan.vegger };
    }
    /** Bygger det nærmeste stedet på nytt når noe har skjedd der. Sier fra om det ble noe nytt. */
    oppdater(x: number, z: number, w: Verden) {
        let q: Tegnested | null = null,
            d = 720;
        for (const s of STED) {
            const a = Math.hypot(s.x - x, s.z - z);
            if (s.i && a < d) {
                d = a;
                q = { ...s, hus: w.hus[s.i], stengt: !!w.stengt[s.i] };
            }
        }
        d = Math.min(d, 340);
        for (const s of this.garder()) {
            const a = Math.hypot(s.x - x, s.z - z);
            if (a < d) {
                d = a;
                q = s;
            }
        }
        const k = q ? `${q.i}:${q.hus}:${q.stengt ? 1 : 0}` : '';
        if (k === this.nokkel) return false;
        const feir = this.feir && !!q && !q.stengt;
        this.nokkel = k;
        this.i = q && STED[q.i] ? q.i : -1;
        this.sted = q;
        this.rivReising();
        this.plan = !q ? tomPlan() : this.i > 0 ? lagBase(q.i, q.hus, q.stengt) : lagGaarden(q);
        this.plan.vegger.push(...this.utkikk.vegger);
        this.plan.baal.push(this.utkikk.ild);
        this.feir = false;
        if (feir) this.begynnReising(q!);
        else this.bygg();
        this.liv.flytt(this.plan.folk, this.plan.honer, this.plan.lag);
        return true;
    }
    private rens() {
        this.g?.dispose();
        this.g = null;
        this.toy?.removeFromParent();
        this.toy?.geometry.dispose();
        this.toy = null;
        this.skilt?.removeFromParent();
        this.skilt?.geometry.dispose();
        this.skilt = null;
        fjernKroner(this.kroner);
        fjernKroner(this.efoy);
        this.kroner = this.efoy = null;
    }
    private med = (p: Plassering) => ({ ...p, y: p.y ?? bakke(p.x, p.z) });
    /** Hvert hus med det som står rundt, får sin egen bit, så de kan komme opp etter hverandre. */
    private begynnReising(q: Tegnested) {
        this.rens();
        this.letter = { x: q.x, z: q.z, t: 0 };
        const hus = this.plan.ting.filter((p) => INFO[p.m]),
            biter: Plassering[][] = [[], ...hus.map((h) => [h])];
        for (const p of this.plan.ting) {
            if (INFO[p.m]) continue;
            let n = 0,
                d = 8.5;
            hus.forEach((h, i) => {
                const a = Math.hypot(h.x - p.x, h.z - p.z);
                if (a < d) {
                    d = a;
                    n = i + 1;
                }
            });
            biter[n].push(p);
        }
        this.reiser = {
            t: 0,
            l: biter
                .filter((b) => b.length)
                .map((b, i) => {
                    const g = new T.Group(),
                        m = INFO[b[0].m] ? b[0] : q;
                    this.til.add(g);
                    return {
                        g,
                        k: new Klynge(g, this.mat, LAGE, b.map(this.med)),
                        x: m.x,
                        z: m.z,
                        y: bakke(m.x, m.z),
                        // Husene først, og til slutt boden, gryta og bålet midt på plassen.
                        start: 1.1 + (b[0] && INFO[b[0].m] ? i - 1 : hus.length) * 0.85,
                        smalt: false,
                        stort: !!INFO[b[0].m],
                    };
                }),
        };
    }
    /** Tegner hele planen som én bit. */
    private bygg() {
        this.rens();
        const { plan } = this;
        if (this.sted) this.g = new Klynge(this.til, this.mat, LAGE, plan.ting.map(this.med));
        if (plan.toy) {
            this.toy = new T.Mesh(plan.toy.lag(), this.toymat);
            this.toy.castShadow = true;
            this.til.add(this.toy);
        }
        if (plan.skilt.length) {
            const { g, uten } = lagSkilt(plan.skilt),
                m = (this.skilt = new T.Mesh(g, this.skiltmat));
            m.castShadow = kvalitet.hoy;
            // Bildene ligger inntil platen, så skyggen blir den samme uten dem.
            m.onBeforeShadow = () => g.setDrawRange(0, uten);
            m.onAfterShadow = () => g.setDrawRange(0, Infinity);
            this.til.add(m);
        }
        this.efoy = settEfoy(this.til, this.g?.efoy ?? []);
        this.kroner = settKroner(
            this.til,
            null,
            plan.ting.filter((p) => p.m === 'hagetre').map(this.med)
        );
    }
    dispose() {
        this.rivReising();
        this.g?.dispose();
        this.utkikk.dispose();
        this.toy?.geometry.dispose();
        this.toymat.dispose();
        this.skilt?.geometry.dispose();
        this.skiltmat.dispose();
        fjernKroner(this.kroner);
        fjernKroner(this.efoy);
        this.liv.dispose();
        this.royk.dispose();
        this.mat.dispose();
        for (const g of ferdige.values()) g.dispose();
        ferdige.clear();
    }
}
