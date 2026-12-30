// Trollungen slik den ser ut nede fra landet: først en haug med et hus på, så en kjempe som reiser seg og
// krabber av gårde. Det er de samme formene som på ryggen du går på, bare mindre.

import * as T from 'three';
import { HODE, PYNT, UTE, profilen, ryggflate, type P } from '../regler/haug';
import { bland, jevn, klem, lagTilfeldig } from '../regler/tall';
import { bladstoff, felles, helt, hvitfarge, stoff } from './bygg';
import { HUSENE } from './hus';
import { HOFTE, SKULDER, ryggform } from './rygg';
import { TREFORMER } from './traer';
import * as unge from './unge';

const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    V = new T.Vector3(),
    S = new T.Vector3(),
    /** Fra ryggen og ned til bakken når den står på alle fire, og når den ligger. */
    STAAR = 33.5,
    LIGGER = 17;
export class Unge {
    readonly rot = new T.Group();
    private hode = new T.Group();
    private hud = helt(stoff({}, 'fast', 1, true));
    private mat = stoff();
    private vegg = stoff({}, 'vegg');
    private blad: T.Material;
    private egne: T.BufferGeometry[] = [];
    private lemmer: { m: T.Mesh; bak: boolean; fase: number; s: number }[] = [];
    private orene: T.Mesh[] = [];
    private sover: T.Object3D[] = [];
    private vaakne: T.Object3D[] = [];
    readonly hus: T.Mesh;
    /** 0 er en haug, 1 er på alle fire. */
    oppe = 0;
    /** Hvor mye av hodet som er framme. I haugen ligger det gjemt under haka. */
    framme = 0;
    vaaken = false;
    /** Hvor høyt den løfter høyre hånd, 0-1. */
    haand = 0;
    gatt = 0;
    skala = UTE;
    constructor(til: T.Object3D, hoy: boolean) {
        this.blad = bladstoff(hoy);
        const kropp = this.egen(unge.kropp(false)),
            hode = this.egen(unge.hodet(false)),
            hus = this.egen(HUSENE.lite());
        this.mesh(kropp, this.rot, this.hud);
        this.mesh(this.egen(unge.nakken()), this.rot, this.hud);
        this.mesh(hode, this.hode, this.hud).position.set(-HODE.x, 0, -HODE.z);
        this.rot.add(this.hode);
        this.hus = this.mesh(hus, this.rot, this.vegg);
        this.hus.position.set(0, ryggflate(0, 0) - 0.5, 0);
        this.hus.rotation.y = 1.5;
        this.hus.scale.setScalar(0.92 / UTE);
        this.pynten();
        this.rot.visible = false;
        til.add(this.rot);
    }
    private egen(g: T.BufferGeometry) {
        this.egne.push(g);
        return g;
    }
    private mesh(g: T.BufferGeometry, til: T.Object3D, mat: T.Material = this.mat) {
        const m = new T.Mesh(g, mat);
        m.castShadow = m.receiveShadow = true;
        til.add(m);
        return m;
    }
    private pynten() {
        const r = lagTilfeldig(9),
            tust = this.egen(unge.haartust(false)),
            gran = this.egen(TREFORMER.gran[0].naer()),
            strå: [number, number, number, number][] = [],
            trær: [number, number, number, number][] = PYNT.filter(
                (p) => p.slag === 'gran' && Math.hypot(p.x, p.z) > 9
            ).map((p) => [p.x, p.z, p.v, 0.42 * p.s]);
        for (let i = 0; i < 150; i++) {
            const z = bland(-54, 34, r()),
                x = (r() * 2 - 1) * profilen(z).bred * 0.9;
            if (Math.hypot(x, z) > 9) strå.push([x, z, r() * 6, 1.5 + r() * 1.4]);
        }
        for (const [g, l, mat] of [
            [tust, strå, this.mat],
            [gran, trær, this.blad],
        ] as const) {
            const o = hvitfarge(new T.InstancedMesh(g, mat, l.length));
            l.forEach(([x, z, v, s], i) =>
                o.setMatrixAt(
                    i,
                    M.compose(
                        V.set(x, ryggflate(x, z) - 0.1, z),
                        Q.setFromEuler(E.set(0, v, 0)),
                        S.setScalar(s)
                    )
                )
            );
            o.castShadow = g === gran;
            o.receiveShadow = true;
            o.frustumCulled = false;
            this.rot.add(o);
        }
    }
    /** Resten av den: armer, bein, ører og ansikt. Lages først når den skal reise seg. */
    helt() {
        if (this.lemmer.length) return;
        for (const s of [1, -1]) {
            const o = this.mesh(ryggform(s > 0 ? 'ore1' : 'ore2'), this.hode, this.hud);
            o.position.set(s * 14.4, 5.4, 1);
            this.orene.push(o);
            for (const [navn, bak] of [
                ['arm', false],
                ['bein', true],
            ] as const) {
                const m = this.mesh(ryggform(navn), this.rot, this.hud);
                m.scale.x = s;
                this.lemmer.push({ m, bak, fase: s > 0 === bak ? 0 : Math.PI, s });
            }
        }
        for (const [l, a, b] of [
            [this.sover, 'ansikt', 'ansiktsting'],
            [this.vaakne, 'vaakent', 'vaakneting'],
        ] as const)
            for (const [g, mat] of [
                [a, this.hud],
                [b, this.mat],
            ] as const) {
                const m = this.mesh(ryggform(g), this.hode, mat);
                m.position.set(-HODE.x, 0, -HODE.z);
                l.push(m);
            }
    }
    get hel() {
        return this.lemmer.length > 0;
    }
    /** Setter den på bakken her. `fart` er i meter i sekundet. */
    sett(p: P, y: number, r: number, dt: number, fart = 0) {
        const t = felles.tid.value,
            u = this.oppe,
            e = jevn(u, 0, 1);
        this.gatt += (fart * dt) / this.skala;
        const f = (this.gatt / 26) * Math.PI * 2,
            mye = klem(fart / 5, 0, 1),
            // Når den sover, går pusten rolig opp og ned.
            pust = Math.sin(t * 1.15) * (1 - mye) * 0.35;
        this.rot.scale.setScalar(this.skala);
        this.rot.position.set(
            p.x,
            y +
                (bland(LIGGER, STAAR, e) + pust * (1 - e) + Math.cos(f * 2) * 0.8 * mye) *
                    this.skala,
            p.z
        );
        this.rot.rotation.set(Math.sin(f * 2) * 0.015 * mye, r, Math.sin(f) * 0.04 * mye, 'YXZ');
        const h = jevn(this.framme, 0, 1),
            nikk = this.vaaken
                ? 0.16 + Math.sin(t * 1.4) * 0.03
                : 0.1 * (1 - e) + Math.sin(f * 2) * 0.03 * mye;
        this.hode.position.set(HODE.x, bland(-15, 0, h), HODE.z - (1 - h) * 13);
        this.hode.rotation.set(nikk * h, this.vaaken ? Math.sin(t * 0.7) * 0.12 : 0, 0);
        for (const q of this.lemmer) {
            const a = f + q.fase,
                sving = Math.sin(a) * mye,
                loft = Math.max(0, Math.cos(a)) * mye,
                opp = !q.bak && q.s < 0 ? this.haand : 0,
                [x, y0, z] = q.bak ? HOFTE : SKULDER;
            q.m.visible = u > 0.02 || this.framme > 0.02;
            // Når den ligger, er armene og beina trukket inn under kroppen.
            q.m.position.set(x * q.s, y0 + loft * 2.6 + (1 - e) * (q.bak ? 3 : 1), z);
            q.m.rotation.set(
                -sving * (q.bak ? 0.2 : 0.27) -
                    loft * 0.12 -
                    opp * (1.15 + Math.sin(t * 1.6) * 0.05),
                0,
                q.s * (loft * 0.12 + (1 - e) * 0.35)
            );
        }
        this.orene.forEach((o, i) => {
            const s = i ? -1 : 1;
            o.visible = h > 0.05;
            o.scale.setScalar(Math.max(0.05, h));
            o.rotation.set(
                Math.sin(t * 1.1 + i) * 0.06,
                s * Math.sin(f * 2 + i) * 0.14 * mye,
                s * (Math.sin(t * 0.9) * 0.04 - (this.vaaken ? -0.12 : 0.08))
            );
        });
        for (const m of this.sover) m.visible = h > 0.05 && !this.vaaken;
        for (const m of this.vaakne) m.visible = h > 0.05 && this.vaaken;
    }
    /** Et sted på kroppen, i landet. */
    ved(til: T.Vector3, x: number, y: number, z: number) {
        this.rot.updateMatrixWorld();
        return til.set(x, y, z).applyMatrix4(this.rot.matrixWorld);
    }
    dispose() {
        for (const g of this.egne) g.dispose();
        this.rot.traverse(
            (o) => (o as T.InstancedMesh).isInstancedMesh && (o as T.InstancedMesh).dispose()
        );
        for (const m of [this.hud, this.mat, this.vegg, this.blad]) m.dispose();
        this.rot.removeFromParent();
    }
}
