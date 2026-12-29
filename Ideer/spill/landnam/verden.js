// Verdenen i stilprøven: terreng, hus, skip, trær, vann og figurer. Alt er bygd i kode, ingen bildefiler.
import * as T from 'three';

export const klem = (v, a, b) => Math.min(b, Math.max(a, v));
export const jevn = (v, a, b) => {
    const t = klem((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
export const bland = (a, b, t) => a + (b - a) * t;
let fro = 7;
export const rnd = () => {
    fro = (fro * 16807) % 2147483647;
    return fro / 2147483647;
};

const gitter = Array.from({ length: 4096 }, rnd);
const g = (x, y) => gitter[((x & 63) * 64 + (y & 63)) & 4095];
export function stoy(x, y) {
    const xi = Math.floor(x),
        yi = Math.floor(y),
        u = x - xi,
        v = y - yi,
        a = u * u * (3 - 2 * u),
        b = v * v * (3 - 2 * v);
    return bland(bland(g(xi, yi), g(xi + 1, yi), a), bland(g(xi, yi + 1), g(xi + 1, yi + 1), a), b);
}

export const HAUG = { x: 21, z: -13 };
export const strand = (z) => -17 + 3 * Math.sin(z * 0.11 + 1) + 1.3 * Math.sin(z * 0.31);
export function hoyde(x, z) {
    const d = x - strand(z);
    if (d < 0) return Math.max(-3.4, d * 0.24);
    let h = 1.1 * jevn(d, 0, 9) + 1.5 * (stoy(x * 0.09 + 9, z * 0.09) - 0.35) * jevn(d, 5, 15);
    h = bland(1.1, h, jevn(Math.hypot(x, z * 1.1), 8, 15));
    h +=
        jevn(-z, 23, 46) * (5 + 13 * stoy(x * 0.075, z * 0.06)) +
        jevn(x, 33, 56) * (3 + 9 * stoy(x * 0.06, z * 0.08 + 20));
    return h + 2 * jevn(5.2 - Math.hypot(x - HAUG.x, z - HAUG.z), 0, 4.4);
}

/* ---------- små byggeklosser som slås sammen til én geometri ---------- */
const F = new T.Color(),
    M = new T.Matrix4(),
    Q = new T.Quaternion(),
    EU = new T.Euler(),
    P = new T.Vector3(),
    S = new T.Vector3(1, 1, 1);
export class Bygg {
    constructor() {
        this.p = [];
        this.n = [];
        this.c = [];
    }
    legg(geo, farge, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
        const q = geo.index ? geo.toNonIndexed() : geo.clone();
        if (Array.isArray(s)) S.set(...s);
        else S.set(s, s, s);
        q.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(EU.set(rx, ry, rz, 'YXZ')), S));
        q.computeVertexNormals();
        const a = q.attributes.position;
        for (let i = 0; i < a.count; i++) {
            this.p.push(a.getX(i), a.getY(i), a.getZ(i));
            this.n.push(
                q.attributes.normal.getX(i),
                q.attributes.normal.getY(i),
                q.attributes.normal.getZ(i)
            );
            if (i % 3 === 0) {
                F.set(typeof farge === 'function' ? farge(a.getX(i), a.getY(i), a.getZ(i)) : farge);
                const l = 0.93 + rnd() * 0.14;
                F.multiplyScalar(l);
            }
            this.c.push(F.r, F.g, F.b);
        }
        return this;
    }
    boks(w, h, d, farge, ...r) {
        return this.legg(new T.BoxGeometry(w, h, d), farge, ...r);
    }
    ror(a, b, h, n, farge, ...r) {
        return this.legg(new T.CylinderGeometry(a, b, h, n), farge, ...r);
    }
    kule(r, farge, ...q) {
        return this.legg(new T.IcosahedronGeometry(r, 1), farge, ...q);
    }
    get antall() {
        return this.p.length / 3;
    }
    geo() {
        const b = new T.BufferGeometry();
        b.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
        b.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
        b.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
        return b;
    }
}
// Et tak med salte: trekant dratt ut langs x
function prisme(l, b, h) {
    const f = new T.Shape();
    f.moveTo(-b / 2, 0);
    f.quadraticCurveTo(-b * 0.3, h * 0.72, 0, h);
    f.quadraticCurveTo(b * 0.3, h * 0.72, b / 2, 0);
    const e = new T.ExtrudeGeometry(f, { depth: l, bevelEnabled: false, curveSegments: 5 });
    e.translate(0, 0, -l / 2);
    e.rotateY(Math.PI / 2);
    return e;
}

const TRE = '#8a5d38',
    TRE2 = '#6b4527',
    TORV = '#6f8f3c',
    TORV2 = '#86a548',
    STEIN = '#8d9097',
    JORD = '#7a5a3b';
export const mat = (o = {}) => new T.MeshLambertMaterial({ vertexColors: true, ...o });

export function lagTerreng() {
    const geo = new T.PlaneGeometry(150, 118, 156, 122);
    geo.rotateX(-Math.PI / 2);
    geo.translate(18, 0, -10);
    const p = geo.attributes.position,
        flat = (() => {
            for (let i = 0; i < p.count; i++) p.setY(i, hoyde(p.getX(i), p.getZ(i)));
            return geo.toNonIndexed();
        })();
    flat.computeVertexNormals();
    const a = flat.attributes.position,
        no = flat.attributes.normal,
        col = new Float32Array(a.count * 3),
        c = new T.Color(),
        c2 = new T.Color();
    for (let i = 0; i < a.count; i += 3) {
        const x = (a.getX(i) + a.getX(i + 1) + a.getX(i + 2)) / 3,
            z = (a.getZ(i) + a.getZ(i + 1) + a.getZ(i + 2)) / 3,
            h = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3;
        const s = stoy(x * 0.22, z * 0.22),
            f = stoy(x * 0.9, z * 0.9);
        c.set('#7fa23c')
            .lerp(c2.set('#a8bd4c'), s)
            .lerp(c2.set('#5f8a38'), f * 0.45);
        c.lerp(
            c2.set('#a07a4d'),
            0.85 * jevn(6.5 - Math.hypot(x - 1, z * 1.15 - 1.5) + f * 2.4, 0, 3)
        ); // slitt tun
        const sti = Math.min(
            Math.abs(z - 1.5 - 1.2 * Math.sin(x * 0.3)) + (x > 0 ? 9 : 0),
            Math.abs(x - 8 - z * -0.4) + (z > 1 ? 9 : 0) + (z < -9 ? 9 : 0)
        );
        c.lerp(c2.set('#a5804f'), 0.75 * jevn(1.6 - sti + f * 0.6, 0, 1.2));
        c.lerp(c2.set('#b0603f'), 0.6 * jevn(4.2 - Math.hypot(x - 15, z - 9) + f * 2, 0, 3)); // myra med rødt jern
        c.lerp(c2.set('#d9c48c'), jevn(0.62 - h + f * 0.12, 0, 0.3));
        c.lerp(c2.set('#8c8f95'), jevn(h, 5.5, 8.5) * 0.9).lerp(
            c2.set('#8c8f95'),
            jevn(0.8 - no.getY(i), 0, 0.2) * 0.8
        );
        c.lerp(c2.set('#f4f7fb'), jevn(h + s * 2, 11, 12.5));
        for (let k = 0; k < 3; k++) {
            col[(i + k) * 3] = c.r;
            col[(i + k) * 3 + 1] = c.g;
            col[(i + k) * 3 + 2] = c.b;
        }
    }
    flat.setAttribute('color', new T.BufferAttribute(col, 3));
    const m = new T.Mesh(flat, mat());
    m.receiveShadow = true;
    return m;
}

export function lagVann(tid) {
    const geo = new T.PlaneGeometry(110, 130, 110, 130);
    geo.rotateX(-Math.PI / 2);
    geo.translate(-58, 0, -8);
    const p = geo.attributes.position,
        d = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) d[i] = -hoyde(p.getX(i), p.getZ(i));
    geo.setAttribute('dyp', new T.BufferAttribute(d, 1));
    return new T.Mesh(
        geo,
        new T.ShaderMaterial({
            transparent: true,
            uniforms: {
                tid,
                lys: { value: new T.Color('#fff') },
                taake: { value: new T.Color() },
                sol: { value: new T.Color('#fff') },
            },
            vertexShader: `attribute float dyp; uniform float tid; varying float d; varying vec3 v; varying float a;
            void main(){ d=dyp; vec3 p=position; p.y=.04+.07*sin(p.x*.9+tid*1.3)*step(.1,dyp)+.05*sin(p.z*.7-tid); v=p; vec4 m=modelViewMatrix*vec4(p,1.); a=-m.z; gl_Position=projectionMatrix*m; }`,
            fragmentShader: `uniform float tid; uniform vec3 lys,taake,sol; varying float d,a; varying vec3 v;
            float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
            float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
            void main(){ float s=n(v.xz*.55+vec2(tid*.25,tid*.12)), s2=n(v.xz*1.7-vec2(tid*.35,0.));
              vec3 c=mix(vec3(.24,.62,.62),vec3(.05,.24,.40),smoothstep(.1,2.4,d)); c+= .07*step(.62,s2)*step(.45,s);
              float b=d*3.2-tid*.55+s*1.6; float skum=smoothstep(.82,.95,sin(b*3.14159)*.5+.5)*smoothstep(1.15,.1,d)+smoothstep(.16+.1*s,.05,d);
              c=mix(c,vec3(.95,.98,1.),clamp(skum,0.,1.)*.85); c*=lys; c+=sol*step(.93,n(v.xz*vec2(3.,7.)+tid*vec2(.6,.3)))*.5;
              gl_FragColor=vec4(mix(c,taake,smoothstep(26.,74.,a)), mix(.72,.97,smoothstep(0.,.8,d))); 
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
            }`,
        })
    );
}

export function lagGress(tid, n = 9000) {
    const b = new Bygg(),
        blad = new T.BufferGeometry();
    blad.setAttribute(
        'position',
        new T.Float32BufferAttribute([-0.05, 0, 0, 0.05, 0, 0, 0.02, 0.42, 0.05], 3)
    );
    blad.computeVertexNormals();
    for (let i = 0; i < 4; i++)
        b.legg(
            blad,
            '#ffffff',
            (rnd() - 0.5) * 0.2,
            0,
            (rnd() - 0.5) * 0.2,
            (rnd() - 0.5) * 0.5,
            i * 1.7,
            0,
            0.7 + rnd() * 0.5
        );
    const geo = b.geo(),
        nn = geo.attributes.normal;
    for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0);
    const m = mat({ side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
        s.uniforms.tid = tid;
        s.vertexShader =
            'uniform float tid;\n' +
            s.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
        vec4 w=instanceMatrix*vec4(0.,0.,0.,1.); float v=sin(tid*1.6+w.x*.35+w.z*.2)+.5*sin(tid*3.7+w.x*.9); transformed.x+=v*.16*position.y; transformed.z+=v*.07*position.y;`
            );
        s.fragmentShader = s.fragmentShader.replace(
            '#include <normal_fragment_begin>',
            '#include <normal_fragment_begin>\n normal = normalize(vNormal);'
        );
    };
    const im = new T.InstancedMesh(geo, m, n),
        c = new T.Color(),
        c2 = new T.Color();
    let k = 0;
    for (let f = 0; k < n && f < n * 6; f++) {
        const x = -16 + rnd() * 66,
            z = -32 + rnd() * 58,
            h = hoyde(x, z);
        if (
            h < 0.75 ||
            h > 6 ||
            Math.hypot(x - 1, z * 1.15 - 1.5) < 8 + rnd() * 2 ||
            stoy(x * 0.3, z * 0.3) < 0.28 + rnd() * 0.25 ||
            Math.hypot(x - 15, z - 9) < 3.4
        )
            continue;
        M.compose(
            P.set(x, h - 0.03, z),
            Q.setFromEuler(EU.set(0, rnd() * 6.28, 0)),
            S.setScalar(0.7 + rnd() * 0.9)
        );
        im.setMatrixAt(k, M);
        c.set('#8fb444').lerp(c2.set('#d8d36a'), rnd() * 0.55);
        if (rnd() < 0.035) c.set(['#f4f1ff', '#e58fb4', '#f7d14e'][(rnd() * 3) | 0]);
        im.setColorAt(k++, c);
    }
    im.count = k;
    im.receiveShadow = true;
    im.frustumCulled = false;
    return im;
}

export function lagTre() {
    const b = new Bygg(),
        hvit = (x, y) => (Math.sin(y * 9 + x * 14) > 0.72 ? '#5a544c' : '#fffaf0');
    b.ror(0.09, 0.17, 2.3, 6, hvit, 0, 1.1, 0)
        .ror(0.03, 0.06, 0.9, 4, hvit, 0.25, 2, 0, 0, 0, -0.7)
        .ror(0.03, 0.06, 0.8, 4, hvit, -0.22, 1.8, 0.1, 0, 0, 0.8);
    const lauv = (x, y) => (y > 3.3 ? '#cfdc62' : y > 2.6 ? '#a9c44a' : '#7fa03a');
    for (const [x, y, z, r, h] of [
        [0, 2.7, 0, 0.72, 1],
        [0.48, 2.15, 0.16, 0.5, 0.95],
        [-0.46, 2.3, -0.1, 0.5, 1],
        [0.05, 2, 0.42, 0.42, 0.9],
        [0.14, 3.35, 0, 0.52, 1.1],
        [-0.02, 3.95, 0.02, 0.3, 1.25],
    ])
        b.kule(r, lauv, x, y, z, rnd(), rnd() * 6, 0, [1, h, 1]);
    return b.geo();
}
export function lagStubbe() {
    return new Bygg()
        .ror(0.17, 0.22, 0.3, 7, '#ece8df', 0, 0.12, 0)
        .ror(0.15, 0.15, 0.02, 7, '#e2b77a', 0, 0.28, 0)
        .geo();
}
export function lagMalm() {
    return new Bygg()
        .legg(new T.DodecahedronGeometry(0.6), '#8f5a42', 0, 0.3, 0, 0.3, 0.5, 0, [1.2, 0.8, 1])
        .legg(new T.DodecahedronGeometry(0.34), '#c46b3c', 0.45, 0.35, 0.35, 1)
        .legg(new T.OctahedronGeometry(0.16), '#ffb066', 0.05, 0.75, 0.3)
        .legg(new T.OctahedronGeometry(0.13), '#ffb066', -0.42, 0.55, 0.32)
        .geo();
}

/* ---------- alt som står stille: én geometri, ett tegnekall ---------- */
export function lagGard() {
    const b = new Bygg(),
        y0 = 1.1;
    // Langhuset: torvvegger, gresstak og tregavl mot tunet
    const hx = -0.5,
        hz = -9.5;
    b.legg(
        prisme(11.4, 6.6, 3.5),
        (x, y) => (rnd() < 0.3 ? TORV2 : y > 4 ? '#93b04e' : TORV),
        hx,
        y0 + 1.05,
        hz
    );
    b.boks(
        11,
        1.5,
        5.6,
        (x, y) => (Math.floor(y * 4) % 2 ? '#6d5a3a' : '#5c6d33'),
        hx,
        y0 + 0.6,
        hz
    );
    b.boks(3, 2.5, 0.4, TRE, hx + 1.2, y0 + 1.15, hz + 3);
    b.legg(prisme(0.5, 3.8, 1.4), TRE2, hx + 1.2, y0 + 2.3, hz + 3, 0, Math.PI / 2);
    b.legg(prisme(3.4, 3.6, 1.35), TORV2, hx + 1.2, y0 + 2.4, hz + 1.5, 0, Math.PI / 2);
    b.boks(1.15, 1.8, 0.12, '#3b2415', hx + 1.2, y0 + 0.85, hz + 3.22).boks(
        0.1,
        0.35,
        0.08,
        '#e0b050',
        hx + 1.55,
        y0 + 0.9,
        hz + 3.3
    );
    for (const s of [-1, 1]) {
        b.boks(0.22, 2.7, 0.22, '#a8703f', hx + 1.2 + s * 1.5, y0 + 1.2, hz + 3.2);
        b.boks(0.2, 2.6, 0.16, '#b0763f', hx + 1.2 + s * 0.75, y0 + 3.35, hz + 3.3, 0, 0, s * 0.95);
        b.legg(
            new T.ConeGeometry(0.16, 0.7, 5),
            '#b0763f',
            hx + 1.2 - s * 0.35,
            y0 + 4.35,
            hz + 3.3,
            0,
            0,
            s * 0.8
        );
    }
    for (let i = 0; i < 9; i++)
        b.legg(
            new T.DodecahedronGeometry(0.42),
            STEIN,
            hx - 5.2 + i * 1.3 + (i > 4 ? 0.3 : 0),
            y0 + 0.1,
            hz + 2.95 + rnd() * 0.2,
            rnd(),
            rnd() * 3
        );
    // Smia
    const sx = 9.5,
        sz = -4.5;
    for (const [i, j] of [
        [-1.7, -1.3],
        [1.7, -1.3],
        [-1.7, 1.3],
        [1.7, 1.3],
    ])
        b.ror(0.13, 0.15, 2.4, 6, TRE2, sx + i, y0 + 1.2, sz + j);
    b.legg(prisme(4.3, 3.8, 1.5), () => (rnd() < 0.4 ? '#9a6b3d' : '#7f552f'), sx, y0 + 2.3, sz);
    b.boks(3.6, 1.7, 0.2, TRE, sx, y0 + 0.8, sz - 1.35);
    b.boks(1.5, 0.85, 1.1, STEIN, sx - 0.8, y0 + 0.4, sz - 0.7)
        .boks(1, 0.1, 0.7, '#ff7a2a', sx - 0.8, y0 + 0.86, sz - 0.7)
        .boks(0.9, 1.6, 0.5, '#77797f', sx - 0.8, y0 + 1.6, sz - 1.1);
    b.ror(0.28, 0.34, 0.5, 7, TRE2, sx + 0.7, y0 + 0.25, sz + 0.5)
        .boks(0.75, 0.24, 0.34, '#4a4f59', sx + 0.7, y0 + 0.62, sz + 0.5)
        .legg(
            new T.ConeGeometry(0.16, 0.45, 6),
            '#4a4f59',
            sx + 1.2,
            y0 + 0.64,
            sz + 0.5,
            0,
            0,
            -Math.PI / 2
        );
    // Boden på markedet
    const mx = -7,
        mz = 5.4;
    for (const [i, j] of [
        [-1.4, -0.8],
        [1.4, -0.8],
        [-1.4, 0.8],
        [1.4, 0.8],
    ])
        b.ror(0.07, 0.08, 2.2, 5, TRE2, mx + i, y0 + 1.05, mz + j);
    for (let i = 0; i < 6; i++)
        b.boks(
            0.52,
            0.07,
            2.2,
            i % 2 ? '#f3ead2' : '#c4452f',
            mx - 1.3 + i * 0.52,
            y0 + 2.2,
            mz,
            0.22
        );
    b.boks(3, 0.14, 1.1, TRE, mx, y0 + 0.8, mz + 0.2).boks(
        2.8,
        0.6,
        0.9,
        TRE2,
        mx,
        y0 + 0.4,
        mz + 0.2
    );
    ['#c9b27c', '#a8b8c9', '#7d5a91', '#d8893b', '#c9b27c'].forEach((c, i) =>
        b.boks(0.42, 0.24, 0.6, c, mx - 1.1 + i * 0.55, y0 + 0.98, mz + 0.2, 0, rnd() * 0.3)
    );
    // Hjell med tørrfisk
    for (let k = 0; k < 2; k++) {
        const fx = -11.6,
            fz = -4 - k * 2.2,
            h = hoyde(fx, fz);
        for (const s of [-1.6, 1.6]) b.ror(0.06, 0.07, 1.9, 5, TRE2, fx + s, h + 0.9, fz);
        b.ror(0.05, 0.05, 3.6, 5, TRE, fx, h + 1.75, fz, 0, 0, Math.PI / 2);
        for (let i = 0; i < 8; i++)
            b.legg(
                new T.ConeGeometry(0.13, 0.62, 4),
                i % 3 ? '#d9cfae' : '#c4b58a',
                fx - 1.4 + i * 0.4,
                h + 1.38,
                fz,
                0,
                rnd(),
                Math.PI
            );
    }
    // Bål, sitteplasser, vedstabel, tønner, gjerde
    for (let i = 0; i < 9; i++)
        b.legg(
            new T.DodecahedronGeometry(0.21),
            STEIN,
            1.5 + Math.cos(i * 0.698) * 0.85,
            y0 + 0.08,
            2 + Math.sin(i * 0.698) * 0.85,
            i
        );
    for (let i = 0; i < 4; i++)
        b.ror(0.09, 0.09, 1, 5, '#4a2f1c', 1.5, y0 + 0.22, 2, 1.25, i * 0.8);
    for (const a of [0.5, 2.1, 3.9, 5.4])
        b.ror(
            0.24,
            0.24,
            1.7,
            7,
            TRE,
            1.5 + Math.cos(a) * 2.5,
            y0 + 0.2,
            2 + Math.sin(a) * 2.5,
            Math.PI / 2,
            -a + Math.PI / 2 + Math.PI / 2
        );
    for (let i = 0; i < 14; i++)
        b.ror(
            0.14,
            0.14,
            1.1,
            6,
            i % 3 ? '#e9e2d3' : '#cdbfa4',
            5.6 + (i % 5) * 0.29,
            y0 + 0.14 + Math.floor(i / 5) * 0.26,
            -8.2,
            Math.PI / 2
        );
    for (const [x, z] of [
        [-6.7, -5.4],
        [-7.5, -5.9],
        [12.1, -3],
        [-4.8, 6.4],
    ])
        b.ror(
            0.32,
            0.27,
            0.85,
            8,
            (a, y) => (Math.abs(y - y0 - 0.42) > 0.22 ? '#5a4330' : '#9b6a3e'),
            x,
            hoyde(x, z) + 0.42,
            z
        );
    for (let i = 0; i < 15; i++) {
        const x = 4 + i * 1.25,
            z = 14.5 + Math.sin(i * 0.5) * 0.6,
            h = hoyde(x, z);
        b.boks(0.13, 1, 0.13, TRE2, x, h + 0.4, z, 0, 0, (rnd() - 0.5) * 0.16);
        if (i < 14)
            for (const y of [0.35, 0.7])
                b.boks(
                    1.3,
                    0.09,
                    0.07,
                    TRE,
                    x + 0.62,
                    h + y,
                    z + 0.05,
                    0,
                    -Math.cos(i * 0.5) * 0.22,
                    (hoyde(x + 1.25, z) - h) * 0.7
                );
    }
    // Gravhaugen med steinring, og runesteinen i tunet
    for (let i = 0; i < 13; i++) {
        const a = i * 0.483,
            x = HAUG.x + Math.cos(a) * 5.6,
            z = HAUG.z + Math.sin(a) * 5.6;
        b.legg(
            new T.DodecahedronGeometry(0.5),
            '#7e828c',
            x,
            hoyde(x, z) + 0.3,
            z,
            rnd(),
            rnd() * 3,
            0,
            [0.7, 1.3 + rnd() * 0.8, 0.6]
        );
    }
    b.boks(1.3, 1.7, 0.4, '#5c5f69', HAUG.x, hoyde(HAUG.x, HAUG.z + 4) + 0.7, HAUG.z + 4.05).boks(
        0.85,
        1.35,
        0.42,
        '#16181f',
        HAUG.x,
        hoyde(HAUG.x, HAUG.z + 4) + 0.6,
        HAUG.z + 4.08
    );
    const rx = 4.7,
        rz = 5.3;
    b.boks(0.95, 2, 0.32, '#9a9da6', rx, y0 + 0.9, rz, -0.06, -0.3, 0.04);
    for (let i = 0; i < 7; i++)
        b.boks(
            0.07,
            0.24,
            0.04,
            '#c4452f',
            rx - 0.28 + (i % 2) * 0.45,
            y0 + 0.45 + i * 0.19,
            rz + 0.18 - (i % 2) * -0.13,
            -0.06,
            -0.3,
            i % 3 ? 0.4 : -0.4
        );
    // Steiner og brygge
    for (let i = 0; i < 40; i++) {
        const x = -14 + rnd() * 58,
            z = -30 + rnd() * 52,
            h = hoyde(x, z);
        if (h < 0.3 || Math.hypot(x, z) < 13) continue;
        b.legg(
            new T.DodecahedronGeometry(0.3 + rnd() * 0.6),
            rnd() < 0.5 ? STEIN : '#a0a29a',
            x,
            h,
            z,
            rnd() * 3,
            rnd() * 3,
            0,
            [1.2, 0.7, 1]
        );
    }
    for (let i = 0; i < 9; i++) {
        const x = -13.2 - i * 0.62;
        b.boks(0.56, 0.1, 1.8, i % 2 ? '#a07a50' : '#93704a', x, 0.62, 10.5);
        if (i % 3 === 0)
            for (const s of [-0.8, 0.8]) b.ror(0.09, 0.09, 2.6, 5, TRE2, x, -0.2, 10.5 + s);
    }
    const m = new T.Mesh(b.geo(), mat());
    m.castShadow = m.receiveShadow = true;
    return m;
}

/* ---------- skipet: delene ligger i byggerekkefølge, så drawRange viser hvor langt klassen er kommet ---------- */
export function lagSkip() {
    const b = new Bygg(),
        L = 5.2,
        trinn = [0],
        n = 14;
    const bredde = (t) => 1.45 * Math.pow(Math.max(0, 1 - t * t), 0.62),
        lift = (t) => 1.55 * Math.pow(Math.abs(t), 3.2);
    const ferdig = () => trinn.push(b.antall);
    for (let i = 0; i < n; i++) {
        const t = -1 + ((i + 0.5) * 2) / n;
        b.boks(
            0.8,
            0.2,
            0.2,
            '#6b4527',
            t * L,
            0.1 + lift(t) * 0.62,
            0,
            0,
            0,
            Math.sign(t) * Math.pow(Math.abs(t), 2.2) * 0.9
        );
    }
    ferdig();
    for (const s of [-1, 1]) {
        for (let i = 0; i < 6; i++)
            b.boks(
                0.2,
                0.44,
                0.2,
                '#6b4527',
                s * (L + 0.02 + 0.16 * Math.sin(i * 0.55)),
                1.15 + i * 0.38,
                0,
                0,
                0,
                s * (-0.4 + i * 0.13)
            );
        b.boks(0.62, 0.3, 0.24, '#8a5d38', s * (L + 0.24), 3.4, 0, 0, 0, s * -0.15)
            .kule(0.05, '#ffcf5a', s * (L + 0.36), 3.5, 0.13)
            .kule(0.05, '#ffcf5a', s * (L + 0.36), 3.5, -0.13);
    }
    ferdig();
    for (let i = 1; i < 9; i++) {
        const t = -1 + (i * 2) / 9;
        for (const s of [-1, 1])
            for (let k = 0; k < 4; k++) {
                const u = (k + 0.5) / 4;
                b.boks(
                    0.1,
                    0.42,
                    0.1,
                    '#a8764a',
                    t * L,
                    0.2 + lift(t) * 0.7 + 1.15 * u * u,
                    s * bredde(t) * Math.sin(u * 1.45) * 0.93,
                    s * (1.25 - u * 1.05)
                );
            }
    }
    ferdig();
    for (let r = 0; r < 6; r++) {
        for (const s of [-1, 1])
            for (let i = 0; i < n; i++) {
                const u = (r + 0.7) / 6,
                    pk = (q) => [
                        q * L,
                        0.18 + lift(q) * (0.66 + u * 0.34) + 1.25 * u * u,
                        s * bredde(q * 0.985) * Math.sin(u * 1.45),
                    ];
                const a = pk(-1 + (i * 2) / n),
                    c = pk(-1 + ((i + 1) * 2) / n),
                    dx = c[0] - a[0],
                    dy = c[1] - a[1],
                    dz = c[2] - a[2],
                    len = Math.hypot(dx, dy, dz);
                b.boks(
                    len + 0.05,
                    0.36,
                    0.07,
                    r === 5 ? '#c4452f' : r % 2 ? '#b98450' : '#a5723f',
                    (a[0] + c[0]) / 2,
                    (a[1] + c[1]) / 2,
                    (a[2] + c[2]) / 2,
                    s * (1.2 - u * 1.05),
                    -Math.atan2(dz, dx),
                    Math.asin(dy / len)
                );
            }
        ferdig();
    }
    b.ror(0.1, 0.14, 5.2, 7, '#8a5d38', 0, 2.7, 0);
    for (let i = -4; i <= 4; i++) b.boks(0.5, 0.08, 1.9, '#93683d', i * 0.75, 0.62, 0);
    ferdig();
    for (const s of [-1, 1])
        for (let i = 0; i < 6; i++)
            b.ror(
                0.36,
                0.36,
                0.08,
                10,
                ['#e0b050', '#3f6fa8', '#c4452f'][i % 3],
                -2.4 + i * 0.95,
                1.55,
                s * 1.52,
                Math.PI / 2,
                0,
                0
            ).kule(0.1, '#c9ced6', -2.4 + i * 0.95, 1.55, s * 1.58);
    ferdig();
    const seil = b.antall;
    b.ror(0.07, 0.07, 4.6, 6, '#6b4527', 0.12, 5.05, 0, Math.PI / 2);
    for (let i = 0; i < 8; i++)
        for (let j = 0; j < 4; j++)
            b.boks(
                0.05,
                0.98,
                0.57,
                i % 2 ? '#f5ecd4' : '#c4452f',
                0.16 + Math.sin(((j + 0.5) / 4) * 3.1) * 0.45,
                4.65 - j * 0.78,
                -1.96 + i * 0.56,
                0,
                0,
                -Math.cos(((j + 0.5) / 4) * 3.1) * 0.5
            );
    ferdig();
    // Råa dreies, så seilet vises fra siden
    for (const l of [b.p, b.n])
        for (let i = seil * 3; i < l.length; i += 3) {
            const x = l[i],
                z = l[i + 2],
                c = Math.cos(1.0),
                s = Math.sin(1.0);
            l[i] = x * c - z * s;
            l[i + 2] = x * s + z * c;
        }
    const m = new T.Mesh(b.geo(), mat({ side: T.DoubleSide }));
    m.castShadow = m.receiveShadow = true;
    m.userData.trinn = trinn;
    return m;
}

/* ---------- figurer: hver kroppsdel er én InstancedMesh, så 60 elever koster like mange tegnekall som 1 ---------- */
export function lagDeler(maks) {
    const d = {},
        ny = (navn, b, m) => {
            const im = new T.InstancedMesh(b.geo(), m ?? mat(), maks);
            im.castShadow = true;
            im.frustumCulled = false;
            im.instanceMatrix.setUsage(T.DynamicDrawUsage);
            im.setColorAt(0, new T.Color('#fff'));
            d[navn] = im;
        };
    ny(
        'bein',
        new Bygg()
            .ror(0.1, 0.085, 0.42, 6, '#fff', 0, -0.2, 0)
            .boks(0.19, 0.14, 0.33, '#6a5443', 0, -0.47, 0.05)
    ); // to per figur
    ny(
        'kropp',
        new Bygg()
            .ror(0.23, 0.4, 0.78, 9, '#fff', 0, 0.36, 0)
            .ror(0.345, 0.36, 0.1, 9, '#6a4a30', 0, 0.2, 0)
            .ror(0.405, 0.41, 0.07, 9, '#ffe9b8', 0, 0.0, 0)
            .boks(0.1, 0.11, 0.05, '#ffe08a', 0, 0.2, 0.35)
            .ror(0.15, 0.24, 0.12, 8, '#ffe9b8', 0, 0.76, 0)
    );
    ny(
        'arm',
        new Bygg().ror(0.1, 0.09, 0.44, 6, '#fff', 0, -0.2, 0).kule(0.095, '#e8b48c', 0, -0.47, 0)
    );
    ny(
        'hode',
        new Bygg()
            .legg(new T.IcosahedronGeometry(0.3, 2), '#fff', 0, 0.26, 0, 0, 0, 0, [1, 0.98, 0.95])
            .boks(0.055, 0.08, 0.03, '#2a2230', -0.11, 0.29, 0.275)
            .boks(0.055, 0.08, 0.03, '#2a2230', 0.11, 0.29, 0.275)
            .kule(0.055, '#f0a888', 0, 0.22, 0.29)
    );
    const topp = (b) =>
        b
            .legg(
                new T.SphereGeometry(0.335, 9, 5, 0, 6.2832, 0, 1.45),
                '#fff',
                0,
                0.285,
                -0.035,
                -0.28
            )
            .boks(0.5, 0.26, 0.14, '#fff', 0, 0.2, -0.24);
    ny(
        'skjegg',
        topp(new Bygg()).legg(
            new T.ConeGeometry(0.21, 0.42, 7),
            '#f1f1f1',
            0,
            0.02,
            0.19,
            0.25,
            0,
            Math.PI
        )
    );
    ny(
        'fletter',
        topp(new Bygg())
            .kule(0.1, '#fff', -0.27, 0.12, 0.08)
            .kule(0.09, '#eee', -0.29, -0.03, 0.12)
            .kule(0.08, '#fff', -0.29, -0.17, 0.14)
            .kule(0.1, '#fff', 0.27, 0.12, 0.08)
            .kule(0.09, '#eee', 0.29, -0.03, 0.12)
            .kule(0.08, '#fff', 0.29, -0.17, 0.14)
    );
    ny(
        'kappe',
        new Bygg().legg(
            new T.CylinderGeometry(0.24, 0.5, 0.95, 9, 1, true, Math.PI * 0.62, Math.PI * 0.76),
            '#fff',
            0,
            -0.42,
            0.06
        ),
        mat({ side: T.DoubleSide })
    );
    ny(
        'oks',
        new Bygg()
            .ror(0.035, 0.04, 0.95, 5, '#8a5d38', 0, 0, 0.3, Math.PI / 2)
            .boks(0.06, 0.34, 0.2, '#fff', 0, -0.12, 0.66)
            .boks(0.045, 0.46, 0.09, '#fff', 0, -0.27, 0.68, 0.5)
    );
    ny(
        'hammer',
        new Bygg()
            .ror(0.035, 0.035, 0.6, 5, '#8a5d38', 0, 0, 0.18, Math.PI / 2)
            .boks(0.16, 0.34, 0.17, '#7d828c', 0, 0, 0.46)
    );
    ny(
        'skjold',
        new Bygg()
            .ror(
                0.44,
                0.44,
                0.06,
                14,
                (x, y, z) => (x * z > 0 ? '#ffffff' : '#fff0c8'),
                0,
                0,
                0,
                Math.PI / 2
            )
            .ror(0.47, 0.47, 0.045, 14, '#6a5443', 0, 0, -0.02, Math.PI / 2)
            .kule(0.12, '#c9ced6', 0, 0, 0.05)
    );
    ny(
        'oyne',
        new Bygg()
            .boks(0.08, 0.07, 0.03, '#fff', -0.11, 0.29, 0.3)
            .boks(0.08, 0.07, 0.03, '#fff', 0.11, 0.29, 0.3),
        new T.MeshBasicMaterial({ color: '#9dffe0' })
    );
    d.oyne.castShadow = false;
    return d;
}
export function lagSau() {
    const b = new Bygg();
    for (const [x, y, z, r] of [
        [0, 0.55, 0, 0.4],
        [0, 0.6, 0.28, 0.32],
        [0, 0.6, -0.3, 0.33],
        [0.16, 0.7, 0, 0.3],
        [-0.16, 0.7, 0, 0.3],
    ])
        b.kule(r, '#f5f0e4', x, y, z, x, z);
    b.boks(0.24, 0.26, 0.34, '#4b4038', 0, 0.68, 0.62, 0.3).boks(
        0.42,
        0.07,
        0.12,
        '#4b4038',
        0,
        0.76,
        0.52
    );
    for (const x of [-0.17, 0.17])
        for (const z of [-0.22, 0.24]) b.boks(0.09, 0.34, 0.09, '#4b4038', x, 0.15, z);
    return b.geo();
}
