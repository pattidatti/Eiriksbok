// Ryggen til trollungen, slik den ser ut når du går på den: kroppen, hodet, armene som krabber, skogen og huset
// til Borghild, og rommet inne i øret. Alt her står i ro i sitt eget rom. Landet som glir forbi under, er det
// ekte landet, og tegnes først (se `fjern` i grafikk.ts).
//
// Klassen svarer på det samme som Hulescene, så spillet kan bruke ryggen som om den var ei hule.

import * as T from 'three';
import {
    AVSTIGNING,
    FILT,
    HODE,
    KISTA,
    ORE,
    OREHULL,
    PYNT,
    TOTTER,
    TROMME,
    flata,
    profilen,
    tilKanten,
    type Pynteting,
} from '../regler/haug';
import type { Hule, Skatt } from '../regler/hule';
import { bland, jevn, klem, lagTilfeldig, stoy } from '../regler/tall';
import * as ben from './benker';
import { bronn, vedstabel } from './bydeler';
import { bladstoff, felles, helt, hvitfarge, lovskygge, stoff } from './bygg';
import { delteHjorner } from './hjorner';
import { fg, myk, slange, stang, steinen, toner } from './funnmodeller';
import type { Hulescene } from './hule';
import { HUSENE } from './hus';
import { Myk } from './myk';
import { TREFORMER } from './traer';
import * as unge from './unge';
import { sopp } from './vekster';

/** Det spillet trenger fra et rom, enten det er ei hule eller ryggen til et troll. */
export type Romscene = Pick<
    Hulescene,
    | 'rot'
    | 'fakler'
    | 'jobb'
    | 'steg'
    | 'lys'
    | 'fjern'
    | 'ryst'
    | 'dispose'
    | 'fjelltopp'
    | 'ute'
    | 'aapneUt'
    | 'porten'
    | 'tronen'
> & { ferdig(): Romscene };
/** Rommet inne i øret: rosa gulv, bløte vegger som buer seg, og gul voks. */
const orerom = () => {
    const p: number[] = [],
        c: number[] = [],
        n = 56,
        rader: [r: number, y: number][] = [
            [0, 0],
            [3.4, 0],
            [6, 0],
            [8.4, 0],
            [10.8, 0],
            [13, 0],
            [14.6, 0.1],
            [15.4, 0.9],
            [15.9, 2.2],
            [16, 3.6],
            [15.7, 4.8],
            [15.1, 6.6],
            [13.6, 8.8],
            [11, 10.8],
            [7, 12.4],
            [0, 13.2],
        ];
    const farge = (r: number, y: number, a: number, x: number, z: number) => {
        const t = 0.5 + stoy(x / 3, z / 3) * 0.9;
        if (y < 0.05) return toner('#a85c62', '#d98a84', t - jevn(r, 9, 14.6) * 0.35);
        // Årer i veggen.
        const aare = 1 - Math.min(1, Math.abs(Math.sin(a * 6 + stoy(x, z) * 3)) * 5);
        return toner('#b7646c', '#eaa79b', t).lerp(fg('#8a3a50'), aare * 0.5);
    };
    const punkt = (i: number, j: number): [number, number, number, T.Color] => {
        const [r, y] = rader[i],
            a = ((j % n) / n) * Math.PI * 2,
            bul = r > 14.7 && y > 0.5 ? stoy(Math.sin(a) * 3 + i, Math.cos(a) * 3) * 1.4 : 0,
            x = ORE.x + Math.sin(a) * (r + bul),
            z = ORE.z + Math.cos(a) * (r + bul);
        return [x, y, z, farge(r, y, a, x, z).clone()];
    };
    for (let i = 0; i < rader.length - 1; i++)
        for (let j = 0; j < n; j++) {
            const q = [punkt(i, j), punkt(i + 1, j), punkt(i, j + 1), punkt(i + 1, j + 1)];
            for (const k of [0, 1, 2, 2, 1, 3]) {
                p.push(q[k][0], q[k][1], q[k][2]);
                c.push(q[k][3].r, q[k][3].g, q[k][3].b);
            }
        }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setAttribute('tint', new T.Float32BufferAttribute(new Float32Array(p.length / 3), 1));
    g.setAttribute('emne', new T.Float32BufferAttribute(new Float32Array(p.length), 3));
    // Slå sammen hjørnene, så veggen er myk.
    const m = delteHjorner(g);
    m.computeVertexNormals();
    return unge.bar(m);
};
/** Kjøttet utenfor veggen, som blir borte i mørket. Uten det står du på kanten av ingenting. */
const utenfor = () => {
    const g = new T.RingGeometry(13.6, 34, 48, 5)
            .rotateX(-Math.PI / 2)
            .translate(ORE.x, -0.06, ORE.z),
        p = g.attributes.position,
        c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
        const d = Math.hypot(p.getX(i) - ORE.x, p.getZ(i) - ORE.z),
            f = toner('#8f4c54', '#150a12', jevn(d, 14, 30));
        c.set([f.r, f.g, f.b], i * 3);
    }
    g.deleteAttribute('uv');
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('tint', new T.BufferAttribute(new Float32Array(p.count), 1));
    return unge.bar(g);
};
/** Voks og hår langs veggen i øret. */
const orepynt = () => {
    const b = myk(),
        r = lagTilfeldig(77);
    for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + r() * 0.2,
            d = 14.7 + r() * 0.5,
            x = ORE.x + Math.sin(a) * d,
            z = ORE.z + Math.cos(a) * d;
        // Ikke foran gangen inn.
        if (Math.cos(a) < -0.86) continue;
        if (i % 2) {
            const h = 0.7 + r() * 1.2;
            for (const [u, s] of [
                [0, 1],
                [0.5, 0.68],
                [-0.45, 0.6],
            ])
                b.mal(
                    new T.SphereGeometry(h * s, 9, 7),
                    (_, y, __, ny) => toner('#c98a1c', '#ffd75a', 0.35 + ny * 0.5 + y * 0.05),
                    x + Math.cos(a) * u * h * 1.7,
                    0.15,
                    z - Math.sin(a) * u * h * 1.7,
                    0,
                    0,
                    0,
                    [1, 1.25, 1]
                );
        } else
            for (let k = 0; k < 4; k++) {
                const v = a + (r() - 0.5) * 0.24,
                    q = 15.3,
                    X = ORE.x + Math.sin(v) * q,
                    Z = ORE.z + Math.cos(v) * q,
                    inn = 1.4 + r() * 1.6,
                    y = 1.5 + r() * 2.6;
                slange(
                    b,
                    [
                        [X, y, Z],
                        [X - Math.sin(v) * inn * 0.7, y + 0.6, Z - Math.cos(v) * inn * 0.7],
                        [X - Math.sin(v) * inn, y - 0.5, Z - Math.cos(v) * inn],
                    ],
                    0.13,
                    0.02,
                    k % 2 ? '#7a3f2c' : '#a85a38',
                    6,
                    5
                );
            }
    }
    return b.geo(0.2);
};
/** Kanten rundt hullet i øret, og mørket inni. */
const orekant = () => {
    const b = myk();
    b.mal(
        new T.TorusGeometry(2.1, 0.8, 9, 26),
        (_, __, ___, ny) => toner('#b86a72', '#f0aca4', 0.4 + ny * 0.6),
        0,
        0.2,
        0,
        Math.PI / 2,
        0,
        0,
        [1, 1, 0.75]
    );
    b.mal(new T.SphereGeometry(2, 18, 8), () => fg('#2a1220'), 0, 0.1, 0, 0, 0, 0, [1, 0.12, 1]);
    b.mal(new T.SphereGeometry(1.3, 14, 6), () => fg('#12060e'), 0, 0.26, 0, 0, 0, 0, [1, 0.1, 1]);
    return unge.bar(b.geo(0));
};
/** Tauet du klatrer på, bundet fast i en hårtust. */
const tauet = () => {
    const b = myk();
    stang(b, [0, -0.4, 0], [0.1, 1.1, 0], 0.16, 0.12, 6, '#7c5033');
    b.mal(
        new T.TorusGeometry(0.2, 0.07, 6, 12),
        (_, __, ___, n) => toner('#b98f55', '#e8cd96', 0.5 + n * 0.5),
        0.06,
        0.75,
        0,
        Math.PI / 2
    );
    slange(
        b,
        [
            [0.1, 0.75, 0.1],
            [-1.2, 0.3, -0.6],
            [-2.8, 0.1, -1.6],
            [-4.4, -1.6, -2.6],
            [-6, -6, -3.4],
            [-7, -13, -4],
        ],
        0.07,
        0.07,
        '#d9b878',
        20,
        5
    );
    return b.geo(0);
};
type Slag =
    | Pynteting['slag']
    | 'tustLav'
    | 'granLav'
    | 'bjorkLav'
    | 'tust'
    | 'tott'
    | 'baal'
    | 'kant'
    | 'tau';
const FORM: Record<Slag, () => T.BufferGeometry> = {
    gran: () => TREFORMER.gran[0].naer(),
    bjork: () => TREFORMER.bjork[0].naer(),
    stein: () => {
        const b = myk();
        steinen(b, 5, 0, 0.35, 0, [1, 0.8, 0.95], '#9d95a6', 0.8);
        steinen(b, 8, 0.8, 0.1, 0.5, [0.45, 0.4, 0.45], '#8f889a', 0.6);
        return b.geo(0.2);
    },
    sopp: () => sopp(),
    hus: () => HUSENE.lite(),
    ved: () => vedstabel(),
    benk: () => ben.benk(),
    brønn: () => bronn(),
    hårtopp: unge.haartopp,
    tust: () => unge.haartust(),
    tustLav: () => unge.haartust(false),
    granLav: () => TREFORMER.gran[0].mellom(),
    bjorkLav: () => TREFORMER.bjork[0].mellom(),
    tott: () => unge.haartopp(),
    baal: () => ben.baal(),
    kant: orekant,
    tau: tauet,
};
const STOR: Partial<Record<Slag, number>> = { gran: 0.32, bjork: 0.36, sopp: 4.6, tott: 0.42 };
const lager = new Map<string, T.BufferGeometry>();
/** Formene lages én gang, mens du står stille ute. */
const DELER: Record<string, () => T.BufferGeometry> = {
    ...FORM,
    kropp: () => unge.kropp(),
    hode: () => unge.hodet(),
    nakke: () => unge.nakken(),
    ansikt: () => unge.ansikt(),
    ansiktsting: () => unge.ansiktsting(),
    vaakent: () => unge.ansikt(true),
    vaakneting: () => unge.ansiktsting(true),
    ore1: () => unge.oret(1),
    ore2: () => unge.oret(-1),
    arm: unge.armen,
    bein: unge.beinet,
    orerom,
    utenfor,
    orepynt,
    bunn: ben.kistebunn,
    lokk: ben.kistelokk,
};
export const ryggform = (navn: string) => {
    let g = lager.get(navn);
    if (!g) {
        const f = DELER[navn]();
        lager.set(navn, (g = f));
    }
    return g;
};
/** Er alt laget? */
export const ryggKlar = () => Object.keys(DELER).every((k) => lager.has(k));
export function* forberedRygg() {
    for (const k of Object.keys(DELER)) {
        ryggform(k);
        yield;
    }
}
export const glemRygg = () => {
    for (const g of lager.values()) g.dispose();
    lager.clear();
};

const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    P = new T.Vector3(),
    S = new T.Vector3(),
    GULL = new T.Color('#ffcf5a'),
    ILD = new T.Color('#ffb35c'),
    VOKS = new T.Color('#ffd75a'),
    DAG = new T.Color('#fff2cc'),
    FNUGG = new T.Color('#fff4c8');
/** Skuldrene og hoftene, der armene og beina sitter fast. */
export const SKULDER: [number, number, number] = [15.5, -8, 25],
    HOFTE: [number, number, number] = [11, -11, -40];

export class Ryggscene implements Romscene {
    readonly rot = new T.Group();
    readonly fakler: T.Vector3[] = [];
    readonly jobb: Generator<void>;
    readonly ute = false;
    readonly porten = null;
    readonly tronen = null;
    /** Alt som er ute på kroppen, og alt som er inne i øret. */
    readonly ytre = new T.Group();
    readonly indre = new T.Group();
    /** Hvor langt ungen har krabbet, i meter. Armene og beina går etter den. */
    gatt = 0;
    private hud = helt(stoff({}, 'fast', 1, true));
    private mat = stoff();
    private vegg = stoff({}, 'vegg');
    private haar = stoff({}, 'plante');
    private blad: T.Material;
    private skygge = lovskygge();
    private lemmer: { m: T.Mesh; bak: boolean; fase: number; s: number }[] = [];
    private orene: T.Mesh[] = [];
    private kiste = new T.Group();
    private lokk!: T.Mesh;
    private lokktid = -1;
    private lys2!: Myk;
    private h: Hule;
    private hoy: boolean;
    constructor(h: Hule, hoy = true) {
        this.h = h;
        this.hoy = hoy;
        this.blad = bladstoff(hoy);
        this.rot.add(this.ytre, this.indre);
        this.indre.visible = false;
        this.jobb = this.bygg();
    }
    ferdig() {
        while (!this.jobb.next().done);
        return this;
    }
    mesh(g: T.BufferGeometry, til: T.Object3D, mat: T.Material = this.mat, skygge = true) {
        const m = new T.Mesh(g, mat);
        m.castShadow = skygge;
        m.receiveShadow = true;
        til.add(m);
        return m;
    }
    private *bygg(): Generator<void> {
        const y = this.ytre;
        this.mesh(ryggform('kropp'), y, this.hud, false);
        yield;
        this.mesh(ryggform('hode'), y, this.hud, false);
        this.mesh(ryggform('nakke'), y, this.hud, false);
        yield;
        this.mesh(ryggform('ansikt'), y, this.hud, false);
        this.mesh(ryggform('ansiktsting'), y, this.mat, false);
        yield;
        for (const s of [1, -1]) {
            const o = this.mesh(ryggform(s > 0 ? 'ore1' : 'ore2'), y, this.hud);
            o.position.set(HODE.x + s * 14.4, 5.4, HODE.z + 1);
            this.orene.push(o);
            for (const [navn, [x, h, z], bak] of [
                ['arm', SKULDER, false],
                ['bein', HOFTE, true],
            ] as const) {
                const m = this.mesh(ryggform(navn), y, this.hud, this.hoy);
                m.position.set(x * s, h, z);
                m.scale.x = s;
                // Den motsatte armen og beinet går sammen, slik alle som krabber, gjør det.
                this.lemmer.push({ m, bak, fase: s > 0 === bak ? 0 : Math.PI, s });
            }
            yield;
        }
        yield* this.pynten();
        this.mesh(ryggform('orerom'), this.indre, this.hud, false);
        this.mesh(ryggform('utenfor'), this.indre, this.hud, false);
        this.mesh(ryggform('orepynt'), this.indre);
        yield;
        this.kisten();
        for (const p of this.h.pynt)
            if (p.slag === 'baal') this.fakler.push(new T.Vector3(p.x, flata(p.x, p.z) + 1.2, p.z));
        for (let i = 0; i < 4; i++) {
            const a = i * 1.57 + 0.8;
            this.fakler.push(new T.Vector3(ORE.x + Math.sin(a) * 12, 3, ORE.z + Math.cos(a) * 12));
        }
        this.lys2 = new Myk(this.rot, 160, { lys: true, kant: 0 });
    }
    private *pynten(): Generator<void> {
        const alle = new Map<Slag, [number, number, number, number, number][]>(),
            legg = (slag: Slag, x: number, z: number, v: number, s: number, ned = 0.05) => {
                let l = alle.get(slag);
                if (!l) alle.set(slag, (l = []));
                l.push([x, flata(x, z) - ned, z, v, s * (STOR[slag] ?? 1)]);
            };
        for (const p of PYNT) legg(p.slag, p.x, p.z, p.v, p.s);
        for (const p of this.h.pynt) if (p.slag === 'baal') legg('baal', p.x, p.z, p.x, 1);
        for (const p of TOTTER) legg('tott', p.x, p.z, p.x * 3, 1);
        legg('kant', OREHULL.x, OREHULL.z, 0.4, 1, 0.1);
        legg('tau', AVSTIGNING.x, AVSTIGNING.z, 0, 1);
        // Hår over alt, tettest ut mot kantene og bort fra stien. Mange graner henger utenfor kanten.
        const r = lagTilfeldig(301);
        for (let i = 0; i < (this.hoy ? 620 : 300); i++) {
            const hode = i % 4 === 0,
                a = r() * Math.PI * 2,
                d = Math.sqrt(r()) * 14.5,
                z = hode ? HODE.z + Math.cos(a) * d : bland(-54, 33, r()),
                x = hode ? HODE.x + Math.sin(a) * d : (r() * 2 - 1) * profilen(z).bred * 0.9,
                k = tilKanten(x, z);
            if (Math.hypot(x - OREHULL.x, z - OREHULL.z) < 3.4) continue;
            if (Math.hypot(x - 1.5, z) < 6 || Math.abs(z - FILT) < 0.8) continue;
            if (k < -3 && r() < 0.5) continue;
            legg('tust', x, z, r() * 6, 0.75 + r() * 0.7 + jevn(k, -4, 1) * 0.5);
        }
        for (let i = 0; i < 22; i++) {
            const z = bland(-52, 26, r()),
                s = r() < 0.5 ? -1 : 1,
                x = s * profilen(z).bred * bland(0.84, 0.93, r());
            legg(r() < 0.75 ? 'gran' : 'bjork', x, z, r() * 6, 0.6 + r() * 0.5, 0.5);
        }
        for (const [slag, l] of alle) {
            const tre = slag === 'gran' || slag === 'bjork',
                haar = slag === 'tust' || slag === 'tott' || slag === 'hårtopp',
                // Skolemaskinen får enklere trær og hår. Du ser det knapt når alt er i bevegelse.
                g = ryggform(!this.hoy && (tre || slag === 'tust') ? `${slag}Lav` : slag),
                o = hvitfarge(
                    new T.InstancedMesh(
                        g,
                        tre ? this.blad : haar ? this.haar : slag === 'hus' ? this.vegg : this.mat,
                        l.length
                    )
                );
            l.forEach(([x, y, z, v, s], i) =>
                o.setMatrixAt(
                    i,
                    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, v, 0)), S.setScalar(s))
                )
            );
            if (tre) o.customDepthMaterial = this.skygge;
            o.castShadow = slag !== 'tust' && slag !== 'kant';
            o.receiveShadow = true;
            o.frustumCulled = false;
            this.ytre.add(o);
            if (slag === 'tott') this.totter = o;
            yield;
        }
    }
    private totter: T.InstancedMesh | null = null;
    /** En hårtott du har plukket, krymper bort og vokser ut igjen. */
    tott(i: number, s: number) {
        const p = TOTTER[i];
        this.totter?.setMatrixAt(
            i,
            M.compose(
                P.set(p.x, flata(p.x, p.z) - 0.05, p.z),
                Q.setFromEuler(E.set(0, p.x * 3, 0)),
                S.setScalar(Math.max(0.001, s * STOR.tott!))
            )
        );
        if (this.totter) this.totter.instanceMatrix.needsUpdate = true;
    }
    private kisten() {
        const k = this.kiste;
        this.mesh(ryggform('bunn'), k);
        this.lokk = this.mesh(ryggform('lokk'), k);
        this.lokk.position.set(0, 0.64, -0.43);
        k.position.set(KISTA.x, 0, KISTA.z);
        k.rotation.y = KISTA.r;
        k.scale.setScalar(1.35);
        this.indre.add(k);
    }
    /** Er kameraet inne i øret? */
    get inni() {
        return this.indre.visible;
    }
    steg(dt: number, x: number, z: number) {
        const inni = z > 100,
            t = felles.tid.value,
            l = this.lys2;
        this.ytre.visible = !inni;
        this.indre.visible = inni;
        l.tom();
        if (this.lokktid >= 0) {
            this.lokktid += dt;
            const u = Math.min(1, this.lokktid / 0.55);
            this.lokk.rotation.x = -1.95 * (1 - (1 - u) ** 3 * Math.cos(u * 9));
            if (this.lokktid < 2.4)
                l.legg(KISTA.x, 1.1, KISTA.z, 2.4 * Math.min(1, this.lokktid * 5), GULL, 0.75);
        }
        if (inni) {
            // Voksen gløder svakt, og dagen skinner inn der du kom fra.
            for (let i = 0; i < 9; i++) {
                const a = i * 0.7 + 0.5;
                l.legg(
                    ORE.x + Math.sin(a) * 14.4,
                    1,
                    ORE.z + Math.cos(a) * 14.4,
                    2.6 + Math.sin(t * 1.3 + i) * 0.2,
                    VOKS,
                    0.32
                );
            }
            l.legg(ORE.x, 2.6, ORE.z - 15.6, 4.2, DAG, 0.8);
            for (let i = 0; i < 26; i++) {
                const u = (t * 0.05 + i * 0.137) % 1,
                    a = i * 2.4 + t * 0.1;
                l.legg(
                    TROMME.x + Math.sin(a) * (3 + (i % 9)),
                    0.3 + u * 4.5,
                    TROMME.z + Math.cos(a) * (3 + (i % 9)),
                    0.08,
                    FNUGG,
                    Math.sin(u * Math.PI) * 0.7
                );
            }
        } else {
            const f = (this.gatt / 26) * Math.PI * 2;
            for (const q of this.lemmer) {
                const a = f + q.fase,
                    sving = Math.sin(a),
                    loft = Math.max(0, Math.cos(a));
                q.m.rotation.set(
                    -sving * (q.bak ? 0.2 : 0.27) - loft * (q.bak ? 0.06 : 0.14),
                    0,
                    q.s * loft * 0.12
                );
                const y = q.bak ? HOFTE[1] : SKULDER[1];
                q.m.position.y = y + loft * 2.6;
            }
            this.orene.forEach((o, i) => {
                const s = i ? -1 : 1;
                o.rotation.set(
                    Math.sin(t * 1.1 + i) * 0.06,
                    s * Math.sin(f * 2 + i) * 0.1,
                    s * (0.06 * Math.sin(f * 2) - 0.05)
                );
            });
            for (const [i, p] of this.h.pynt.entries()) {
                if (p.slag !== 'baal') continue;
                const y = flata(p.x, p.z);
                l.legg(p.x, y + 0.5, p.z, 1.5 + Math.sin(t * 9 + i) * 0.12, ILD, 0.5);
            }
            // Frø og fnugg som driver bakover i vinden.
            for (let i = 0; i < 26; i++) {
                const B = 24,
                    pz = z + ((((i * 7.3 - t * 3.4 - z) % B) + B) % B) - B / 2,
                    px = x + ((((i * 4.7 + Math.sin(t * 0.7 + i) - x) % B) + B) % B) - B / 2,
                    y = Math.max(flata(px, pz), -8) + 0.6 + ((i * 1.7 + Math.sin(t + i)) % 4);
                l.legg(px, y, pz, 0.07, FNUGG, 0.5 * klem(felles.natt.value + 0.6, 0, 1));
            }
        }
        l.ferdig();
    }
    lys(rom: number) {
        return rom === 6 ? '#ffb48a' : '#ffc98a';
    }
    fjern(s: Skatt) {
        if (s.id === 'kH' && this.lokktid < 0) this.lokktid = 0;
    }
    ryst(_s: Skatt, n: number) {
        this.kiste.rotation.z = Math.sin(felles.tid.value * 60) * 0.12 * n;
    }
    aapneUt() {
        return false;
    }
    fjelltopp = (x: number, z: number) => {
        if (z < 100) return flata(x, z);
        // Veggene i øret er bare synlige innenfra, så kameraet kan stå bak dem.
        return -1e9;
    };
    dispose() {
        this.lys2?.dispose();
        for (const m of [this.hud, this.mat, this.vegg, this.haar, this.blad, this.skygge])
            m.dispose();
        this.ytre.traverse(
            (o) => (o as T.InstancedMesh).isInstancedMesh && (o as T.InstancedMesh).dispose()
        );
        this.rot.removeFromParent();
    }
}
