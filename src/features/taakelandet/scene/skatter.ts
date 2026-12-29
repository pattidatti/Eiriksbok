// Samlingen i spillet: hvem som gir hva, øyeblikket når du får en ting, og det du har på deg.

import * as T from 'three';
import { lyd } from '../lyd';
import {
    boka,
    gi,
    har,
    lesPaa,
    lysetDitt,
    merkSett,
    skatt,
    skattFra,
    taAv,
    taPaa,
    type PaaSpor,
    type Skatteting,
} from '../regler/skatter';
import type { Spill } from '../spill';
import { pynt } from './figur';

export class Skattene {
    private s: Spill;
    constructor(s: Spill) {
        this.s = s;
    }
    /** Gir tingen som hører til et sted. Svarer med om den var ny. */
    fra(fra: string, x: number, y: number, z: number) {
        const q = skattFra(fra);
        return !!q && this.gi(q.id, x, y, z);
    }
    gi(id: string, x: number, y: number, z: number) {
        const { s } = this,
            q = gi(s.sp, id);
        if (!q) return false;
        this.vis(q, x, y, z);
        s.lagre?.();
        return true;
    }
    private vis(q: Skatteting, x: number, y: number, z: number) {
        const { s } = this;
        void x;
        void y;
        void z;
        s.tavle.nyttSted(q.navn, q.om);
        lyd('skatt');
        this.taPaa(q.id);
    }
    steg(dt: number) {
        void dt;
    }

    /* ---------- boka ---------- */
    get bok() {
        return boka(this.s.sp);
    }
    taPaa(id: string) {
        const { s } = this,
            q = skatt(id);
        if (!q || !taPaa(s.sp, id)) return false;
        this.kledd();
        return true;
    }
    taAv(spor: PaaSpor) {
        taAv(this.s.sp, spor);
        this.kledd();
    }
    sett(id: string) {
        merkSett(this.s.sp, id);
    }
    private kledd() {
        const { s } = this;
        pynt(s.jeg, s.sp.paa);
        s.jeg.kvetsj = 0.5;
        s.tavle.endret();
        s.nett?.lagre();
    }
    get lys() {
        const l = lysetDitt(this.s.sp.paa);
        return l && new T.Color(l);
    }
    eier(id: string) {
        return har(this.s.sp, id);
    }
    get paa() {
        return lesPaa(this.s.sp.paa);
    }
}
