// Tegner eleven stort, med alt hen har på seg. Bruker den samme tegneren som spillet, men i et eget
// lite rom, så det går fort og ingenting i verden forstyrrer.

import * as T from 'three';
import { lesPaa, skattNr, type PaaSpor } from '../regler/skatter';
import type { Utstyr } from '../regler/ting';
import { vask } from '../drakt/penn';
import { felles } from './bygg';
import { figurstoff } from './stiler/maling';
import { naarKlare, prove } from './forhaand';
import { Folk, elevUtseende, nyFigur, pynt, type Utseende } from './figur';

/** Figuren tegnes stor og langt unna, for ting tett på kameraet løses opp. */
export const G = 9;
type Rom = { s: T.Scene; k: T.PerspectiveCamera; folk: Folk; maal: T.WebGLRenderTarget };
let rom: Rom | null = null,
    /** Fra tall i halv presisjon til fargen på skjermen. */
    farger: Uint8ClampedArray | null = null;
const nyttRom = (): Rom => {
    const s = new T.Scene(),
        lys = new T.DirectionalLight('#fff0d8', 2.7),
        kant = new T.DirectionalLight('#c9c4ff', 1.5);
    s.fog = new T.FogExp2('#ffffff', 0);
    lys.position.set(2.4, 3.6, 4);
    kant.position.set(-3, 2.4, -3);
    s.add(lys, kant, new T.HemisphereLight('#f4ecff', '#b08a78', 1.5));
    return {
        s,
        k: new T.PerspectiveCamera(20, 1, 1, 200),
        folk: new Folk(s, false, true),
        maal: new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: 4 }),
    };
};
/** Rommet bildene tegnes i. Bildene av ridedyrene bruker det samme. */
export const rommet = () => (rom ??= nyttRom());
let klarFor: T.WebGLRenderer | null = null,
    lagesFor: T.WebGLRenderer | null = null;
/** Lager programmene til bildet uten å stoppe siden. Svarer nei til de er klare. */
const erKlar = (tegner: T.WebGLRenderer) => {
    if (klarFor === tegner) return true;
    if (lagesFor === tegner) return false;
    lagesFor = tegner;
    const { s, k, maal } = (rom ??= nyttRom()),
        for_ = tegner.getRenderTarget(),
        skygge = tegner.shadowMap.enabled,
        prover = [prove(figurstoff()), prove(figurstoff({ side: T.DoubleSide }))];
    s.add(...prover);
    tegner.shadowMap.enabled = false;
    tegner.setRenderTarget(maal);
    tegner.compile(s, k);
    s.remove(...prover);
    void naarKlare(tegner).then(() => (klarFor = tegner));
    tegner.setRenderTarget(for_);
    tegner.shadowMap.enabled = skygge;
    return false;
};
const tilSkjerm = (v: number) =>
    255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
/** Det `legg` setter inn i rommet, som et bilde uten bakgrunn. */
export const bildet = (tegner: T.WebGLRenderer, b: number, h: number, legg: (r: Rom) => void) => {
    const r = (rom ??= nyttRom()),
        { s, k, folk, maal } = r,
        tid = felles.tid.value,
        natt = felles.natt.value,
        dis = felles.lavtaake.value.x,
        skyer = felles.skyer.value.z,
        vaat = felles.vaat.value,
        gull = felles.grad.value.x,
        for_ = tegner.getRenderTarget(),
        klar = tegner.getClearColor(new T.Color()),
        alfa = tegner.getClearAlpha(),
        skygge = tegner.shadowMap.enabled;
    // Blikket følger klokka. Her ser eleven rett fram, med åpne øyne, og været når ikke inn i boka.
    felles.tid.value = 0;
    felles.grad.value.x = -1;
    felles.natt.value = felles.lavtaake.value.x = felles.skyer.value.z = felles.vaat.value = 0;
    maal.setSize(b, h);
    k.aspect = b / h;
    folk.tom();
    legg(r);
    folk.ferdig();
    k.updateProjectionMatrix();
    tegner.shadowMap.enabled = false;
    tegner.setRenderTarget(maal);
    tegner.setClearColor(0x000000, 0);
    tegner.clear();
    tegner.render(s, k);
    const pix = new Uint16Array(b * h * 4);
    tegner.readRenderTargetPixels(maal, 0, 0, b, h, pix);
    tegner.setRenderTarget(for_);
    tegner.setClearColor(klar, alfa);
    tegner.shadowMap.enabled = skygge;
    felles.tid.value = tid;
    felles.natt.value = natt;
    felles.lavtaake.value.x = dis;
    felles.skyer.value.z = skyer;
    felles.vaat.value = vaat;
    felles.grad.value.x = gull;
    if (!farger) {
        farger = new Uint8ClampedArray(65536);
        for (let i = 0; i < 31744; i++) farger[i] = tilSkjerm(T.DataUtils.fromHalfFloat(i));
    }
    const c = document.createElement('canvas'),
        ut = new ImageData(b, h),
        EN = 15360;
    // Hvor i bildet det faktisk er noe.
    let x0 = b,
        x1 = 0,
        y0 = h,
        y1 = 0;
    for (let y = 0; y < h; y++)
        for (let x = 0; x < b; x++) {
            const fra = ((h - 1 - y) * b + x) * 4,
                til = (y * b + x) * 4,
                a = pix[fra + 3];
            if (!a) continue;
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
            if (a === EN) {
                for (let n = 0; n < 3; n++) ut.data[til + n] = farger[pix[fra + n]];
                ut.data[til + 3] = 255;
                continue;
            }
            // Langs kanten er fargen blandet med ingenting.
            const A = Math.min(1, T.DataUtils.fromHalfFloat(a));
            for (let n = 0; n < 3; n++)
                ut.data[til + n] = tilSkjerm(T.DataUtils.fromHalfFloat(pix[fra + n]) / A);
            ut.data[til + 3] = A * 255;
        }
    c.width = b;
    c.height = h;
    c.getContext('2d')!.putImageData(ut, 0, 0);
    return { c, rute: [x0, y0, Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)] as const };
};
const ferdige = new Map<string, HTMLCanvasElement>(),
    /** Disse sitter på ryggen. Da må figuren snu seg. */
    BAK: (Vis | undefined)[] = ['kappe', 'sekk', 'rygg'];
/** Det eleven ser på akkurat nå. `rygg` er bare for å se seg selv bakfra. */
export type Vis = PaaSpor | 'rygg';
/** `utseende` er tallet til en elev, eller fargene til en som bor i byen. */
export type Selv = {
    utseende: number | Utseende;
    utstyr: Utstyr;
    paa?: number;
    /** Holder figuren buen i stedet for sverdet? */
    bue?: boolean;
};
/**
 * Eleven i piksler. Samme klær og utstyr gir det samme bildet uten å tegne på nytt. `vis` er det eleven
 * ser på akkurat nå, så figuren snur seg og viser det fram.
 */
export const selvbilde = (
    tegner: T.WebGLRenderer,
    { utseende, utstyr, paa, bue }: Selv,
    b: number,
    h: number,
    vis?: Vis,
    /** Bare hodet og skuldrene, til de små bildene av dem du går med. */
    ansikt?: boolean
) => {
    const p = lesPaa(paa),
        svever = vis === 'vinge',
        bak = BAK.includes(vis),
        nokkel = [
            JSON.stringify(utseende),
            ...Object.values(utstyr),
            paa ?? 0,
            svever,
            bue,
            bak,
            b,
            h,
            ansikt,
        ].join(),
        spart = ferdige.get(nokkel);
    if (spart) return spart;
    if (!erKlar(tegner)) return null;
    let bakken = 0,
        meter = 0;
    const { c, rute } = bildet(tegner, b, h, ({ k, folk }) => {
        const f = nyFigur(typeof utseende === 'number' ? elevUtseende(utseende) : utseende);
        pynt(f, paa);
        f.utstyr = utstyr;
        f.stor = G;
        f.r = f.vilR = bak ? 0.42 + Math.PI * 0.86 : svever ? Math.PI * 0.82 : 0.42;
        f.id = 1;
        // Et stillbilde: ingen småbevegelser, og tohåndsvåpenet senkes fra ansiktet.
        f.alene = true;
        // Vingen er alt slått ut.
        f.svever = f.m.ut = svever ? 1 : 0;
        // Bakfra bæres våpenet og skjoldet på ryggen. Forfra holder du dem.
        f.holder =
            ansikt || bak || (!utstyr.vaapen && !utstyr.tohand && !bue)
                ? null
                : bue
                  ? 'bue'
                  : utstyr.tohand
                    ? 'tohand'
                    : utstyr.vaapen > 1
                      ? 'sverd'
                      : 'klubbe';
        f.m.skjold = f.holder && !bue && !utstyr.tohand ? 1 : 0;
        // Følget holder avstand etter hvor stor verden er. Her er det bare med på bildet.
        const folge = svever ? null : skattNr('folge', p.folge);
        f.stas = { ...f.stas, folge: undefined };
        folk.tegn(f);
        if (folge)
            folk.stas.utstilt(
                folge,
                -0.6 * G,
                folge.id === 'frosk' ? 0.34 * G : 1.75 * G,
                -0.5 * G,
                0.6,
                (folge.id === 'frosk' ? 0.95 : 0.66) * G,
                0
            );
        // Hele figuren skal med, også når bildet er smalt, hatten er høy eller vingen er ute.
        const topp = svever ? 2.6 : p.hatt ? 2.62 : folge || utstyr.hjelm > 3 ? 2.3 : 2.1,
            hoyde = topp + 0.16,
            vidde = svever ? 3.6 : folge ? 1.62 : utstyr.skjold || utstyr.klaer > 3 ? 1.36 : 1.1,
            d =
                Math.max(ansikt ? 0.66 : hoyde, ((ansikt ? 0.66 : vidde) * h) / b) /
                (2 * Math.tan(Math.PI / 18)),
            // Er bildet høyt og smalt, står figuren likevel nederst.
            midt = ansikt ? 1.56 : svever ? 1.35 : d * Math.tan(Math.PI / 18) - 0.16;
        k.position.set(0, (midt + (ansikt ? 0.08 : 0.36)) * G, d * G);
        k.lookAt(0, midt * G, 0);
        k.updateProjectionMatrix();
        k.updateMatrixWorld();
        const v = new T.Vector3(0, 0, 0).project(k);
        bakken = ((1 - v.y) / 2) * h;
        meter = h / (2 * d * Math.tan(Math.PI / 18));
    });
    if (!svever && !ansikt) {
        // Skyggen på bakken, som en klatt med tynnet tusj.
        const g = c.getContext('2d')!,
            B = meter * 1.15,
            H = meter * 0.17;
        g.globalCompositeOperation = 'destination-over';
        g.translate(b / 2 - B / 2, bakken - H * 0.52);
        vask(g, B, H, 0.42, H * 0.03, 2.2);
    }
    // Ble bildet tomt, var ikke tegneren klar. Da prøver den som spurte, igjen.
    if (rute[2] < 2) return null;
    if (ferdige.size > 24) ferdige.clear();
    ferdige.set(nokkel, c);
    return c;
};

const plagg = new Map<string, string>();
/**
 * Det eleven har på kroppen, som et lite bilde i den rette fargen: kjolen, og rustningen når `trinn` er over null.
 * Svarer med null til tegneren er klar.
 */
export const plaggbilde = (tegner: T.WebGLRenderer, kjole: string, trinn: number) => {
    const nokkel = kjole + trinn,
        spart = plagg.get(nokkel);
    if (spart) return spart;
    if (!erKlar(tegner)) return null;
    const { c, rute } = bildet(tegner, 128, 128, ({ k, folk }) => {
        // Like langt unna og like mye på skrå som bildene av det andre utstyret.
        // De store rustningene har pigger og krystaller som stikker opp.
        const d = G * [2.9, 2.8, 2.8, 2.8, 3.2, 3.2][trinn],
            midt = (trinn > 3 ? 0.33 : 0.27) * G;
        folk.plagg(kjole, trinn, new T.Matrix4().makeRotationY(-0.42).scale(P.setScalar(G)));
        k.position.set(0, midt + d * 0.42, d * 0.92);
        k.lookAt(0, midt, 0);
        k.updateMatrixWorld();
    });
    if (rute[2] < 2) return null;
    const ut = c.toDataURL();
    if (plagg.size > 40) plagg.clear();
    plagg.set(nokkel, ut);
    return ut;
};
const P = new T.Vector3();
