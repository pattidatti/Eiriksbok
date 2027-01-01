// Det som ligger på bakken: er det bare én slags ting, ligger den der som seg selv. Er det flere, ligger de i
// en sekk.

import * as T from 'three';
import type { Sekk, Tingen } from '../regler/ting';
import { sekk as sekkmodell } from './benker';
import { Mange, stoff } from './bygg';
import { tingmodell } from './tingdeler';

/** Så stor er en ting på bakken på det lengste, i meter, og så mange like får plass. */
const STORRELSE = 0.8,
    MAKS = 40;

/** Lik størrelse på alle, og bunnen på bakken. */
const paaBakken = (t: Tingen) => {
    const g = tingmodell(t);
    g.computeBoundingBox();
    const b = g.boundingBox!,
        m = b.getSize(new T.Vector3()),
        s = STORRELSE / Math.max(m.x, m.y, m.z);
    g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
    return g.scale(s, s, s);
};

export class Bakketing {
    private sekker: Mange;
    private ting = new Map<Tingen, Mange>();
    private mat = stoff({ side: T.DoubleSide });
    private til: T.Object3D;
    constructor(til: T.Object3D) {
        this.til = til;
        this.sekker = new Mange(til, sekkmodell(), MAKS, stoff());
    }
    tom() {
        this.sekker.tom();
        for (const m of this.ting.values()) m.tom();
    }
    /** `innhold` mangler når tjeneren ikke har sagt hva som ligger der. Da er det en sekk. */
    legg(innhold: Sekk | undefined, x: number, y: number, z: number, r: number, stor: number) {
        const slag = new Set(innhold?.flatMap((p) => (p ? [p.t] : [])));
        if (slag.size !== 1) return this.sekker.legg(x, y, z, r, stor);
        const [t] = slag;
        let m = this.ting.get(t);
        if (!m) {
            m = new Mange(this.til, paaBakken(t), MAKS, this.mat);
            this.ting.set(t, m);
            m.tom();
        }
        m.legg(x, y, z, r, stor);
    }
    ferdig() {
        this.sekker.ferdig();
        for (const m of this.ting.values()) m.ferdig();
    }
}
