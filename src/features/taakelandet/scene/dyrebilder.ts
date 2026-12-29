// Bilder av ridedyrene til stallen hos Ragna. De tegnes i det samme lille rommet som selvbildet, så maskinen
// slipper å bygge en tegner til. Dyrene du har, trasker på stedet. De andre er bare skygger.

import * as T from 'three';
import { gang, nyttGanglag, takt } from '../regler/ganglag';
import type { Ridedyrid } from '../regler/ridedyr';
import type { Trinn } from '../regler/ting';
import { naarKlare } from './forhaand';
import type { Modellhjelp } from './modellhjelp';
import { rigg } from './ridedyrmodeller';
import { Rideflokk, rideprover, type Stilling } from './rideflokk';
import { G, bildet, rommet } from './selvbilde';

let flokk: Rideflokk | null = null,
    klar: T.WebGLRenderer | null = null,
    lages: T.WebGLRenderer | null = null;
/** Så mange bilder er det i ett steg, og farten dyret går i. */
export const RUTER = 14;
const TRASK = 1.9,
    /** Hvor mye dyret er vendt fra deg. */
    VRIDD = 0.86;
/** Hvor lenge ett steg varer, i sekunder. */
export const steget = (id: Ridedyrid) => 1 / takt(TRASK, rigg(id).maal);
/** Lager formene og programmene uten å stoppe siden. Svarer nei til alt er klart. */
export const dyreklar = (
    tegner: T.WebGLRenderer,
    hjelp: Modellhjelp | null,
    id: Ridedyrid,
    sal: Trinn | null
) => {
    const { s, k, maal } = rommet();
    flokk ??= new Rideflokk(s, hjelp, 1, false, true);
    if (lages !== tegner) {
        lages = tegner;
        const prover = rideprover(),
            for_ = tegner.getRenderTarget(),
            skygge = tegner.shadowMap.enabled;
        s.add(...prover);
        tegner.shadowMap.enabled = false;
        tegner.setRenderTarget(maal);
        tegner.compile(s, k);
        s.remove(...prover);
        void naarKlare(tegner).then(() => (klar = tegner));
        tegner.setRenderTarget(for_);
        tegner.shadowMap.enabled = skygge;
    }
    return flokk.varm(id, sal) && klar === tegner;
};
export type Dyrebilde = {
    id: Ridedyrid;
    sal: Trinn | null;
    /** Fargen på dekkenet er fargen på klærne dine. */
    farge: T.Color;
    b: number;
    h: number;
    /** Hvor i steget det er, 0-1. Er den null, står dyret stille. */
    fase: number | null;
    /** Fargen på skyggen, for dem du ikke har. */
    skygge: string | null;
    /** Fyll hele ruta, samme hvor stort dyret er. */
    fyll: boolean;
};
export const dyrebilde = (tegner: T.WebGLRenderer, q: Dyrebilde) => {
    const st: Stilling = { ...nyttGanglag(), vri: 0.16, hale: 0 },
        { maal, nakke, om } = rigg(q.id),
        // Så høyt og langt det er, med gevir og hale.
        hoy = Math.max(1.4, Math.max(nakke[1], om[1]) + 0.28 + (HORN[q.id] ?? 0)),
        // Fra snuten til halen, slik det står på skrå i bildet.
        snute = Math.max(nakke[2], om[2]) + 0.7,
        hale = maal.bak.z - (HALE[q.id] ?? 0.42),
        lang = (snute - hale) * Math.sin(VRIDD) + 0.6,
        midt = ((snute + hale) / 2) * Math.sin(VRIDD) * G,
        fase = q.fase ?? 0;
    gang(st, maal, fase, q.fase === null ? 0 : TRASK, null, false);
    st.hale = 0.16 * Math.sin(fase * Math.PI * 2);
    const { c, rute } = bildet(tegner, q.b, q.h, ({ k }) => {
        const f = flokk!;
        f.tom();
        f.legg(q.id, q.sal, { x: 0, y: 0, z: 0, r: VRIDD, s: G }, st, q.farge);
        f.ferdig();
        // De store fyller mer av den store ruta enn de små. I hylla er alle like store.
        const ut = q.fyll ? 1 : 1.12,
            hel = Math.max(hoy * 1.12, (lang * q.h) / q.b, q.fyll ? 0 : 2.1) * ut,
            a = (hel * G) / (2 * Math.tan((k.fov * Math.PI) / 360));
        k.position.set(midt, hoy * 0.62 * G, a);
        k.lookAt(midt, (hel / 2 - 0.09 * hel) * G, 0);
    });
    flokk!.tom();
    flokk!.ferdig();
    const ut = document.createElement('canvas'),
        g = ut.getContext('2d')!;
    ut.width = q.b;
    ut.height = q.h;
    if (q.skygge) {
        g.drawImage(c, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = q.skygge;
        g.fillRect(0, 0, q.b, q.h);
        return ut;
    }
    // En myk skygge på bakken under dyret.
    const [x, y, b, h] = rute,
        r = b * 0.46;
    g.save();
    g.translate(x + b / 2, y + h - r * 0.09);
    g.scale(1, 0.2);
    const v = g.createRadialGradient(0, 0, 0, 0, 0, r);
    v.addColorStop(0, 'rgba(42,28,24,0.42)');
    v.addColorStop(0.6, 'rgba(42,28,24,0.24)');
    v.addColorStop(1, 'rgba(42,28,24,0)');
    g.fillStyle = v;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
    g.drawImage(c, 0, 0);
    return ut;
};
/** Hvor langt halen stikker ut bak. */
const HALE: Partial<Record<Ridedyrid, number>> = { rev: 1.05, jerv: 0.75 };
/** Hvor mye geviret og hornene stikker opp over panna. */
const HORN: Partial<Record<Ridedyrid, number>> = {
    elg: 0.75,
    hvithjort: 1,
    stjernehjort: 1.1,
    hjort: 0.9,
    ildvaer: 0.5,
    geit: 0.5,
    ku: 0.3,
};
