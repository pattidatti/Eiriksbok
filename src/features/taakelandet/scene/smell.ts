// Ringen som brer seg ut når noe tungt treffer bakken.

import * as T from 'three';
import { rent } from './bygg';

export class Smellring {
    private m: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
    private t = 1;
    private r = 3;
    constructor(til: T.Object3D) {
        this.m = new T.Mesh(
            new T.RingGeometry(0.78, 1, 48).rotateX(-Math.PI / 2),
            rent({ color: '#fff0c0', transparent: true, depthWrite: false, side: T.DoubleSide })
        );
        this.m.visible = false;
        this.m.renderOrder = 4;
        til.add(this.m);
    }
    vis(x: number, y: number, z: number, r: number) {
        this.m.position.set(x, y, z);
        this.r = r;
        this.t = 0;
    }
    steg(dt: number) {
        this.t += dt / 0.4;
        this.m.visible = this.t < 1;
        if (!this.m.visible) return;
        this.m.scale.setScalar(this.r * (1 - (1 - this.t) ** 3));
        this.m.material.opacity = (1 - this.t) * 0.85;
    }
}
