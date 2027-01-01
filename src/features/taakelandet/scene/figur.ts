// Folk: hver kroppsdel er ett tegnekall for alle i synet, så hundre elever koster omtrent som én.
// Kroppen er et lite skjelett. Først regnes stillingen ut (`stilling`), så legges delene på plass.

import { SLIPP } from '../regler/ting';
import * as T from 'three';
import { bland, jevn, klem, lagTilfeldig, vinkel } from '../regler/tall';
import type { Utstyr } from '../regler/ting';
import { lesPaa } from '../regler/skatter';
import { FARGER, FRISYRER, KAPPER, lesUtseende, type Valg } from '../regler/utseende';
import { felles, omrisstoff, kvalitet } from './bygg';
import { HAAR as FRISYRENE, type Figurdel, type Haar, type Hatthaar } from './folkdeler';
import { prove } from './forhaand';
import { ETTER_OYET } from './frisikt';
import { ANKEL, dybde, gang, maalGange, nyGange, type Gange } from './gang';
import { Mengde, mengdestoffer, type Niva } from './mengde';
import type { Oyrolle } from './oyroller';
import { ROLLER, type Rolle as Byrolle, type Rolledel } from './roller';
import { smaadel, trykt } from './smaafolk';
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
    type Stasdel,
    type Staspaa,
    type Utgave,
} from './stas';
import { synes } from './syn';
import {
    Utrustning,
    beinfarge,
    ermefarge,
    handfarge,
    hjelmen,
    kappefarge,
    iKamp,
    skjoldFramme,
} from './utrustning';

const MAKS = 120,
    /** Lenger unna enn dette vises ikke øynene. */
    OYNE = 17,
    /** Så langt unna ser du hva folk har på seg fra samlingen. */
    STASEN = 90,
    /** Så høy må en figur være i bildet, i piksler, for å få alle detaljene, den grove formen og den enkle.
     * Blir den lavere, får den den minste. Du er selv rundt 170 høy på en Chromebook. */
    PIKSLER = [165, 104, 62],
    /** Og så mange får dem på en gang, uten deg selv. Da koster en hel klasse nesten like mye som noen få.
     * Den grove formen sparer lite på Høy, men må tegnes for seg. Derfor går de rett til den enkle. */
    MANGE = [5, 5, 14],
    /** Det samme på Enkel. Der får ingen alle detaljene. */
    LITEMANGE = [0, 3, 8],
    /** Litt slark, så ingen skifter fram og tilbake når de står akkurat på grensa. */
    SLARK = 1.07,
    /** Rustningene har mange deler. Så stor må du være for å få dem helt fine, og for å få dem grove. */
    RUSTFIN = 260,
    RUSTGROV = 165;
type Rolle = Byrolle | Oyrolle;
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
    /** Hvor mye den henger ut til siden på ryggen av et dyr. */
    lener?: number;
    /** Tegnes som seg selv også langt borte, der andre blir til én enkel form. */
    helt?: boolean;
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
    holder: 'oks' | 'hakke' | 'sverd' | 'klubbe' | 'tohand' | 'bue' | 'hammer' | 'kost' | null;
    /** Holder vakt: skjoldet er på armen hele tida, og sverdet på ryggen. */
    vakt?: boolean;
    /** Sekunder igjen med skjoldet løftet. */
    vern?: number;
    /** Det figuren eier. Klær, våpen på ryggen og verktøy tegnes etter dette. */
    utstyr: Utstyr | null;
    /** Det folk i byen holder på med. */
    gjor:
        | 'hamre'
        | 'feie'
        | 'vinke'
        | 'prate'
        | 'peke'
        | 'sitte'
        | 'ri'
        | 'baere'
        | 'hjelpe'
        | 'juble'
        | 'smi'
        | 'snekre'
        | 'fyre'
        | 'rore'
        | 'trylle'
        | null;
    /** 0-1 gjennom ett slag eller tak ved benken. */
    takt?: number;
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
        /** 0-1: skjoldet på vei fra ryggen til armen. */
        skjold: number;
        /** Hvor fint figuren og det den har på seg, ble tegnet sist. */
        niva: 0 | Niva;
        rust: Utgave;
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
const PAA_RYGGEN = new T.Matrix4()
        .makeTranslation(-0.05, 0.27, 0)
        .multiply(new T.Matrix4().makeRotationZ(0.62))
        .multiply(new T.Matrix4().makeRotationX(-Math.PI / 2 - 0.06)),
    LENGER_BAK = new T.Matrix4();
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
        skjold: 0,
        niva: 3,
        rust: 3,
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

const HAARET = new Set<string>(FRISYRENE.flatMap((k) => [k, `${k}H`])),
    HVIT = new T.Color(3.2, 3.2, 3.2),
    /** Du selv blinker rødt når du tar skade. Rødt over 2 får alt du har på til å blinke med. */
    ROD = new T.Color(3.2, 0.25, 0.2),
    EN = new T.Color(1, 1, 1),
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
/** På Enkel har de langt unna ingen skygge. Den er bare et par piksler. */
const LITE_SKYGGE: Figurdel[] = ['kropp', 'hode', 'laar', 'skjort', 'vinge'];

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
    navn: Bygning;
    stil: Stil;
    /** Delene i to utgaver: fine til dem som er nær, og grove til resten. */
    sett: Partial<Record<Figurdel | Hatthaar, T.InstancedMesh>>[];
    /** Klærne og tingene til dem som har en jobb. */
    roller: Partial<Record<string, T.InstancedMesh>>;
};
const flokk = (navn: Bygning): Flokk => ({ navn, stil: STILER[navn], sett: [{}, {}], roller: {} });

export class Folk {
    private flokker: Record<Bygning, Flokk> = {
        hogd: flokk('hogd'),
        rank: flokk('rank'),
    };
    /** Kroppen til den som tegnes nå. */
    private denne = this.flokker.hogd;
    /** Alt fra samlingen, i ett tegnekall. */
    readonly stas: Stas;
    /** Rustning, våpen og sekk. */
    private utrustning: Utrustning;
    private naa = 0;
    /** De som står foran kameraet mens du feirer noe, tegnes ikke. */
    skjul: ((f: Figur) => boolean) | null = null;
    /** Får vite om hver figur som er i bildet. Navnene over hodet bruker det. */
    vist: ((f: Figur) => void) | null = null;
    /** Hvor enkel figuren som tegnes nå, er: 0 har alle detaljene, og 3 er den minste. */
    private niva: 0 | Niva = 0;
    private rust: Utgave = 0;
    /** Kroppen ligger i mengden, sammen med alle de andre på samme nivå. */
    private iMengden = false;
    private mengde: Partial<Record<Bygning, Mengde>> = {};
    /** Hvor langt unna alle i forrige bilde var, og hvor langt ut de nærmeste av dem står. */
    private avstand: number[] = [];
    private lengst = [Infinity, Infinity, Infinity];
    /** Den som alt har detaljene, beholder dem til to har gått forbi. Da blinker ingen fram og tilbake. */
    private slipp = [Infinity, Infinity, Infinity];
    /** Hvor mange piksler en meter er, en meter unna kameraet. */
    skjerm = 740;
    /** Der kameraet er. Uten det tegnes alle fint, også langt borte. */
    oye: { x: number; y: number; z: number } | null = null;
    /** Eleven selv: alltid med alle detaljer, også når kameraet trekker seg unna mens du flyr. */
    selv: Figur | null = null;
    /** Lenger unna enn dette tegnes folk som én enkel form. */
    langt = 27;
    /** På Enkel får ingen de fineste delene. */
    enkel = false;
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
        this.utrustning = new Utrustning(til, this.stas);
    }
    /** Lager én del første gang noen trenger den. */
    private lag(k: Figurdel | Hatthaar) {
        const to = ['laar', 'legg', 'overarm', 'underarm', 'haand'].includes(k),
            under = k.endsWith('H'),
            del = (under ? k.slice(0, -1) : k) as Figurdel,
            { stil, navn, sett } = this.denne,
            // På lang avstand er alle en liten, enkel form.
            g = k === 'fjern' ? smaadel(navn, k, true)! : stil.del(del, this.naa === 1),
            skygge = (kvalitet.hoy ? SKYGGE : LITE_SKYGGE).includes(del),
            // Skyggen er mye grovere enn bildet, så den tegnes av en form med få trekanter.
            grov =
                skygge && !under && k !== 'fjern' && !this.portrett
                    ? smaadel(navn, del, true)
                    : null,
            par = grov ? medSkygge(g, grov) : null,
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
    prover = () => {
        const [m, skygge] = mengdestoffer();
        return [prove(this.omriss), prove(m, false, skygge)];
    };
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
    /** Buen står på høykant i venstre hånd, med pila på strengen til den slippes. */
    private buen(f: Figur, grov: Utgave, blink: T.Color) {
        const M = STILER[f.bygning].maal,
            skala = f.stor * 1.1 * M.vaapen;
        P.set(0, -M.under - 0.055, 0.02).applyMatrix4(VENSTREHAAND);
        const skyter = f.slag >= 0;
        C.compose(
            P,
            Q.setFromEuler(E.set(-Math.PI / 2 + (skyter ? 0 : 0.35), f.r, 0, 'YXZ')),
            S.setScalar(skala)
        );
        this.stas.legg(`bue${f.utstyr?.bue || 1}` as Stasdel, C, grov, blink, grov < 3);
        if (!skyter || f.slag >= SLIPP) return;
        const bak = 0.02 + Math.min(1, f.slag / SLIPP) * 0.2;
        P.x -= Math.sin(f.r) * bak;
        P.z -= Math.cos(f.r) * bak;
        C.compose(P, Q.setFromEuler(E.set(0, f.r, 0, 'YXZ')), S.setScalar(skala));
        this.stas.legg('pil0', C, grov, blink, false);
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
    private sett(k: Figurdel | Hatthaar, m: T.Matrix4, c: T.Color, ansikt = 0) {
        const { navn } = this.denne;
        if (this.iMengden && this.mengde[navn]!.har(k))
            return this.mengde[navn]!.legg(k, m, c, ansikt);
        // Håret til dem på avstand ligger sammen med alt det andre folk har på seg.
        if (this.iMengden && HAARET.has(k)) {
            const id = `folk:${navn}-${k as Hatthaar}` as const;
            if (this.stas.har(id, this.rust)) return this.stas.legg(id, m, this.rust, c, false);
        }
        const n = this.denne.sett[this.naa][k] ?? this.lag(k);
        if (n.count >= n.instanceMatrix.count) return;
        m.toArray(n.instanceMatrix.array, n.count * 16);
        c.toArray(n.instanceColor!.array, n.count * 3);
        const ledd = n.geometry.attributes.ledd;
        if (ledd) LEDD.toArray(ledd.array, n.count * 3);
        const fjes = n.geometry.attributes.ansikt;
        if (fjes) fjes.array[n.count] = ansikt;
        n.count++;
    }
    tom() {
        for (const n of this.alle()) n.count = 0;
        this.stas.tom();
        this.utrustning.tom();
        for (const q of Object.values(this.mengde)) q.tom();
    }
    ferdig() {
        this.stas.ferdig();
        for (const q of Object.values(this.mengde)) q.ferdig();
        this.utrustning.ferdig(felles.tid.value);
        // Står en hel klasse tett, er det bare de nærmeste som får alle detaljene.
        const l = this.avstand.sort((a, b) => a - b),
            grense = (n: number) => (l.length > n ? (l[n - 1] + l[n]) / 2 : Infinity);
        (this.enkel ? LITEMANGE : MANGE).forEach((n, i) => {
            this.lengst[i] = n ? grense(n) : 0;
            this.slipp[i] = n ? grense(n + 1) : 0;
        });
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
    /** Hvor enkel kan figuren være uten at det synes? Det kommer an på hvor stor den er i bildet. */
    private velg(f: Figur, d: number) {
        const hoy = (1.75 * f.stor * this.skjerm) / Math.max(d, 0.5),
            for_ = f.m.niva;
        let n = 0;
        while (
            n < 3 &&
            (for_ <= n
                ? hoy * SLARK < PIKSLER[n] || d >= this.slipp[n]
                : hoy < PIKSLER[n] || d > this.lengst[n])
        )
            n++;
        const selv = f === this.selv;
        if (selv) n = this.enkel ? 1 : 0;
        // Er det fullt, får den en enklere form.
        this.iMengden = false;
        if (n > 1) {
            const m = (this.mengde[f.bygning] ??= new Mengde(this.til, f.bygning));
            if (n === 2 && !m.ny(2)) n = 3;
            this.iMengden = n === 2 || m.ny(3);
        }
        f.m.niva = this.niva = n as 0 | Niva;
        this.naa = n ? 1 : 0;
        const over = (grense: number, u: Utgave) =>
            hoy * (f.m.rust <= u ? SLARK : 1) > grense ? u : null;
        f.m.rust = this.rust =
            n > 1 || selv
                ? (n as Utgave)
                : n
                  ? (over(RUSTGROV, 1) ?? 1.5)
                  : (over(RUSTFIN, 0) ?? 1);
    }
    /** Kroppen henger litt etter: den lener seg i svingen, bremser og bøyer knærne når den lander. */
    private husk(f: Figur, t: number) {
        const m = f.m,
            dt = klem(t - m.t, 0, 0.1);
        m.t = t;
        if (dt <= 0) return 0;
        maalGange(f, m.gange, dt, m.niva < 2);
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
        m.skjold = klem(m.skjold + (skjoldFramme(f) ? dt : -dt) * 6, 0, 1);
        f.spiser = Math.max(0, f.spiser - dt);
        if (f.vern) f.vern = Math.max(0, f.vern - dt);
        return dt;
    }
    tegn(f: Figur) {
        const g = f.stor,
            t = felles.tid.value;
        if (this.skjul?.(f)) return;
        const flokk = (this.denne = this.flokker[f.bygning]),
            { maal: M, hodemaal, skjort } = flokk.stil;
        this.iMengden = false;
        const dt = this.husk(f, t);
        let naer = true;
        if (this.oye) {
            const dx = f.x - this.oye.x,
                dz = f.z - this.oye.z;
            if (!synes(f.x, f.y + g, f.z, 1.5 * g, 3)) return;
            this.vist?.(f);
            naer = dx * dx + dz * dz < OYNE * OYNE;
            const d = Math.hypot(dx, dz);
            if (d > this.langt && !f.helt) {
                const bob = Math.abs(Math.sin(f.fase)) * 0.08 * f.fart;
                lok.compose(
                    P.set(f.x, f.y + bob + f.hopp, f.z),
                    Q.setFromEuler(E.set(f.fart * 0.14 - f.ned * 1.4, f.r, 0, 'YXZ')),
                    S.setScalar(g)
                );
                this.iMengden = false;
                this.naa = 1;
                this.sett('fjern', lok, f.blink > 0 ? HVIT : f.f.kjole);
                // Den som svever, ser du på vingen, uansett hvor langt unna.
                if (f.svever > 0.3 && !VINGEDEL[f.stas.vinge ?? '']) {
                    rot.copy(lok);
                    const farge = f.f.kappe ?? f.f.kjole;
                    this.legg('vinge', rot, A, 0, 1.7, 0.02, -0.22, 0, 0, 1, 1, 1, farge);
                    lok.copy(rot);
                }
                // Hatten, kappa og vingen er det du kjenner folk på når de er langt unna.
                if (d < STASEN) {
                    this.fjernstas(f, t);
                    this.utrustning.fjernt(f, rot, f.f.kjole);
                }
                return;
            }
            if (f !== this.selv) this.avstand.push(d);
            this.velg(f, d);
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
            // Ditt eget blink er to korte, med en pause midt i.
            vondt = f === this.selv,
            slaatt = vondt ? f.blink > 0.32 || (f.blink > 0 && f.blink < 0.18) : f.blink > 0,
            c = (q: T.Color) => (slaatt ? (vondt ? ROD : HVIT) : q),
            vakl = f.vakler ?? 0,
            hell = f.svever * -m.hell * 0.6 + vakl * Math.sin(t * 17) * 0.13 + (f.lener ?? 0);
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
            grov = this.niva === 1 ? this.rust : this.niva,
            rust = this.rust,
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
        const utst = f.utstyr,
            U = this.utrustning,
            blink = c(EN),
            hud = c(f.f.hud),
            hand = c(handfarge(utst, f.f.hud)),
            egen = c(f.f.kjole),
            tray = c(ermefarge(utst, f.f.kjole)),
            // Under en lang kjortel har beina samme farge, så et kne aldri lyser gjennom.
            bein = skjort ? egen : c(beinfarge(utst, f.f.bukse));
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
            if (utst) {
                U.skinne(f, 'legg', B, s as 1 | -1, rust, blink);
                U.stovel(f, B, rust);
            }
        }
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
                egen
            );
        }
        // Ryggen bøyer seg mykt: nederst følger den hoftene, og øverst skuldrene.
        LEDD.set(Z.bt - Z.boy, Z.bv - Z.vri, Z.bh - Z.hell);
        this.legg(
            // Brynja dekker hele kjolen. Du selv har den på innerst, for den trengs til omrisset
            // når noe står foran deg.
            utst?.klaer && f !== this.selv ? null : 'kropp',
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
            egen
        );
        LEDD.set(Z.bt - Z.boy, Z.bv - Z.vri, Z.bh - Z.hell);
        if (utst?.klaer) {
            U.bryst(f, bryst, rust, egen);
            // På Enkel er det bare kjolen som kaster skygge.
            if (this.iMengden && !kvalitet.hoy) this.mengde[f.bygning]!.skygge(bryst);
        }
        if (utst) U.belte(f, bryst, rust);
        this.legg(null, bryst, C, 0, M.hodeY, M.hodeZ, Z.nikk, Z.se, -Z.hell * 0.6, 1, 1, 1, hud);
        this.sett('hode', C, hud, f.ansikt);
        const hatt = f.maske ? undefined : f.stas.hatt;
        // Fletter, hale og skjegg svinger etter.
        LEDD.set(klem(m.gange.haar.x - Z.nikk * 0.5, -0.35, 1.1), 0, m.gange.haarS.x);
        this.sett(
            dekkerHaaret(hatt) || hjelmen(f) || (f.rolle && naer && ROLLER[f.rolle].hatt)
                ? `${f.hode}H`
                : f.hode,
            C,
            c(f.hode === 'lue' ? f.f.kjole : f.f.haar)
        );
        if (hatt) this.stas.hatt(hatt, strukket(C, hodemaal), grov, liv);
        U.hjelm(f, C, rust, egen);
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
        const kappedel = KAPPEDEL[f.stas.kappe ?? ''] ?? f.f.kappedel,
            kappa = kappefarge(f);
        if (kappa || kappedel)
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
                c(kappa ?? EN)
            );
        if (kappedel) this.stas.legg(kappedel, strukket(A, KAPPEMAAL), grov);
        // Kappa skjuler sekken, så folk ser kappa. En sekk fra samlingen vil du vise fram.
        const medKappe = !!(kappedel || kappa),
            skjult = !!(kappedel || (kappa && !f.f.kappe)) && !f.stas.sekk,
            sekk = utst && !skjult ? utst.sekk : 0,
            egenSekk = !!f.stas.sekk && (!!sekk || (!utst && !!f.f.sekk));
        if (egenSekk) {
            lok.makeRotationZ(Math.sin(f.fase) * 0.03 * f.fart);
            A.multiplyMatrices(bryst, lok);
            this.stas.sekk(f.stas.sekk!, strukket(A, SEKKMAAL), grov, liv);
        } else if (sekk) U.sekk(f, bryst, sekk, rust, blink);
        else if (!utst && f.f.sekk && !skjult) this.veisekk(f, bryst, c(f.f.sekk));
        /* armene, og det høyre hånd holder */
        // Med skjoldet løftet står venstre arm rett fram, foran brystet.
        if (f.vern) {
            Z.vs = -1.35;
            Z.va = -0.75;
            // Ut til siden, så du ser skjoldet også bakfra.
            Z.vu = 0.55;
        }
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
        this.legg('haand', B, C, 0, -M.under, 0, -0.12, 0.4, 0, 1, 1, 1, hand);
        if (f.rolle && naer) this.iHaand(f.rolle, 'venstre', B);
        if (f.holder === 'bue') VENSTREHAAND.copy(B);
        const bak = utst ? U.rygg(f, egenSekk ? 0 : sekk, egenSekk, medKappe) : 0;
        if (utst) {
            U.skulder(f, bryst, 1, Z.vs, Z.vu, rust, blink);
            U.skinne(f, 'arm', B, 1, rust, blink);
            U.hanske(f, B, rust);
            if (utst.skjold)
                U.skjold(f, bryst, B, bak + (utst.vaapen && !f.holder ? 0.1 : 0.05), rust, egen);
        }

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
        this.legg('haand', B, C, 0, -M.under, 0, -0.12, -0.4, 0, 1, 1, 1, hand);
        if (utst) {
            U.skulder(f, bryst, -1, Z.hs, Z.hu, rust, blink);
            U.skinne(f, 'arm', B, -1, rust, blink);
            U.hanske(f, B, rust);
        }
        if (f.rolle && naer && !f.holder) this.iHaand(f.rolle, 'hoyre', B);
        const fri =
                f.kast <= 0 &&
                !rull &&
                f.klatrer < 0.4 &&
                f.svever < 0.4 &&
                sv < 0.4 &&
                f.spiser <= 0,
            slaass = iKamp(f),
            // Et våpen fra samlingen går foran det du har smidd. Du velger selv hvordan du ser ut.
            eget = VAAPENDEL[f.stas.vaapen ?? ''];
        if (f.fisker >= 0)
            this.legg('stang', B, C, 0, -M.under - 0.06, 0.02, Z.hh, 0, 0, 1, 1, 1, EN);
        else if (f.holder === 'bue') {
            if (fri) this.buen(f, grov, blink);
            if (utst?.vaapen) U.vaapen(f, bryst, bak, rust, egen);
        } else if (f.holder && fri) {
            // Sverdet du ikke bruker nå, henger på ryggen.
            if (f.holder === 'tohand' && utst?.vaapen) U.vaapen(f, bryst, bak, rust, egen);
            if (f.holder === 'kost' && f.gjor === 'feie') {
                // Skaftet går fra hånda og ned til bakken, så busten treffer uansett hvor høy den som feier er.
                P.set(0, -M.under - 0.055, 0.025).applyMatrix4(B);
                const skala = g * 1.12 * M.vaapen,
                    ned = Math.asin(klem((P.y - f.y) / (1.106 * skala), -1, 1)) - 0.108;
                C.compose(
                    P,
                    Q.setFromEuler(E.set(ned, f.r + Z.vri * 1.6, 0, 'YXZ')),
                    S.setScalar(skala)
                );
                this.sett('kost', C, blink);
            } else if (f.holder === 'hammer' || f.holder === 'kost')
                this.legg(
                    f.holder,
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
                    blink
                );
            else
                this.stas.paa(
                    (slaass && eget) || iHaanda(f),
                    B,
                    rust,
                    0,
                    -M.under - 0.055,
                    0.025,
                    Z.hh + 0.15,
                    0,
                    0,
                    slaass && eget ? 1.05 : 1.12 * M.vaapen,
                    1,
                    slaass ? egen : blink
                );
        } else if (eget && utst?.vaapen) {
            // Den store enden stikker opp over skulderen, så alle ser hva du har.
            this.stas.legg(
                eget,
                C.multiplyMatrices(
                    bryst,
                    LENGER_BAK.makeTranslation(0, 0, -bak - 0.07).multiply(PAA_RYGGEN)
                ),
                grov
            );
        } else if (utst?.vaapen) U.vaapen(f, bryst, bak, rust, egen);
        if (utst?.tohand && !(f.holder === 'tohand' && fri)) U.tohand(f, bryst, bak, rust, egen);
        if (utst?.bue) U.koggeret(f, bryst, bak, rust, egen);
        if (utst && rust < 2) U.redskap(f, bryst, rust, egen);
        if (utst) U.sett(f, rot, grov, t);
        if (f.stas.folge && !f.alene) this.stas.folge(f, grov, t);
    }
    /** Bare klærne, uten noen inni: til bildet av dem i vinduet. */
    plagg(kjole: string, trinn: number, m: T.Matrix4) {
        const farge = new T.Color(kjole);
        this.niva = this.rust = 0;
        this.naa = 0;
        this.denne = this.flokker.hogd;
        this.iMengden = false;
        if (!trinn) return this.sett('kropp', m, farge);
        this.stas.legg(`brynje${trinn}` as Stasdel, m, 0, farge);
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
    /** Sekken til folk på veien, med en bylt til på toppen når den er full. */
    private veisekk(f: Figur, bryst: T.Matrix4, farge: T.Color) {
        const b = 0.86 + 0.34 * f.bunt,
            sleng = Math.sin(f.fase) * 0.03 * f.fart;
        this.legg('ryggsekk', bryst, A, 0, 0, 0, 0, 0, sleng, 1, 1, 1, farge);
        if (b > 1.02)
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
                farge
            );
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
        this.utrustning.dispose();
        for (const q of Object.values(this.mengde)) q.dispose();
        this.vanlig.dispose();
        this.tosidig.dispose();
    }
}
/** Det figuren har i hånda. Folk uten eget utstyr får det som er vanligst i landet: jern. */
const VENSTREHAAND = new T.Matrix4();
const iHaanda = (f: Figur): Stasdel => {
    const u = f.utstyr,
        slag = f.holder === 'oks' || f.holder === 'hakke' ? f.holder : 'vaapen';
    if (f.holder === 'tohand') return `tohand${u?.tohand || 1}` as Stasdel;
    return `${slag}${(u && u[slag]) || (f.holder === 'klubbe' ? 1 : 3)}` as Stasdel;
};
/** En figur med jobb, ferdig kledd. */
export const nyRolle = (r: Rolle): Figur => {
    const f = nyFigur(ROLLER[r]);
    f.rolle = r;
    f.stor = ROLLER[r].stor ?? 1;
    return f;
};
