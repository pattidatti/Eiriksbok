// Landet, sett fra et rom som ligger midt i det: ryggen til trollungen, og brua til trollet. Rommet står i ro
// i sitt eget nullpunkt, og landet tegnes først, fra der du egentlig er. Se `fjern` i grafikk.ts.

import * as T from 'three';
import { felles } from './scene/bygg';
import type { Fjernt } from './scene/grafikk';
import { rikt } from './scene/grafikkbiter';
import type { Spill } from './spill';

/** Flytter alt ut av skyggekartet. */
const UTENFOR = new T.Matrix4().set(0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 9, 0, 0, 0, 1);

export class Utsyn implements Fjernt {
    readonly c = new T.PerspectiveCamera();
    /** Der rommet er i landet, og hvordan det gynger. */
    readonly p = new T.Vector3();
    readonly q = new T.Quaternion();
    private s: Spill;
    private skjult: T.Object3D[] = [];
    private sol = new T.Matrix4();
    private kask: T.Matrix4[] = [];
    constructor(s: Spill) {
        this.s = s;
    }
    /** Fra rommet og ut i landet. */
    ut(til: T.Vector3, p: { x: number; y: number; z: number }) {
        return til.set(p.x, p.y, p.z).applyQuaternion(this.q).add(this.p);
    }
    /** Sola er regnet ut der borte. Skyggene skal falle her. */
    solaHit(l: T.DirectionalLight) {
        l.position.sub(this.p);
        l.target.position.sub(this.p);
    }
    ferdig(k: T.PerspectiveCamera) {
        const { c } = this;
        c.copy(k, false);
        this.ut(c.position, k.position);
        c.quaternion.copy(k.quaternion).premultiply(this.q);
        c.updateMatrixWorld(true);
    }
    foer(scene: T.Scene) {
        const { s } = this,
            sol = s.himmel.sol;
        this.skjult.length = 0;
        for (const o of scene.children) {
            if ((o as T.Light).isLight || o === s.himmel.kuppel || !o.visible) continue;
            this.skjult.push(o);
            o.visible = false;
        }
        s.ute.visible = true;
        this.sol.copy(sol.shadow.matrix);
        sol.shadow.matrix.copy(UTENFOR);
        this.kask = rikt.kaskM.value.map((m) => m.clone());
        for (const m of rikt.kaskM.value) m.copy(UTENFOR);
        felles.kam.value.y -= 1e4;
        felles.jeg.value.y -= 1e4;
    }
    etter() {
        const { s } = this;
        s.ute.visible = s.himmel.kuppel.visible = false;
        for (const o of this.skjult) o.visible = true;
        s.himmel.sol.shadow.matrix.copy(this.sol);
        rikt.kaskM.value.forEach((m, i) => m.copy(this.kask[i]));
        felles.kam.value.y += 1e4;
        felles.jeg.value.y += 1e4;
        // Tåka nede i dalen når ikke opp hit.
        felles.lavtaake.value.x = 0;
    }
    /** Kuppelen skal være framme igjen til neste bilde. */
    klar() {
        this.s.himmel.kuppel.visible = true;
    }
}
