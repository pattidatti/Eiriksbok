// Alle modellene, bygd i kode. En farge som begynner med «!» tar eierens farge (tak, flagg, klær).
import * as T from 'three';

export const klem = (v, a, b) => Math.min(b, Math.max(a, v));
export const jevn = (v, a, b) => {
    const t = klem((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
export const bland = (a, b, t) => a + (b - a) * t;
let fro = 11;
export const rnd = () => {
    fro = (fro * 16807) % 2147483647;
    return fro / 2147483647;
};
export const settFro = (n) => (fro = n);
export const velg = (l) => l[(rnd() * l.length) | 0];

const F = new T.Color(),
    M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    P = new T.Vector3(),
    S = new T.Vector3();
class Bygg {
    constructor() {
        this.p = [];
        this.n = [];
        this.c = [];
        this.t = [];
    }
    legg(geo, farge, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
        const q = geo.index ? geo.toNonIndexed() : geo.clone();
        if (Array.isArray(s)) S.set(...s);
        else S.set(s, s, s);
        q.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S));
        q.computeVertexNormals();
        const a = q.attributes.position,
            n = q.attributes.normal;
        let tint = 0;
        for (let i = 0; i < a.count; i++) {
            this.p.push(a.getX(i), a.getY(i), a.getZ(i));
            this.n.push(n.getX(i), n.getY(i), n.getZ(i));
            if (i % 3 === 0) {
                let f =
                    typeof farge === 'function' ? farge(a.getX(i), a.getY(i), a.getZ(i)) : farge;
                tint = f[0] === '!' ? 1 : 0;
                if (tint) f = f.slice(1);
                F.set(f).multiplyScalar(0.93 + rnd() * 0.14);
            }
            this.c.push(F.r, F.g, F.b);
            this.t.push(tint);
        }
        return this;
    }
    boks(w, h, d, f, ...r) {
        return this.legg(new T.BoxGeometry(w, h, d), f, ...r);
    }
    ror(a, b, h, n, f, ...r) {
        return this.legg(new T.CylinderGeometry(a, b, h, n), f, ...r);
    }
    kjegle(r, h, n, f, ...q) {
        return this.legg(new T.ConeGeometry(r, h, n), f, ...q);
    }
    kule(r, f, x, y, z, rx, ry, rz, s, d = 1) {
        return this.legg(new T.IcosahedronGeometry(r, d), f, x, y, z, rx, ry, rz, s);
    }
    tak(l, b, h, f, x, y, z, ry = 0) {
        const s = new T.Shape();
        s.moveTo(-b / 2, 0);
        s.lineTo(0, h);
        s.lineTo(b / 2, 0);
        const e = new T.ExtrudeGeometry(s, { depth: l, bevelEnabled: false });
        e.translate(0, 0, -l / 2);
        e.rotateY(Math.PI / 2);
        return this.legg(e, f, x, y, z, 0, ry);
    }
    geo() {
        const b = new T.BufferGeometry();
        b.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
        b.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
        b.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
        b.setAttribute('tint', new T.Float32BufferAttribute(this.t, 1));
        return b;
    }
}
const ny = () => new Bygg();

export const nattU = { value: 0 };
/** Lambert der eierfargen bare farger «!»-delene. `ekstra(shader)` kan legge til mer. */
export function stoff(o = {}, ekstra) {
    const m = new T.MeshLambertMaterial({ vertexColors: true, ...o });
    m.onBeforeCompile = (s) => {
        s.uniforms.nattU = nattU;
        s.vertexShader =
            'attribute float tint; uniform float nattU;\n' +
            s.vertexShader.replace(
                '#include <color_vertex>',
                `vColor = vec3(1.0); vColor *= color; if (tint < .5 && color.r > .85 && color.g > .6 && color.g < .75 && color.b > .1 && color.b < .25) vColor *= 1. + nattU * 5.; // vinduer lyser om natta
            #ifdef USE_INSTANCING_COLOR
            vColor.xyz *= mix(vec3(1.0), instanceColor.xyz, tint);
            #endif`
            );
        ekstra?.(s);
    };
    m.customProgramCacheKey = () => 'tint' + (ekstra ? (ekstra.navn ?? 'x') : '');
    return m;
}
/** Mange like ting i ett tegnekall. */
export class Flokk {
    constructor(scene, geo, maks, m = stoff(), skygge = true) {
        const n = (this.m = new T.InstancedMesh(geo, m, maks));
        n.castShadow = skygge;
        n.receiveShadow = true;
        n.frustumCulled = false;
        n.count = 0;
        n.setColorAt(0, F.set('#fff'));
        this.fri = [];
        this.maks = maks;
        scene.add(n);
    }
    ny() {
        if (this.fri.length) return this.fri.pop();
        if (this.m.count >= this.maks) return -1;
        return this.m.count++;
    }
    sett(i, x, y, z, r = 0, s = 1, sy = s, vipp = 0, vei = 0) {
        if (i < 0) return;
        Q.setFromAxisAngle(P.set(Math.cos(vei), 0, -Math.sin(vei)), vipp);
        if (r) Q.multiply(new T.Quaternion().setFromEuler(E.set(0, r, 0)));
        this.m.setMatrixAt(
            i,
            M.compose(
                P.set(x, y, z),
                Q,
                S.set(Math.max(1e-4, s), Math.max(1e-4, sy), Math.max(1e-4, s))
            )
        );
        this.m.instanceMatrix.needsUpdate = true;
    }
    farge(i, c) {
        if (i < 0) return;
        this.m.setColorAt(i, c);
        this.m.instanceColor.needsUpdate = true;
    }
    fjern(i) {
        if (i < 0) return;
        this.sett(i, 0, -50, 0, 0, 0);
        this.fri.push(i);
    }
}

const TRE = '#9a6a40',
    TRE2 = '#6f492a',
    STEIN = '#a3a6ad',
    STEIN2 = '#8a8d95',
    GUL = '#ffd777',
    TAK = '!#ffffff',
    DOR = '#40281a';
const vindu = (b, x, y, z, ry = 0) => b.boks(0.34, 0.42, 0.06, GUL, x, y, z, 0, ry);
export const lauvtre = () =>
    ny()
        .ror(0.1, 0.19, 1.9, 5, '#8a6a4a', 0, 0.9, 0)
        .kule(
            1,
            (x, y) => (y > 2.7 ? '#b9d257' : y > 2 ? '#93b845' : '#739a38'),
            0,
            2.4,
            0,
            0.3,
            1,
            0,
            [1, 1.05, 1]
        )
        .kule(0.62, '#9fc04a', 0.62, 1.95, 0.25, 0, 0, 0, 1, 0)
        .kule(0.6, '#86ab3f', -0.6, 2.05, -0.15, 1, 0, 0, 1, 0)
        .kule(0.5, '#c6da62', 0.05, 3.3, 0, 1, 1, 0, 1, 0)
        .geo();
export const gran = () =>
    ny()
        .ror(0.1, 0.16, 0.9, 5, '#7a5638', 0, 0.4, 0)
        .kjegle(1.05, 1.5, 7, '#4c7f4a', 0, 1.4, 0)
        .kjegle(0.82, 1.35, 7, '#5a9152', 0, 2.2, 0, 0, 0.4)
        .kjegle(0.55, 1.25, 7, '#6ba45c', 0, 3.05, 0, 0, 0.8)
        .geo();
export const stubbe = () =>
    ny()
        .ror(0.18, 0.23, 0.28, 6, '#8a6a4a', 0, 0.12, 0)
        .ror(0.16, 0.16, 0.02, 6, '#e6c08a', 0, 0.27, 0)
        .geo();
export const berg = () =>
    ny()
        .legg(new T.DodecahedronGeometry(0.7), STEIN, 0, 0.35, 0, 0.3, 0.5, 0, [1.2, 0.85, 1])
        .legg(new T.DodecahedronGeometry(0.42), STEIN2, 0.62, 0.3, 0.35, 1)
        .legg(new T.DodecahedronGeometry(0.3), '#c4c7ce', -0.55, 0.22, 0.42, 1)
        .geo();
export const fjell = () => {
    const g = new T.ConeGeometry(4.6, 9.5, 9, 5),
        p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        if (y > 4.6) continue;
        const a = Math.atan2(p.getZ(i), p.getX(i)),
            k = 1 + 0.2 * Math.sin(a * 3 + y) + 0.12 * Math.sin(a * 7 - y * 2);
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
        p.setY(i, y + 0.5 * Math.sin(a * 5 + y));
    }
    return ny()
        .legg(
            g,
            (x, y) => (y > 5.6 ? '#ffffff' : y > 4.7 ? '#e6ebf2' : y > 1.2 ? '#949aa6' : '#8b9a72'),
            0,
            4,
            0
        )
        .geo();
};
export const sky = () => new T.IcosahedronGeometry(1, 1);
export const hus = () => {
    const b = ny()
        .boks(2.7, 1.5, 2.1, (x, y) => (Math.floor(y * 5) % 2 ? '#c79a66' : '#b98a57'), 0, 0.75, 0)
        .boks(2.9, 0.25, 2.3, STEIN2, 0, 0.1, 0)
        .tak(3.2, 2.9, 1.5, TAK, 0, 1.4, 0)
        .boks(0.62, 1.05, 0.08, DOR, 0.5, 0.62, 1.07)
        .boks(0.4, 1.5, 0.4, STEIN, -0.8, 2.4, -0.3);
    vindu(b, -0.55, 0.95, 1.07);
    vindu(b, 1.37, 0.95, 0, Math.PI / 2);
    return b.geo();
};
export const aker = () => {
    const b = ny().boks(4, 0.12, 3.2, '#8a5d36', 0, 0.05, 0);
    for (let i = 0; i < 5; i++) b.boks(3.8, 0.12, 0.3, '#71492a', 0, 0.13, -1.25 + i * 0.62);
    for (const x of [-2.1, 0, 2.1])
        for (const z of [-1.75, 1.75]) b.boks(0.12, 0.62, 0.12, TRE2, x, 0.3, z);
    for (const z of [-1.75, 1.75]) b.boks(4.2, 0.09, 0.07, TRE, 0, 0.45, z);
    return b.geo();
};
export const korn = () => {
    const b = ny();
    for (let i = 0; i < 5; i++)
        for (let j = 0; j < 9; j++)
            b.kjegle(0.15, 0.85, 4, '!#ffffff', -1.75 + j * 0.44, 0.5, -1.25 + i * 0.62, 0, j);
    return b.geo();
};
export const smie = () => {
    const b = ny();
    for (const x of [-1.5, 1.5])
        for (const z of [-1.1, 1.1]) b.ror(0.12, 0.14, 2.1, 5, TRE2, x, 1.05, z);
    return b
        .tak(3.8, 3.2, 1.2, TAK, 0, 2, 0)
        .boks(3.1, 1.5, 0.2, TRE, 0, 0.75, -1.1)
        .boks(1.3, 0.8, 1, STEIN2, -0.7, 0.4, -0.4)
        .boks(0.9, 0.1, 0.6, '#ff7a2a', -0.7, 0.84, -0.4)
        .boks(0.7, 2.6, 0.5, STEIN, -0.7, 1.9, -0.95)
        .ror(0.25, 0.3, 0.45, 6, TRE2, 0.75, 0.22, 0.4)
        .boks(0.7, 0.22, 0.32, '#4a4f59', 0.75, 0.56, 0.4)
        .geo();
};
export const torg = () => {
    const b = ny();
    for (const [ox, oz, r] of [
        [-1.3, -0.7, 0.3],
        [1.3, -0.5, -0.35],
    ]) {
        const c = Math.cos(r),
            s = Math.sin(r),
            q = (x, z) => [ox + x * c + z * s, oz - x * s + z * c];
        for (const x of [-0.9, 0.9])
            for (const z of [-0.6, 0.6]) {
                const [a, d] = q(x, z);
                b.ror(0.06, 0.07, 1.9, 5, TRE2, a, 0.95, d);
            }
        for (let i = 0; i < 5; i++) {
            const [a, d] = q(-0.88 + i * 0.44, 0);
            b.boks(0.44, 0.07, 1.7, i % 2 ? '#fbf3df' : TAK, a, 1.95, d, 0.2, r);
        }
        b.boks(1.9, 0.75, 0.7, TRE, ...[q(0, 0.1)].map(([a, d]) => [a, 0.37, d])[0], 0, r);
        ['#e0913b', '#c9453a', '#d9c27c'].forEach((f, i) => {
            const [a, d] = q(-0.55 + i * 0.55, 0.1);
            b.boks(0.42, 0.22, 0.5, f, a, 0.86, d, 0, r);
        });
    }
    return b
        .ror(0.62, 0.68, 0.6, 8, STEIN, 0, 0.3, 1.3)
        .ror(0.48, 0.48, 0.05, 8, '#3f8fb0', 0, 0.58, 1.3)
        .geo();
};
export const tarn = () => {
    const b = ny()
        .ror(1, 1.25, 4.2, 8, (x, y) => (Math.floor(y * 2) % 2 ? STEIN : '#b4b7bd'), 0, 2.1, 0)
        .ror(1.35, 1.1, 0.5, 8, STEIN2, 0, 4.35, 0);
    for (let i = 0; i < 8; i++)
        b.boks(
            0.4,
            0.4,
            0.25,
            STEIN,
            Math.cos(i * 0.785 + 0.39) * 1.18,
            4.75,
            Math.sin(i * 0.785 + 0.39) * 1.18,
            0,
            -i * 0.785 - 0.39 + 1.57
        );
    b.boks(0.6, 1.1, 0.1, DOR, 0, 0.55, 1.2)
        .ror(0.05, 0.05, 2.4, 5, TRE2, 0, 5.6, 0)
        .boks(1, 0.6, 0.05, TAK, 0.52, 6.45, 0);
    return b.geo();
};
export const flagg = () =>
    ny()
        .ror(0.06, 0.08, 3, 5, TRE2, 0, 1.5, 0)
        .kule(0.12, '#ffd777', 0, 3.05, 0, 0, 0, 0, 1, 0)
        .boks(1.1, 0.72, 0.05, TAK, 0.57, 2.55, 0, 0, 0.12)
        .boks(0.35, 0.3, 0.05, TAK, 1.22, 2.72, -0.08, 0, 0.2)
        .boks(0.35, 0.3, 0.05, TAK, 1.22, 2.38, -0.08, 0, 0.2)
        .geo();
export const telt = () =>
    ny()
        .kjegle(1.5, 2.1, 5, '#7b5b48', 0, 1.05, 0)
        .kjegle(0.55, 1.1, 3, '#2a1f1a', 0, 0.5, 1.02, -0.35)
        .ror(0.04, 0.04, 2.9, 4, TRE2, 0, 1.4, 0, 0.1)
        .boks(0.6, 0.4, 0.04, '#23201f', 0.3, 2.6, 0.12)
        .boks(0.9, 0.5, 0.6, TRE2, 1.7, 0.25, 0.5, 0, 0.5)
        .geo();
export const ruin = () => {
    const b = ny();
    [
        [-1.6, -1, 2.6],
        [1.5, -1.2, 1.5],
        [-1.4, 1.3, 0.8],
        [1.7, 1, 2],
    ].forEach(([x, z, h]) =>
        b.ror(0.34, 0.4, h, 7, '#b9b6a6', x, h / 2, z).boks(0.95, 0.22, 0.95, '#a5a294', x, 0.1, z)
    );
    return b
        .boks(0.8, 0.3, 2.2, '#aaa799', 0.2, 0.18, -0.4, 0.05, 0.6)
        .boks(3.6, 0.3, 0.7, '#b9b6a6', -0.1, 2.72, -1.05, 0, 0, -0.32)
        .geo();
};
export const kiste = () =>
    ny()
        .boks(0.9, 0.5, 0.6, TRE2, 0, 0.27, 0)
        .boks(0.94, 0.24, 0.64, TRE, 0, 0.62, 0)
        .boks(0.16, 0.74, 0.68, '#e8b83c', 0, 0.38, 0)
        .geo();

/* Setet ditt: fra hytte til slott */
const taarn = (b, x, z, r, h, spiss) => {
    b.ror(
        r,
        r * 1.1,
        h,
        8,
        (a, y) => (Math.floor(y * 1.8) % 2 ? '#c3c6cc' : '#b1b4bb'),
        x,
        h / 2,
        z
    ).ror(r * 1.18, r * 1.02, 0.35, 8, STEIN2, x, h, z);
    if (spiss)
        b.kjegle(r * 1.35, spiss, 8, TAK, x, h + spiss / 2 + 0.15, z)
            .ror(0.04, 0.04, 1, 4, TRE2, x, h + spiss + 0.4, z)
            .boks(0.62, 0.36, 0.04, TAK, x + 0.32, h + spiss + 0.75, z);
    else
        for (let i = 0; i < 6; i++)
            b.boks(
                0.36,
                0.36,
                0.2,
                '#b1b4bb',
                x + Math.cos(i * 1.047) * r,
                h + 0.32,
                z + Math.sin(i * 1.047) * r,
                0,
                -i * 1.047 + 1.57
            );
    b.boks(0.2, 0.5, 0.08, GUL, x, h * 0.66, z + r * 1.05);
};
const mur = (b, x, z, l, ry, h = 1.9) => {
    b.boks(
        l,
        h,
        0.5,
        (a, y) => (Math.floor(y * 2.2) % 2 ? '#bcbfc6' : '#aaadb5'),
        x,
        h / 2,
        z,
        0,
        ry
    );
    const n = Math.floor(l / 0.8);
    for (let i = 0; i < n; i++) {
        const u = -l / 2 + 0.4 + i * 0.8;
        b.boks(
            0.42,
            0.36,
            0.52,
            '#b4b7be',
            x + Math.cos(ry) * u,
            h + 0.16,
            z - Math.sin(ry) * u,
            0,
            ry
        );
    }
};
export const seter = [
    () => {
        const b = ny()
            .boks(2.5, 1.25, 2, '#a8804f', 0, 0.62, 0)
            .tak(3, 2.9, 1.35, (x, y) => (rnd() < 0.5 ? '#c9b36a' : '#bba35b'), 0, 1.15, 0)
            .boks(0.6, 0.95, 0.08, DOR, 0.4, 0.5, 1.02)
            .boks(3.1, 0.1, 0.12, TAK, 0, 2.52, 0);
        vindu(b, -0.6, 0.8, 1.02);
        return b.geo();
    },
    () => {
        const b = ny()
            .boks(
                4.4,
                1.7,
                2.8,
                (x, y) => (Math.floor(y * 4) % 2 ? '#c79a66' : '#b58653'),
                0,
                0.85,
                -0.3
            )
            .tak(5, 3.7, 1.9, TAK, 0, 1.6, -0.3)
            .boks(4.7, 0.3, 3.1, STEIN2, 0, 0.1, -0.3)
            .boks(0.8, 1.2, 0.1, DOR, 0.6, 0.7, 1.13)
            .boks(0.5, 2, 0.5, STEIN, -1.4, 3, -0.6)
            .boks(2, 1.2, 1.8, '#a8703f', -2.6, 0.6, 1.7)
            .tak(2.3, 2.4, 1, '#c9b36a', -2.6, 1.15, 1.7);
        vindu(b, -0.7, 1.05, 1.13);
        vindu(b, 1.7, 1.05, 1.13);
        return b.geo();
    },
    () => {
        const b = ny()
            .boks(
                6.2,
                2.1,
                3.4,
                (x, y) => (Math.floor(y * 4) % 2 ? '#c08d58' : '#aa7a48'),
                0,
                1.25,
                -0.8
            )
            .boks(6.6, 0.5, 3.8, STEIN2, 0, 0.2, -0.8)
            .tak(7, 4.5, 2.5, TAK, 0, 2.2, -0.8)
            .boks(2, 2.6, 1.6, '#b58653', 0, 1.3, 1.2)
            .tak(2, 2.7, 1.5, TAK, 0, 2.55, 1.2, Math.PI / 2)
            .boks(0.95, 1.5, 0.1, DOR, 0, 0.85, 2.03);
        for (const s of [-1, 1]) {
            b.boks(0.16, 1.7, 0.14, '#ffd777', s * 0.45, 4.2, 2.15, 0, 0, s * 0.85)
                .ror(0.6, 0.7, 2.6, 7, '#aa7a48', s * 3.4, 1.3, 2.2)
                .kjegle(0.95, 1.4, 7, TAK, s * 3.4, 3.3, 2.2);
            vindu(b, s * 1.9, 1.5, 0.93);
            vindu(b, s * 2.7, 1.5, 0.93);
        }
        b.boks(0.5, 1.8, 0.5, STEIN, -1.8, 4.4, -1);
        return b.geo();
    },
    () => {
        const b = ny()
            .boks(
                4.2,
                4,
                3.4,
                (x, y) => (Math.floor(y * 1.8) % 2 ? '#c3c6cc' : '#b1b4bb'),
                0,
                2,
                -1.2
            )
            .tak(4.6, 4, 2.2, TAK, 0, 4, -1.2);
        for (const [x, z] of [
            [-3.6, -3.4],
            [3.6, -3.4],
            [-3.6, 3],
            [3.6, 3],
        ])
            taarn(b, x, z, 0.85, 3.4, 1.6);
        mur(b, 0, -3.5, 6.4, 0);
        mur(b, -3.6, -0.2, 5.4, Math.PI / 2);
        mur(b, 3.6, -0.2, 5.4, Math.PI / 2);
        mur(b, -2.2, 3, 2, 0);
        mur(b, 2.2, 3, 2, 0);
        b.boks(2.4, 2.9, 0.8, STEIN2, 0, 1.45, 3)
            .boks(1.3, 1.9, 0.9, DOR, 0, 0.95, 3.03)
            .boks(1.1, 1.4, 0.08, TAK, 0, 3.1, 0.55);
        vindu(b, -1.2, 2.6, 0.52);
        vindu(b, 1.2, 2.6, 0.52);
        return b.geo();
    },
    () => {
        const b = ny()
            .boks(
                5,
                5.4,
                4,
                (x, y) => (Math.floor(y * 1.8) % 2 ? '#dadde3' : '#c9ccd3'),
                0,
                2.7,
                -1.6
            )
            .tak(5.4, 4.6, 2.8, TAK, 0, 5.4, -1.6);
        taarn(b, 0, -2.6, 1.3, 9, 3.2);
        taarn(b, -2.6, -0.1, 0.8, 7, 2.4);
        taarn(b, 2.6, -0.1, 0.8, 7, 2.4);
        for (const [x, z] of [
            [-5, -4.6],
            [5, -4.6],
            [-5, 4],
            [5, 4],
        ])
            taarn(b, x, z, 1.05, 4.4, 2.2);
        mur(b, 0, -4.8, 9, 0, 2.6);
        mur(b, -5, -0.3, 7.6, Math.PI / 2, 2.6);
        mur(b, 5, -0.3, 7.6, Math.PI / 2, 2.6);
        mur(b, -3, 4, 3, 0, 2.6);
        mur(b, 3, 4, 3, 0, 2.6);
        taarn(b, -1.5, 4.1, 0.75, 4.6, 1.7);
        taarn(b, 1.5, 4.1, 0.75, 4.6, 1.7);
        b.boks(2.2, 3.4, 0.9, STEIN2, 0, 1.7, 4)
            .boks(1.4, 2.3, 1, DOR, 0, 1.15, 4.03)
            .boks(1.5, 2.2, 0.08, TAK, 0, 3.9, 0.44);
        for (const s of [-1, 1]) {
            vindu(b, s * 1.6, 3.2, 0.42);
            vindu(b, s * 1.6, 1.6, 0.42);
        }
        return b.geo();
    },
];

/* ---------- figurdeler ---------- */
export function figurdeler() {
    const HAAND = '#e8b48c',
        d = {};
    d.bein = ny()
        .ror(0.1, 0.085, 0.42, 6, '!#fff', 0, -0.2, 0)
        .boks(0.19, 0.14, 0.33, '#5a4333', 0, -0.47, 0.05);
    d.kropp = ny()
        .ror(0.23, 0.4, 0.78, 8, '!#fff', 0, 0.36, 0)
        .ror(0.345, 0.36, 0.1, 8, '#6a4a30', 0, 0.2, 0)
        .ror(0.405, 0.41, 0.07, 8, '#f6e6bd', 0, 0, 0)
        .boks(0.1, 0.11, 0.05, '#ffe08a', 0, 0.2, 0.35);
    d.arm = ny()
        .ror(0.1, 0.09, 0.44, 6, '!#fff', 0, -0.2, 0)
        .kule(0.095, HAAND, 0, -0.47, 0, 0, 0, 0, 1, 0);
    d.hode = ny()
        .kule(0.3, '!#fff', 0, 0.26, 0, 0, 0, 0, [1, 0.98, 0.95], 2)
        .boks(0.055, 0.08, 0.03, '#2a2230', -0.11, 0.29, 0.275)
        .boks(0.055, 0.08, 0.03, '#2a2230', 0.11, 0.29, 0.275)
        .kule(0.055, '!#f0a888', 0, 0.22, 0.29, 0, 0, 0, 1, 0);
    const topp = (b) =>
        b
            .legg(
                new T.SphereGeometry(0.335, 8, 4, 0, 6.2832, 0, 1.45),
                '!#fff',
                0,
                0.285,
                -0.035,
                -0.28
            )
            .boks(0.5, 0.26, 0.14, '!#fff', 0, 0.2, -0.24);
    d.skjegg = topp(ny()).kjegle(0.21, 0.42, 6, '!#f1f1f1', 0, 0.02, 0.19, 0.25, 0, Math.PI);
    d.fletter = topp(ny());
    for (const s of [-1, 1])
        d.fletter
            .kule(0.1, '!#fff', s * 0.27, 0.12, 0.08, 0, 0, 0, 1, 0)
            .kule(0.09, '!#eee', s * 0.29, -0.03, 0.12, 0, 0, 0, 1, 0)
            .kule(0.08, '!#fff', s * 0.29, -0.17, 0.14, 0, 0, 0, 1, 0);
    d.lue = ny()
        .kjegle(0.36, 0.42, 8, '!#fff', 0, 0.58, -0.05, -0.22)
        .ror(0.35, 0.36, 0.12, 8, '#efe3c4', 0, 0.42, -0.02, -0.12)
        .boks(0.5, 0.22, 0.12, '#7a4f2e', 0, 0.22, -0.25);
    d.hette = ny()
        .legg(
            new T.SphereGeometry(0.37, 8, 5, 0, 6.2832, 0, 1.75),
            '#3a3036',
            0,
            0.27,
            -0.05,
            -0.35
        )
        .boks(0.42, 0.14, 0.05, '#8f2f2a', 0, 0.16, 0.28);
    d.krone = ny().ror(0.3, 0.27, 0.13, 10, '#ffd23f', 0, 0.55, -0.03, -0.1);
    for (let i = 0; i < 6; i++)
        d.krone
            .kjegle(
                0.075,
                0.24,
                4,
                '#ffdf6b',
                Math.sin(i * 1.047) * 0.27,
                0.7,
                Math.cos(i * 1.047) * 0.27 - 0.04
            )
            .kule(
                0.04,
                i % 2 ? '#e2433a' : '#4aa3ff',
                Math.sin(i * 1.047) * 0.29,
                0.56,
                Math.cos(i * 1.047) * 0.29 - 0.03,
                0,
                0,
                0,
                1,
                0
            );
    d.pannebaand = ny()
        .ror(0.325, 0.315, 0.08, 10, '#ffd23f', 0, 0.44, -0.02, -0.12)
        .kule(0.05, '#4aa3ff', 0, 0.47, 0.31, 0, 0, 0, 1, 0);
    d.kappe = ny().legg(
        new T.CylinderGeometry(0.24, 0.52, 0.98, 8, 1, true, Math.PI * 0.62, Math.PI * 0.76),
        '!#fff',
        0,
        -0.43,
        0.06
    );
    d.oks = ny()
        .ror(0.035, 0.04, 0.95, 5, '#8a5d38', 0, 0, 0.3, Math.PI / 2)
        .boks(0.06, 0.34, 0.2, '!#fff', 0, -0.12, 0.66)
        .boks(0.045, 0.46, 0.09, '!#fff', 0, -0.27, 0.68, 0.5);
    d.sverd = ny()
        .ror(0.04, 0.04, 0.26, 5, '#5a3a24', 0, 0, 0.02, Math.PI / 2)
        .boks(0.09, 0.36, 0.07, '#e8b83c', 0, 0, 0.17)
        .boks(0.035, 0.13, 0.95, '!#fff', 0, 0, 0.66);
    d.kolle = ny().ror(0.12, 0.05, 0.9, 6, '#6f492a', 0, 0, 0.36, Math.PI / 2);
    d.skjold = ny()
        .ror(
            0.44,
            0.44,
            0.06,
            12,
            (x, y) => (x * y > 0 ? '!#fff' : '#fbf3df'),
            0,
            0,
            0,
            Math.PI / 2
        )
        .ror(0.47, 0.47, 0.045, 12, '#6a5443', 0, 0, -0.02, Math.PI / 2)
        .kule(0.12, '#c9ced6', 0, 0, 0.05, 0, 0, 0, 1, 0);
    d.bor = ny()
        .ror(0.13, 0.13, 0.8, 5, '#a8764a', 0, 0.1, 0, 0, 0, Math.PI / 2)
        .ror(0.13, 0.13, 0.8, 5, '#b98450', 0, 0.1, 0.26, 0, 0, Math.PI / 2)
        .ror(0.13, 0.13, 0.8, 5, '#9a6a40', 0, 0.32, 0.13, 0, 0, Math.PI / 2);
    return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.geo()]));
}
