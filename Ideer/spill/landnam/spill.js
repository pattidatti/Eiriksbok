// Landnåm - stilprøve. Medelevene er roboter. Ingenting sendes over nettet.
import * as T from 'three';
import {
    klem,
    jevn,
    bland,
    rnd,
    stoy,
    HAUG,
    hoyde,
    lagTerreng,
    lagVann,
    lagGress,
    lagTre,
    lagStubbe,
    lagMalm,
    lagGard,
    lagSkip,
    lagDeler,
    lagSau,
    mat,
} from './verden.js';
import { startLyd, demp, omgivelse, spill as lyd } from './lyd.js';

const $ = (id) => document.getElementById(id);
const ROLIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PI = Math.PI,
    MAKS = 128;
const BAAL = { x: 1.5, z: 2 },
    SMIE = { x: 10.2, z: -4 },
    BOD = { x: -7, z: 5.6 },
    SKIP = { x: -13.6, z: 0.6 };

/* ---------- scene ---------- */
const lerret = $('lerret');
const rend = new T.WebGLRenderer({
    canvas: lerret,
    antialias: devicePixelRatio < 1.5,
    powerPreference: 'high-performance',
});
rend.toneMapping = T.ACESFilmicToneMapping;
rend.shadowMap.enabled = true;
rend.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
    kam = new T.PerspectiveCamera(34, 1, 0.5, 190),
    tid = { value: 0 };
scene.fog = new T.Fog('#cfe6ee', 34, 95);
const sol = new T.DirectionalLight('#fff', 3);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.bias = -0.0006;
sol.shadow.normalBias = 0.05;
Object.assign(sol.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 90 });
const himmel = new T.HemisphereLight('#fff', '#888', 1),
    ild = new T.PointLight('#ff9a45', 0, 17, 1.6),
    esse = new T.PointLight('#ff6a2a', 0, 9, 1.6);
ild.position.set(BAAL.x, 2.5, BAAL.z);
esse.position.set(8.7, 2.7, -4.6);
scene.add(sol, sol.target, himmel, ild, esse);

// Hull i tak og trekroner når noe står mellom kameraet og deg
const deg = { value: new T.Vector3() };
function gjennomsiktig(m) {
    const f = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
        f?.(s, r);
        s.uniforms.deg = deg;
        s.fragmentShader =
            'uniform vec3 deg;\n' +
            s.fragmentShader.replace(
                '#include <clipping_planes_fragment>',
                `#include <clipping_planes_fragment>
        { vec3 q=-vViewPosition; float l=dot(q,deg)/dot(deg,deg); if(l<.965){ float a=length(q-deg*l); if(a<1.9-.75*fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9,78.2)))*437.5)) discard; } }`
            );
    };
    return m;
}
const vann = lagVann(tid),
    gard = lagGard(),
    skip = lagSkip();
gjennomsiktig(gard.material);
scene.add(lagTerreng(), vann, gard, skip);
const gress = lagGress(tid, innerWidth < 700 ? 5000 : 9000);
scene.add(gress);
skip.position.set(SKIP.x - 1.4, 0.22, SKIP.z);
skip.rotation.set(0.03, 0.12, 0.05);
const kuppel = new T.Mesh(
    new T.SphereGeometry(170, 20, 12),
    new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, n: { value: 0 } },
        vertexShader:
            'varying vec3 v; void main(){ v=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying vec3 v; uniform vec3 a,b; uniform float n; void main(){ vec3 c=mix(b,a,smoothstep(-.02,.42,v.y));
        float w=sin(v.x*9.+sin(v.z*7.)*1.4)*.5+.5; c+=n*vec3(.10,.55,.36)*pow(w,3.)*smoothstep(.05,.2,v.y)*smoothstep(.62,.25,v.y);
        vec2 s=floor(v.xz/(abs(v.y)+.25)*70.); c+=n*step(.994,fract(sin(dot(s,vec2(12.9,78.2)))*43758.5))*.8; gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }`,
    })
);
scene.add(kuppel);

/* ---------- trær, malm og sauer ---------- */
const NTRE = 170,
    m4 = new T.Matrix4(),
    lok = new T.Matrix4(),
    qu = new T.Quaternion(),
    eu = new T.Euler(),
    po = new T.Vector3(),
    sk = new T.Vector3(),
    farge = new T.Color(),
    hvit = new T.Color(3, 2.6, 2.2);
const treNett = new T.InstancedMesh(lagTre(), gjennomsiktig(mat()), NTRE),
    stubber = new T.InstancedMesh(lagStubbe(), mat(), NTRE),
    malmNett = new T.InstancedMesh(lagMalm(), mat(), 12),
    saueNett = new T.InstancedMesh(lagSau(), mat(), 14);
for (const n of [treNett, stubber, malmNett, saueNett]) {
    n.castShadow = n.receiveShadow = true;
    n.frustumCulled = false;
    scene.add(n);
}
const trer = [],
    malmer = [],
    sauer = [];
for (let f = 0; trer.length < NTRE && f < 9000; f++) {
    const x = -13 + rnd() * 56,
        z = -28 + rnd() * 52,
        h = hoyde(x, z);
    if (
        h < 0.7 ||
        h > 5.5 ||
        Math.hypot(x - 1, z * 1.1 - 1) < 13 ||
        Math.hypot(x - 15, z - 9) < 5.5 ||
        Math.hypot(x - HAUG.x, (z - HAUG.z - 4) * 0.8) < 10.5 ||
        (z < -4 && Math.abs(x + 0.5) < 8 && z > -14)
    )
        continue;
    if (Math.abs(z + 0.45 * x - 0.5) < 2.2 && x > 8 && x < 22) continue;
    if (
        stoy(x * 0.13 + 3, z * 0.13) < 0.42 ||
        trer.some((t) => Math.hypot(t.x - x, t.z - z) < 1.75)
    )
        continue;
    trer.push({
        x,
        z,
        h,
        s: 0.85 + rnd() * 0.5,
        r: rnd() * 6.3,
        hp: 4,
        rist: 0,
        fall: 0,
        borte: 0,
        vei: 0,
        hjelp: new Set(),
        tint: rnd(),
    });
}
// Noen få trær tett ved tunet, så det første målet er synlig med en gang
for (const [x, z] of [
    [7.8, 3.6],
    [9.2, 5.8],
    [12.8, 2.4],
    [-11.4, -8.4],
    [-2.6, 12.6],
    [2.8, 12.9],
]) {
    const t = trer[(rnd() * trer.length) | 0];
    Object.assign(t, { x, z, h: hoyde(x, z), s: 1 });
}
trer.forEach((t, i) => {
    treNett.setColorAt(i, farge.set('#fff').lerp(new T.Color('#ffd27a'), t.tint * t.tint * 0.6));
});
function plasserTre(i) {
    const t = trer[i],
        inne = t.borte > 0 ? 0 : 1,
        fall = t.fall > 0 ? Math.min(1, t.fall * t.fall * 1.9) * 1.5 : 0;
    qu.setFromAxisAngle(
        po.set(Math.cos(t.vei), 0, -Math.sin(t.vei)),
        fall + Math.sin(t.rist * 40) * t.rist * 0.16
    );
    eu.set(0, t.r, 0);
    qu.multiply(new T.Quaternion().setFromEuler(eu));
    treNett.setMatrixAt(
        i,
        m4.compose(
            po.set(t.x, t.h - 0.05, t.z),
            qu,
            sk.setScalar(Math.max(0.0001, inne * t.s * (t.voks ?? 1)))
        )
    );
    treNett.instanceMatrix.needsUpdate = true;
    stubber.setMatrixAt(
        i,
        m4.compose(
            po.set(t.x, t.h - 0.02, t.z),
            qu.identity(),
            sk.setScalar(t.borte > 0 || t.fall > 0 ? t.s : 0.0001)
        )
    );
    stubber.instanceMatrix.needsUpdate = true;
}
trer.forEach((_, i) => plasserTre(i));
for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
        r = 0.9 + 1.02 * Math.sqrt(i) * 1.1,
        x = 15 + Math.cos(a) * r,
        z = 9 + Math.sin(a) * r * 0.85;
    malmer.push({ x, z, h: hoyde(x, z), hp: 3, rist: 0, borte: 0, r: i, hjelp: new Set() });
}
function plasserMalm(i) {
    const o = malmer[i];
    malmNett.setMatrixAt(
        i,
        m4.compose(
            po.set(o.x + Math.sin(o.rist * 60) * o.rist * 0.2, o.h, o.z),
            qu.setFromEuler(eu.set(0, o.r, 0)),
            sk.setScalar(o.borte > 0 ? 0.0001 : 0.78 * (o.voks ?? 1))
        )
    );
    malmNett.instanceMatrix.needsUpdate = true;
}
malmer.forEach((_, i) => plasserMalm(i));
for (let i = 0; i < 14; i++)
    sauer.push({
        x: 6 + rnd() * 9,
        z: 15.5 + rnd() * 5,
        mx: 0,
        mz: 0,
        r: rnd() * 6,
        t: rnd() * 5,
        f: 0,
    });
sauer[0].x = -3;
sauer[0].z = 7.8;
sauer[1].x = 5;
sauer[1].z = -1.5;

/* ---------- små effekter: biter, røyk, ild, glød, varselringer ---------- */
const NB = 420,
    biter = [],
    biteNett = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), NB);
biteNett.frustumCulled = false;
scene.add(biteNett);
for (let i = 0; i < NB; i++) {
    biter.push({ liv: 0 });
    biteNett.setMatrixAt(i, m4.makeScale(0, 0, 0));
    biteNett.setColorAt(i, farge.set('#fff'));
}
let bi = 0;
function bit(x, y, z, vx, vy, vz, liv, s, c, o = {}) {
    const b = biter[(bi = (bi + 1) % NB)];
    if (b.til && b.liv > 0) return;
    Object.assign(b, {
        x,
        y,
        z,
        vx,
        vy,
        vz,
        liv,
        full: liv,
        s,
        c,
        g: 14,
        glod: false,
        til: null,
        spinn: rnd() * 9,
        naar: null,
        ...o,
    });
}
function sprut(x, y, z, n, farger, kraft = 3, o = {}) {
    for (let i = 0; i < n; i++) {
        const a = rnd() * 6.3,
            k = kraft * (0.4 + rnd() * 0.8);
        bit(
            x,
            y,
            z,
            Math.cos(a) * k,
            1.5 + rnd() * kraft,
            Math.sin(a) * k,
            0.35 + rnd() * 0.5,
            0.06 + rnd() * 0.11,
            farger[(rnd() * farger.length) | 0],
            o
        );
    }
}
const NR = 70,
    royk = [],
    roykNett = new T.InstancedMesh(
        new T.IcosahedronGeometry(1, 1),
        new T.MeshLambertMaterial({ transparent: true, opacity: 0.34, depthWrite: false }),
        NR
    );
roykNett.frustumCulled = false;
scene.add(roykNett);
for (let i = 0; i < NR; i++) {
    royk.push({ liv: 0 });
    roykNett.setMatrixAt(i, m4.makeScale(0, 0, 0));
}
let ri = 0;
function puff(x, y, z, s = 0.3, opp = 0.9, liv = 2.6, vx = 0.35, vz = 0) {
    Object.assign(royk[(ri = (ri + 1) % NR)], {
        x,
        y,
        z,
        s,
        opp,
        liv,
        full: liv,
        vx: vx + (rnd() - 0.5) * 0.4,
        vz: vz + (rnd() - 0.5) * 0.4,
    });
}
const flammer = new T.InstancedMesh(
    new T.ConeGeometry(0.3, 1, 5),
    new T.MeshBasicMaterial({ toneMapped: false }),
    9
);
scene.add(flammer);
[
    '#ffde72',
    '#ffb23e',
    '#ff8a2b',
    '#ff6a1f',
    '#ffb23e',
    '#ff8a2b',
    '#ffde72',
    '#ff6a1f',
    '#ffb23e',
].forEach((c, i) => flammer.setColorAt(i, farge.set(c)));
const glodBilde = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const k = c.getContext('2d'),
        g = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,.42)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    k.fillStyle = g;
    k.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
})();
const glod = (c, x, y, z, s) => {
    const m = new T.Sprite(
        new T.SpriteMaterial({
            map: glodBilde,
            color: c,
            blending: T.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            fog: false,
        })
    );
    m.position.set(x, y, z);
    m.scale.setScalar(s);
    m.userData.s = s;
    scene.add(m);
    return m;
};
const gBaal = glod('#ff9a3c', BAAL.x, 1.9, BAAL.z, 7),
    gEsse = glod('#ff6a22', 8.7, 2.05, -4.5, 3.6),
    gDor = glod('#ffb050', 0.7, 2.3, -5.9, 4.4),
    gHaug = glod('#43ffc2', HAUG.x, 3.4, HAUG.z + 5, 9);
const ringer = new T.InstancedMesh(
    new T.CircleGeometry(1, 40).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
        color: '#ff4a3a',
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
    }),
    60
);
ringer.frustumCulled = false;
scene.add(ringer);
const skygge = new T.InstancedMesh(
    new T.CircleGeometry(0.46, 14).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
        color: '#0a1420',
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
    }),
    MAKS
);
skygge.frustumCulled = false;
scene.add(skygge);

/* ---------- figurer ---------- */
const del = {};
for (const [k, v] of Object.entries(lagDeler(MAKS))) {
    if (k === 'bein' || k === 'arm') {
        const n = new T.InstancedMesh(v.geometry, v.material, MAKS * 2);
        n.castShadow = true;
        n.frustumCulled = false;
        n.instanceMatrix.setUsage(T.DynamicDrawUsage);
        n.setColorAt(0, farge);
        del[k] = n;
    } else del[k] = v;
    scene.add(del[k]);
}
const NAVN =
    'Åsa Ivar Tora Leiv Gudrun Snorre Ylva Orm Sigrid Kåre Embla Trygve Frøya Bård Alva Hallvard Runa Eirik Signe Ulv Hild Torstein Unn Skjalg Ragna Vidar Liv Odd Solveig Grim Astrid Håkon Dagny Sverre Idunn Steinar Jorunn Rolf Eldrid Bjørn Åshild Kolbein Tyra Arne Borghild Egil Sunniva Hauk Ingerid Roar Svanhild Tord Gyda Aslak Marit Finn Gunnhild Øyvind Turid'.split(
        ' '
    );
const KJOLER = [
        '#c8452f',
        '#3e74b5',
        '#e0a63a',
        '#5a8f4a',
        '#8d5aa3',
        '#d9d0b8',
        '#2f8c8a',
        '#b5673a',
        '#cf6f8c',
        '#55657f',
    ],
    HAAR = ['#e2b45c', '#8a4b26', '#c96a2b', '#4a3226', '#efd9a0', '#7a5a3b'],
    HUD = ['#f2c5a0', '#e8b48c', '#c98d63', '#9a6544', '#f6d3b5', '#7a4c33'];
const velg = (l) => l[(rnd() * l.length) | 0];
let nr = 0;
const koe = [],
    snart = (sek, f) => koe.push({ t: sek, f }); // spilltid, ikke klokketid
function nyFigur(o = {}) {
    return {
        id: ++nr,
        x: 0,
        z: 0,
        y: 0,
        r: 0,
        ny: 0,
        fart: 0,
        fase: rnd() * 6,
        slag: -1,
        slagTid: 0.46,
        truffet: false,
        blink: 0,
        kvetsj: 0,
        hopp: 0,
        sitt: 0,
        vink: 0,
        hurra: 0,
        stor: 1,
        kjole: new T.Color(velg(KJOLER)),
        bukse: new T.Color(velg(['#5b4a3a', '#6d6250', '#3f4a5a', '#7a5a3b'])),
        hud: new T.Color(velg(HUD)),
        haar: new T.Color(velg(HAAR)),
        hode: rnd() < 0.5 ? 'skjegg' : 'fletter',
        kappe: null,
        skjold: null,
        vaapen: 'oks',
        vf: new T.Color('#a9a294'),
        vs: 0.85,
        kx: 0,
        kz: 0,
        ...o,
    };
}
const jeg = nyFigur({
    x: 2.6,
    z: 5.6,
    r: 0.2,
    kjole: new T.Color('#c8372a'),
    hud: new T.Color('#f2c5a0'),
    haar: new T.Color('#e8b658'),
    hode: 'fletter',
    jeg: true,
    hp: 10,
    rull: 0,
    rullPause: 0,
    ned: 0,
    usaarlig: 0,
    kombo: 0,
    komboTid: 0,
    mett: 0,
});
let venner = [],
    draug = [];
const antall = {};
function tegn(navn, base, x, y, z, rx, ry, rz, s, c) {
    const n = del[navn],
        i = antall[navn]++;
    lok.compose(po.set(x, y, z), qu.setFromEuler(eu.set(rx, ry, rz, 'YXZ')), sk.setScalar(s));
    n.setMatrixAt(i, m4.multiplyMatrices(base, lok));
    n.setColorAt(i, c);
    return m4;
}
const base = new T.Matrix4(),
    haand = new T.Matrix4(),
    e2 = new T.Euler(),
    q2 = new T.Quaternion(),
    v2 = new T.Vector3(),
    s2 = new T.Vector3();
let nSk = 0;
function tegnFigur(f) {
    const g = f.stor,
        kv = f.kvetsj,
        hopp = f.hopp + (f.hurra > 0 ? Math.abs(Math.sin(f.fase * 1.6)) * 0.45 : 0),
        gaa = Math.sin(f.fase),
        bob = Math.abs(gaa) * 0.07 * f.fart,
        sitt = f.sitt,
        bl = f.blink > 0;
    const rull = f.rull > 0 ? 1 - f.rull / 0.36 : 0,
        ned = f.ned > 0 ? 1 : 0;
    e2.set(rull * 6.28 + f.fart * 0.1 + ned * 1.35, f.r, 0, 'YXZ');
    base.compose(
        v2.set(f.x, f.y + hopp + bob * g - sitt * 0.32 + (rull ? 0.55 : 0) + ned * 0.2, f.z),
        q2.setFromEuler(e2),
        s2.set(g * (1 + kv), g * (1 - kv * 0.9), g * (1 + kv))
    );
    const senk = rull ? -0.6 : 0,
        C = (c) => (bl ? hvit : c);
    const b1 = gaa * 0.85 * f.fart * (1 - sitt) - sitt * 1.45,
        b2 = -gaa * 0.85 * f.fart * (1 - sitt) - sitt * 1.45;
    tegn('bein', base, -0.14, 0.56 + senk, 0, b1, 0, 0, 1, C(f.bukse));
    tegn('bein', base, 0.14, 0.56 + senk, 0, b2, 0, 0, 1, C(f.bukse));
    const pust = Math.sin(tid.value * 2.2 + f.id) * 0.012;
    tegn(
        'kropp',
        base,
        0,
        0.48 + pust + senk,
        0,
        0,
        f.slag >= 0 ? -0.5 + jevn(f.slag, 0.3, 0.6) * 1.1 : 0,
        0,
        1,
        C(f.kjole)
    );
    const nikk = f.sitt ? Math.sin(tid.value * 1.3 + f.id * 2) * 0.09 : 0;
    tegn('hode', base, 0, 1.24 + pust + senk, 0.02, nikk, 0, 0, 1, C(f.hud));
    if (f.hode) tegn(f.hode, base, 0, 1.24 + pust + senk, 0.02, nikk, 0, 0, 1, C(f.haar));
    else tegn('oyne', base, 0, 1.24 + pust, 0.02, 0, 0, 0, 1, bl ? hvit : f.haar);
    if (f.kappe)
        tegn(
            'kappe',
            base,
            0,
            1.22 + senk,
            -0.02,
            0.12 + f.fart * 0.55 + Math.sin(tid.value * 5 + f.id) * 0.05 * (1 + f.fart),
            0,
            0,
            1,
            f.kappe
        );
    let h = -gaa * 0.7 * f.fart,
        hz = 0.12,
        v = gaa * 0.7 * f.fart,
        vz = -0.12;
    if (f.slag >= 0) {
        const p = f.slag;
        h =
            p < 0.34
                ? bland(-0.4, -2.9, jevn(p, 0, 0.3))
                : p < 0.62
                  ? bland(-2.9, -0.15, jevn(p, 0.34, 0.56))
                  : bland(-0.15, 0, jevn(p, 0.62, 1));
        hz = 0.12 - Math.sin(p * PI) * 0.45;
    }
    if (f.vink > 0) {
        v = -2.75;
        vz = -0.3 + Math.sin(tid.value * 13) * 0.35;
    }
    if (f.hurra > 0) {
        v = h = -2.8;
    }
    if (f.sitt && f.slag < 0) {
        h = -0.9;
        v = -0.8;
    }
    if (f.skjold && f.slag < 0 && !f.vink && !f.hurra && !f.sitt) {
        v = -0.9;
        vz = 0.25;
    }
    haand.copy(tegn('arm', base, 0.34, 1.15 + senk, 0, h, 0, hz, 1, C(f.kjole)));
    if (f.vaapen && !f.sitt) tegn(f.vaapen, haand, 0, -0.46, 0, 0, 0, 0, f.vs, f.vf);
    haand.copy(tegn('arm', base, -0.34, 1.15 + senk, 0, v, 0, vz, 1, C(f.kjole)));
    if (f.skjold && !f.sitt) tegn('skjold', haand, 0, -0.42, 0.16, -v, 0, 0, 0.85, f.skjold);
    if (f.y > hoyde(f.x, f.z) - 0.3)
        skygge.setMatrixAt(
            nSk++,
            m4.compose(
                v2.set(f.x, hoyde(f.x, f.z) + 0.05, f.z),
                q2.identity(),
                s2.setScalar(g * (1 - hopp * 0.4))
            )
        );
}

/* ---------- tilstand ---------- */
const T_DAG = 0,
    T_GULL = 1,
    T_KVELD = 2,
    T_NATT = 3,
    T_GRY = 4;
const S = {
    i: 'tittel',
    steg: 0,
    tidspunkt: 0.92,
    tidMaal: 0.92,
    n: 12,
    ved: 0,
    malm: 0,
    vadmel: 0,
    jern: 0,
    slit: 1,
    ny: false,
    skipVed: 0,
    skipMaal: 45,
    skipTrinn: 0,
    skipFerdig: false,
    sjosatt: 0,
    plukk: 0,
    plukkTid: 0,
    stopp: 0,
    rist: 0,
    kamp: 0,
    konge: null,
    felt: 0,
    hjelp: 0,
    slutt: false,
    zoom: 1,
};
const SKIPMAAL = { 1: 14, 12: 46, 60: 190 };
const MAAL = [
    {
        t: 'Hogg en bjørk',
        u: 'Gå bort til et tre og slå. Dere trenger ved til alt.',
        sted: () => naermest(trer, jeg),
    },
    {
        t: 'Hent myrmalm',
        u: 'Rød myr betyr jern. Slå løs to klumper malm.',
        sted: () => naermest(malmer, jeg),
    },
    { t: 'Smi en skjeggøks', u: 'Gå til smia med 3 ved og 2 malm.', sted: () => SMIE },
    {
        t: 'Bygg på skipet',
        u: 'Hogg mer ved og bær den til skipet på stranda.',
        sted: () => (S.ved ? SKIP : naermest(trer, jeg)),
    },
    { t: 'Spis ved bålet', u: 'Det blir kaldt. Varm suppe gjør deg sterkere.', sted: () => BAAL },
    {
        t: 'Draugene våkner!',
        u: 'Gå til gravhaugen. Rull unna når bakken blir rød.',
        sted: () => S.konge ?? HAUG,
    },
    {
        t: 'Gjør skipet ferdig',
        u: 'Skipet mangler litt ved.',
        sted: () => (S.ved ? SKIP : naermest(trer, jeg)),
    },
    { t: 'Lek videre', u: 'Hogg, smi, handle og prøv med flere på skjermen.', sted: () => null },
];
function naermest(liste, f) {
    let b = null,
        d = 1e9;
    for (const t of liste) {
        if (t.borte > 0 || t.fall > 0) continue;
        const q = Math.hypot(t.x - f.x, t.z - f.z);
        if (q < d) {
            d = q;
            b = t;
        }
    }
    return b;
}
function settSteg(n) {
    if (n <= S.steg && S.i === 'spill') return;
    S.steg = n;
    const m = MAAL[n];
    $('maalTittel').textContent = m.t;
    $('maalTekst').textContent = m.u;
    $('maal').classList.remove('ny');
    void $('maal').offsetWidth;
    $('maal').classList.add('ny');
    S.tidMaal = [0.25, 0.4, 0.8, 1.15, 2, 3, 3.98, 4][n];
    if (n === 5) startKamp();
    if (n === 7 && !S.sjosatt) S.sjosatt = 0.001;
}

/* ---------- medelever (roboter) ---------- */
function settAntall(n) {
    S.n = n;
    S.skipMaal = SKIPMAAL[n];
    S.skipVed = Math.min(S.skipVed, S.skipMaal);
    const v = n - 1;
    while (venner.length > v) {
        const f = venner.pop();
        for (let i = 0; i < 5; i++) puff(f.x, f.y + 0.8, f.z, 0.3, 0.6, 0.8);
    }
    while (venner.length < v) {
        const i = venner.length,
            a = rnd() * 6.3,
            r = 4 + rnd() * 8;
        venner.push(
            nyFigur({
                navn: NAVN[i],
                x: 1 + Math.cos(a) * r,
                z: 2 + Math.sin(a) * r * 0.8,
                rolle: [
                    'hogg',
                    'hogg',
                    'skip',
                    'malm',
                    'hogg',
                    'smi',
                    'skip',
                    'handel',
                    'hogg',
                    'malm',
                ][i % 10],
                vent: rnd() * 2,
                plass: i,
                lett: 0.85 + rnd() * 0.3,
                skjold: i % 3 === 0 ? new T.Color(velg(KJOLER)) : null,
                kappe: i % 4 === 1 ? new T.Color(velg(KJOLER)) : null,
            })
        );
        const f = venner[i];
        f.y = hoyde(f.x, f.z);
        if (S.i === 'spill') for (let k = 0; k < 3; k++) puff(f.x, f.y + 0.6, f.z, 0.3, 0.7, 0.7);
    }
    if (S.steg === 5 && S.konge) {
        const k = S.konge,
            del = k.hp / k.maks;
        k.maks = KONGE(n);
        k.hp = k.maks * del;
    }
    document
        .querySelectorAll('#antall button')
        .forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === n)));
    $('skipTall').textContent = '';
    hud();
}
function sete(i) {
    let r = 2.6,
        k = i;
    for (;;) {
        const p = Math.floor((r * 6.28) / 1.05);
        if (k < p) {
            const a = (k / p) * 6.28 + r;
            return [BAAL.x + Math.cos(a) * r, BAAL.z + Math.sin(a) * r * 0.95];
        }
        k -= p;
        r += 1.15;
    }
}
function gaaTil(f, x, z, fart, dt, naer = 0.35) {
    const dx = x - f.x,
        dz = z - f.z,
        d = Math.hypot(dx, dz);
    if (d < naer) {
        f.fart = Math.max(0, f.fart - dt * 8);
        return true;
    }
    f.ny = Math.atan2(dx, dz);
    f.x += (dx / d) * fart * dt;
    f.z += (dz / d) * fart * dt;
    f.fart = Math.min(1, f.fart + dt * 6);
    f.fase += dt * fart * 2.6;
    return false;
}
function slaa(f, tid = 0.5) {
    if (f.slag < 0) {
        f.slag = 0;
        f.slagTid = tid;
        f.truffet = false;
    }
}
function styrVenn(f, dt) {
    f.vent -= dt;
    f.sitt = 0;
    if (f.hurra > 0) {
        f.hurra -= dt;
        f.fase += dt * 5;
        f.fart = 0;
        return;
    }
    if (S.steg === 5 || draug.length) return styrVennKamp(f, dt);
    if (S.sjosatt && !S.slutt) {
        const a = f.plass;
        if (
            gaaTil(
                f,
                -10.6 + (a % 6) * 1.05,
                0.4 + (Math.floor(a / 6) - 4) * 1.05 + (a % 2) * 0.4,
                4.4,
                dt
            )
        ) {
            f.ny = -PI / 2;
            if (S.sjosatt > 1.5 && rnd() < dt) f.hurra = 1.5;
        }
        return;
    }
    if (S.steg === 4) {
        const [x, z] = sete(f.plass);
        if (gaaTil(f, x, z, 3.5 * f.lett, dt, 0.2)) {
            f.ny = Math.atan2(BAAL.x - x, BAAL.z - z);
            f.sitt = 1;
            f.fart = 0;
        }
        return;
    }
    if (f.vent > 0 && !f.maal) {
        f.fart = Math.max(0, f.fart - dt * 8);
        return;
    }
    const jobb = f.baerer ? 'skip' : f.rolle === 'skip' ? 'hogg' : f.rolle;
    if (jobb === 'hogg' || jobb === 'malm') {
        const l = jobb === 'hogg' ? trer : malmer;
        if (!f.maal || f.maal.borte > 0 || f.maal.fall > 0) {
            let b = null,
                bd = 1e9;
            for (const t of l) {
                if (t.borte > 0 || t.fall > 0) continue;
                const d =
                    Math.hypot(t.x - f.x, t.z - f.z) +
                    ((t.x * 7 + f.id * 3.7) % 9) +
                    (jobb === 'hogg' ? Math.hypot(t.x, t.z) * 0.4 : 0);
                if (d < bd) {
                    bd = d;
                    b = t;
                }
            }
            f.maal = b;
            if (!b) return void (f.vent = 2);
        }
        const t = f.maal;
        if (gaaTil(f, t.x, t.z, 3.3 * f.lett, dt, 1.15)) {
            f.ny = Math.atan2(t.x - f.x, t.z - f.z);
            if (f.slag < 0 && f.vent <= 0) {
                slaa(f, 0.55);
                f.vent = 0.85 + rnd() * 0.5;
                f.paa = t;
            }
        }
    } else if (jobb === 'skip') {
        const z = SKIP.z + ((f.plass % 9) - 4) * 0.75;
        if (gaaTil(f, SKIP.x + 1.9 + Math.abs((f.plass % 9) - 4) * 0.12, z, 3.1 * f.lett, dt)) {
            f.baerer = 0;
            f.vent = 0.6;
            f.ny = -PI / 2;
            slaa(f);
            byggSkip(1, f);
        }
    } else if (jobb === 'smi') {
        const p = f.plass % 2 ? [11.6, -4] : [10.2, -2.6];
        if (gaaTil(f, p[0], p[1], 3, dt)) {
            f.ny = Math.atan2(10.2 - f.x, -4 - f.z);
            f.vaapen = 'hammer';
            f.vf.set('#fff');
            if (f.slag < 0 && f.vent <= 0) {
                slaa(f, 0.6);
                f.vent = 0.9 + rnd();
                f.paa = 'smi';
            }
        }
    } else {
        const w = f.sted ?? (f.sted = [BOD.x + (rnd() - 0.5) * 3.4, BOD.z + 1.3 + rnd()]);
        if (gaaTil(f, w[0], w[1], 2.6, dt)) {
            f.ny = f.sted[2] ? f.ny : Math.atan2(BOD.x - f.x, BOD.z - f.z);
            if (f.vent < -2.5) {
                f.sted = rnd() < 0.5 ? null : [(rnd() - 0.5) * 9, 3 + rnd() * 5, 1];
                f.vent = rnd() * 2;
                if (rnd() < 0.3) f.vink = 1;
            }
        }
    }
}
function styrVennKamp(f, dt) {
    f.maal = null;
    if (f.vaapen === 'hammer') f.vaapen = 'oks';
    for (const d of draug)
        if (
            d.varsel > 0 &&
            Math.hypot(d.vx - f.x, d.vz - f.z) < d.vr + 0.4 &&
            (f.id * 7) % 10 < 8
        ) {
            const a = Math.atan2(f.x - d.vx, f.z - d.vz);
            gaaTil(f, f.x + Math.sin(a) * 3, f.z + Math.cos(a) * 3, 5, dt);
            return;
        }
    if (f.svimmel > 0) {
        f.svimmel -= dt;
        f.fart = 0;
        return;
    }
    if (!f.fiende || f.fiende.hp <= 0 || f.byttt < 0) {
        let b = null,
            bd = 1e9;
        for (const d of draug) {
            if (d.hp <= 0) continue;
            const q =
                Math.hypot(d.x - f.x, d.z - f.z) + ((d.id * 5 + f.id * 3) % 7) - (d.konge ? 1 : 0);
            if (q < bd) {
                bd = q;
                b = d;
            }
        }
        f.fiende = b;
        f.byttt = 3 + rnd() * 2;
    }
    f.byttt -= dt;
    const d = f.fiende;
    if (!d) {
        gaaTil(f, HAUG.x + ((f.plass * 37) % 11) - 5, HAUG.z + 9 + ((f.plass * 17) % 7), 4.5, dt);
        return;
    }
    const a = f.id * 2.399,
        r = 1.1 * d.stor + 0.25;
    if (gaaTil(f, d.x + Math.sin(a) * r, d.z + Math.cos(a) * r, 4.6 * f.lett, dt, 0.7)) {
        f.ny = Math.atan2(d.x - f.x, d.z - f.z);
        if (f.slag < 0 && f.vent <= 0 && d.oppe >= 1) {
            slaa(f, 0.5);
            f.vent = 0.8 + rnd() * 0.7;
            f.paa = d;
        }
    }
}

/* ---------- kamp ---------- */
const KONGE = (n) => ({ 1: 60, 12: 260, 60: 950 })[n];
function nyDraug(x, z, konge) {
    const d = nyFigur({
        x,
        z,
        hode: null,
        konge,
        stor: konge ? 2.3 : 1.05,
        hud: new T.Color(0.55, 1.5, 1.2),
        haar: new T.Color('#eafff8'),
        kjole: new T.Color(konge ? '#3b3f5e' : velg(['#3f7a72', '#47745f', '#4a6b80'])),
        bukse: new T.Color('#3a3f44'),
        kappe: konge ? new T.Color('#5a1f38') : null,
        vf: new T.Color(konge ? '#8ffbe0' : '#8a6a55'),
        vs: konge ? 1.15 : 0.95,
        oppe: 0,
        vent: 1.2 + rnd() * 1.6,
        varsel: 0,
        hjelp: new Set(),
    });
    d.maks = d.hp = konge ? KONGE(S.n) : 6;
    draug.push(d);
    lyd('dunk', 0.4);
    return d;
}
function startKamp() {
    S.kamp = 0.01;
    S.bolge = 0;
    S.felt = 0;
    S.konge = null;
    lyd('lur');
    banner(
        'Draugene våkner',
        S.n > 1 ? 'Alle som hjelper til, får full belønning.' : 'Du er alene, så det kommer færre.'
    );
}
function kampTakt(dt) {
    if (!S.kamp) return;
    S.kamp += dt;
    const mengde = { 1: 3, 12: 7, 60: 17 }[S.n];
    if (
        S.bolge < 2 &&
        S.kamp > 1.5 &&
        draug.length === 0 &&
        Math.hypot(jeg.x - HAUG.x, jeg.z - HAUG.z) < 17
    ) {
        S.bolge++;
        for (let i = 0; i < mengde; i++) {
            const a = i * 2.399,
                r = 5.6 + (i % 4) * 0.9;
            nyDraug(HAUG.x + Math.cos(a) * r, HAUG.z + Math.sin(a) * r * 0.8 + 1.5);
        }
        if (S.bolge === 2) {
            S.konge = nyDraug(HAUG.x, HAUG.z + 6.4, true);
            S.konge.vent = 3;
            banner('Haugkongen', 'Han slår hardt. Se etter den røde ringen.');
            lyd('varsel');
            $('kongeBoks').hidden = false;
        }
    }
    if (S.konge && S.konge.hp <= 0 && draug.length === 0) seier();
}
function seier() {
    S.kamp = 0;
    S.konge = null;
    $('kongeBoks').hidden = true;
    lyd('seier');
    S.hjelp = S.n;
    banner(
        'Dere vant!',
        S.n > 1 ? `${S.n} hjalp til. Alle får full belønning.` : 'Haugkongen er slått.'
    );
    for (const v of venner) v.hurra = 2.5 + rnd() * 2;
    snart(2.6, () => settSteg(S.skipFerdig ? 7 : 6));
}
function skadDraug(d, sk, fra) {
    if (d.hp <= 0 || d.oppe < 1) return false;
    d.hp -= sk;
    if (fra.jeg || !d.konge) d.blink = 0.09;
    d.kvetsj = 0.22;
    d.hjelp.add(fra.id);
    const a = Math.atan2(d.x - fra.x, d.z - fra.z),
        k = (fra.jeg ? 5.5 : 2.2) / (d.konge ? 7 : 1);
    d.kx += Math.sin(a) * k;
    d.kz += Math.cos(a) * k;
    sprut(d.x, d.y + 1 * d.stor, d.z, fra.jeg ? 9 : 3, ['#9dffe0', '#4d6b66', '#cfe'], 3.4, {
        glod: true,
    });
    const v = lytt(d);
    lyd('treff', fra.jeg ? 0.9 : v * 0.35);
    if (d.hp <= 0) {
        S.felt++;
        sprut(
            d.x,
            d.y + 1,
            d.z,
            d.konge ? 70 : 18,
            ['#9dffe0', '#ffffff', '#4d6b66'],
            d.konge ? 8 : 4.5,
            { glod: true }
        );
        for (let i = 0; i < (d.konge ? 14 : 4); i++)
            puff(d.x, d.y + rnd() * d.stor, d.z, 0.4 * d.stor, 1.3, 1.3);
        if (d.hjelp.has(jeg.id)) {
            slipp('jern', d.x, d.z, d.konge ? 6 : 1);
            slipp('vadmel', d.x, d.z, d.konge ? 8 : 1);
        }
        if (d.konge) {
            S.rist = 1;
            S.stopp = ROLIG ? 0 : 0.22;
            lyd('dunk');
        }
    }
    return true;
}
function styrDraug(d, dt) {
    const grunn = hoyde(d.x, d.z);
    if (d.oppe < 1) {
        d.oppe += dt * 0.8;
        d.y = grunn - (1 - jevn(d.oppe, 0, 1)) * 2.1 * d.stor;
        if (rnd() < dt * 26)
            sprut(d.x, grunn + 0.1, d.z, 2, ['#5b4630', '#6f8f3c', '#3b2f22'], 2.4);
        return;
    }
    d.y = bland(d.y, grunn, 0.3);
    d.vent -= dt;
    if (d.varsel > 0) {
        d.varsel -= dt;
        if (d.slag < 0) d.slag = 0;
        d.slag = 0.3 * jevn(1 - d.varsel / d.varselTid, 0, 0.7);
        if (d.varsel <= 0) {
            d.slag = 0.36;
            d.slagTid = 0.5;
            d.fritt = true;
            const k = d.konge;
            lyd(k ? 'dunk' : 'sving', k ? 1 : lytt(d));
            if (k) {
                S.rist = Math.max(S.rist, 0.75 * lytt(d));
                sprut(d.vx, grunn + 0.2, d.vz, 26, ['#6b5236', '#8a8f98', '#7fa23c'], 6);
                for (let i = 0; i < 9; i++)
                    puff(
                        d.vx + Math.cos(i * 0.7) * d.vr * 0.8,
                        grunn + 0.3,
                        d.vz + Math.sin(i * 0.7) * d.vr * 0.8,
                        0.5,
                        0.5,
                        0.9
                    );
            }
            if (Math.hypot(jeg.x - d.vx, jeg.z - d.vz) < d.vr + 0.2) skadMeg(k ? 4 : 2, d);
            for (const f of venner)
                if (Math.hypot(f.x - d.vx, f.z - d.vz) < d.vr) {
                    f.blink = 0.09;
                    f.kvetsj = 0.2;
                    f.svimmel = k ? 1.5 : 0.5;
                    const a = Math.atan2(f.x - d.x, f.z - d.z);
                    f.kx += Math.sin(a) * (k ? 7 : 3);
                    f.kz += Math.cos(a) * (k ? 7 : 3);
                }
        }
        return;
    }
    if (d.slag >= 0) return;
    let b = jeg.ned > 0 ? null : jeg,
        bd = b ? Math.hypot(jeg.x - d.x, jeg.z - d.z) - 1.2 : 1e9;
    for (const f of venner) {
        const q = Math.hypot(f.x - d.x, f.z - d.z) + ((f.id * 3 + d.id) % 4);
        if (q < bd) {
            bd = q;
            b = f;
        }
    }
    if (!b) return;
    const rekke = d.konge ? 3.4 : 1.7;
    if (gaaTil(d, b.x, b.z, d.konge ? 1.7 : 2.5, dt, rekke) && d.vent <= 0) {
        d.varselTid = d.varsel = d.konge ? 1.05 : 0.62;
        d.vr = d.konge ? 3.4 : 1.15;
        const a = Math.atan2(b.x - d.x, b.z - d.z);
        d.ny = a;
        d.vx = d.x + Math.sin(a) * rekke * 0.8;
        d.vz = d.z + Math.cos(a) * rekke * 0.8;
        d.vent = d.konge ? 3 : 2 + rnd() * 1.5;
        if (d.konge) lyd('varsel', 0.9);
    }
}
function skadMeg(n, d) {
    if (jeg.rull > 0 || jeg.usaarlig > 0 || jeg.ned > 0) {
        if (jeg.rull > 0) flyt(jeg, 'Unna!', 'bra');
        return;
    }
    jeg.hp -= n;
    jeg.blink = 0.12;
    jeg.usaarlig = 0.7;
    S.rist = Math.max(S.rist, 0.5);
    lyd('au');
    flyt(jeg, `-${n}`, 'vondt');
    const a = Math.atan2(jeg.x - d.x, jeg.z - d.z);
    jeg.kx += Math.sin(a) * 8;
    jeg.kz += Math.cos(a) * 8;
    $('rod').classList.remove('av');
    void $('rod').offsetWidth;
    $('rod').classList.add('av');
    if (jeg.hp <= 0) {
        jeg.hp = 0;
        jeg.ned = S.n > 1 ? 1.8 : 3;
        flyt(jeg, S.n > 1 ? 'En venn hjelper deg opp' : 'Du reiser deg igjen', 'info');
    }
    hud();
}

/* ---------- treff, plukking og bruk ---------- */
const lytt = (o) => klem(1.15 - Math.hypot(o.x - jeg.x, o.z - jeg.z) / 17, 0, 1);
function treffTre(t, sk, f) {
    if (t.borte > 0 || t.fall > 0) return;
    t.hp -= sk;
    t.rist = 0.32;
    t.hjelp.add(f.id);
    const v = f.jeg ? 1 : lytt(t) * 0.45;
    lyd('hugg', v);
    const a = Math.atan2(t.x - f.x, t.z - f.z);
    if (v > 0.05) {
        sprut(
            t.x - Math.sin(a) * 0.3,
            t.h + 0.9,
            t.z - Math.cos(a) * 0.3,
            f.jeg ? 8 : 3,
            ['#f0d9a8', '#ece8df', '#d9b878'],
            2.6
        );
        for (let i = 0; i < (f.jeg ? 7 : 2); i++)
            bit(
                t.x + (rnd() - 0.5) * 1.6,
                t.h + 2.4 + rnd(),
                t.z + (rnd() - 0.5) * 1.6,
                (rnd() - 0.5) * 1.2,
                0.4,
                rnd() - 0.5,
                1.3 + rnd(),
                0.1,
                velg(['#9fbd45', '#c5d65a', '#f0c84a']),
                { g: 1.6 }
            );
    }
    if (t.hp <= 0) {
        t.fall = 0.001;
        t.vei = a;
    }
}
function treffMalm(o, sk, f) {
    if (o.borte > 0) return;
    o.hp -= sk;
    o.rist = 0.3;
    o.hjelp.add(f.id);
    const v = f.jeg ? 1 : lytt(o) * 0.4;
    lyd('stein', v);
    if (v > 0.05) sprut(o.x, o.h + 0.6, o.z, f.jeg ? 10 : 3, ['#c46b3c', '#ffb066', '#8f5a42'], 3);
    if (o.hp <= 0) {
        o.borte = 22;
        for (let i = 0; i < 3; i++) puff(o.x, o.h + 0.3, o.z, 0.3, 0.5, 0.7);
        if (o.hjelp.has(jeg.id)) slipp('malm', o.x, o.z, 2);
        o.hjelp.clear();
        plasserMalm(malmer.indexOf(o));
    }
}
const VARE = {
    ved: ['#ece0c4', '#b98450'],
    malm: ['#d07742', '#ffb066'],
    vadmel: ['#5b86c4', '#d9d0b8'],
    jern: ['#8ffbe0', '#c9ced6'],
};
function slipp(vare, x, z, n) {
    for (let i = 0; i < n; i++) {
        const a = rnd() * 6.3;
        bit(
            x,
            hoyde(x, z) + 0.8,
            z,
            Math.cos(a) * 2.4,
            4 + rnd() * 2,
            Math.sin(a) * 2.4,
            9,
            0.24,
            VARE[vare][i % 2],
            { til: jeg, naar: () => faa(vare), glod: true }
        );
    }
}
function faa(vare) {
    S[vare]++;
    S.plukk = S.plukkTid > 0 ? S.plukk + 1 : 0;
    S.plukkTid = 0.9;
    lyd('plukk', 0.9, S.plukk);
    jeg.kvetsj = -0.08;
    hud(vare);
    if (vare === 'ved' && S.steg === 0 && S.ved >= 3) settSteg(1);
    if (vare === 'malm' && S.steg === 1 && S.malm >= 2) settSteg(2);
}
function byggSkip(n, f) {
    if (S.skipFerdig) return;
    S.skipVed = Math.min(S.skipMaal, S.skipVed + n);
    const tr = skip.userData.trinn,
        t = Math.floor((S.skipVed / S.skipMaal) * (tr.length - 1));
    lyd('hugg', f.jeg ? 0.8 : lytt(f) * 0.4);
    if (t > S.skipTrinn) {
        S.skipTrinn = t;
        S.skipPop = 1;
        for (let i = 0; i < 8; i++)
            puff(
                SKIP.x + (rnd() - 0.5) * 8 - 1,
                0.8 + rnd(),
                SKIP.z + (rnd() - 0.5) * 3,
                0.35,
                0.6,
                0.9
            );
        lyd('dunk', lytt(SKIP) * 0.6);
    }
    if (S.skipVed >= S.skipMaal) {
        S.skipFerdig = true;
        banner('Skipet er ferdig', S.steg < 6 ? 'Vi seiler når sola står opp.' : '');
        lyd('lur', 0.7);
        if (S.steg === 6) settSteg(7);
        if (S.steg === 3) settSteg(4);
    }
    hud('skip');
}
function handling() {
    // hva E gjør akkurat her
    const n = (p, r) => Math.hypot(jeg.x - p.x, jeg.z - p.z) < r;
    if (n(SMIE, 2.9)) {
        if (!S.ny)
            return {
                t: 'Smi skjeggøks',
                p: '3 ved, 2 malm',
                ok: S.ved >= 3 && S.malm >= 2,
                f: smi,
            };
        if (S.slit < 0.85)
            return {
                t: 'Reparer øksa',
                p: '1 malm',
                ok: S.malm >= 1,
                f: () => {
                    S.malm--;
                    S.slit = 1;
                    lyd('smi');
                    gnist();
                    hud('malm');
                },
            };
    }
    if (n(SKIP, 5.6) && !S.skipFerdig && S.ved)
        return {
            t: 'Lever ved til skipet',
            p: `${S.ved} ved, ${S.ved} vadmel i lønn`,
            ok: true,
            f: leverVed,
        };
    if (n(BAAL, 3) && S.steg >= 4 && S.steg < 7 && jeg.mett <= 0)
        return { t: 'Spis suppe', p: '+1 skade og fullt liv', ok: true, f: spis };
    if (n(BOD, 3) && !jeg.kappe)
        return {
            t: 'Kjøp rød kappe',
            p: '6 vadmel',
            ok: S.vadmel >= 6,
            f: () => {
                S.vadmel -= 6;
                jeg.kappe = new T.Color('#2b5fa8');
                lyd('plukk', 1, 5);
                sprut(jeg.x, jeg.y + 1, jeg.z, 24, ['#5b86c4', '#ffe9b8'], 3.5, { glod: true });
                flyt(jeg, 'Ny kappe!', 'bra');
                hud('vadmel');
            },
        };
    return null;
}
const gnist = () =>
    sprut(SMIE.x, 2, SMIE.z, 26, ['#ffd27a', '#ff9a3c', '#fff3c8'], 4.6, { glod: true });
function smi() {
    S.ved -= 3;
    S.malm -= 2;
    S.laas = 1.75;
    jeg.vaapen = 'hammer';
    jeg.vf.set('#fff');
    jeg.ny = Math.atan2(SMIE.x - jeg.x, SMIE.z - jeg.z);
    [0.05, 0.6, 1.15].forEach((v) => {
        snart(v, () => {
            jeg.slag = 0;
            jeg.slagTid = 0.45;
            jeg.truffet = true;
        });
        snart(v + 0.21, () => {
            lyd('smi');
            gnist();
            S.rist = Math.max(S.rist, 0.3);
        });
    });
    snart(1.8, () => {
        S.ny = true;
        S.slit = 1;
        jeg.vaapen = 'oks';
        jeg.vf.set('#e8f1ff');
        jeg.vs = 1.12;
        jeg.kvetsj = -0.25;
        lyd('seier', 0.6);
        sprut(jeg.x, jeg.y + 1.6, jeg.z, 40, ['#ffe08a', '#ffffff', '#ffb23e'], 5, { glod: true });
        banner('Skjeggøks', 'Den feller et tre på to hugg.');
        settSteg(3);
    });
    hud('ved');
}
function leverVed() {
    const n = S.ved;
    S.ved = 0;
    S.levert = (S.levert ?? 0) + n;
    for (let i = 0; i < n; i++)
        snart(i * 0.09, () => {
            bit(jeg.x, jeg.y + 1.2, jeg.z, 0, 5, 0, 3, 0.34, VARE.ved[i % 2], {
                til: { x: SKIP.x - 1.5 + (rnd() - 0.5) * 5, y: 0.8, z: SKIP.z },
                naar: () => {
                    byggSkip(1, jeg);
                    S.vadmel++;
                    lyd('plukk', 0.7, i);
                    hud('vadmel');
                },
            });
        });
    hud('ved');
    if (S.steg === 3 && (S.levert >= 6 || S.n === 1)) snart(1.9 + n * 0.09, () => settSteg(4));
}
function spis() {
    jeg.mett = 90;
    jeg.hp = 10;
    lyd('spis');
    sprut(jeg.x, jeg.y + 1.5, jeg.z, 18, ['#ffd27a', '#ff9a6a', '#fff3c8'], 2.2, {
        glod: true,
        g: -1,
    });
    flyt(jeg, '+ Mett og varm', 'bra');
    hud('liv');
    if (S.steg === 4) snart(2.6, () => settSteg(5));
}
function mittTreff() {
    const fx = Math.sin(jeg.r),
        fz = Math.cos(jeg.r),
        siste = jeg.kombo === 3;
    let traff = false;
    const sk = (S.ny ? 2 : 1) + (jeg.mett > 0 ? 1 : 0) + (siste ? 2 : 0);
    const foran = (o, r) => {
        const dx = o.x - jeg.x,
            dz = o.z - jeg.z,
            d = Math.hypot(dx, dz);
        return d < r && (siste || d < 0.8 || (dx * fx + dz * fz) / d > 0.25);
    };
    for (const d of draug)
        if (d.hp > 0 && foran(d, 1.55 + 0.75 * d.stor) && skadDraug(d, sk, jeg)) {
            traff = true;
            flyt(d, String(sk), siste ? 'stort' : 'tall');
        }
    if (!traff) {
        const t = naermest(trer, jeg);
        if (t && foran(t, 2.1)) {
            treffTre(t, S.slit > 0 && S.ny ? 2 : 1, jeg);
            traff = true;
        } else {
            const o = naermest(malmer, jeg);
            if (o && foran(o, 2.1)) {
                treffMalm(o, 1, jeg);
                traff = true;
            }
        }
    }
    if (traff) {
        S.stopp = ROLIG ? 0 : siste ? 0.095 : 0.055;
        S.rist = Math.max(S.rist, siste ? 0.5 : 0.24);
        if (S.ny) {
            S.slit = Math.max(0, S.slit - 0.011);
        }
        hud();
    }
    if (siste)
        for (let i = 0; i < 12; i++)
            puff(
                jeg.x + Math.cos(i * 0.524) * 1.7,
                jeg.y + 0.25,
                jeg.z + Math.sin(i * 0.524) * 1.7,
                0.16,
                0.3,
                0.4,
                0
            );
}

/* ---------- styring ---------- */
const tast = new Set(),
    stikke = { x: 0, y: 0, id: null };
let vilSlaa = 0,
    vilRulle = 0;
function bruk() {
    if (S.i !== 'spill' || S.laas > 0) return;
    const h = handling();
    if (h) {
        if (h.ok) h.f();
        else {
            flyt(jeg, `Du trenger ${h.p}`, 'info');
            lyd('stein', 0.3);
        }
    }
}
function vink() {
    jeg.vink = 1.6;
    lyd('plukk', 0.6, 4);
    for (const f of venner)
        if (Math.hypot(f.x - jeg.x, f.z - jeg.z) < 9 && f.slag < 0)
            snart(0.3 + rnd() * 0.7, () => (f.vink = 1.5));
}
addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (S.i !== 'spill') return;
    tast.add(k);
    if (
        [' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) &&
        e.target === document.body
    )
        e.preventDefault();
    if (k === ' ' || k === 'j') vilSlaa = 0.18;
    if (k === 'shift' || k === 'k') vilRulle = 0.18;
    if (k === 'e' || k === 'enter') bruk();
    if (k === 'f') vink();
});
addEventListener('keyup', (e) => tast.delete(e.key.toLowerCase()));
addEventListener('blur', () => tast.clear());
lerret.addEventListener('pointerdown', (e) => {
    if (S.i !== 'spill') return;
    if (e.pointerType === 'mouse') {
        vilSlaa = 0.18;
        return;
    }
    document.body.classList.add('trykk');
    if (stikke.id === null && e.clientX < innerWidth * 0.55) {
        stikke.id = e.pointerId;
        stikke.sx = e.clientX;
        stikke.sy = e.clientY;
        $('stikke').style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`;
        lerret.setPointerCapture(e.pointerId);
    }
});
lerret.addEventListener('pointermove', (e) => {
    if (e.pointerId !== stikke.id) return;
    let dx = e.clientX - stikke.sx,
        dy = e.clientY - stikke.sy;
    const d = Math.hypot(dx, dy),
        l = Math.min(1, 46 / (d || 1));
    dx *= l;
    dy *= l;
    stikke.x = dx / 46;
    stikke.y = dy / 46;
    $('stikke').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
});
for (const t of ['pointerup', 'pointercancel'])
    lerret.addEventListener(t, (e) => {
        if (e.pointerId === stikke.id) {
            stikke.id = null;
            stikke.x = stikke.y = 0;
            $('stikke').style.display = 'none';
        }
    });
const paaTrykk = (id, f) =>
    $(id).addEventListener('pointerdown', (e) => {
        e.preventDefault();
        f();
    });
paaTrykk('kSlaa', () => (vilSlaa = 0.18));
paaTrykk('kRull', () => (vilRulle = 0.18));
$('kBruk').addEventListener('click', bruk);
$('hint').addEventListener('click', bruk);
$('vink').addEventListener('click', () => {
    vink();
    $('vink').blur();
});
document.querySelectorAll('#antall button').forEach((b) =>
    b.addEventListener('click', () => {
        settAntall(+b.dataset.n);
        b.blur();
    })
);
let stille = false;
$('lyd').addEventListener('click', () => {
    stille = !stille;
    demp(stille);
    $('lyd').textContent = stille ? 'Lyd av' : 'Lyd på';
    $('lyd').setAttribute('aria-pressed', String(!stille));
    $('lyd').blur();
});
document.querySelectorAll('[data-start]').forEach((b) =>
    b.addEventListener('click', () => {
        startLyd();
        demp(stille);
        settAntall(+b.dataset.start);
        S.i = 'spill';
        S.tidspunkt = 0.3;
        S.inn = ROLIG ? 1 : 0;
        document.body.classList.add('spiller');
        $('tittel').hidden = true;
        S.steg = -1;
        settSteg(0);
        b.blur();
    })
);
$('videre').addEventListener('click', () => ($('ferdig').hidden = true));
$('meren').addEventListener('click', () => location.reload());

function styrMeg(dt) {
    const j = jeg;
    for (const k of ['rull', 'rullPause', 'usaarlig', 'komboTid', 'mett'])
        j[k] = Math.max(0, j[k] - dt);
    vilSlaa -= dt;
    vilRulle -= dt;
    if (S.laas > 0) {
        S.laas -= dt;
        j.fart = 0;
        return;
    }
    if (j.ned > 0) {
        j.ned -= dt;
        j.fart = 0;
        if (j.ned <= 0) {
            j.hp = 7;
            j.usaarlig = 1.6;
            hud('liv');
        }
        return;
    }
    let ix = stikke.x,
        iz = stikke.y;
    if (tast.has('a') || tast.has('arrowleft')) ix -= 1;
    if (tast.has('d') || tast.has('arrowright')) ix += 1;
    if (tast.has('w') || tast.has('arrowup')) iz -= 1;
    if (tast.has('s') || tast.has('arrowdown')) iz += 1;
    const l = Math.hypot(ix, iz);
    if (l > 1) {
        ix /= l;
        iz /= l;
    }
    if (vilRulle > 0 && j.rullPause <= 0 && j.slag < 0.0001 + 0.7) {
        vilRulle = 0;
        j.rull = 0.36;
        j.rullPause = 0.62;
        j.slag = -1;
        const a = l > 0.1 ? Math.atan2(ix, iz) : j.r;
        j.r = j.ny = a;
        j.rx = Math.sin(a) * 9.4;
        j.rz = Math.cos(a) * 9.4;
        lyd('rull');
        for (let i = 0; i < 4; i++) puff(j.x, j.y + 0.2, j.z, 0.2, 0.3, 0.5, 0);
    }
    if (j.rull > 0) {
        j.x += j.rx * dt;
        j.z += j.rz * dt;
        return;
    }
    if (vilSlaa > 0 && (j.slag < 0 || j.slag > 0.72)) {
        vilSlaa = 0;
        j.kombo = j.komboTid > 0 ? (j.kombo % 3) + 1 : 1;
        j.komboTid = 0.85;
        j.slag = 0;
        j.slagTid = j.kombo === 3 ? 0.46 : 0.34;
        j.truffet = false;
        lyd('sving', 0.8);
        let b = null,
            bd = 3.1;
        for (const o of [...draug.filter((d) => d.hp > 0), ...trer, ...malmer]) {
            if (o.borte > 0 || o.fall > 0) continue;
            const d = Math.hypot(o.x - j.x, o.z - j.z) - (o.stor ?? 1) * 0.5 - (o.hud ? 1.2 : 0);
            if (d < bd) {
                bd = d;
                b = o;
            }
        }
        if (b && bd < 1.9) j.r = j.ny = Math.atan2(b.x - j.x, b.z - j.z);
        else if (l > 0.1) j.r = j.ny = Math.atan2(ix, iz);
        if (b && b.hud && bd > 0) {
            j.kx += Math.sin(j.r) * 3;
            j.kz += Math.cos(j.r) * 3;
        }
    }
    const f = (j.slag >= 0 ? 0.35 : 1) * 5.3 * (hoyde(j.x, j.z) < -0.15 ? 0.6 : 1);
    if (l > 0.08) {
        j.x += ix * f * dt;
        j.z += iz * f * dt;
        if (j.slag < 0) j.ny = Math.atan2(ix, iz);
        const ff = j.fase;
        j.fase += dt * f * 2.5;
        j.fart = Math.min(1, j.fart + dt * 9);
        if (Math.floor(ff / PI) !== Math.floor(j.fase / PI)) {
            if (hoyde(j.x, j.z) < 0.05) {
                sprut(j.x, 0.1, j.z, 5, ['#e8f6ff', '#9fd4dd'], 1.6);
                lyd('sving', 0.3);
            } else puff(j.x, j.y + 0.08, j.z, 0.1, 0.25, 0.4, 0);
        }
    } else j.fart = Math.max(0, j.fart - dt * 9);
}
const HINDER = [
    [-4.2, -9.6, 3.3],
    [-0.6, -9.6, 3.3],
    [3, -9.6, 3.3],
    [8.7, -5.3, 1.05],
    [10.2, -4, 0.45],
    [-7.9, 5.5, 0.85],
    [-7, 5.5, 0.85],
    [-6.1, 5.5, 0.85],
    [BAAL.x, BAAL.z, 1.05],
    [4.7, 5.3, 0.55],
    [HAUG.x, HAUG.z + 0.5, 3.2],
    [-6.9, -5.6, 0.6],
    [12.1, -3, 0.4],
    [6.2, -8.2, 0.9],
];
function skyv(f, dt) {
    f.x += f.kx * dt;
    f.z += f.kz * dt;
    const br = Math.exp(-9 * dt);
    f.kx *= br;
    f.kz *= br;
    const r = 0.32 * f.stor;
    const ut = (x, z, q) => {
        const dx = f.x - x,
            dz = f.z - z,
            d = Math.hypot(dx, dz),
            m = q + r;
        if (d < m && d > 0.001) {
            f.x = x + (dx / d) * m;
            f.z = z + (dz / d) * m;
            if (!f.jeg) {
                f.x += (-dz / d) * dt * 2.2;
                f.z += (dx / d) * dt * 2.2;
            }
        }
    };
    for (const h of HINDER) ut(...h);
    if (!S.sjosatt)
        for (let i = -2; i <= 2; i++)
            ut(skip.position.x + i * 1.7, skip.position.z - i * 0.2, 1.05);
    for (const o of malmer) if (o.borte <= 0) ut(o.x, o.z, 0.42);
    for (const t of trer)
        if (t.borte <= 0 && t.fall <= 0 && Math.abs(t.x - f.x) < 1) ut(t.x, t.z, 0.2);
    f.x = klem(f.x, -19, 43);
    f.z = klem(f.z, -23, 20);
    if (hoyde(f.x, f.z) < -0.55) {
        const d = (-0.55 - hoyde(f.x, f.z)) / 0.24;
        f.x += Math.min(d, 0.5);
    }
}
function felles(f, dt) {
    let dr = f.ny - f.r;
    dr = Math.atan2(Math.sin(dr), Math.cos(dr));
    f.r += dr * Math.min(1, dt * (f.jeg ? 18 : 9));
    f.blink -= dt;
    f.vink = Math.max(0, f.vink - dt);
    f.kvetsj *= Math.exp(-11 * dt);
    if (f.oppe === undefined || f.oppe >= 1)
        f.y = bland(f.y, hoyde(f.x, f.z), Math.min(1, dt * 16));
    if (f.slag >= 0 && !(f.varsel > 0)) {
        f.slag += dt / f.slagTid;
        if (f.slag >= 0.48 && !f.truffet && f.oppe === undefined) {
            f.truffet = true;
            if (f.jeg) mittTreff();
            else if (f.paa === 'smi') {
                lyd('smi', lytt(f) * 0.35);
                if (lytt(f) > 0.1) sprut(10.2, 2, -4, 5, ['#ffd27a', '#ff9a3c'], 3, { glod: true });
            } else if (f.paa?.hud) {
                if (Math.hypot(f.paa.x - f.x, f.paa.z - f.z) < 1.6 + f.paa.stor)
                    skadDraug(f.paa, 1, f);
            } else if (f.paa?.hjelp) (trer.includes(f.paa) ? treffTre : treffMalm)(f.paa, 1, f);
            f.paa = null;
        }
        if (f.slag >= 1) {
            f.slag = -1;
            if (f.oppe !== undefined) f.truffet = false;
        }
    }
}

/* ---------- lys gjennom døgnet ---------- */
const LYS = [
    // sol, styrke, himmel, bakke, styrke, tåke/horisont, topp, høyde, retning, eksponering, natt
    ['#fff1d2', 3.1, '#bfe2ff', '#7f8a4a', 1.35, '#cfe5ea', '#5fa8dc', 0.95, 0.65, 1.0, 0],
    ['#ffc27a', 3.3, '#ffdcb8', '#8a7442', 1.15, '#f3d3a6', '#86a9cf', 0.5, 1.05, 1.0, 0.06],
    ['#ff8f5a', 2.3, '#a89ad8', '#5a4a50', 1.15, '#d98f86', '#4d4d92', 0.3, 1.25, 1.02, 0.45],
    ['#a5c4ff', 1.35, '#4d6cb8', '#26324a', 1.25, '#22365f', '#0b1636', 0.85, -0.6, 1.12, 1],
    ['#ffd3a8', 2.9, '#ffd9dc', '#7d8453', 1.25, '#f6cfc2', '#7fb2de', 0.55, -1.0, 1.02, 0.05],
].map((l) => l.map((v) => (typeof v === 'string' ? new T.Color(v) : v)));
const cA = new T.Color();
let natt = 0;
function settLys(dt) {
    S.tidspunkt += klem(S.tidMaal - S.tidspunkt, -dt * 0.35, dt * (S.steg >= 5 ? 0.42 : 0.16));
    const t = klem(S.tidspunkt, 0, 4),
        i = Math.min(3, Math.floor(t)),
        u = jevn(t - i, 0, 1),
        a = LYS[i],
        b = LYS[i + 1],
        n = (k) => bland(a[k], b[k], u),
        c = (k) => cA.copy(a[k]).lerp(b[k], u);
    sol.color.copy(c(0));
    let bytt = 1;
    if (i >= 2) bytt = Math.max(0.12, Math.abs(u - 0.5) * 2);
    sol.intensity = n(1) * bytt;
    himmel.color.copy(c(2));
    himmel.groundColor.copy(c(3));
    himmel.intensity = n(4);
    scene.fog.color.copy(c(5));
    kuppel.material.uniforms.b.value.copy(c(5));
    vann.material.uniforms.taake.value.copy(c(5));
    kuppel.material.uniforms.a.value.copy(c(6));
    natt = n(10);
    kuppel.material.uniforms.n.value = natt * 0.9;
    const hh = i >= 2 ? (u < 0.5 ? a : b)[7] : n(7),
        rr = i >= 2 ? (u < 0.5 ? a : b)[8] : n(8);
    const fx = Math.round(kamF.x),
        fz = Math.round(kamF.z);
    sol.target.position.set(fx, 1, fz);
    sol.position.set(
        fx + Math.sin(rr) * 40 * Math.cos(hh),
        1 + 42 * Math.sin(hh) + 4,
        fz + Math.cos(rr) * 34 * Math.cos(hh) * (i >= 1 && i < 3 ? 0.4 : 1)
    );
    rend.toneMappingExposure = n(9);
    vann.material.uniforms.lys.value
        .copy(himmel.color)
        .multiplyScalar(bland(0.95, 0.42, natt))
        .lerp(cA.copy(sol.color), 0.35 * (1 - natt));
    vann.material.uniforms.sol.value.copy(sol.color).multiplyScalar(bland(1, 0.35, natt));
    const fl = 0.86 + 0.14 * Math.sin(tid.value * 11) * Math.sin(tid.value * 7.3),
        kv = jevn(S.tidspunkt, 0.7, 2) * (1 - jevn(S.tidspunkt, 3.4, 4) * 0.8);
    ild.intensity = (7 + 62 * kv) * fl;
    esse.intensity = (10 + 30 * kv) * (0.9 + 0.1 * Math.sin(tid.value * 9));
    gBaal.material.opacity = (0.22 + 0.5 * kv) * fl;
    gEsse.material.opacity = 0.35 + 0.45 * kv;
    gDor.material.opacity = 0.6 * kv;
    gHaug.material.opacity = S.steg === 5 ? 0.42 * natt * (0.8 + 0.2 * Math.sin(tid.value * 2)) : 0;
}

/* ---------- kamera, tekst og HUD ---------- */
const kamF = new T.Vector3(0, 1, 0),
    kp = new T.Vector3(),
    se = new T.Vector3();
function kamera(dt) {
    if (S.i === 'tittel') {
        const a = tid.value * 0.05;
        kamF.set(-6, 1, 0);
        kam.position.set(-27.5 + Math.sin(a) * 2, 4.6, 14.5 + Math.cos(a) * 1.5);
        kam.lookAt(innerWidth > 1000 ? -12.4 : -10, 3.1, -4);
        return;
    }
    S.inn = Math.min(1, (S.inn ?? 1) + dt / 2.6);
    const maalZ = S.konge ? 1.24 : S.sjosatt && !S.slutt ? 1.2 : 1,
        smal = innerWidth < innerHeight ? 1.28 : 1;
    S.zoom = bland(S.zoom, maalZ * smal, 1 - Math.exp(-2 * dt));
    let tx = jeg.x + Math.sin(jeg.r) * jeg.fart * 0.9,
        tz = jeg.z + Math.cos(jeg.r) * jeg.fart * 0.7;
    if (S.konge) {
        tx = bland(tx, S.konge.x, 0.28);
        tz = bland(tz, S.konge.z, 0.28);
    }
    if (S.sjosatt && !S.slutt) {
        tx = bland(tx, skip.position.x + 3, 0.75);
        tz = bland(tz, 2, 0.75);
    }
    kamF.lerp(se.set(tx, jeg.y, tz), 1 - Math.exp(-5.5 * dt));
    S.rist = Math.max(0, S.rist - dt * 1.9);
    const r = ROLIG ? 0 : S.rist * S.rist * 0.55,
        D = 17.2 * S.zoom,
        t = tid.value;
    kp.set(
        kamF.x + Math.sin(t * 61) * r,
        kamF.y + D * 0.66 + Math.sin(t * 73) * r,
        kamF.z + D * 0.78
    );
    const u = 1 - Math.pow(1 - S.inn, 3);
    if (u < 1) kp.lerp(se.set(-24, 5, 17), 1 - u);
    kam.position.copy(kp);
    kam.lookAt(kamF.x + Math.sin(t * 53) * r * 0.5, kamF.y + 0.8, kamF.z);
}
const flytere = Array.from({ length: 14 }, () => {
        const e = document.createElement('div');
        e.className = 'flyt';
        $('lag').append(e);
        return { e, t: 9 };
    }),
    navnelapper = Array.from({ length: 7 }, () => {
        const e = document.createElement('div');
        e.className = 'navn';
        $('lag').append(e);
        return e;
    });
let fi = 0;
function flyt(o, tekst, klasse) {
    const f = flytere[(fi = (fi + 1) % flytere.length)];
    f.o = { x: o.x + (rnd() - 0.5) * 0.5, y: o.y + 1.9 * (o.stor ?? 1), z: o.z };
    f.t = 0;
    f.e.textContent = tekst;
    f.e.className = `flyt ${klasse}`;
}
function skjerm(x, y, z) {
    se.set(x, y, z).project(kam);
    return [(se.x * 0.5 + 0.5) * innerWidth, (-se.y * 0.5 + 0.5) * innerHeight, se.z < 1];
}
let bTid = 0;
function banner(t, u) {
    $('banner').hidden = false;
    $('bannerT').textContent = t;
    $('bannerU').textContent = u;
    $('banner').classList.remove('inn');
    void $('banner').offsetWidth;
    $('banner').classList.add('inn');
    bTid = 3.2;
}
function hud(ny) {
    for (const k of ['ved', 'malm', 'vadmel', 'jern']) {
        const e = $(k);
        e.querySelector('b').textContent = S[k];
        if (ny === k) {
            e.classList.remove('hopp');
            void e.offsetWidth;
            e.classList.add('hopp');
        }
    }
    $('jern').hidden = !S.jern;
    $('livF').style.transform = `scaleX(${jeg.hp / 10})`;
    $('liv').setAttribute('aria-valuenow', jeg.hp);
    $('oks').textContent = S.ny ? (S.slit > 0 ? 'Skjeggøks' : 'Sløv øks') : 'Gammel øks';
    $('slitF').style.transform = `scaleX(${S.ny ? S.slit : 1})`;
    $('slit').classList.toggle('lav', S.ny && S.slit < 0.3);
    const p = Math.round((S.skipVed / S.skipMaal) * 100);
    $('skipF').style.transform = `scaleX(${p / 100})`;
    $('skipTall').textContent = S.skipFerdig ? 'Ferdig' : `${S.skipVed} av ${S.skipMaal} ved`;
}
let lappTid = 0;
function lapper(dt) {
    if (bTid > 0 && (bTid -= dt) <= 0) $('banner').hidden = true;
    for (const f of flytere) {
        if (f.t > 1.3) {
            if (f.vist) {
                f.e.style.opacity = 0;
                f.vist = false;
            }
            continue;
        }
        f.vist = true;
        f.t += dt;
        const [x, y] = skjerm(f.o.x, f.o.y + f.t * 0.9, f.o.z),
            s = f.t < 0.12 ? 0.5 + f.t * 6 : Math.max(1, 1.22 - (f.t - 0.12) * 1.5);
        f.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`;
        f.e.style.opacity = f.t > 0.9 ? 1 - (f.t - 0.9) / 0.4 : 1;
    }
    if ((lappTid -= dt) < 0) {
        lappTid = 0.25;
        lapper.naer =
            S.i === 'spill'
                ? venner
                      .map((f) => [Math.hypot(f.x - jeg.x, f.z - jeg.z), f])
                      .sort((a, b) => a[0] - b[0])
                      .slice(0, 7)
                      .filter((q) => q[0] < 10)
                      .map((q) => q[1])
                : [];
        navnelapper.forEach((e, i) => {
            e.textContent = lapper.naer[i]?.navn ?? '';
        });
    }
    navnelapper.forEach((e, i) => {
        const f = lapper.naer?.[i];
        if (!f) {
            e.style.opacity = 0;
            return;
        }
        const [x, y] = skjerm(f.x, f.y + 2.15 - f.sitt * 0.3 + f.hopp, f.z);
        e.style.opacity = 0.92;
        e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    });
    const h = S.i === 'spill' && !(S.laas > 0) && jeg.ned <= 0 ? handling() : null,
        el = $('hint');
    if (h) {
        el.hidden = false;
        $('hintT').textContent = h.t;
        $('hintP').textContent = h.p;
        el.classList.toggle('nei', !h.ok);
        const [x, y] = skjerm(jeg.x, jeg.y + 2.5, jeg.z);
        el.style.transform = `translate(${klem(x, 130, innerWidth - 130)}px,${Math.max(150, y)}px) translate(-50%,-100%)`;
    } else el.hidden = true;
    $('kBruk').classList.toggle('klar', !!h?.ok);
    const m = S.i === 'spill' ? MAAL[S.steg]?.sted() : null,
        p = $('pil');
    if (m && Math.hypot(m.x - jeg.x, m.z - jeg.z) > 3.4) {
        const [x, y] = skjerm(m.x, hoyde(m.x, m.z) + 2.6, m.z),
            kx = klem(x, 46, innerWidth - 46),
            ky = klem(y, 120, innerHeight - 130),
            ute = kx !== x || ky !== y;
        p.hidden = false;
        p.style.transform = `translate(${kx}px,${ky + (ute || ROLIG ? 0 : Math.sin(tid.value * 5) * 5)}px) translate(-50%,-50%) rotate(${ute ? Math.atan2(y - ky, x - kx) - PI / 2 : 0}rad)`;
    } else p.hidden = true;
    if (S.konge) $('kongeF').style.transform = `scaleX(${Math.max(0, S.konge.hp / S.konge.maks)})`;
}

/* ---------- ett steg ---------- */
let sepT = 0;
function steg(dtEkte) {
    let dt = dtEkte;
    if (S.stopp > 0) {
        S.stopp -= dtEkte;
        dt *= 0.06;
    }
    tid.value += dt;
    S.plukkTid -= dt;
    for (let i = koe.length - 1; i >= 0; i--) if ((koe[i].t -= dt) <= 0) koe.splice(i, 1)[0].f();
    if (S.i === 'spill') styrMeg(dt);
    for (const f of venner) styrVenn(f, dt);
    for (const d of draug) styrDraug(d, dt);
    kampTakt(dt);
    const alle = [jeg, ...venner, ...draug];
    for (const f of alle) {
        felles(f, dt);
        skyv(f, dt);
    }
    for (let i = 0; i < alle.length; i++)
        for (let j = i + 1; j < alle.length; j++) {
            const a = alle[i],
                b = alle[j],
                dx = b.x - a.x,
                dz = b.z - a.z,
                m = 0.36 * (a.stor + b.stor);
            if (dx > m || dx < -m || dz > m || dz < -m) continue;
            const d = Math.hypot(dx, dz);
            if (d < m && d > 0.001) {
                const k = ((m - d) / d) * 0.28,
                    va = a.konge ? 0 : a.sitt ? 0.1 : a.jeg ? 0.5 : 1,
                    vb = b.konge ? 0 : b.sitt ? 0.1 : 1;
                a.x -= dx * k * va;
                a.z -= dz * k * va;
                b.x += dx * k * vb;
                b.z += dz * k * vb;
            }
        }
    draug = draug.filter((d) => d.hp > 0);
    trer.forEach((t, i) => {
        let r = false;
        if (t.rist > 0) {
            t.rist = Math.max(0, t.rist - dt);
            r = true;
        }
        if (t.fall > 0) {
            t.fall += dt * 1.15;
            r = true;
            if (t.fall > 0.95) {
                t.fall = 0;
                t.borte = 34 + rnd() * 20;
                const lx = t.x + Math.sin(t.vei) * 1.8,
                    lz = t.z + Math.cos(t.vei) * 1.8;
                lyd('fall', t.hjelp.has(jeg.id) ? 1 : lytt(t) * 0.4);
                if (lytt(t) > 0.05) {
                    for (let k = 0; k < 7; k++)
                        puff(
                            lx + (rnd() - 0.5) * 2.4,
                            t.h + 0.3,
                            lz + (rnd() - 0.5) * 2.4,
                            0.4,
                            0.5,
                            0.9
                        );
                    sprut(lx, t.h + 0.6, lz, 16, ['#9fbd45', '#c5d65a', '#7a9c38'], 3.6);
                }
                if (t.hjelp.has(jeg.id)) {
                    S.rist = Math.max(S.rist, 0.42);
                    slipp('ved', lx, lz, 3);
                    if (t.hjelp.size > 1)
                        flyt({ ...t, y: t.h }, 'Sammen! Full ved til alle', 'bra');
                }
                for (const v of venner)
                    if (t.hjelp.has(v.id)) {
                        v.baerer = 1;
                        v.maal = null;
                    }
                t.hjelp.clear();
            }
        } else if (t.borte > 0) {
            t.borte -= dt;
            if (t.borte <= 0) {
                t.hp = 4;
                t.voks = 0.02;
                r = true;
            }
        } else if (t.voks < 1) {
            t.voks = Math.min(1, t.voks + dt * 0.5);
            r = true;
        }
        if (r) plasserTre(i);
    });
    malmer.forEach((o, i) => {
        if (o.rist > 0) {
            o.rist = Math.max(0, o.rist - dt);
            plasserMalm(i);
        }
        if (o.borte > 0 && (o.borte -= dt) <= 0) {
            o.hp = 3;
            o.voks = 0.01;
        }
        if (o.voks < 1 && o.borte <= 0) {
            o.voks = Math.min(1, o.voks + dt);
            plasserMalm(i);
        }
    });
    sauer.forEach((s, i) => {
        s.t -= dt;
        if (s.t < 0) {
            s.t = 2 + rnd() * 5;
            s.gaar = rnd() < 0.5;
            s.r += (rnd() - 0.5) * 2.5;
        }
        if (s.gaar) {
            s.x += Math.sin(s.r) * dt * 0.7;
            s.z += Math.cos(s.r) * dt * 0.7;
            if (
                hoyde(s.x, s.z) < 0.9 ||
                Math.hypot(s.x - BAAL.x, s.z - BAAL.z) < 5.6 ||
                s.z > 21 ||
                s.x > 24
            )
                s.r += PI * dt * 2;
        }
        const h = Math.abs(Math.sin(tid.value * 7 + i)) * (s.gaar ? 0.07 : 0);
        saueNett.setMatrixAt(
            i,
            m4.compose(
                po.set(s.x, hoyde(s.x, s.z) + h, s.z),
                qu.setFromEuler(eu.set(s.gaar ? 0 : 0.06, s.r, 0)),
                sk.setScalar(0.95)
            )
        );
    });
    saueNett.instanceMatrix.needsUpdate = true;
    // skipet
    const tr = skip.userData.trinn;
    skip.geometry.setDrawRange(
        0,
        S.sjosatt || S.skipFerdig || S.i === 'tittel' ? Infinity : (tr[S.skipTrinn + 1] ?? Infinity)
    );
    S.skipPop = Math.max(0, (S.skipPop ?? 0) - dt * 3);
    skip.scale.setScalar(1 + Math.sin(S.skipPop * PI) * 0.045);
    if (S.sjosatt && !S.slutt) {
        const f = S.sjosatt;
        S.sjosatt += dt;
        const t = S.sjosatt - 2.4;
        if (t > 0) {
            const v = Math.min(1, t * 0.4) * 3.4;
            skip.position.x -= v * dt;
            skip.rotation.z = bland(skip.rotation.z, Math.sin(tid.value * 1.4) * 0.03, 0.03);
            skip.position.y = bland(skip.position.y, 0.0 + Math.sin(tid.value * 1.6) * 0.08, 0.04);
            if (f - 2.4 < 1.2 && t >= 1.2) {
                lyd('plask');
                lyd('lur', 0.8);
            }
            if (rnd() < 0.7)
                sprut(
                    skip.position.x - 5,
                    0.2,
                    skip.position.z + (rnd() - 0.5) * 2,
                    2,
                    ['#fff', '#cfeef2'],
                    2.6
                );
        }
        if (S.sjosatt > 8.5) {
            S.slutt = true;
            $('ferdigN').textContent =
                S.n > 1
                    ? `${S.n} bygde skipet og slo haugkongen sammen.`
                    : 'Du bygde skipet og slo haugkongen alene.';
            $('ferdig').hidden = false;
        }
    }
    // biter
    const mork = bland(1, 0.42, natt);
    biter.forEach((b, i) => {
        if (b.liv <= 0) {
            if (b.synlig) {
                b.synlig = false;
                biteNett.setMatrixAt(i, m4.makeScale(0, 0, 0));
            }
            return;
        }
        b.synlig = true;
        b.liv -= dt;
        const gr = hoyde(b.x, b.z) + b.s * 0.5;
        if (b.til && b.full - b.liv > 0.5) {
            const tx = b.til.x - b.x,
                ty = (b.til.y ?? 0) + 0.9 - b.y,
                tz = b.til.z - b.z,
                d = Math.hypot(tx, ty, tz),
                v = Math.min(22, 7 + (b.full - b.liv) * 14);
            b.x += (tx / d) * v * dt;
            b.y += (ty / d) * v * dt;
            b.z += (tz / d) * v * dt;
            if (d < 0.55) {
                b.liv = 0;
                b.naar?.();
            }
        } else {
            b.vy -= b.g * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.z += b.vz * dt;
            if (b.y < gr && b.vy < 0) {
                b.y = gr;
                b.vy *= -0.42;
                b.vx *= 0.6;
                b.vz *= 0.6;
            }
        }
        const s = b.s * (b.til ? 1 : Math.min(1, (b.liv / b.full) * 2.5));
        biteNett.setMatrixAt(
            i,
            m4.compose(
                po.set(b.x, b.y, b.z),
                qu.setFromEuler(eu.set(b.spinn + b.liv * 7, b.liv * 5, 0)),
                sk.setScalar(Math.max(0, s))
            )
        );
        biteNett.setColorAt(i, farge.set(b.c).multiplyScalar(b.glod ? 1.15 : mork));
    });
    biteNett.instanceMatrix.needsUpdate = true;
    biteNett.instanceColor.needsUpdate = true;
    royk.forEach((r, i) => {
        if (r.liv <= 0) {
            if (r.synlig) {
                r.synlig = false;
                roykNett.setMatrixAt(i, m4.makeScale(0, 0, 0));
            }
            return;
        }
        r.synlig = true;
        r.liv -= dt;
        r.y += r.opp * dt;
        r.x += r.vx * dt;
        r.z += r.vz * dt;
        const u = 1 - r.liv / r.full;
        roykNett.setMatrixAt(
            i,
            m4.compose(
                po.set(r.x, r.y, r.z),
                qu.identity(),
                sk.setScalar(r.s * (0.5 + u * 2) * (1 - u * u * u))
            )
        );
    });
    roykNett.instanceMatrix.needsUpdate = true;
    if (rnd() < dt * 5) puff(-0.5, 5.6, -9.5, 0.36, 1.1, 3);
    if (rnd() < dt * 3) puff(8.7, 3.5, -5.6, 0.25, 1.2, 2.2);
    if (rnd() < dt * 7)
        bit(
            BAAL.x + (rnd() - 0.5) * 0.6,
            1.7,
            BAAL.z,
            (rnd() - 0.5) * 0.7,
            1.6 + rnd() * 1.4,
            (rnd() - 0.5) * 0.7,
            1 + rnd(),
            0.05,
            velg(['#ffb23e', '#ffde72', '#ff7a2a']),
            { g: -0.8, glod: true }
        );
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
            r = i ? 0.17 + (i % 3) * 0.1 : 0,
            h = (i ? 0.75 : 1.25) * (0.8 + 0.35 * Math.sin(tid.value * (8 + i) + i * 2));
        flammer.setMatrixAt(
            i,
            m4.compose(
                po.set(BAAL.x + Math.cos(a) * r, 1.3 + h * 0.42, BAAL.z + Math.sin(a) * r),
                qu.setFromEuler(
                    eu.set(
                        Math.sin(tid.value * 5 + i) * 0.15,
                        a,
                        Math.cos(tid.value * 6 + i) * 0.15
                    )
                ),
                sk.set(0.9, h, 0.9)
            )
        );
    }
    flammer.instanceMatrix.needsUpdate = true;
    settLys(dt);
    kamera(dtEkte);
    kam.updateMatrixWorld();
    kuppel.position.copy(kam.position);
    deg.value.set(jeg.x, jeg.y + 1, jeg.z).applyMatrix4(kam.matrixWorldInverse);
    if (S.i === 'tittel') deg.value.set(0, 0, -0.001);
    for (const k in del) antall[k] = 0;
    nSk = 0;
    for (const f of alle)
        if (S.i !== 'tittel' || !f.jeg || true)
            if (Math.abs(f.x - kamF.x) < 27 && Math.abs(f.z - kamF.z) < 30) tegnFigur(f);
    for (const k in del) {
        del[k].count = antall[k];
        del[k].instanceMatrix.needsUpdate = true;
        del[k].instanceColor.needsUpdate = true;
    }
    skygge.count = nSk;
    skygge.instanceMatrix.needsUpdate = true;
    let nr2 = 0;
    for (const d of draug)
        if (d.varsel > 0 && nr2 < 58) {
            const y = hoyde(d.vx, d.vz) + 0.09;
            ringer.setMatrixAt(
                nr2++,
                m4.compose(po.set(d.vx, y, d.vz), qu.identity(), sk.setScalar(d.vr))
            );
            ringer.setMatrixAt(
                nr2++,
                m4.compose(
                    po.set(d.vx, y + 0.02, d.vz),
                    qu.identity(),
                    sk.setScalar(d.vr * (1 - d.varsel / d.varselTid))
                )
            );
        }
    ringer.count = nr2;
    ringer.instanceMatrix.needsUpdate = true;
    lapper(dt);
    omgivelse(
        tid.value,
        jevn(jeg.x, 4, -14),
        jevn(-Math.hypot(jeg.x - BAAL.x, jeg.z - BAAL.z), -10, -2),
        natt > 0.5
    );
}

/* ---------- størrelse, kvalitet og løkke ---------- */
let kval = 0;
const KV = [
    { pr: 1.6, sk: 2048 },
    { pr: 1.15, sk: 1024 },
    { pr: 0.85, sk: 1024 },
    { pr: 0.7, sk: 0 },
];
function passe() {
    const k = KV[kval];
    rend.setPixelRatio(Math.min(devicePixelRatio, k.pr));
    rend.setSize(innerWidth, innerHeight, false);
    kam.aspect = innerWidth / innerHeight;
    kam.fov = innerWidth < innerHeight ? 44 : 34;
    kam.updateProjectionMatrix();
    if (k.sk && sol.shadow.mapSize.x !== k.sk) {
        sol.shadow.mapSize.set(k.sk, k.sk);
        sol.shadow.map?.dispose();
        sol.shadow.map = null;
    }
    sol.castShadow = k.sk > 0;
    gress.count = Math.min(gress.count, kval > 1 ? 4000 : 9000);
}
addEventListener('resize', passe);
if (innerWidth < 900) kval = 1;
passe();
settAntall(12);
hud();
let sisteT = 0,
    sum = 0,
    nBilde = 0;
const prove = {
    S,
    jeg,
    rend,
    steg,
    settSteg,
    settAntall,
    handling,
    get venner() {
        return venner;
    },
    get draug() {
        return draug;
    },
    trer,
    malmer,
    tast,
    bruk,
    vink,
    slaaNaa: () => (vilSlaa = 0.18),
    rullNaa: () => (vilRulle = 0.18),
    auto: true,
    js: [],
    tegn: () => rend.render(scene, kam),
    kval: () => kval,
};
window.__prove = prove;
function lokke(t) {
    requestAnimationFrame(lokke);
    if (!prove.auto) return;
    const raa = (t - sisteT) / 1000;
    sisteT = t;
    if (document.hidden || raa > 0.5) return;
    const a = performance.now();
    steg(Math.min(0.05, raa));
    rend.render(scene, kam);
    prove.js.push(performance.now() - a);
    if (prove.js.length > 240) prove.js.shift();
    sum += raa;
    if (++nBilde === 90) {
        const ms = (sum / 90) * 1000;
        if (ms > 26 && kval < 3 && S.i === 'spill') {
            kval++;
            passe();
        }
        sum = 0;
        nBilde = 0;
    }
}
requestAnimationFrame(lokke);
$('laster').hidden = true;
