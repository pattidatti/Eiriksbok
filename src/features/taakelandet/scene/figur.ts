// Folk: hver kroppsdel er ett tegnekall for alle i synet, så hundre elever koster omtrent som én.

import * as T from 'three';
import { bland, jevn, vinkel } from '../regler/tall';
import { felles, stoff } from './bygg';
import { figurdeler } from './modeller';

const MAKS = 120;
export type Utseende = {
    kjole: string;
    bukse: string;
    hud: string;
    haar: string;
    hode: 'skjegg' | 'fletter' | 'kort' | 'lue';
    kappe?: string;
    sekk?: string;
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
    /** Farten opp og ned, i meter i sekundet. */
    vy: number;
    /** 0-1 gjennom et drag med fiskestanga, ellers -1. */
    fisker: number;
    hopp: number;
    ned: number;
    kast: number;
    stor: number;
    holder: 'oks' | 'hakke' | 'sverd' | 'klubbe' | null;
    metall: T.Color;
    maske: boolean;
    bunt: number;
    f: {
        kjole: T.Color;
        bukse: T.Color;
        hud: T.Color;
        haar: T.Color;
        kappe: T.Color | null;
        sekk: T.Color | null;
    };
    hode: Utseende['hode'];
    id: number;
};
const HUD = ['#f2c5a0', '#e8b48c', '#c98d63', '#9a6544', '#f6d3b5', '#7a4c33'],
    HAAR = ['#e2b45c', '#8a4b26', '#c96a2b', '#4a3226', '#efd9a0', '#2f2430'],
    KJOLE = [
        '#c8503a',
        '#3f7fa8',
        '#5f9a63',
        '#d99a3a',
        '#8a63b8',
        '#b5673a',
        '#4a8f8a',
        '#c96f8f',
    ];
export const tilfeldigUtseende = (r: () => number): Utseende => {
    const v = <X>(l: X[]) => l[Math.floor(r() * l.length)];
    return {
        kjole: v(KJOLE),
        bukse: v(['#5b4a3a', '#6d6250', '#3f4a5a']),
        hud: v(HUD),
        haar: v(HAAR),
        hode: v(['skjegg', 'fletter', 'kort', 'fletter']),
    };
};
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
    stor: 1,
    holder: null,
    metall: new T.Color('#b8bcc6'),
    maske: false,
    bunt: 0,
    hode: u.hode,
    id: ++nr,
    f: {
        kjole: new T.Color(u.kjole),
        bukse: new T.Color(u.bukse),
        hud: new T.Color(u.hud),
        haar: new T.Color(u.haar),
        kappe: u.kappe ? new T.Color(u.kappe) : null,
        sekk: u.sekk ? new T.Color(u.sekk) : null,
    },
});
export const drei = (f: { r: number; vilR: number }, dt: number, fart = 14) => {
    f.r += vinkel(f.r, f.vilR) * Math.min(1, dt * fart);
};

const HVIT = new T.Color(3, 3, 3),
    base = new T.Matrix4(),
    haand = new T.Matrix4(),
    lok = new T.Matrix4(),
    ut = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3();

export class Folk {
    private del: Record<string, T.InstancedMesh> = {};
    constructor(til: T.Object3D) {
        for (const [k, geo] of Object.entries(figurdeler())) {
            const n = new T.InstancedMesh(
                geo,
                stoff(k === 'kappe' ? { side: T.DoubleSide } : {}),
                k === 'bein' || k === 'arm' ? MAKS * 2 : MAKS
            );
            n.castShadow = true;
            n.receiveShadow = true;
            n.frustumCulled = false;
            n.instanceMatrix.setUsage(T.DynamicDrawUsage);
            n.setColorAt(0, HVIT);
            n.count = 0;
            til.add(n);
            this.del[k] = n;
        }
    }
    private legg(
        k: string,
        b: T.Matrix4,
        x: number,
        y: number,
        z: number,
        rx: number,
        ry: number,
        rz: number,
        s: number,
        c: T.Color
    ) {
        const n = this.del[k];
        if (n.count >= n.instanceMatrix.count) return;
        lok.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.setScalar(s));
        n.setMatrixAt(n.count, ut.multiplyMatrices(b, lok));
        n.setColorAt(n.count, c);
        n.count++;
    }
    tom() {
        for (const k in this.del) this.del[k].count = 0;
    }
    ferdig() {
        for (const k in this.del) {
            const n = this.del[k];
            n.visible = n.count > 0;
            if (!n.count) continue;
            n.instanceMatrix.needsUpdate = true;
            if (n.instanceColor) n.instanceColor.needsUpdate = true;
        }
    }
    tegn(f: Figur) {
        const g = f.stor,
            t = felles.tid.value,
            gaa = Math.sin(f.fase),
            bob = Math.abs(gaa) * 0.075 * f.fart,
            rull = f.rull > 0 ? 1 - f.rull / 0.38 : 0,
            senk = rull ? -0.6 : 0,
            C = (c: T.Color) => (f.blink > 0 ? HVIT : c),
            s = f.slag;
        base.compose(
            P.set(f.x, f.y + bob * g + f.hopp + (rull ? 0.55 : 0) + f.ned * 0.2, f.z),
            Q.setFromEuler(E.set(rull * 6.283 + f.fart * 0.1 + f.ned * 1.4, f.r, 0, 'YXZ')),
            S.set(g * (1 + f.kvetsj), g * (1 - f.kvetsj * 0.9), g * (1 + f.kvetsj))
        );
        const pust = Math.sin(t * 2.2 + f.id) * 0.012 + senk,
            // Kroppen spenner seg bak før slaget og følger med framover.
            vri =
                s >= 0
                    ? (f.kombo === 2 ? -1 : 1) *
                      (-0.75 + jevn(s, 0.22, 0.5) * 1.65 - jevn(s, 0.65, 1) * 0.9)
                    : 0;
        this.legg('bein', base, -0.14, 0.56 + senk, 0, gaa * 0.95 * f.fart, 0, 0, 1, C(f.f.bukse));
        this.legg('bein', base, 0.14, 0.56 + senk, 0, -gaa * 0.95 * f.fart, 0, 0, 1, C(f.f.bukse));
        this.legg('kropp', base, 0, 0.48 + pust, 0, 0, vri * 0.6, 0, 1, C(f.f.kjole));
        const hr = -vri * 0.3;
        this.legg('hode', base, 0, 1.24 + pust, 0.02, 0, hr, 0, 1, C(f.f.hud));
        this.legg(
            f.hode,
            base,
            0,
            1.24 + pust,
            0.02,
            0,
            hr,
            0,
            1,
            C(f.hode === 'lue' ? f.f.kjole : f.f.haar)
        );
        if (f.maske) this.legg('maske', base, 0, 1.24 + pust, 0.02, 0, hr, 0, 1, HVIT.setScalar(1));
        HVIT.setScalar(3);
        if (f.f.kappe)
            this.legg(
                'kappe',
                base,
                0,
                1.22 + senk,
                -0.02,
                0.12 + f.fart * 0.62 + Math.sin(t * 5 + f.id) * 0.05 * (1 + f.fart),
                vri * 0.4,
                0,
                1,
                C(f.f.kappe)
            );
        if (f.f.sekk)
            this.legg(
                'ryggsekk',
                base,
                0,
                0.48 + pust,
                0,
                0,
                vri * 0.6,
                0,
                0.72 + 0.5 * f.bunt,
                C(f.f.sekk)
            );
        // Venstre arm svinger mot beinet, høyre holder verktøyet.
        this.legg(
            'arm',
            base,
            -0.33,
            1.08 + pust,
            0,
            f.kast > 0 ? -0.6 : -gaa * 0.85 * f.fart,
            0,
            -0.22 - f.fart * 0.1,
            1,
            C(f.f.kjole)
        );
        let ax = gaa * 0.7 * f.fart - (f.holder ? 0.35 : 0),
            ay = 0,
            az = 0.22;
        if (f.kast > 0) ax = bland(-3, 0.4, jevn(1 - f.kast / 0.34, 0.25, 0.8));
        else if (s >= 0) {
            const ned = jevn(s, 0.24, 0.48),
                hjem = jevn(s, 0.66, 1);
            if (f.kombo === 3) {
                ax = bland(bland(-3.3, 0.15, ned), ax, hjem);
                az = bland(0, 0.22, hjem);
            } else {
                const v = f.kombo === 2 ? -1 : 1;
                ax = bland(-1.55, ax, hjem);
                ay = bland(bland(1.5, -1.5, ned) * v, 0, hjem);
                az = bland(0.1, 0.22, hjem);
            }
        }
        this.legg('arm', base, 0.33, 1.08 + pust, 0, ax, ay + vri * 0.4, az, 1, C(f.f.kjole));
        if (f.holder && f.kast <= 0 && !rull) {
            lok.compose(
                P.set(0.33, 1.08 + pust, 0),
                Q.setFromEuler(E.set(ax, ay + vri * 0.4, az, 'YXZ')),
                S.setScalar(1)
            );
            haand.multiplyMatrices(base, lok);
            this.legg(
                f.holder,
                haand,
                0,
                -0.47,
                0.02,
                s >= 0 ? 0.75 : 0.35,
                0,
                0,
                1.15,
                C(f.metall)
            );
        }
    }
    dispose() {
        for (const k in this.del) {
            this.del[k].geometry.dispose();
            (this.del[k].material as T.Material).dispose();
            this.del[k].dispose();
        }
    }
}
