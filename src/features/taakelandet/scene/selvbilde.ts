// Tegner eleven stort, med det hen har på seg. Bruker den samme tegneren som spillet, men i et eget
// lite rom, så det går fort og ingenting i verden forstyrrer bildet.

import * as T from 'three';
import type { Utstyr } from '../regler/ting';
import { felles } from './bygg';
import { Folk, elevUtseende, nyFigur } from './figur';

/** Figuren tegnes stor og langt unna, for ting tett på kameraet løses opp. */
const G = 9;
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
        folk: new Folk(s),
        maal: new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: 4 }),
    };
};
const tilSkjerm = (v: number) =>
    255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
const ferdige = new Map<string, HTMLCanvasElement>();
/** Bildet i piksler. Samme klær og utstyr gir det samme bildet uten å tegne på nytt. */
export const selvbilde = (
    tegner: T.WebGLRenderer,
    utseende: number,
    utstyr: Utstyr,
    b: number,
    h: number
) => {
    const nokkel = `${utseende} ${Object.values(utstyr).join()} ${b} ${h}`,
        spart = ferdige.get(nokkel);
    if (spart) return spart;
    const { s, k, folk, maal } = (rom ??= nyttRom()),
        f = nyFigur(elevUtseende(utseende)),
        tid = felles.tid.value,
        natt = felles.natt.value,
        dis = felles.lavtaake.value.x,
        skyer = felles.skyer.value.z,
        vaat = felles.vaat.value,
        for_ = tegner.getRenderTarget(),
        klar = tegner.getClearColor(new T.Color()),
        alfa = tegner.getClearAlpha(),
        skygge = tegner.shadowMap.enabled;
    f.utstyr = utstyr;
    f.stor = G;
    f.r = f.vilR = 0.42;
    f.id = 1;
    f.holder = utstyr.vaapen ? 'sverd' : 'klubbe';
    // Blikket følger klokka. Her ser eleven rett fram, med åpne øyne, og været når ikke inn i boka.
    felles.tid.value = 0;
    felles.natt.value = felles.lavtaake.value.x = felles.skyer.value.z = felles.vaat.value = 0;
    folk.tom();
    folk.tegn(f);
    folk.ferdig();
    maal.setSize(b, h);
    k.aspect = b / h;
    // Hele figuren skal med, også når bildet er smalt.
    const d = Math.max(6.4, (3.1 * h) / b) * G;
    k.position.set(0, 1.35 * G, d);
    k.lookAt(0, 0.98 * G, 0);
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
    if (!farger) {
        farger = new Uint8ClampedArray(65536);
        for (let i = 0; i < 31744; i++) farger[i] = tilSkjerm(T.DataUtils.fromHalfFloat(i));
    }
    const c = document.createElement('canvas'),
        ut = new ImageData(b, h),
        EN = 15360;
    for (let y = 0; y < h; y++)
        for (let x = 0; x < b; x++) {
            const fra = ((h - 1 - y) * b + x) * 4,
                til = (y * b + x) * 4,
                a = pix[fra + 3];
            if (!a) continue;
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
    if (ferdige.size > 6) ferdige.clear();
    ferdige.set(nokkel, c);
    return c;
};
