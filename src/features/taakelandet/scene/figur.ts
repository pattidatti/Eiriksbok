// Folk: hver kroppsdel er ett tegnekall for alle i synet, så hundre elever koster omtrent som én.
// Kroppen er et lite skjelett. Først regnes stillingen ut (`stilling`), så legges delene på plass.

import * as T from 'three';
import { bland, jevn, klem, lagTilfeldig, vinkel } from '../regler/tall';
import { REDSKAP, VAAPEN, type Utstyr } from '../regler/ting';
import { lesPaa } from '../regler/skatter';
import { FARGER, FRISYRER, KAPPER, lesUtseende, type Valg } from '../regler/utseende';
import { felles, omrisstoff, kvalitet } from './bygg';
import type { Figurdel } from './folkdeler';
import { ETTER_OYET } from './frisikt';
import { ANKEL, dybde, gang, maalGange, nyGange, type Gange } from './gang';
import { ROLLER, type Rolle, type Rolledel } from './roller';
import { nyMinne, stilling, Z, type Minne } from './stilling';
import { STILER, type Bygning } from './stiler';
import type { Maal, Stil, V3 } from './stiler/felles';
import { ANSIKTER, figurstoff } from './stiler/maling';
import {
    KAPPEDEL,
    Stas,
    VAAPENDEL,
    VINGEDEL,
    dekkerHaaret,
    staspaa,
    type Liv,
    type Staspaa,
    type Utgave,
} from './stas';
import { synes } from './syn';

const MAKS = 120,
    /** Lenger unna enn dette vises ikke øynene. */
    OYNE = 17,
    /** Så langt unna ser du hva folk har på seg fra samlingen. */
    STASEN = 90,
    /** Så nær tegnes det fra samlingen med alle detaljer. Du er selv 7,4 meter fra kameraet. */
    STASFINT = 8.5,
    /** Lenger unna enn dette holder det med form og farge. */
    STASGROVT = 12,
    /** Så mange tegnes med alle detaljer samtidig, og så mange til litt enklere. */
    FINE = 8,
    GROVE = 14,
    /** På Enkel: så mange er litt enklere, og så mange er enkle. Resten får den minste utgaven. */
    LITEGROVE = 2,
    LITEENKLE = 5;
export type Haar = 'skjegg' | 'fletter' | 'kort' | 'lue' | 'hale' | 'krolle';
export type Utseende = {
    kjole: string;
    bukse: string;
    hud: string;
    haar: string;
    hode: Haar;
    kappe?: string;
    sekk?: string;
    /** Kroppen: `hogd` er brei og slåss, `rank` er høy og smal og bor i landet. */
    bygning?: Bygning;
    /** Hvilket av de malte ansiktene figuren har. */
    ansikt?: number;
};
export type Figur = {
    x: number;
    y: number;
    z: number;
    /** Retningen kroppen står, og den vil stå. */
    r: number;
    vilR: number;
    fart: number;
    fase: number;
    /** 0-1 gjennom et slag, ellers -1. */
    slag: number;
    kombo: number;
    rull: number;
    blink: number;
    kvetsj: number;
    /** 0-1: hvor mye figuren er i lufta, henger i en bergvegg, svever eller svømmer. */
    luft: number;
    klatrer: number;
    svever: number;
    svommer: number;
    /** 0-1: hvor mye du stuper med vingen, og hvor mye du vakler på en kant. */
    stuper?: number;
    vakler?: number;
    /** Farten opp og ned, i meter i sekundet. */
    vy: number;
    /** 0-1 gjennom et drag med fiskestanga, ellers -1. */
    fisker: number;
    hopp: number;
    ned: number;
    kast: number;
    /** Sekunder igjen av å spise. Sett den til 1, så går den ned av seg selv. */
    spiser: number;
    stor: number;
    holder: 'oks' | 'hakke' | 'sverd' | 'klubbe' | 'hammer' | 'kost' | null;
    metall: T.Color;
    /** Det figuren eier. Klær, våpen på ryggen og verktøy tegnes etter dette. */
    utstyr: Utstyr | null;
    /** Det folk i byen holder på med. */
    gjor:
        'hamre' | 'feie' | 'vinke' | 'prate' | 'sitte' | 'ri' | 'baere' | 'hjelpe' | 'juble' | null;
    maske: boolean;
    /** Det figuren har på seg fra samlingen. Settes med `pynt`. */
    stas: Staspaa;
    /** 0-1: løfter noe over hodet med begge hender. */
    loft: number;
    /** Følget holder seg unna, så det ikke dekker ansiktet i nærbilde. */
    alene: boolean;
    /** Folk med en jobb har egne klær og noe i hendene. */
    rolle: Rolle | null;
    bunt: number;
    f: {
        kjole: T.Color;
        bukse: T.Color;
        hud: T.Color;
        haar: T.Color;
        kappe: T.Color | null;
        /** Kappene du får for å slå en kjempe, har sin egen modell. */
        kappedel: 'gullkappe' | 'rimkappe' | 'glokappe' | null;
        sekk: T.Color | null;
    };
    hode: Utseende['hode'];
    bygning: Bygning;
    ansikt: number;
    id: number;
    /** Det kroppen husker fra forrige bilde, så bevegelsene får tyngde. */
    m: {
        t: number;
        r: number;
        hell: number;
        fart: number;
        brems: number;
        blink: number;
        treff: number;
        luft: number;
        lande: number;
        ut: number;
        /** Hvor fint det figuren har på seg, ble tegnet sist. */
        utgave: Utgave;
        /** Der følget er, veien det ser, og hvor langt det har kommet. */
        fx: number;
        fy: number;
        fz: number;
        fr: number;
        fv: number;
        ft: number;
        /** Farten, tregheten og stillingen fra forrige bilde. */
        gange: Gange;
        minne: Minne;
    };
};
/** Huden er mørkere og mer værbitt her enn i speilet, for sola og disen lysner den. */
const HUD = ['#ecb78e', '#db9d70', '#bb7b4f', '#8b5738', '#f2c9a6', '#673d27'],
    HAAR = FARGER.haar.slice(0, 6),
    KJOLE = FARGER.kjole.slice(0, 8);
export const tilfeldigUtseende = (r: () => number): Utseende => {
    const v = <X>(l: X[]) => l[Math.floor(r() * l.length)];
    return {
        kjole: v(KJOLE),
        bukse: v(FARGER.bukse.slice(0, 3)),
        hud: v(HUD),
        haar: v(HAAR),
        hode: v(['skjegg', 'fletter', 'kort', 'hale', 'krolle', 'fletter', 'kort'] as Haar[]),
        ansikt: Math.floor(r() * ANSIKTER),
    };
};
/** Slik ser eleven med dette tallet ut: satt sammen i speilet, eller tilfeldig. */
export const elevUtseende = (n: number): Utseende => {
    const v = lesUtseende(n);
    if (!v)
        return {
            ...tilfeldigUtseende(lagTilfeldig(n)),
            sekk: '#c79a63',
            bygning: 'hogd',
            ansikt: 0,
        };
    return {
        kjole: FARGER.kjole[v.kjole],
        bukse: FARGER.bukse[v.bukse],
        hud: HUD[v.hud],
        haar: FARGER.haar[v.haar],
        hode: FRISYRER[v.hode],
        kappe: KAPPER[v.kappe - 1]?.farge,
        sekk: '#c79a63',
        bygning: 'hogd',
        ansikt: 0,
    };
};
/** Valgene som gir figuren eleven har nå, også når den var tilfeldig. */
export const valgNaa = (n: number): Valg => {
    const v = lesUtseende(n);
    if (v) return v;
    const u = elevUtseende(n),
        nr = (l: readonly string[], x: string) => Math.max(0, l.indexOf(x));
    return {
        hode: nr(FRISYRER, u.hode),
        haar: nr(FARGER.haar, u.haar),
        hud: nr(HUD, u.hud),
        kjole: nr(FARGER.kjole, u.kjole),
        bukse: nr(FARGER.bukse, u.bukse),
        kappe: 0,
    };
};
/** Bytter klær og hår på en figur som alt er i verden. */
export const kle = (f: Figur, u: Utseende) => {
    const ny = nyFigur(u);
    f.f = ny.f;
    f.hode = u.hode;
};
/** Tar på figuren det eleven har valgt fra samlingen. */
export const pynt = (f: Figur, paa: number | undefined) => {
    f.stas = staspaa(lesPaa(paa));
};
/** Våpen fra samlingen på ryggen: skaftet nede ved venstre hofte, den store enden over høyre skulder. */
const paaRyggen = (z: number) =>
    new T.Matrix4()
        .makeTranslation(-0.05, 0.27, z)
        .multiply(new T.Matrix4().makeRotationZ(0.62))
        .multiply(new T.Matrix4().makeRotationX(-Math.PI / 2 - 0.06));
const PAA_SEKKEN = paaRyggen(-0.47),
    PAA_RYGGEN = paaRyggen(-0.34);
const SEIERSKAPPE = ['gullkappe', 'rimkappe', 'glokappe'] as const;
let nr = 0;
export const nyFigur = (u: Utseende): Figur => ({
    x: 0,
    y: 0,
    z: 0,
    r: 0,
    vilR: 0,
    fart: 0,
    fase: 0,
    slag: -1,
    kombo: 1,
    rull: 0,
    blink: 0,
    kvetsj: 0,
    luft: 0,
    klatrer: 0,
    svever: 0,
    svommer: 0,
    vy: 0,
    fisker: -1,
    hopp: 0,
    ned: 0,
    kast: 0,
    spiser: 0,
    stor: 1,
    holder: null,
    metall: new T.Color('#b8bcc6'),
    utstyr: null,
    gjor: null,
    maske: false,
    stas: {},
    loft: 0,
    alene: false,
    rolle: null,
    bunt: 0,
    hode: u.hode,
    bygning: u.bygning ?? 'rank',
    ansikt: u.ansikt ?? 0,
    id: ++nr,
    f: {
        kjole: new T.Color(u.kjole),
        bukse: new T.Color(u.bukse),
        hud: new T.Color(u.hud),
        haar: new T.Color(u.haar),
        kappe: u.kappe ? new T.Color(u.kappe) : null,
        kappedel: SEIERSKAPPE[KAPPER.findIndex((k) => k.farge === u.kappe)] ?? null,
        sekk: u.sekk ? new T.Color(u.sekk) : null,
    },
    m: {
        t: 0,
        r: 0,
        hell: 0,
        fart: 0,
        brems: 0,
        blink: 0,
        treff: 0,
        luft: 0,
        lande: 0,
        ut: 0,
        utgave: 0,
        fx: 1e6,
        fy: 0,
        fz: 0,
        fr: 0,
        fv: 0,
        ft: 0,
        gange: nyGange(),
        minne: nyMinne(),
    },
});
export const drei = (f: { r: number; vilR: number }, dt: number, fart = 14) => {
    f.r += vinkel(f.r, f.vilR) * Math.min(1, dt * fart);
};

const HVIT = new T.Color(3.2, 3.2, 3.2),
    EN = new T.Color(1, 1, 1),
    MET = new T.Color(),
    rot = new T.Matrix4(),
    bryst = new T.Matrix4(),
    hofter = new T.Matrix4(),
    /** Hvor mye delen som legges nå, er bøyd inni seg selv. */
    LEDD = new T.Vector3(),
    A = new T.Matrix4(),
    B = new T.Matrix4(),
    C = new T.Matrix4(),
    lok = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3();
const PLAGG = new T.Matrix4(),
    /** Kapper og sekker fra samlingen er laget til en litt bredere kropp. */
    KAPPEMAAL: V3 = [1, 1.28, 1],
    SEKKMAAL: V3 = [0.94, 1, 0.9],
    /** Plassen til noe fra samlingen, strukket så det passer på kroppen. */
    strukket = (m: T.Matrix4, [x, y, z]: V3) => PLAGG.copy(m).scale(S.set(x, y, z));

/** Bare de store delene kaster skygge. Resten synes ikke i skyggen likevel. */
const SKYGGE: Figurdel[] = [
    'laar',
    'legg',
    'overarm',
    'underarm',
    'kropp',
    'hode',
    'kappe',
    'ryggsekk',
    'vinge',
    'fjern',
];
const LITE_SKYGGE: Figurdel[] = ['kropp', 'hode', 'laar', 'vinge', 'fjern'];

/** Deler som bøyer seg inni seg selv: hvor mye hvert punkt er med, og høyden de dreier om. */
const mykt = (k: string, M: Maal): ((y: number) => [number, number]) | null => {
    const ankel = M.laar + ANKEL - M.hofte;
    if (k === 'legg') return (y) => [1 - jevn(y, ankel, ankel + 0.07), ankel];
    if (k === 'kropp' || k === 'bryst' || k === 'vest1' || k === 'vest2')
        return (y) => [1 - jevn(y, -0.02, 0.32), 0];
    if (k === 'skjort') return (y) => [klem(-y / 0.66, 0, 1) ** 1.4, 0];
    if (k === 'fletter' || k === 'hale') return (y) => [klem((0.13 - y) / 0.22, 0, 1), 0.13];
    if (k === 'skjegg') return (y) => [klem((0.03 - y) / 0.5, 0, 0.35), 0.03];
    return null;
};
/** Gir formen plass til bøyen. Formen må være flokkens egen. */
const medLedd = (g: T.BufferGeometry, f: (y: number) => [number, number], n: number) => {
    const y = g.attributes.position,
        a = new Float32Array(y.count * 2);
    for (let i = 0; i < y.count; i++) a.set(f(y.getY(i)), i * 2);
    g.setAttribute('myk', new T.BufferAttribute(a, 2));
    const l = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    l.setUsage(T.DynamicDrawUsage);
    g.setAttribute('ledd', l);
};

/** Håret slik det blir under en hatt: alt som stikker opp, er trykket flatt. */
type Hatthaar = `${Haar}H`;
const trykt = (g: T.BufferGeometry, [sx, sy, sz]: V3) => {
    const ut = g.clone(),
        p = ut.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) / sx,
            y = p.getY(i) / sy - 0.29,
            z = p.getZ(i) / sz + 0.01,
            l = Math.hypot(x, y, z),
            // Bak sitter hatten lenger ned enn foran.
            m = l > 0.288 && y > 0.05 + z * 0.22 ? 0.288 / l : 1;
        p.setXYZ(i, x * m * sx, (0.29 + y * m) * sy, (z * m - 0.01) * sz);
    }
    return ut;
};

/** Legger den grove formen etter den fine i samme buffer, så skyggen kan tegne den i stedet. */
const medSkygge = (fin: T.BufferGeometry, grov: T.BufferGeometry) => {
    const g = new T.BufferGeometry(),
        n = fin.attributes.position.count,
        m = grov.attributes.position.count;
    for (const k in fin.attributes) {
        const a = fin.attributes[k],
            l = new Float32Array((n + m) * a.itemSize);
        l.set(a.array);
        l.set(grov.attributes[k].array, n * a.itemSize);
        g.setAttribute(k, new T.BufferAttribute(l, a.itemSize));
    }
    g.setDrawRange(0, n);
    return { g, skygge: () => g.setDrawRange(n, m), vanlig: () => g.setDrawRange(0, n) };
};

/** Alt som tegnes med én kroppsbygning. */
type Flokk = {
    stil: Stil;
    /** Delene i to utgaver: fine til dem som er nær, og grove til resten. */
    sett: Partial<Record<Figurdel | Hatthaar, T.InstancedMesh>>[];
    /** Klærne og tingene til dem som har en jobb. */
    roller: Partial<Record<string, T.InstancedMesh>>;
};
const flokk = (stil: Stil): Flokk => ({ stil, sett: [{}, {}], roller: {} });

export class Folk {
    private flokker: Record<Bygning, Flokk> = {
        hogd: flokk(STILER.hogd),
        rank: flokk(STILER.rank),
    };
    /** Kroppen til den som tegnes nå. */
    private denne = this.flokker.hogd;
    /** Alt fra samlingen, i ett tegnekall. */
    readonly stas: Stas;
    private naa = 0;
    /** De som står foran kameraet mens du feirer noe, tegnes ikke. */
    skjul: ((f: Figur) => boolean) | null = null;
    private stasgrov: Utgave = 0;
    /** Hvor langt unna alle i forrige bilde var, og hvor langt ut de nærmeste av dem står. */
    private avstand: number[] = [];
    private fineste = Infinity;
    private groveste = Infinity;
    private enkleste = Infinity;
    /** Der kameraet er. Uten det tegnes alle fint, også langt borte. */
    oye: { x: number; y: number; z: number } | null = null;
    /** Eleven selv: alltid med alle detaljer, også når kameraet trekker seg unna mens du flyr. */
    selv: Figur | null = null;
    /** Lenger unna enn dette tegnes folk som én enkel form. */
    langt = 27;
    /** Så nær må de være for å få de fineste delene. 0 gir grove til alle. */
    fint = 11;
    /** Former med både det som synes og skyggen. De hører bare til denne flokken. */
    private egne: T.BufferGeometry[] = [];
    private til: T.Object3D;
    private vanlig = figurstoff();
    private tosidig = figurstoff({ side: T.DoubleSide });
    /** Til bildene i vinduene. Da er også det som står bak folk, med. */
    private portrett: boolean;
    /** `straks` er til stillbilder: alt må være bygd før bildet tas. */
    constructor(til: T.Object3D, portrett = false, straks = portrett) {
        this.til = til;
        this.portrett = portrett;
        this.stas = new Stas(til, straks);
    }
    /** Lager én del første gang noen trenger den. */
    private lag(k: Figurdel | Hatthaar) {
        const to = ['laar', 'legg', 'overarm', 'underarm', 'haand'].includes(k),
            under = k.endsWith('H'),
            del = (under ? k.slice(0, -1) : k) as Figurdel,
            { stil, sett } = this.denne,
            g = stil.del(del, this.naa === 1),
            skygge = (kvalitet.hoy ? SKYGGE : LITE_SKYGGE).includes(del),
            // De som står nær, kaster den samme skyggen som de grove. Ingen ser forskjell på den.
            par = skygge && !under && !this.naa ? medSkygge(g, stil.del(del, true)) : null,
            n = new T.InstancedMesh(
                par?.g ?? (under ? trykt(g, stil.hodemaal) : g),
                k === 'kappe' || k === 'vinge' || k === 'maske' ? this.tosidig : this.vanlig,
                to ? MAKS * 2 : MAKS
            );
        n.castShadow = skygge;
        if (par) {
            n.onBeforeShadow = par.skygge;
            n.onAfterShadow = par.vanlig;
            this.egne.push(par.g);
        }
        n.receiveShadow = k !== 'oyne';
        n.renderOrder = ETTER_OYET;
        n.frustumCulled = false;
        n.instanceMatrix.setUsage(T.DynamicDrawUsage);
        n.setColorAt(0, HVIT);
        n.count = 0;
        this.til.add(n);
        if (k === 'hode') {
            // Hvert ansikt er et eget bilde i arket. Formen er delt, så plassen til tallet lages her.
            const a = (n.geometry = n.geometry === g ? g.clone() : n.geometry);
            if (!par) this.egne.push(a);
            a.setAttribute('ansikt', new T.InstancedBufferAttribute(new Float32Array(MAKS), 1));
        }
        const myk = mykt(del, stil.maal);
        if (myk) {
            if (n.geometry === g) this.egne.push((n.geometry = g.clone()));
            medLedd(n.geometry, myk, n.instanceMatrix.count);
        }
        return (sett[this.naa][k] = n);
    }
    private tykk = { value: 0 };
    private omriss = omrisstoff(this.tykk);
    private rammer = new Map<T.InstancedMesh, T.InstancedMesh>();
    /** Det skjermkortet må kunne før noen trenger omrisset. */
    prover = () => [this.omriss];
    /** Et lyst omriss rundt den som nettopp ble tegnet, hvis hen var den første. `styrke` er 0-1. */
    ramme(styrke: number) {
        for (const r of this.rammer.values()) r.visible = false;
        if (styrke < 0.05) return;
        this.tykk.value = 0.034 * styrke;
        for (const { sett } of Object.values(this.flokker))
            for (const [k, n] of sett.flatMap((s) => Object.entries(s))) {
                if (!n.count || k === 'oyne') continue;
                let r = this.rammer.get(n);
                if (!r) {
                    r = new T.InstancedMesh(n.geometry, this.omriss, 2);
                    r.renderOrder = ETTER_OYET;
                    r.frustumCulled = false;
                    r.instanceMatrix.setUsage(T.DynamicDrawUsage);
                    this.rammer.set(n, r);
                    this.til.add(r);
                }
                const l = Math.min(2, n.count) * 16;
                r.instanceMatrix.array.set(n.instanceMatrix.array.subarray(0, l));
                r.instanceMatrix.needsUpdate = true;
                r.count = l / 16;
                r.visible = true;
            }
    }
    private *alle() {
        for (const { sett, roller } of Object.values(this.flokker))
            for (const d of [...sett, roller]) yield* Object.values(d) as T.InstancedMesh[];
    }
    /** Legger en del av rolledrakten på plass. */
    private paakledd(r: Rolle, d: Rolledel, m: T.Matrix4) {
        const { stil, roller } = this.denne;
        let n = roller[r + d];
        if (!n) {
            const g = stil.rolle(r, d);
            if (!g) return;
            const myk = mykt(d, stil.maal),
                form = myk ? g.clone() : g;
            if (myk) {
                medLedd(form, myk, 4);
                this.egne.push(form);
            }
            n = roller[r + d] = new T.InstancedMesh(form, this.tosidig, 4);
            n.renderOrder = ETTER_OYET;
            n.frustumCulled = false;
            n.castShadow = kvalitet.hoy && d !== 'bryst';
            n.receiveShadow = true;
            n.setColorAt(0, EN);
            this.til.add(n);
            n.count = 0;
        }
        if (n.count >= 4) return;
        m.toArray(n.instanceMatrix.array, n.count * 16);
        EN.toArray(n.instanceColor!.array, n.count * 3);
        const ledd = n.geometry.attributes.ledd;
        if (ledd) LEDD.toArray(ledd.array, n.count * 3);
        n.count++;
    }
    /** Det som er i hånda, står rett opp uansett hvordan armen er bøyd. */
    private iHaand(r: Rolle, d: 'hoyre' | 'venstre', arm: T.Matrix4) {
        P.set(0, -this.denne.stil.maal.under - 0.045, 0.01).applyMatrix4(arm);
        this.paakledd(r, d, lok.copy(bryst).setPosition(P));
    }
    /** Legger en del på plass i forhold til `b`, og gir plassen videre i `ut` til den neste delen. */
    private legg(
        k: Figurdel | null,
        b: T.Matrix4,
        ut: T.Matrix4,
        x: number,
        y: number,
        z: number,
        rx: number,
        ry: number,
        rz: number,
        sx: number,
        sy: number,
        sz: number,
        c: T.Color
    ) {
        lok.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz));
        ut.multiplyMatrices(b, lok);
        if (k) this.sett(k, ut, c);
        return ut;
    }
    private sett(k: Figurdel | Hatthaar, m: T.Matrix4, c: T.Color) {
        const n = this.denne.sett[this.naa][k] ?? this.lag(k);
        if (n.count >= n.instanceMatrix.count) return;
        m.toArray(n.instanceMatrix.array, n.count * 16);
        c.toArray(n.instanceColor!.array, n.count * 3);
        const ledd = n.geometry.attributes.ledd;
        if (ledd) LEDD.toArray(ledd.array, n.count * 3);
        n.count++;
    }
    tom() {
        for (const n of this.alle()) n.count = 0;
        this.stas.tom();
    }
    ferdig() {
        this.stas.ferdig();
        // Står en hel klasse tett, er det bare de nærmeste som får alle detaljene.
        const l = this.avstand.sort((a, b) => a - b),
            grense = (n: number) => (l.length > n ? (l[n - 1] + l[n]) / 2 : Infinity);
        this.fineste = grense(FINE);
        this.groveste = grense(this.fint ? GROVE : LITEGROVE);
        this.enkleste = this.fint ? Infinity : grense(LITEENKLE);
        l.length = 0;
        for (const n of this.alle()) {
            n.visible = n.count > 0;
            if (!n.count) continue;
            n.instanceMatrix.clearUpdateRanges();
            n.instanceMatrix.addUpdateRange(0, n.count * 16);
            n.instanceMatrix.needsUpdate = true;
            n.instanceColor!.clearUpdateRanges();
            n.instanceColor!.addUpdateRange(0, n.count * 3);
            n.instanceColor!.needsUpdate = true;
            const a = n.geometry.attributes.ansikt;
            if (a) a.needsUpdate = true;
            const ledd = n.geometry.attributes.ledd as T.InstancedBufferAttribute | undefined;
            if (ledd) {
                ledd.clearUpdateRanges();
                ledd.addUpdateRange(0, n.count * 3);
                ledd.needsUpdate = true;
            }
        }
    }
    /** Kroppen henger litt etter: den lener seg i svingen, bremser og bøyer knærne når den lander. */
    private husk(f: Figur, t: number) {
        const m = f.m,
            dt = klem(t - m.t, 0, 0.1);
        m.t = t;
        if (dt <= 0) return 0;
        maalGange(f, m.gange, dt, m.utgave < 2);
        const snu = klem(vinkel(m.r, f.r) / dt / 7, -1, 1) * Math.min(1, f.fart),
            ned = klem((m.fart - f.fart) / dt / 6, -0.3, 1);
        m.r = f.r;
        m.fart = f.fart;
        m.hell += (snu - m.hell) * Math.min(1, dt * 9);
        m.brems += (ned - m.brems) * Math.min(1, dt * 11);
        if (f.blink > 0 && m.blink <= 0) m.treff = 1;
        m.blink = f.blink;
        m.treff = Math.max(0, m.treff - dt * 3.6);
        if (m.luft > 0.6 && f.luft < m.luft - 0.05 && f.svommer < 0.1)
            m.lande = Math.max(m.lande, 1);
        m.luft = f.luft;
        m.lande = Math.max(0, m.lande - dt * 3.4);
        m.ut += ((f.svever > 0.3 ? 1 : 0) - m.ut) * Math.min(1, dt * 11);
        f.spiser = Math.max(0, f.spiser - dt);
        return dt;
    }
    tegn(f: Figur) {
        const g = f.stor,
            t = felles.tid.value;
        if (this.skjul?.(f)) return;
        const flokk = (this.denne = this.flokker[f.bygning]),
            { maal: M, hodemaal, skjort } = flokk.stil;
        const dt = this.husk(f, t);
        let naer = true;
        if (this.oye) {
            const dx = f.x - this.oye.x,
                dz = f.z - this.oye.z;
            if (!synes(f.x, f.y + g, f.z, 1.5 * g, 3)) return;
            naer = dx * dx + dz * dz < OYNE * OYNE;
            const d = Math.hypot(dx, dz),
                // Litt slark, så ingen skifter fram og tilbake når de står akkurat på grensa.
                slark = f.m.utgave ? 1 : 1.06;
            this.avstand.push(d);
            this.naa = d < Math.min(this.fint, this.fineste) * slark ? 0 : 1;
            this.stasgrov =
                !this.naa && d < STASFINT * slark
                    ? 0
                    : d < Math.min(STASGROVT, this.groveste) * (f.m.utgave < 2 ? 1.06 : 1)
                      ? 1
                      : d < this.enkleste * (f.m.utgave < 3 ? 1.06 : 1)
                        ? 2
                        : 3;
            if (f === this.selv) {
                this.naa = this.fint ? 0 : 1;
                this.stasgrov = this.naa ? 1 : 0;
            }
            f.m.utgave = this.stasgrov;
            if (dx * dx + dz * dz > this.langt * this.langt) {
                const bob = Math.abs(Math.sin(f.fase)) * 0.08 * f.fart;
                lok.compose(
                    P.set(f.x, f.y + bob + f.hopp, f.z),
                    Q.setFromEuler(E.set(f.fart * 0.14 - f.ned * 1.4, f.r, 0, 'YXZ')),
                    S.setScalar(g)
                );
                this.sett('fjern', lok, f.blink > 0 ? HVIT : f.f.kjole);
                // Hatten, kappa og vingen er det du kjenner folk på når de er langt unna.
                if (dx * dx + dz * dz < STASEN * STASEN) this.fjernstas(f, t);
                return;
            }
        }
        stilling(f, t, M, dt);
        const m = f.m,
            rull = f.rull > 0 ? 1 - f.rull / 0.38 : 0,
            sv = f.svommer,
            frem = Math.min(1, f.fart * 1.6),
            legges = sv * bland(0.35, 1.22, frem),
            // Punktet kroppen vrir seg rundt: midt på når den ruller eller svømmer, ellers føttene.
            midt = rull ? 0.62 : sv * 0.95,
            // Kroppen ruller langs bakken, og er framme litt før beina retter seg ut.
            rundt = 1 - (1 - rull) ** 1.5,
            dypp = rull ? 0.26 * Math.sin(Math.PI * Math.min(1, rull * 1.12)) : 0,
            fall = f.ned > 0 ? f.ned + Math.sin(Math.min(1, f.ned) * Math.PI) * 0.12 : 0,
            c = (q: T.Color) => (f.blink > 0 ? HVIT : q),
            vakl = f.vakler ?? 0,
            hell = f.svever * -m.hell * 0.6 + vakl * Math.sin(t * 17) * 0.13;
        rot.compose(
            P.set(
                f.x,
                f.y + (midt - dypp + f.hopp + fall * 0.17 + sv * 0.06 * Math.sin(t * 2.1)) * g,
                f.z
            ),
            Q.setFromEuler(
                E.set(
                    rundt * 6.283 +
                        legges -
                        fall * 1.45 +
                        f.svever * (0.32 + (f.stuper ?? 0) * 0.95) +
                        vakl * Math.sin(vakl * 9) * 0.34,
                    f.r,
                    hell,
                    'YXZ'
                )
            ),
            S.set(g * (1 + f.kvetsj), g * (1 - f.kvetsj * 0.9), g * (1 + f.kvetsj))
        );
        // Lengre bein må bøyes mer for at en voksen skal komme like langt ned.
        Z.senk *= f.gjor === 'sitte' ? (M.laar + 0.14) / 0.33 : 1.5 * M.hofte;
        // På bakken bestemmer føttene hvor høyt hofta er, så ingen svever eller synker ned.
        const loes = Math.min(
                1,
                f.luft +
                    f.klatrer +
                    f.svever +
                    sv +
                    (rull ? 1 : 0) +
                    f.ned +
                    Math.max(0, f.hopp * 4)
            ),
            sitter = f.gjor === 'sitte' || f.gjor === 'ri',
            staar = sitter ? 0 : 1 - loes,
            dyp = Math.max(dybde(M, Z.hl, Z.hk, Z.hf), dybde(M, Z.vl, Z.vk, Z.vf)),
            hofte = bland(
                M.hofte - Z.senk,
                bland(dyp, gang.hofte, jevn(gang.mengde, 0.3, 1) * (1 - m.lande) * (1 - f.loft)) +
                    m.gange.ned.x,
                staar
            ),
            y0 = -midt + hofte - M.hofte,
            // Hattene og kappene er rikere enn resten av figuren, så de blir enkle litt før.
            grov = this.stasgrov,
            liv: Liv = { t, fart: f.fart, vei: f.fase, sving: m.hell, fro: f.id * 1.7 };
        // Vingen først, i samme retning som kroppen, men ikke med i svaiet.
        if (m.ut > 0.02) {
            const b = m.ut * (1 + 0.12 * Math.sin(m.ut * Math.PI)),
                egen = VINGEDEL[f.stas.vinge ?? ''];
            this.legg(
                egen ? null : 'vinge',
                rot,
                A,
                0,
                1.7,
                0.02,
                -0.22 + Math.sin(t * 2.3) * 0.03,
                0,
                0,
                0.12 + 0.88 * b,
                0.35 + 0.65 * b,
                0.3 + 0.7 * b,
                f.f.kappe ?? f.f.kjole
            );
            if (egen) this.stas.legg(egen, A, grov);
        }
        const bukse = c(f.f.bukse),
            hud = c(f.f.hud),
            tray = c(f.f.kjole),
            // Under en lang kjortel har beina samme farge, så et kne aldri lyser gjennom.
            bein = skjort ? tray : bukse;
        // Hoftene. Beina henger i dem, og føttene blir stående når hoftene flytter seg.
        lok.compose(
            P.set(Z.bx, M.hofte + y0, Z.bz * staar),
            Q.setFromEuler(E.set(0, Z.bv, Z.bh, 'YXZ')),
            S.set(1, 1, 1)
        );
        hofter.multiplyMatrices(rot, lok);
        for (const s of [-1, 1]) {
            const l = s < 0 ? Z.hl : Z.vl,
                k = s < 0 ? Z.hk : Z.vk,
                fot = s < 0 ? Z.hf : Z.vf,
                bredt = bland(0.055, -0.03, gang.lop) * s;
            this.legg(
                'laar',
                hofter,
                A,
                s * M.hofteX,
                0,
                0,
                l,
                s * 0.09 - (Z.bv - m.gange.skraa * gang.mengde) * 0.7,
                f.gjor === 'ri' ? s * 0.85 : Math.atan2(bredt - Z.bx, hofte) * staar - Z.bh,
                1,
                1,
                1,
                bein
            );
            LEDD.set(klem(fot - l - k, -0.7, 0.85), 0, 0);
            this.legg('legg', A, B, 0, -M.laar, 0, k, 0, 0, 1, 1, 1, bein);
        }
        const utst = f.utstyr;
        // Den lange kjortelen følger beina, så knærne ikke stikker gjennom.
        let forkle = Z.bt;
        if (skjort) {
            // Den som sitter, har kjortelen flatt over lårene.
            const sitter = f.gjor === 'sitte',
                sum = Z.hl + Z.vl,
                rx = sum * (sitter ? 0.47 : 0.5 * jevn(Math.max(-Z.hl, -Z.vl), 0.15, 0.4)),
                vid = Math.min(1.5, Math.abs(Z.hl - Z.vl) * 1.1);
            // Forkleet ligger utenpå, så det må like langt fram som kjortelen.
            forkle = rx - (sitter ? 0 : vid * 0.38);
            LEDD.set(m.gange.toy.x * 0.22, 0, m.gange.toyS.x);
            this.legg(
                'skjort',
                hofter,
                A,
                0,
                M.kropp - M.hofte,
                sitter ? 0.02 : 0,
                rx,
                0,
                0,
                1,
                sitter ? 0.8 : 1,
                sitter ? 0.62 : 1 + vid,
                tray
            );
        }
        // Ryggen bøyer seg mykt: nederst følger den hoftene, og øverst skuldrene.
        LEDD.set(Z.bt - Z.boy, Z.bv - Z.vri, Z.bh - Z.hell);
        this.legg(
            'kropp',
            rot,
            bryst,
            Z.bx,
            M.kropp + y0,
            Z.bz * staar,
            Z.boy,
            Z.vri,
            Z.hell,
            1,
            1 + Math.sin(t * 2.1 + f.id * 1.7) * 0.006,
            1,
            tray
        );
        LEDD.set(Z.bt - Z.boy, Z.bv - Z.vri, Z.bh - Z.hell);
        if (utst?.klaer) this.sett(utst.klaer === 2 ? 'vest2' : 'vest1', bryst, c(EN));
        this.legg('hode', bryst, C, 0, M.hodeY, M.hodeZ, Z.nikk, Z.se, -Z.hell * 0.6, 1, 1, 1, hud);
        const hoder = flokk.sett[this.naa].hode!;
        hoder.geometry.attributes.ansikt.array[hoder.count - 1] = f.ansikt;
        const hatt = f.maske ? undefined : f.stas.hatt;
        // Fletter, hale og skjegg svinger etter.
        LEDD.set(klem(m.gange.haar.x - Z.nikk * 0.5, -0.35, 1.1), 0, m.gange.haarS.x);
        this.sett(
            dekkerHaaret(hatt) || (f.rolle && naer && ROLLER[f.rolle].hatt) ? `${f.hode}H` : f.hode,
            C,
            c(f.hode === 'lue' ? f.f.kjole : f.f.haar)
        );
        if (hatt) this.stas.hatt(hatt, strukket(C, hodemaal), grov, liv);
        if (f.rolle && naer) {
            LEDD.set(0, 0, 0);
            this.paakledd(f.rolle, 'hode', C);
            LEDD.set(forkle - Z.boy, Z.bv - Z.vri, Z.bh - Z.hell);
            this.paakledd(f.rolle, 'bryst', bryst);
            LEDD.set(0, 0, 0);
            if (this.portrett) this.paakledd(f.rolle, 'bak', bryst);
        }
        if (f.maske) this.sett('maske', C, c(EN));
        else if (naer) {
            const b = (t + f.id * 1.31) % (2.6 + (f.id % 5) * 0.5),
                lukket =
                    f.ned > 0.6 || m.treff > 0.5
                        ? 0.14
                        : b < 0.13
                          ? 0.12 + Math.abs(b - 0.065) * 13
                          : 1;
            this.legg('oyne', C, A, 0, M.oyeY, 0, 0, 0, 0, 1, Math.min(1, lukket), 1, EN);
        }
        const kappedel = KAPPEDEL[f.stas.kappe ?? ''] ?? f.f.kappedel;
        if (f.f.kappe || kappedel)
            this.legg(
                kappedel ? null : 'kappe',
                bryst,
                A,
                0,
                M.kappeY,
                M.kappeZ,
                0.08 +
                    klem(m.gange.toy.x, -0.05, 0.9) +
                    f.luft * 0.3 +
                    Math.sin(t * 5 + f.id) * 0.04 * (1 + f.fart),
                Z.vri * -0.3,
                m.gange.toyS.x * 0.7,
                1,
                1,
                1,
                c(f.f.kappe ?? EN)
            );
        if (kappedel) this.stas.legg(kappedel, strukket(A, KAPPEMAAL), grov);
        // Kappa skjuler sekken, så folk ser kappa. En sekk fra samlingen vil du vise fram.
        const sekk = kappedel && !f.stas.sekk ? null : f.f.sekk;
        if (f.stas.sekk && sekk) {
            lok.makeRotationZ(Math.sin(f.fase) * 0.03 * f.fart);
            A.multiplyMatrices(bryst, lok);
            this.stas.sekk(f.stas.sekk, strukket(A, SEKKMAAL), grov, liv);
        } else if (sekk) {
            const b = 0.86 + 0.34 * f.bunt;
            this.legg(
                'ryggsekk',
                bryst,
                A,
                0,
                0,
                0,
                0,
                0,
                Math.sin(f.fase) * 0.03 * f.fart,
                1,
                1,
                1,
                c(sekk)
            );
            if (b > 1.02) {
                // Full sekk: en bylt til på toppen.
                this.legg(
                    'ryggsekk',
                    bryst,
                    A,
                    0,
                    0.36,
                    -0.12,
                    0,
                    0,
                    0,
                    0.62,
                    0.62 * (b - 0.6),
                    0.7,
                    c(sekk)
                );
            }
        }
        /* armene, og det høyre hånd holder */
        // Skulderen følger armen: fram, bak og opp.
        const skulder = (s: number) => klem(-s - 1.2, 0, 1.5) * 0.035,
            fremI = (s: number) => -Math.sin(klem(s, -1.57, 1)) * 0.035;
        this.legg(
            'overarm',
            bryst,
            A,
            M.skX,
            M.skY + skulder(Z.vs),
            fremI(Z.vs),
            Z.vs,
            Z.vr,
            Z.vu + M.ut,
            1,
            1,
            1,
            tray
        );
        this.legg('underarm', A, B, 0, -M.over, 0, Z.va, 0, 0, 1, 1, 1, tray);
        this.legg('haand', B, C, 0, -M.under, 0, -0.12, 0.4, 0, 1, 1, 1, hud);
        if (f.rolle && naer) this.iHaand(f.rolle, 'venstre', B);
        this.legg(
            'overarm',
            bryst,
            A,
            -M.skX,
            M.skY + skulder(Z.hs),
            fremI(Z.hs),
            Z.hs,
            Z.hr,
            Z.hu - M.ut,
            1,
            1,
            1,
            tray
        );
        this.legg('underarm', A, B, 0, -M.over, 0, Z.ha, 0, 0, 1, 1, 1, tray);
        this.legg('haand', B, C, 0, -M.under, 0, -0.12, -0.4, 0, 1, 1, 1, hud);
        if (f.rolle && naer && !f.holder) this.iHaand(f.rolle, 'hoyre', B);
        const fri =
            f.kast <= 0 && !rull && f.klatrer < 0.4 && f.svever < 0.4 && sv < 0.4 && f.spiser <= 0;
        if (f.fisker >= 0)
            this.legg('stang', B, C, 0, -M.under - 0.06, 0.02, Z.hh, 0, 0, 1, 1, 1, EN);
        else if (
            f.holder &&
            fri &&
            f.stas.vaapen &&
            (f.holder === 'sverd' || f.holder === 'klubbe')
        )
            this.stas.paa(
                VAAPENDEL[f.stas.vaapen]!,
                B,
                grov,
                0,
                -M.under - 0.055,
                0.025,
                Z.hh + 0.15,
                0,
                0,
                1.05
            );
        else if (f.holder && fri) {
            const [d, farge] = this.redskap(f);
            this.legg(
                d,
                B,
                C,
                0,
                -M.under - 0.055,
                0.025,
                Z.hh + 0.15,
                0,
                0,
                1.12 * M.vaapen,
                1.12 * M.vaapen,
                1.12 * M.vaapen,
                c(farge)
            );
        } else if (f.stas.vaapen && utst) {
            // Den store enden stikker opp over skulderen, så alle ser hva du har.
            this.stas.legg(
                VAAPENDEL[f.stas.vaapen]!,
                C.multiplyMatrices(bryst, sekk ? PAA_SEKKEN : PAA_RYGGEN),
                grov
            );
        } else if (utst) {
            // Våpenet henger på skrå over ryggen når hendene er opptatt med noe annet.
            const v = utst.vaapen,
                d: Figurdel = v === 3 ? 'sverd3' : v ? 'sverd' : 'klubbe';
            this.legg(
                d,
                bryst,
                C,
                -0.2,
                M.ryggY,
                M.ryggZ - (sekk ? 0.21 : kappedel ? 0.11 : 0),
                1.5708 - 0.06,
                0,
                -0.5,
                1,
                1,
                1,
                c(MET.set(v ? VAAPEN[v].metall : '#ffffff'))
            );
        }
        if (f.stas.folge && !f.alene) this.stas.folge(f, grov, t);
    }
    /** Det du ser av stasen på lang avstand, i den grove utgaven. `lok` er der figuren står. */
    private fjernstas(f: Figur, t: number) {
        const { hatt, kappe, vinge } = f.stas,
            { maal, hodemaal } = this.denne.stil,
            liv: Liv = { t, fart: f.fart, vei: f.fase, sving: 0, fro: f.id * 1.7 };
        rot.copy(lok);
        if (hatt && !f.maske)
            this.stas.hatt(
                hatt,
                strukket(
                    C.makeTranslation(0, maal.kropp + maal.hodeY, 0.01).premultiply(rot),
                    hodemaal
                ),
                2,
                liv
            );
        const k = KAPPEDEL[kappe ?? ''] ?? f.f.kappedel;
        if (k)
            this.stas.paa(
                k,
                rot,
                2,
                0,
                maal.kropp + maal.kappeY,
                maal.kappeZ,
                0.1 + f.fart * 0.5,
                0,
                0,
                1,
                1.28
            );
        const v = VINGEDEL[vinge ?? ''];
        if (f.svever > 0.3 && v) this.stas.paa(v, rot, 2, 0, 1.7, 0.02, -0.22);
    }
    private redskap(f: Figur): [Figurdel, T.Color] {
        const u = f.utstyr;
        switch (f.holder) {
            case 'oks':
            case 'hakke': {
                const n = u ? u[f.holder] : 1;
                return [n ? f.holder : `${f.holder}0`, u ? MET.set(REDSKAP[n].metall) : f.metall];
            }
            case 'sverd':
                return [
                    u?.vaapen === 3 ? 'sverd3' : 'sverd',
                    u ? MET.set(VAAPEN[u.vaapen || 1].metall) : f.metall,
                ];
            case 'hammer':
            case 'kost':
                return [f.holder, EN];
            default:
                return ['klubbe', EN];
        }
    }
    dispose() {
        for (const m of this.alle()) {
            m.removeFromParent();
            m.dispose();
        }
        for (const g of this.egne) g.dispose();
        for (const r of this.rammer.values()) {
            r.removeFromParent();
            r.dispose();
        }
        this.omriss.dispose();
        this.stas.dispose();
        this.vanlig.dispose();
        this.tosidig.dispose();
    }
}
/** En figur med jobb, ferdig kledd. */
export const nyRolle = (r: Rolle): Figur => {
    const f = nyFigur(ROLLER[r]);
    f.rolle = r;
    f.stor = ROLLER[r].stor ?? 1;
    return f;
};
