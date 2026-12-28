// Riket - sandkasseprøve. Naborikene styres av roboter etter de samme reglene som gjelder deg.
import * as T from 'three';
import * as mod from './modeller.js';
import { klem, jevn, bland, rnd, velg, settFro, Flokk, stoff } from './modeller.js';
import {
    R,
    B,
    teiger,
    midt,
    hex,
    naboer,
    avstand,
    hoyde,
    fjellhet,
    malTeig,
    traakk,
    stiverdi,
    lagreStier,
    spor,
    kart,
    fokus,
    lagTerreng,
    lagVann,
    lagGress,
} from './land.js';
import { startLyd, demp, omgivelse, spill as lyd } from './lyd.js';

const $ = (id) => document.getElementById(id),
    ROLIG = matchMedia('(prefers-reduced-motion: reduce)').matches,
    PI = Math.PI,
    MAKS = 170;
/* ---------- scene ---------- */
const lerret = $('lerret'),
    rend = new T.WebGLRenderer({
        canvas: lerret,
        antialias: devicePixelRatio < 1.5,
        powerPreference: 'high-performance',
    });
rend.toneMapping = T.ACESFilmicToneMapping;
rend.shadowMap.enabled = true;
rend.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
    kam = new T.PerspectiveCamera(34, 1, 0.5, 900),
    tid = { value: 0 };
scene.fog = new T.Fog('#cfe6ee', 34, 95);
const sol = new T.DirectionalLight('#fff', 3),
    himmel = new T.HemisphereLight('#fff', '#888', 1);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.bias = -0.0006;
sol.shadow.normalBias = 0.06;
Object.assign(sol.shadow.camera, { near: 1, far: 320 });
scene.add(sol, sol.target, himmel);
const deg = { value: new T.Vector3() };
const hull = (s) => {
    s.uniforms.deg = deg;
    s.fragmentShader =
        'uniform vec3 deg;\n' +
        s.fragmentShader.replace(
            '#include <clipping_planes_fragment>',
            `#include <clipping_planes_fragment>
    { vec3 q=-vViewPosition; float l=dot(q,deg)/dot(deg,deg); if(l<.965&&-deg.z<40.){ float a=length(q-deg*l); if(a<1.9-.75*fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9,78.2)))*437.5)) discard; } }`
        );
};
Object.defineProperty(hull, 'navn', { value: 'hull' });
const vann = lagVann(tid),
    gress = lagGress(tid, innerWidth < 700 ? 3500 : 6000);
scene.add(lagTerreng(), vann, gress);
const mH = stoff({}, hull),
    F = {
        lauv: new Flokk(scene, mod.lauvtre(), 900, mH),
        gran: new Flokk(scene, mod.gran(), 700, mH),
        stubbe: new Flokk(scene, mod.stubbe(), 600),
        berg: new Flokk(scene, mod.berg(), 260),
        fjell: new Flokk(scene, mod.fjell(), 70, mH),
        flagg: new Flokk(scene, mod.flagg(), 160),
        telt: new Flokk(scene, mod.telt(), 24),
        ruin: new Flokk(scene, mod.ruin(), 12),
        kiste: new Flokk(scene, mod.kiste(), 12),
        korn: new Flokk(scene, mod.korn(), 160),
        sky: null,
    };
for (const k of ['hus', 'aker', 'smie', 'torg', 'tarn'])
    F[k] = new Flokk(scene, mod[k](), k === 'hus' ? 260 : 160, mH);
const SETE = mod.seter.map((f) => new Flokk(scene, f(), 14, mH));
F.sky = new Flokk(
    scene,
    mod.sky(),
    1500,
    new T.MeshLambertMaterial({
        color: '#ffffff',
        flatShading: true,
        emissive: '#8fa3b8',
        emissiveIntensity: 0.55,
    }),
    false
);

/* ---------- biter, røyk, ringer og figurdeler ---------- */
const m4 = new T.Matrix4(),
    lok = new T.Matrix4(),
    qu = new T.Quaternion(),
    eu = new T.Euler(),
    po = new T.Vector3(),
    sk = new T.Vector3(),
    farge = new T.Color(),
    hvit = new T.Color(3, 2.6, 2.2);
const inst = (geo, m, n) => {
    const k = new T.InstancedMesh(geo, m, n);
    k.frustumCulled = false;
    scene.add(k);
    for (let i = 0; i < n; i++) k.setMatrixAt(i, m4.makeScale(0, 0, 0));
    return k;
};
const NB = 420,
    biter = Array.from({ length: NB }, () => ({ liv: 0 })),
    biteNett = inst(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), NB);
for (let i = 0; i < NB; i++) biteNett.setColorAt(i, farge.set('#fff'));
let bi = 0;
function bit(x, y, z, vx, vy, vz, liv, s, c, o = {}) {
    const b = biter[(bi = (bi + 1) % NB)];
    if (b.til && b.liv > 0) return (b.naar?.(), (b.liv = 0));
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
        naar: null,
        spinn: rnd() * 9,
        ...o,
    });
}
const naerKam = (x, z) => !S.fort && Math.abs(x - kamF.x) < 30 && Math.abs(z - kamF.z) < 26;
function sprut(x, y, z, n, farger, kraft = 3, o = {}) {
    if (!naerKam(x, z)) return;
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
            velg(farger),
            o
        );
    }
}
const NR = 90,
    royk = Array.from({ length: NR }, () => ({ liv: 0 })),
    roykNett = inst(
        new T.IcosahedronGeometry(1, 1),
        new T.MeshLambertMaterial({ transparent: true, opacity: 0.36, depthWrite: false }),
        NR
    );
let ri = 0;
function puff(x, y, z, s = 0.3, opp = 0.9, liv = 2.6, vx = 0.35) {
    if (naerKam(x, z))
        Object.assign(royk[(ri = (ri + 1) % NR)], {
            x,
            y,
            z,
            s,
            opp,
            liv,
            full: liv,
            vx: vx + (rnd() - 0.5) * 0.4,
            vz: (rnd() - 0.5) * 0.4,
        });
}
const flat = (r, c, o, n, seg) =>
    inst(
        new T.CircleGeometry(r, seg).rotateX(-PI / 2),
        new T.MeshBasicMaterial({
            color: c,
            transparent: true,
            opacity: o,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -4,
        }),
        n
    );
const ringer = flat(1, '#ff4a3a', 0.36, 40, 36),
    skygge = flat(0.46, '#0a1420', 0.24, MAKS, 12);
const del = {};
for (const [k, geo] of Object.entries(mod.figurdeler())) {
    const n = (del[k] = new T.InstancedMesh(
        geo,
        stoff(k === 'kappe' ? { side: T.DoubleSide } : {}),
        k === 'bein' || k === 'arm' ? MAKS * 2 : MAKS
    ));
    n.castShadow = true;
    n.frustumCulled = false;
    n.instanceMatrix.setUsage(T.DynamicDrawUsage);
    n.setColorAt(0, farge);
    scene.add(n);
}
const NAVN =
        'Ivar Tora Leiv Gudrun Snorre Ylva Sigrid Kåre Embla Trygve Bård Alva Runa Eirik Signe Hild Unn Ragna Vidar Liv Astrid Sverre Idunn Jorunn'.split(
            ' '
        ),
    KJOLER = ['#b5673a', '#8a7a5c', '#6f8f6a', '#a88b5a', '#7a6a8a', '#9a5f4a'],
    HAAR = ['#e2b45c', '#8a4b26', '#c96a2b', '#4a3226', '#efd9a0'],
    HUD = ['#f2c5a0', '#e8b48c', '#c98d63', '#9a6544', '#f6d3b5', '#7a4c33'],
    RIKEFARGE = [
        '#d8412f',
        '#2f74d0',
        '#f0a51f',
        '#7d4fc0',
        '#1f9e8f',
        '#e0628f',
        '#5f8f2b',
        '#e8743b',
        '#39a8d8',
        '#8c5a3c',
    ];
let nr = 0;
const nyFigur = (o = {}) => ({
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
    vink: 0,
    hurra: 0,
    stor: 1,
    kjole: new T.Color(velg(KJOLER)),
    bukse: new T.Color(velg(['#5b4a3a', '#6d6250', '#3f4a5a'])),
    hud: new T.Color(velg(HUD)),
    haar: new T.Color(velg(HAAR)),
    hode: rnd() < 0.5 ? 'skjegg' : 'fletter',
    kappe: null,
    skjold: null,
    vaapen: null,
    vf: new T.Color('#b8bcc6'),
    vs: 0.85,
    kx: 0,
    kz: 0,
    vent: rnd() * 2,
    lett: 0.85 + rnd() * 0.3,
    ...o,
});
const antall = {},
    base = new T.Matrix4(),
    haand = new T.Matrix4();
let nSk = 0;
function tegn(navn, b, x, y, z, rx, ry, rz, s, c) {
    const n = del[navn],
        i = antall[navn]++;
    lok.compose(po.set(x, y, z), qu.setFromEuler(eu.set(rx, ry, rz, 'YXZ')), sk.setScalar(s));
    n.setMatrixAt(i, m4.multiplyMatrices(b, lok));
    n.setColorAt(i, c);
    return m4;
}
const GULL = new T.Color('#fff');
function tegnFigur(f) {
    const g = f.stor * bland(1, 1.9, jevn(kart.value, 0.3, 1)),
        kv = f.kvetsj,
        hopp = f.hurra > 0 ? Math.abs(Math.sin(f.fase * 1.6)) * 0.45 : 0,
        gaa = Math.sin(f.fase),
        bob = Math.abs(gaa) * 0.07 * f.fart,
        rull = f.rull > 0 ? 1 - f.rull / 0.36 : 0,
        ned = f.ned > 0 ? 1 : 0,
        senk = rull ? -0.6 : 0,
        C = (c) => (f.blink > 0 ? hvit : c);
    base.compose(
        po.set(f.x, f.y + hopp + bob * g + (rull ? 0.55 : 0) + ned * 0.2, f.z),
        qu.setFromEuler(eu.set(rull * 6.28 + f.fart * 0.1 + ned * 1.35, f.r, 0, 'YXZ')),
        sk.set(g * (1 + kv), g * (1 - kv * 0.9), g * (1 + kv))
    );
    tegn('bein', base, -0.14, 0.56 + senk, 0, gaa * 0.85 * f.fart, 0, 0, 1, C(f.bukse));
    tegn('bein', base, 0.14, 0.56 + senk, 0, -gaa * 0.85 * f.fart, 0, 0, 1, C(f.bukse));
    const pust = Math.sin(tid.value * 2.2 + f.id) * 0.012 + senk;
    tegn(
        'kropp',
        base,
        0,
        0.48 + pust,
        0,
        0,
        f.slag >= 0 ? -0.5 + jevn(f.slag, 0.3, 0.6) * 1.1 : 0,
        0,
        1,
        C(f.kjole)
    );
    tegn('hode', base, 0, 1.24 + pust, 0.02, 0, 0, 0, 1, C(f.hud));
    tegn(
        f.hode,
        base,
        0,
        1.24 + pust,
        0.02,
        0,
        0,
        0,
        1,
        C(f.hode === 'lue' ? (f.rike?.farge ?? f.haar) : f.haar)
    );
    if (f.pynt)
        tegn(
            f.pynt,
            base,
            0,
            1.24 + pust + (f.pyntY ?? 0),
            0.02,
            0,
            (f.pyntY ?? 0) * 2,
            0,
            1,
            GULL
        );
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
    if (f.hurra > 0) v = h = -2.8;
    if (f.bor) {
        h = v = -1.25;
        tegn('bor', base, 0, 0.92, 0.42, 0, 0, 0, 0.9, GULL);
    }
    haand.copy(tegn('arm', base, 0.34, 1.15 + senk, 0, h, 0, hz, 1, C(f.kjole)));
    if (f.vaapen && !f.bor) tegn(f.vaapen, haand, 0, -0.46, 0, 0, 0, 0, f.vs, f.vf);
    haand.copy(tegn('arm', base, -0.34, 1.15 + senk, 0, v, 0, vz, 1, C(f.kjole)));
    if (f.skjold && !f.bor) tegn('skjold', haand, 0, -0.42, 0.16, -v, 0, 0, 0.85, f.skjold);
    skygge.setMatrixAt(
        nSk++,
        m4.compose(po.set(f.x, f.y + 0.05, f.z), qu.identity(), sk.setScalar(g))
    );
}

/* ---------- regler: bygg, priser og titler ---------- */
export const BYGG = {
    hus: { n: 'Hus', p: { ved: 5 }, r: 1.9, u: 'Tre folk kan bo her' },
    aker: { n: 'Åker', p: { ved: 3 }, r: 2.3, u: 'Gir mat' },
    smie: { n: 'Smie', p: { ved: 6, stein: 4 }, r: 2, u: 'Lag bedre utstyr' },
    torg: { n: 'Torg', p: { ved: 8, stein: 4 }, r: 2.3, u: 'Selg varer for gull' },
    tarn: { n: 'Vakttårn', p: { ved: 4, stein: 8 }, r: 1.5, u: 'Ser langt inn i skyene' },
};
const TITTEL = ['Bonde', 'Storbonde', 'Baron', 'Konge'],
    KRAV = [
        null,
        [
            ['teiger', 3, 'teiger'],
            ['folk', 4, 'folk'],
        ],
        [
            ['teiger', 6, 'teiger'],
            ['folk', 10, 'folk'],
            ['torg', 1, 'torg'],
        ],
        [['vasaller', 3, 'naboer som følger deg']],
    ],
    RADSETE = [1.9, 3, 3.9, 4.8, 5.6];
const UTSTYR = [
    { n: 'Skjeggøks', p: { ved: 6, stein: 4 }, u: 'Feller et tre på to hugg' },
    { n: 'Sverd', p: { ved: 4, stein: 8 }, u: 'Slår hardt i kamp' },
    { n: 'Skjold', p: { ved: 8, stein: 8 }, u: 'Tåler dobbelt så mye' },
];
const S = {
    i: 'tittel',
    fart: 1,
    fort: false,
    steg: 0,
    dogn: 0.12,
    zoom: 0,
    zMaal: 0,
    bygg: null,
    plukk: 0,
    plukkTid: 0,
    stopp: 0,
    rist: 0,
    utstyr: 0,
    slit: 1,
    laas: 0,
    sekund: 0,
};
let riker = [],
    jeg,
    meg,
    trer = [],
    aktiveTrer = new Set(),
    berger = [],
    rovere = [],
    leire = [],
    vokser = [],
    koe = [];
const snart = (t, f) => koe.push({ t, f });
const tall = (r, k) =>
        k === 'teiger'
            ? r.teiger.size
            : k === 'folk'
              ? r.folk.length
              : k === 'torg'
                ? r.bygg.torg.length
                : r.vasaller.size,
    harRaad = (r, p) => Object.entries(p).every(([k, v]) => r.v[k] >= v),
    betal = (r, p) => {
        for (const k in p) r.v[k] -= p[k];
        if (r === meg) hud();
    },
    prisTekst = (p) =>
        Object.entries(p)
            .map(([k, v]) => `${v} ${k}`)
            .join(', '),
    flaggPris = (r) => 4 + 2 * r.teiger.size;

/* hindringer i et grovt rutenett */
let kol = new Map();
const kk = (x, z) => Math.floor(x / 7) * 1000 + Math.floor(z / 7);
function nyKol(x, z, r) {
    const o = { x, z, r, celler: [] };
    for (let i = Math.floor((x - r - 1) / 7); i <= Math.floor((x + r + 1) / 7); i++)
        for (let j = Math.floor((z - r - 1) / 7); j <= Math.floor((z + r + 1) / 7); j++) {
            const k = i * 1000 + j;
            if (!kol.has(k)) kol.set(k, new Set());
            kol.get(k).add(o);
            o.celler.push(k);
        }
    return o;
}
const fjernKol = (o) => o?.celler.forEach((k) => kol.get(k).delete(o));

/* ---------- ny verden ---------- */
function plasserTre(t) {
    const fall = t.fall > 0 ? Math.min(1, t.fall * t.fall * 1.9) * 1.5 : 0;
    t.flokk.sett(
        t.i,
        t.x,
        t.h - 0.05,
        t.z,
        t.r,
        t.borte > 0 ? 0 : t.s * t.voks,
        undefined,
        fall + Math.sin(t.rist * 40) * t.rist * 0.16,
        t.vei
    );
}
function nyVerden() {
    settFro(4242);
    for (const f of [...Object.values(F), ...SETE]) {
        f.m.count = 0;
        f.fri = [];
    }
    kol = new Map();
    riker = [];
    trer = [];
    berger = [];
    rovere = [];
    leire = [];
    vokser = [];
    koe = [];
    aktiveTrer.clear();
    spor.fill(0);
    Object.assign(S, {
        bygg: null,
        utstyr: 0,
        slit: 1,
        laas: 0,
        steg: -1,
        sekund: 0,
        valgt: false,
        rist: 0,
    });
    for (const t of teiger.values()) {
        Object.assign(t, {
            eier: null,
            sett: 0,
            trer: [],
            berg: [],
            bygg: [],
            spes: null,
            flagg: -1,
            skyer: [],
        });
        malTeig(t);
    }
    const land = [...teiger.values()].filter((t) => t.land),
        start = teiger.get(0),
        hjem = [start];
    const kand = land
        .filter((t) => t.type !== 'fjell' && naboer(t).filter((n) => n.land).length > 4)
        .sort(() => rnd() - 0.5);
    for (const min of [4, 3, 3])
        for (const t of min === 4
            ? kand
            : [
                  ...kand,
                  ...land.filter(
                      (q) => q.type !== 'fjell' && naboer(q).filter((n) => n.land).length > 2
                  ),
              ])
            if (hjem.length < 10 && hjem.every((h) => avstand(h, t) >= min)) hjem.push(t);
    const fri = land
            .filter((t) => !hjem.some((h) => avstand(h, t) < 2) && t.type !== 'fjell')
            .sort((a, b) => avstand(a, start) - avstand(b, start)),
        ta = (n, s, d) => {
            let k = 0;
            for (const t of fri)
                if (
                    !t.spes &&
                    k < n &&
                    avstand(t, start) >= d &&
                    !naboer(t).some((q) => q.spes === s)
                ) {
                    t.spes = s;
                    k++;
                }
        };
    ta(1, 'bygd', 2);
    ta(1, 'ruin', 2);
    ta(1, 'leir', 2);
    ta(4, 'leir', 3);
    ta(3, 'bygd', 3);
    ta(3, 'ruin', 3);
    for (const t of teiger.values()) {
        const er = hjem.includes(t);
        const n = !t.land
            ? 0
            : t.spes
              ? 3
              : er
                ? 7
                : t.type === 'skog'
                  ? 17
                  : t.type === 'fjell'
                    ? 5
                    : 4;
        if (t.type === 'fjell' && t.land)
            for (let i = 0; i < 2; i++) {
                const a = rnd() * 6.3 + i * PI,
                    x = t.x + Math.cos(a) * 4.6,
                    z = t.z + Math.sin(a) * 4.6,
                    s = 0.7 + rnd() * 0.45,
                    k = F.fjell.ny();
                F.fjell.sett(k, x, hoyde(x, z) - 0.6, z, rnd() * 6, s, s * (0.8 + rnd() * 0.5));
                nyKol(x, z, 3.9 * s);
            }
        for (let i = 0, f = 0; i < n && f < 90; f++) {
            const a = rnd() * 6.3,
                r = Math.sqrt(rnd()) * 10.4,
                x = t.x + Math.cos(a) * r,
                z = t.z + Math.sin(a) * r,
                h = hoyde(x, z);
            if (
                h < 0.62 ||
                (er && r < 7.6) ||
                (t.spes && r < 6) ||
                trer.some((q) => Math.hypot(q.x - x, q.z - z) < 1.7) ||
                truffet(x, z, 0.6)
            )
                continue;
            const flokk =
                    rnd() < (t.type === 'fjell' ? 0.95 : fjellhet(x, z) > 0.52 ? 0.75 : 0.18)
                        ? F.gran
                        : F.lauv,
                q = {
                    x,
                    z,
                    h,
                    s: 0.8 + rnd() * 0.45,
                    r: rnd() * 6,
                    hp: 4,
                    rist: 0,
                    fall: 0,
                    borte: 0,
                    voks: 1,
                    vei: 0,
                    hex: t,
                    flokk,
                    i: flokk.ny(),
                    hjelp: new Set(),
                    k: nyKol(x, z, 0.22),
                };
            trer.push(q);
            t.trer.push(q);
            plasserTre(q);
            i++;
        }
        const nb = t.land ? (t.type === 'fjell' ? 5 : er ? 2 : rnd() < 0.35 ? 1 : 0) : 0;
        for (let i = 0, f = 0; i < nb && f < 60; f++) {
            const a = rnd() * 6.3,
                r = (er ? 8.4 : 4) + rnd() * (er ? 1.5 : 5),
                x = t.x + Math.cos(a) * r,
                z = t.z + Math.sin(a) * r,
                h = hoyde(x, z);
            if (h < 0.6 || truffet(x, z, 1)) continue;
            const b = {
                x,
                z,
                h,
                r: rnd() * 6,
                hp: 3,
                rist: 0,
                borte: 0,
                voks: 1,
                hex: t,
                i: F.berg.ny(),
                hjelp: new Set(),
                k: nyKol(x, z, 0.75),
                stein: true,
            };
            berger.push(b);
            t.berg.push(b);
            plasserBerg(b);
            i++;
        }
        if (t.land || hoyde(t.x, t.z) > -1)
            for (let i = 0; i < 5; i++) {
                const a = i * 1.257 + rnd(),
                    r = i ? 6.6 : 0,
                    k = F.sky.ny(),
                    q = {
                        i: k,
                        x: t.x + Math.cos(a) * r,
                        z: t.z + Math.sin(a) * r,
                        y: 3.4 + rnd() * 1.6,
                        s: 4.6 + rnd() * 2.2,
                        r: rnd() * 6,
                    };
                F.sky.sett(k, q.x, q.y, q.z, q.r, q.s, q.s * 0.56);
                t.skyer.push(q);
            }
    }
    for (const t of land) {
        if (t.spes === 'ruin') {
            t.ting = { x: t.x, z: t.z };
            F.ruin.sett(F.ruin.ny(), t.x, hoyde(t.x, t.z), t.z, rnd() * 6);
            t.kiste = F.kiste.ny();
            F.kiste.sett(t.kiste, t.x + 0.6, hoyde(t.x, t.z), t.z + 1.5, 0.4);
            nyKol(t.x, t.z - 0.8, 1.3);
        }
        if (t.spes === 'bygd') {
            t.folk = [];
            t.husene = [];
            for (const [a, r] of [
                [0.6, 3.4],
                [2.7, 3.6],
                [4.6, 3.5],
            ])
                t.husene.push(
                    leggHus(t, t.x + Math.cos(a) * r, t.z + Math.sin(a) * r, -a - PI / 2 + PI)
                );
            for (let i = 0; i < 4; i++)
                t.folk.push(
                    nyFigur({
                        x: t.x + rnd() * 2,
                        z: t.z + rnd() * 2,
                        hode: 'lue',
                        haar: new T.Color('#d9d0b8'),
                        bygd: t,
                    })
                );
        }
        if (t.spes === 'leir') {
            const L = { hex: t, folk: [] };
            leire.push(L);
            L.telt = [
                [-2.4, -1.6],
                [2.2, -2],
            ].map(([a, b]) => {
                const i = F.telt.ny();
                F.telt.sett(i, t.x + a, hoyde(t.x + a, t.z + b), t.z + b, rnd());
                return { i, k: nyKol(t.x + a, t.z + b, 1.3) };
            });
            for (let i = 0; i < 4; i++)
                L.folk.push(
                    nyRover(
                        L,
                        t.x + Math.cos(i * 1.6) * 2.4,
                        t.z + 1 + Math.sin(i * 1.6) * 1.8,
                        i === 0
                    )
                );
        }
    }
    nr = 0;
    jeg = nyFigur({
        jeg: true,
        navn: 'Deg',
        x: 1.4,
        z: 5.2,
        r: 0.2,
        kjole: new T.Color('#d8412f'),
        hud: new T.Color('#f2c5a0'),
        haar: new T.Color('#e8b658'),
        hode: 'fletter',
        vaapen: 'oks',
        hp: 10,
        rull: 0,
        rullPause: 0,
        ned: 0,
        usaarlig: 0,
        kombo: 0,
        komboTid: 0,
    });
    hjem.forEach((t, i) => {
        const r = {
            id: i + 1,
            navn: i ? NAVN[i - 1] : 'Deg',
            farge: new T.Color(RIKEFARGE[i]),
            hex: t,
            teiger: new Set(),
            bygg: { hus: [], aker: [], smie: [], torg: [], tarn: [] },
            folk: [],
            v: { ved: i ? 8 : 0, stein: i ? 4 : 0, mat: i ? 6 : 4, gull: 6 },
            tittel: 0,
            niva: -1,
            herre: null,
            vasaller: new Set(),
            vent: rnd() * 4,
            nyFolk: 3,
            sult: 0,
        };
        riker.push(r);
        r.sjef = i
            ? nyFigur({
                  navn: r.navn,
                  rike: r,
                  sjef: true,
                  x: t.x + 1,
                  z: t.z + 5,
                  kjole: r.farge.clone().lerp(farge.set('#fff'), 0.12),
                  vaapen: 'oks',
              })
            : Object.assign(jeg, { rike: r });
        r.robot = i > 0;
        settTeig(t, r, true);
        settSete(r, 0, true);
    });
    meg = riker[0];
    for (const f of alle()) f.y = hoyde(f.x, f.z);
    oppdag(start, 1);
    hud();
}
const truffet = (x, z, r) => {
    const s = kol.get(kk(x, z));
    if (s) for (const o of s) if (Math.hypot(o.x - x, o.z - z) < o.r + r) return true;
    return false;
};
function plasserBerg(b) {
    F.berg.sett(
        b.i,
        b.x + Math.sin(b.rist * 60) * b.rist * 0.2,
        b.h,
        b.z,
        b.r,
        b.borte > 0 ? 0 : 1.05 * b.voks
    );
}
const alle = () => {
    const l = [jeg];
    for (const r of riker) {
        if (r.robot || S.demo) if (r.sjef !== jeg) l.push(r.sjef);
        for (const f of r.folk) l.push(f);
    }
    for (const t of teiger.values()) if (t.folk) l.push(...t.folk);
    return l.concat(rovere);
};
function oppdag(t, ring = 1) {
    let ny = 0;
    for (const n of teiger.values())
        if (!n.sett && avstand(n, t) <= ring) {
            n.sett = 1;
            malTeig(n);
            ny++;
            for (const q of n.skyer) vokser.push({ sky: q, t: -rnd() * 0.4 });
            if (n.spes && S.i === 'spill' && !S.demo)
                snart(0.7, () =>
                    banner(
                        {
                            ruin: 'Du fant en ruin',
                            leir: 'Du fant en røverleir',
                            bygd: 'Du fant en bygd',
                        }[n.spes],
                        {
                            ruin: 'Kanskje ligger det noe igjen der.',
                            leir: 'Slå røverne, så er teigen din.',
                            bygd: 'Del maten din, så vil de høre til hos deg.',
                        }[n.spes]
                    )
                );
        }
    if (ny && S.i === 'spill') {
        lyd('sving', 0.8);
        lyd('plukk', 0.5, 5);
        S.funnet = (S.funnet ?? 0) + ny;
    }
}
const erSett = (o) => S.demo || hex(o.x, o.z)?.sett;

/* ---------- land, seter og hus ---------- */
function settTeig(t, r, stille) {
    const for_ = t.eier;
    if (for_) for_.teiger.delete(t);
    t.eier = r;
    r.teiger.add(t);
    malTeig(t);
    if (for_) for (const q of for_.teiger) malTeig(q);
    if (t !== r.hex) {
        if (t.flagg < 0) t.flagg = F.flagg.ny();
        const x = (t.fx = t.x),
            z = (t.fz = t.z),
            h = Math.max(0.1, hoyde(x, z));
        F.flagg.farge(t.flagg, r.farge);
        vokser.push({ flokk: F.flagg, i: t.flagg, x, y: h, z, r: 0.3, s: 1.15, t: 0 });
        if (!stille) {
            for (let i = 0; i < 8; i++)
                puff(x + Math.cos(i) * 0.7, h + 0.2, z + Math.sin(i) * 0.7, 0.25, 0.5, 0.8);
            lyd('dunk', lytt(t) * 0.7);
        }
    }
    if (r === meg && !S.demo) {
        S.ring = { t: 0, hex: t };
        oppdag(t, 1);
    }
}
function fjernTre(t) {
    t.flokk.fjern(t.i);
    if (t.st >= 0) F.stubbe.fjern(t.st);
    fjernKol(t.k);
    t.borte = 1e9;
    t.dod = true;
    aktiveTrer.delete(t);
    t.hex.trer = t.hex.trer.filter((q) => q !== t);
}
function rydd(x, z, r) {
    const h = hex(x, z);
    for (const n of h ? [h, ...naboer(h)] : []) {
        for (const t of [...n.trer])
            if (Math.hypot(t.x - x, t.z - z) < r + 0.6) {
                fjernTre(t);
                puff(t.x, t.h + 0.8, t.z, 0.4, 0.4, 0.8);
            }
        for (const b of [...n.berg])
            if (Math.hypot(b.x - x, b.z - z) < r + 0.7) {
                F.berg.fjern(b.i);
                fjernKol(b.k);
                b.borte = 1e9;
                b.dod = true;
                n.berg = n.berg.filter((q) => q !== b);
            }
    }
}
function settSete(r, n, stille) {
    if (r.niva === n) return;
    if (r.sete >= 0) SETE[r.niva].fjern(r.sete);
    fjernKol(r.k);
    const f = SETE[n],
        t = r.hex;
    r.niva = n;
    r.sete = f.ny();
    f.farge(r.sete, r.farge);
    r.k = nyKol(t.x, t.z, RADSETE[n]);
    const s = n === 4 ? 0.84 : 1,
        y = hoyde(t.x, t.z);
    vokser.push({ flokk: f, i: r.sete, x: t.x, y, z: t.z, r: 0, s, t: 0, lang: true });
    if (!stille)
        for (let i = 0; i < 22; i++)
            puff(
                t.x + Math.cos(i) * RADSETE[n],
                y + 0.4 + rnd() * 2,
                t.z + Math.sin(i) * RADSETE[n],
                0.7,
                0.8,
                1.5
            );
}
function leggHus(t, x, z, r, rike) {
    const i = F.hus.ny(),
        b = { type: 'hus', x, z, r, i, rike, hex: t, k: nyKol(x, z, 1.55) };
    F.hus.farge(i, rike ? rike.farge : farge.set('#d9cfae'));
    F.hus.sett(i, x, hoyde(x, z), z, r);
    t.bygg.push(b);
    return b;
}
function kanBygge(r, type, x, z) {
    const t = hex(x, z),
        d = BYGG[type];
    if (!t || t.eier !== r) return 'Ikke din teig';
    if (hoyde(x, z) < 0.6) return 'For vått';
    if (Math.hypot(x - r.hex.x, z - r.hex.z) < 6 + d.r) return 'For nær gården';
    if (t.flagg >= 0 && t !== r.hex && Math.hypot(x - t.fx, z - t.fz) < d.r + 0.5)
        return 'Flagget står i veien';
    for (const n of [t, ...naboer(t)])
        for (const b of n.bygg)
            if (Math.hypot(b.x - x, b.z - z) < d.r + BYGG[b.type].r - 0.1) return 'Ikke plass';
    const s = kol.get(kk(x, z));
    if (s)
        for (const o of s)
            if (o.r > 2 && Math.hypot(o.x - x, o.z - z) < o.r + d.r - 0.4) return 'Ikke plass';
    return null;
}
function bygg(r, type, x, z, rot) {
    const t = hex(x, z);
    betal(r, BYGG[type].p);
    rydd(x, z, BYGG[type].r);
    const f = F[type],
        y = hoyde(x, z),
        b = {
            type,
            x,
            z,
            r: rot,
            rike: r,
            hex: t,
            i: f.ny(),
            vekst: 0,
            k:
                type === 'aker'
                    ? null
                    : nyKol(x, z, { hus: 1.55, smie: 1.6, torg: 1.9, tarn: 1.25 }[type]),
        };
    f.farge(b.i, r.farge);
    r.bygg[type].push(b);
    t.bygg.push(b);
    vokser.push({ flokk: f, i: b.i, x, y, z, r: rot, s: 1, t: 0 });
    if (type === 'aker') {
        b.korn = F.korn.ny();
        F.korn.farge(b.korn, farge.set('#8fbf4a'));
        F.korn.sett(b.korn, x, y, z, rot, 1, 0.05);
    }
    for (let i = 0; i < 12; i++)
        puff(
            x + Math.cos(i * 0.52) * BYGG[type].r,
            y + 0.3,
            z + Math.sin(i * 0.52) * BYGG[type].r,
            0.4,
            0.5,
            0.9
        );
    lyd('dunk', lytt(b) * 0.8);
    lyd('hugg', lytt(b));
    if (r === meg) {
        S.rist = Math.max(S.rist, 0.35);
        if (type === 'hus') r.nyFolk = 1.2;
        if (type === 'tarn') oppdag(t, 3);
        hud();
    }
    return b;
}
function sverg(r, h) {
    if (r.herre) r.herre.vasaller.delete(r);
    r.herre = h;
    h.vasaller.add(r);
    for (const v of r.vasaller) {
        v.herre = h;
        h.vasaller.add(v);
    }
    r.vasaller.clear();
    for (const q of [r, h, ...h.vasaller]) for (const t of q.teiger) malTeig(t);
    r.sjef.hurra = 2;
}
function sjekkTittel(r) {
    const n = r.tittel + 1;
    if (n < 4 && !(r === meg && S.laas > 0) && KRAV[n].every(([k, v]) => tall(r, k) >= v))
        nyTittel(r, n);
    const niva = r.tittel === 0 ? 0 : r.tittel === 1 ? (r.folk.length >= 7 ? 2 : 1) : r.tittel + 1;
    if (niva > r.niva) settSete(r, niva);
}
function nyTittel(r, n) {
    r.tittel = n;
    const f = r.sjef;
    f.kappe = r.farge;
    if (n === 2) f.pynt = 'pannebaand';
    if (n === 3) f.pynt = 'krone';
    for (const t of r.teiger) malTeig(t);
    if (r !== meg || S.demo) return;
    for (const q of r.folk) q.hurra = 3 + rnd() * 2;
    f.hurra = 1.6;
    lyd('seier');
    lyd('lur', 0.6);
    S.glimt = 4.5;
    if (n < 3)
        banner(
            `Du er ${['', 'storbonde', 'baron'][n]}!`,
            [
                '',
                'Hytta ble til en gård. Folk snakker om deg.',
                'Naboene kan velge å følge deg nå.',
            ][n]
        );
    else {
        S.laas = 99;
        $('banner').hidden = true;
        bTid = 0;
        $('kroning').hidden = false;
        $('kongeK').focus();
    }
    for (let i = 0; i < 60; i++)
        snart(rnd() * 1.5, () =>
            bit(
                f.x + (rnd() - 0.5) * 9,
                f.y + 5 + rnd() * 3,
                f.z + (rnd() - 0.5) * 7,
                (rnd() - 0.5) * 2,
                0,
                (rnd() - 0.5) * 2,
                2.6,
                0.15,
                velg(['#ffd23f', '#ffffff', '#' + r.farge.getHexString()]),
                { g: 2.2, glod: true }
            )
        );
    oppdaterMaal(true);
}

/* ---------- folk ---------- */
function gaaTil(f, x, z, fart, dt, naer = 0.4) {
    const dx = x - f.x,
        dz = z - f.z,
        d = Math.hypot(dx, dz);
    if (d < naer) {
        f.fart = Math.max(0, f.fart - dt * 8);
        return true;
    }
    const s = Math.min(fart * dt, d) * (hoyde(f.x, f.z) < -0.1 ? 0.7 : 1);
    f.ny = Math.atan2(dx, dz);
    f.x += (dx / d) * s;
    f.z += (dz / d) * s;
    f.fart = Math.min(1, f.fart + dt * 6);
    f.fase += dt * fart * 2.6;
    traakk(f.x, f.z, dt * 0.055);
    return false;
}
const slaa = (f, t = 0.5) => {
    if (f.slag < 0) {
        f.slag = 0;
        f.slagTid = t;
        f.truffet = false;
    }
};
function finnTre(r, f) {
    let b = null,
        bd = 1e9;
    for (const t of r.teiger)
        for (const q of t.trer) {
            if (q.borte > 0 || q.fall > 0) continue;
            const d = Math.hypot(q.x - f.x, q.z - f.z) + ((q.x * 7 + f.id * 3.7) % 9);
            if (d < bd) {
                bd = d;
                b = q;
            }
        }
    return b;
}
function finnBerg(r) {
    const l = [];
    for (const t of r.teiger) for (const b of t.berg) if (b.borte <= 0) l.push(b);
    return l.length ? velg(l) : null;
}
function velgJobb(f) {
    const r = f.rike,
        moden = r.bygg.aker.find((b) => b.vekst >= 1 && !b.tatt);
    if (moden && (r.v.mat < r.folk.length * 2 + 6 || rnd() < 0.4)) {
        moden.tatt = true;
        f.jobb = { t: 'aker', o: moden, x: moden.x, z: moden.z, n: 1.2, tid: 2.4 };
        return;
    }
    const k = rnd();
    if (k < 0.5) {
        const t = finnTre(r, f);
        if (t) {
            f.jobb = { t: 'tre', o: t, x: t.x, z: t.z, n: 1.15, tid: 3.4 };
            return;
        }
    }
    if (k < 0.78) {
        const b = finnBerg(r);
        if (b) {
            f.jobb = { t: 'berg', o: b, x: b.x, z: b.z, n: 1.3, tid: 3 };
            return;
        }
    }
    if (k < 0.92 && r.bygg.torg.length) {
        const b = velg(r.bygg.torg),
            a = rnd() * 6;
        f.jobb = {
            t: 'torg',
            o: b,
            x: b.x + Math.cos(a) * 2.6,
            z: b.z + Math.sin(a) * 2.6,
            n: 0.5,
            tid: 5,
        };
        return;
    }
    const h = velg([...r.bygg.hus, { x: r.hex.x, z: r.hex.z + 5 }]);
    f.jobb = {
        t: 'prat',
        o: h,
        x: h.x + (rnd() - 0.5) * 5,
        z: h.z + 2.6 + rnd(),
        n: 0.5,
        tid: 1.5 + rnd() * 2.5,
    };
}
function styrFolk(f, dt) {
    f.vent -= dt;
    if (f.hurra > 0) {
        f.hurra -= dt;
        f.fase += dt * 5;
        f.fart = 0;
        return;
    }
    if (f.bygd) {
        if (!f.jobb || f.vent < -4) {
            f.jobb = { x: f.bygd.x + (rnd() - 0.5) * 6, z: f.bygd.z + (rnd() - 0.5) * 6 };
            f.vent = rnd() * 3;
        }
        gaaTil(f, f.jobb.x, f.jobb.z, 1.5, dt);
        return;
    }
    if (!f.jobb) {
        velgJobb(f);
        f.vent = 0;
    }
    const j = f.jobb,
        r = f.rike;
    if (j.hjem) {
        const t = r.hex;
        if (
            gaaTil(
                f,
                t.x + Math.sin(f.id) * 1.2,
                t.z + RADSETE[r.niva] + 0.7,
                2.7 * f.lett,
                dt,
                1.1
            )
        ) {
            r.v[j.hjem] += j.m;
            f.bor = false;
            f.jobb = null;
            if (r === meg) {
                flyt({ ...f, y: f.y }, `+${j.m} ${j.hjem}`, 'liten');
                hud(j.hjem);
            }
        }
        return;
    }
    if (
        j.t === 'aker'
            ? j.o.vekst < 1
            : j.t !== 'torg' && j.t !== 'prat' && (j.o.borte > 0 || j.o.fall > 0)
    ) {
        if (j.t === 'aker') j.o.tatt = false;
        f.jobb = null;
        return;
    }
    if (!gaaTil(f, j.x, j.z, 2.9 * f.lett, dt, j.n)) {
        j.s = (j.s ?? 0) + dt;
        if (j.s > 26) {
            if (j.t === 'aker') j.o.tatt = false;
            f.jobb = null;
        }
        return;
    }
    f.ny = Math.atan2(j.o.x - f.x, j.o.z - f.z);
    j.g = (j.g ?? 0) + dt;
    if (j.t !== 'prat' && j.t !== 'torg' && f.slag < 0) {
        slaa(f, 0.8);
        if (j.t === 'tre') {
            j.o.rist = 0.2;
            aktiveTrer.add(j.o);
            if (lytt(j.o) > 0.2) lyd('hugg', lytt(j.o) * 0.25);
        }
    }
    if (j.g > j.tid) {
        if (j.t === 'tre') {
            j.o.hp = 0;
            fellTre(j.o, f);
            f.jobb = { hjem: 'ved', m: 2 };
            f.bor = true;
        } else if (j.t === 'berg') {
            f.jobb = { hjem: 'stein', m: 1 };
            f.bor = true;
        } else if (j.t === 'aker') {
            hoest(j.o);
            f.jobb = { hjem: 'mat', m: 5 };
            f.bor = true;
        } else {
            if (j.t === 'torg') {
                r.v.gull += 1;
                if (r === meg) hud('gull');
            }
            f.jobb = null;
        }
    }
}
function hoest(b) {
    b.vekst = 0;
    b.tatt = false;
    F.korn.sett(b.korn, b.x, hoyde(b.x, b.z), b.z, b.r, 1, 0.05);
    sprut(b.x, hoyde(b.x, b.z) + 0.6, b.z, 12, ['#f3cf52', '#e0b23a'], 2.6);
}
function fellTre(t, f) {
    if (t.fall > 0 || t.borte > 0) return;
    t.fall = 0.001;
    t.vei = Math.atan2(t.x - f.x, t.z - f.z);
    aktiveTrer.add(t);
}
function nyFolk(r) {
    const h = r.bygg.hus[r.bygg.hus.length - 1],
        a = rnd() * 6.3;
    r.folk.push(
        nyFigur({
            rike: r,
            hode: 'lue',
            vaapen: 'oks',
            vs: 0.7,
            x: h.x + Math.cos(a) * 9,
            z: h.z + Math.sin(a) * 9,
            jobb: { t: 'prat', o: h, x: h.x + 0.5, z: h.z + 2.4, n: 0.5, tid: 1.5 },
        })
    );
    const f = r.folk[r.folk.length - 1];
    f.y = hoyde(f.x, f.z);
    if (r === meg && !S.demo) {
        f.vink = 3;
        flyt({ ...h, y: 2.4 }, 'Nye folk flytter inn', 'bra');
        lyd('plukk', 0.7, 3);
        hud();
    }
}
function rikeSekund(r) {
    // én gang i sekundet: folk spiser, betaler skatt, flytter inn eller drar
    const n = r.folk.length;
    r.v.mat -= n / 34;
    r.v.gull += n / 28 + r.vasaller.size / 9;
    if (r.v.mat < 0) {
        r.v.mat = 0;
        if (++r.sult > 18) {
            r.sult = 0;
            const f = r.folk.pop();
            if (f && r === meg) {
                flyt(f, 'Folk drar. De mangler mat', 'vondt');
                lyd('varsel', 0.5);
            }
        }
    } else r.sult = 0;
    if (n < Math.min(12, r.bygg.hus.length * 3) && r.v.mat > 2 && (r.nyFolk -= 1) <= 0) {
        r.nyFolk = 5;
        nyFolk(r);
    }
    for (const b of r.bygg.aker)
        if (b.vekst < 1) {
            b.vekst = Math.min(1, b.vekst + 1 / 24);
            const v = b.vekst;
            F.korn.sett(b.korn, b.x, hoyde(b.x, b.z), b.z, b.r, 1, 0.08 + v * 1.05);
            F.korn.farge(
                b.korn,
                farge.set('#86b844').lerp(new T.Color('#ffce4a'), jevn(v, 0.55, 1))
            );
        }
    sjekkTittel(r);
}
/* Naborikene tenker selv, etter de samme prisene og kravene */
function planlegg(r) {
    const n = r.folk.length,
        h = r.bygg.hus.length,
        a = r.bygg.aker.length,
        t = r.teiger.size;
    let type =
        a * 3.4 < n + 2.5
            ? 'aker'
            : h * 3 - n < 2 && h < 7
              ? 'hus'
              : t >= 2 && !r.bygg.smie.length
                ? 'smie'
                : t >= 3 && !r.bygg.torg.length
                  ? 'torg'
                  : t >= 5 && !r.bygg.tarn.length
                    ? 'tarn'
                    : null;
    if (r.v.gull >= flaggPris(r) && t < 12) {
        const l = [];
        for (const q of r.teiger)
            for (const m of naboer(q))
                if (
                    !m.eier &&
                    m.land &&
                    (m.spes !== 'leir' || (S.demo && r.tittel > 0)) &&
                    !(S.i === 'spill' && !S.demo && avstand(m, meg.hex) < 2)
                )
                    l.push(m);
        if (l.length) {
            const m = l.sort((p, q) => avstand(p, r.hex) + rnd() - avstand(q, r.hex) - rnd())[0];
            r.plan = { flagg: m, x: m.x + 1.2, z: m.z + 1.4 };
            return;
        }
    }
    if (!type || !harRaad(r, BYGG[type].p)) return;
    let b = null,
        bd = 1e9;
    const nabo = [...r.bygg.hus, ...r.bygg.aker];
    for (let i = 0; i < 26; i++) {
        const q = velg([...r.teiger]),
            v = rnd() * 6.3,
            d = Math.sqrt(rnd()) * 10,
            x = q.x + Math.cos(v) * d,
            z = q.z + Math.sin(v) * d;
        if (kanBygge(r, type, x, z)) continue;
        const s =
            Math.min(14, ...nabo.map((o) => Math.hypot(o.x - x, o.z - z))) +
            Math.hypot(x - r.hex.x, z - r.hex.z) * 0.25 +
            rnd() * 3 -
            stiverdi(x, z) * 2 +
            (type === 'aker' ? 0 : 0);
        if (s < bd) {
            bd = s;
            b = { type, x, z };
        }
    }
    if (b) r.plan = { ...b, r: Math.atan2(r.hex.x - b.x, r.hex.z - b.z) };
}
function styrSjef(f, dt) {
    const r = f.rike;
    if (f.hurra > 0) {
        f.hurra -= dt;
        f.fase += dt * 5;
        f.fart = 0;
        return;
    }
    if ((r.vent -= dt) < 0 && !r.plan) {
        r.vent = (2.5 + rnd() * 2.5) * (S.demo || S.i === 'tittel' ? 1 : 3.2);
        planlegg(r);
        if (r.plan) {
            f.jobb = null;
            f.bor = false;
        }
    }
    const p = r.plan;
    if (!p) return styrFolk(f, dt);
    p.s = (p.s ?? 0) + dt;
    if (
        gaaTil(f, p.x, p.z + (p.flagg ? 0 : 0.1), 3.4, dt, p.flagg ? 1.4 : BYGG[p.type].r + 0.7) ||
        p.s > 22
    ) {
        slaa(f);
        if (p.flagg) {
            if (!p.flagg.eier && r.v.gull >= flaggPris(r)) {
                r.v.gull -= flaggPris(r);
                overta(p.flagg, r);
            }
        } else if (harRaad(r, BYGG[p.type].p) && !kanBygge(r, p.type, p.x, p.z))
            bygg(r, p.type, p.x, p.z, p.r);
        r.plan = null;
    }
}
function overta(t, r) {
    if (t.spes === 'bygd') {
        for (const f of t.folk) {
            delete f.bygd;
            f.rike = r;
            f.jobb = null;
            f.hurra = 1.5 + rnd();
            if (r.folk.length < 14) r.folk.push(f);
        }
        t.folk = null;
        for (const b of t.husene) {
            b.rike = r;
            F.hus.farge(b.i, r.farge);
            r.bygg.hus.push(b);
        }
    }
    if (t.spes === 'leir') {
        const L = leire.find((l) => l.hex === t);
        if (L) {
            rovere = rovere.filter((q) => q.leir !== L);
            L.telt.forEach((q) => {
                F.telt.fjern(q.i);
                fjernKol(q.k);
            });
            leire = leire.filter((l) => l !== L);
        }
    }
    if (t.spes === 'ruin' && t.kiste >= 0 && r !== meg) {
        F.kiste.fjern(t.kiste);
        t.kiste = -1;
        r.v.gull += 8;
    }
    if (t.spes !== 'ruin' || t.kiste < 0) t.spes = null;
    settTeig(t, r);
}
function politikk() {
    for (const r of riker) {
        if (r.robot === false && !S.demo) continue;
        if (r.herre || r.tittel < 1 || rnd() < 0.55) continue;
        let b = null;
        for (const h of riker)
            if (
                h !== r &&
                !h.herre &&
                h.tittel >= 2 &&
                h.teiger.size + h.folk.length > r.teiger.size + r.folk.length &&
                [...r.teiger].some((t) =>
                    naboer(t).some((n) => n.eier && (n.eier === h || n.eier.herre === h))
                ) &&
                (!b || h.teiger.size > b.teiger.size)
            )
                b = h;
        if (b && !(b === meg && !S.demo)) sverg(r, b);
    }
}

/* ---------- kamp ---------- */
function nyRover(L, x, z, sjef) {
    const d = nyFigur({
        x,
        z,
        leir: L,
        hx: x,
        hz: z,
        hode: 'hette',
        kjole: new T.Color(sjef ? '#5a2f3a' : '#5a4a42'),
        vaapen: sjef ? 'oks' : 'kolle',
        vs: sjef ? 1.2 : 1,
        stor: sjef ? 1.5 : 1,
        konge: sjef,
        vent: 1 + rnd() * 1.5,
        varsel: 0,
        skjold: sjef ? new T.Color('#7a2f2a') : null,
    });
    d.maks = d.hp = sjef ? 22 : 6;
    rovere.push(d);
    return d;
}
const lytt = (o) =>
    S.fort
        ? 0
        : klem(1.15 - Math.hypot(o.x - jeg.x, o.z - jeg.z) / 19, 0, 1) * (1 - kart.value * 0.7);
function styrRover(d, dt) {
    d.vent -= dt;
    d.y = bland(d.y, hoyde(d.x, d.z), 0.3);
    if (d.varsel > 0) {
        d.varsel -= dt;
        d.slag = 0.3 * jevn(1 - d.varsel / d.varselTid, 0, 0.7);
        if (d.varsel <= 0) {
            d.slag = 0.36;
            d.slagTid = 0.5;
            lyd(d.konge ? 'dunk' : 'sving', 0.9);
            if (d.konge) {
                S.rist = Math.max(S.rist, 0.5);
                sprut(d.vx, d.y + 0.2, d.vz, 18, ['#6b5236', '#8a8f98', '#7fa23c'], 5);
            }
            if (Math.hypot(jeg.x - d.vx, jeg.z - d.vz) < d.vr + 0.2) skadMeg(d.konge ? 4 : 2, d);
        }
        return;
    }
    if (d.slag >= 0) return;
    const q = Math.hypot(jeg.x - d.x, jeg.z - d.z),
        hjemme = Math.hypot(d.x - d.hx, d.z - d.hz);
    if (jeg.ned > 0 || q > 11 || hjemme > 15 || S.demo) {
        gaaTil(d, d.hx, d.hz, 2, dt, 0.5);
        return;
    }
    const rekke = d.konge ? 2.3 : 1.6;
    if (gaaTil(d, jeg.x, jeg.z, d.konge ? 2.4 : 2.9, dt, rekke) && d.vent <= 0) {
        d.varselTid = d.varsel = d.konge ? 0.9 : 0.62;
        d.vr = d.konge ? 2.2 : 1.15;
        const a = Math.atan2(jeg.x - d.x, jeg.z - d.z);
        d.ny = a;
        d.vx = d.x + Math.sin(a) * rekke * 0.8;
        d.vz = d.z + Math.cos(a) * rekke * 0.8;
        d.vent = 1.8 + rnd() * 1.4;
    }
}
function skadMeg(n, d) {
    if (jeg.rull > 0 || jeg.usaarlig > 0 || jeg.ned > 0) {
        if (jeg.rull > 0) flyt(jeg, 'Unna!', 'bra');
        return;
    }
    if (S.utstyr > 2) n = Math.ceil(n / 2);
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
        jeg.ned = 2.4;
        flyt(jeg, 'Du reiser deg hjemme', 'info');
    }
    hud();
}
function skadRover(d, n) {
    d.hp -= n;
    d.blink = 0.09;
    d.kvetsj = 0.22;
    const a = Math.atan2(d.x - jeg.x, d.z - jeg.z),
        k = 5.5 / (d.konge ? 3 : 1);
    d.kx += Math.sin(a) * k;
    d.kz += Math.cos(a) * k;
    lyd('treff');
    sprut(d.x, d.y + 1, d.z, 9, ['#ffffff', '#ffd27a', '#b0533f'], 3.4);
    if (d.hp > 0) return;
    rovere = rovere.filter((q) => q !== d);
    sprut(d.x, d.y + 1, d.z, 22, ['#fff', '#ffd23f', '#5a4a42'], 5);
    for (let i = 0; i < 6; i++) puff(d.x, d.y + rnd() * 1.5, d.z, 0.4, 1.2, 1.2);
    slipp('gull', d.x, d.z, d.konge ? 8 : 2);
    const L = d.leir;
    L.folk = L.folk.filter((q) => q !== d);
    if (!L.folk.length) {
        S.stopp = ROLIG ? 0 : 0.16;
        S.rist = 0.8;
        snart(0.8, () => {
            overta(L.hex, meg);
            lyd('seier');
            banner('Leiren er din', 'Røverne er borte, og teigen hører til deg.');
        });
    }
}

/* ---------- treff, plukking og bruk ---------- */
const VARE = {
    ved: ['#ecd9ae', '#b98450'],
    stein: ['#c4c7ce', '#8a8d95'],
    mat: ['#f3cf52', '#e0913b'],
    gull: ['#ffd23f', '#ffe88a'],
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
function faa(v, n = 1) {
    meg.v[v] += n;
    S.plukk = S.plukkTid > 0 ? S.plukk + 1 : 0;
    S.plukkTid = 0.9;
    lyd('plukk', 0.9, S.plukk);
    jeg.kvetsj = -0.08;
    hud(v);
}
function treffTre(t) {
    const sk = S.utstyr > 0 && S.slit > 0 ? 2 : 1;
    t.hp -= sk;
    t.rist = 0.32;
    aktiveTrer.add(t);
    t.mitt = true;
    lyd('hugg');
    const a = Math.atan2(t.x - jeg.x, t.z - jeg.z);
    sprut(
        t.x - Math.sin(a) * 0.3,
        t.h + 0.9,
        t.z - Math.cos(a) * 0.3,
        8,
        ['#f0d9a8', '#ece8df', '#d9b878'],
        2.6
    );
    for (let i = 0; i < 7; i++)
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
    if (t.hp <= 0) fellTre(t, jeg);
}
function treffBerg(b) {
    b.hp -= S.utstyr > 0 ? 1.5 : 1;
    b.rist = 0.3;
    b.ny = 1;
    lyd('stein');
    sprut(b.x, b.h + 0.6, b.z, 10, ['#c4c7ce', '#8a8d95', '#ffffff'], 3);
    slipp('stein', b.x, b.z, 1);
    if (b.hp <= 0) {
        b.borte = 40;
        fjernKol(b.k);
        for (let i = 0; i < 3; i++) puff(b.x, b.h + 0.3, b.z, 0.3, 0.5, 0.7);
    }
    plasserBerg(b);
}
function mittTreff() {
    const fx = Math.sin(jeg.r),
        fz = Math.cos(jeg.r),
        siste = jeg.kombo === 3,
        n = (S.utstyr > 1 ? 3 : 1) + (siste ? 1 : 0);
    let traff = false;
    const foran = (o, r) => {
        const dx = o.x - jeg.x,
            dz = o.z - jeg.z,
            d = Math.hypot(dx, dz);
        return d < r && (siste || d < 0.8 || (dx * fx + dz * fz) / d > 0.25);
    };
    for (const d of [...rovere])
        if (foran(d, 1.6 + 0.6 * d.stor)) {
            traff = true;
            flyt(d, String(n), siste ? 'stort' : 'tall');
            skadRover(d, n);
        }
    if (!traff) {
        const o = naermest([...rundtMeg('trer'), ...rundtMeg('berg')]);
        if (o && foran(o, 2.2)) {
            traff = true;
            o.stein ? treffBerg(o) : treffTre(o);
            if (S.utstyr) S.slit = Math.max(0, S.slit - 0.012);
            hud();
        }
    }
    if (traff) {
        S.stopp = ROLIG ? 0 : siste ? 0.09 : 0.055;
        S.rist = Math.max(S.rist, siste ? 0.42 : 0.24);
    }
}
const rundtMeg = (k) => {
        const t = hex(jeg.x, jeg.z);
        return t ? [t, ...naboer(t)].flatMap((q) => q[k]) : [];
    },
    naermest = (l) => {
        let b = null,
            bd = 1e9;
        for (const o of l) {
            if (o.borte > 0 || o.fall > 0) continue;
            const d = Math.hypot(o.x - jeg.x, o.z - jeg.z);
            if (d < bd) {
                bd = d;
                b = o;
            }
        }
        return b;
    };
const gaveV = () => 10 + 5 * meg.vasaller.size,
    gaveG = () => 5 + 5 * meg.vasaller.size,
    grenser = (t) => naboer(t).some((n) => n.eier === meg);
function handling() {
    const n = (p, r) => Math.hypot(jeg.x - p.x, jeg.z - p.z) < r,
        t = hex(jeg.x, jeg.z),
        v = meg.v;
    if (S.bygg) {
        const feil = !harRaad(meg, BYGG[S.bygg].p)
            ? `Du trenger ${prisTekst(BYGG[S.bygg].p)}`
            : kanBygge(meg, S.bygg, S.gx, S.gz);
        return {
            t: `Sett ned ${BYGG[S.bygg].n.toLowerCase()}`,
            p: feil ?? prisTekst(BYGG[S.bygg].p),
            ok: !feil,
            f: () => {
                bygg(meg, S.bygg, S.gx, S.gz, S.gr);
                velgBygg(harRaad(meg, BYGG[S.bygg].p) && S.steg > 3 ? S.bygg : null);
            },
        };
    }
    for (const b of meg.bygg.smie)
        if (n(b, 3.1)) {
            const u = UTSTYR[S.utstyr];
            if (S.utstyr && S.slit < 0.7)
                return {
                    t: 'Slip øksa',
                    p: '2 stein',
                    ok: v.stein >= 2,
                    f: () => {
                        v.stein -= 2;
                        S.slit = 1;
                        lyd('smi');
                        hud('stein');
                    },
                };
            if (u)
                return {
                    t: `Smi ${u.n.toLowerCase()}`,
                    p: `${prisTekst(u.p)}. ${u.u}`,
                    ok: harRaad(meg, u.p),
                    f: () => smi(b, u),
                };
        }
    for (const b of meg.bygg.aker)
        if (b.vekst >= 1 && n(b, 2.9))
            return {
                t: 'Høst kornet',
                p: '5 mat',
                ok: true,
                f: () => {
                    hoest(b);
                    slaa(jeg, 0.4);
                    jeg.truffet = true;
                    slipp('mat', b.x, b.z, 5);
                },
            };
    if (t?.spes === 'ruin' && t.kiste >= 0 && n(t, 4))
        return {
            t: 'Åpne kista',
            p: 'Hvem la den her?',
            ok: true,
            f: () => {
                F.kiste.fjern(t.kiste);
                t.kiste = -1;
                t.spes = null;
                lyd('seier', 0.5);
                slipp('gull', t.x + 0.6, t.z + 1.5, 12);
            },
        };
    if (t?.spes === 'bygd' && n(t, 7))
        return {
            t: 'Del mat med bygda',
            p: '8 mat, så hører de til hos deg',
            ok: v.mat >= 8,
            f: () => {
                v.mat -= 8;
                hud('mat');
                overta(t, meg);
                lyd('seier', 0.7);
                banner('Bygda følger deg', 'Folk går dit de får det bra.');
            },
        };
    for (const r of riker)
        if (r !== meg && (n(r.sjef, 2.6) || n(r.hex, RADSETE[r.niva] + 3)) && r.herre !== meg)
            return meg.tittel < 2
                ? {
                      t: `Hils på ${r.navn}`,
                      p: `${TITTEL[r.tittel]} med ${r.teiger.size} teiger`,
                      ok: true,
                      f: () => {
                          vink();
                          r.sjef.vink = 2;
                      },
                  }
                : r.teiger.size > meg.teiger.size
                  ? {
                        t: `Hils på ${r.navn}`,
                        p: `${r.navn} har mer land enn deg`,
                        ok: true,
                        f: () => {
                            vink();
                            r.sjef.vink = 2;
                        },
                    }
                  : {
                        t: `Gi ${r.navn} en gave`,
                        p: `${gaveV()} ved og ${gaveG()} gull, så følger de deg`,
                        ok: v.ved >= gaveV() && v.gull >= gaveG(),
                        f: () => {
                            v.ved -= gaveV();
                            v.gull -= gaveG();
                            hud();
                            sverg(r, meg);
                            r.sjef.vink = 2;
                            lyd('seier', 0.7);
                            banner(
                                `${r.navn} følger deg`,
                                'Landet er fortsatt deres, men dere står sammen.'
                            );
                            sjekkTittel(meg);
                            oppdaterMaal();
                        },
                    };
    for (const b of meg.bygg.torg)
        if (n(b, 3.4))
            return {
                t: 'Selg 5 ved',
                p: '4 gull',
                ok: v.ved >= 5,
                f: () => {
                    v.ved -= 5;
                    hud('ved');
                    slipp('gull', b.x, b.z, 4);
                },
            };
    if (t && t.land && t.eier !== meg && t.spes !== 'leir' && grenser(t)) {
        if (!t.eier)
            return {
                t: 'Sett flagget ditt her',
                p: `${flaggPris(meg)} gull`,
                ok: v.gull >= flaggPris(meg),
                f: () => {
                    v.gull -= flaggPris(meg);
                    hud('gull');
                    overta(t, meg);
                    lyd('lur', 0.5);
                },
            };
        if (t !== t.eier.hex && !t.bygg.length) {
            const p = 10 + flaggPris(meg),
                e = t.eier;
            return {
                t: `Kjøp teigen av ${e.navn}`,
                p: `${p} gull`,
                ok: v.gull >= p,
                f: () => {
                    v.gull -= p;
                    e.v.gull += p;
                    hud('gull');
                    overta(t, meg);
                },
            };
        }
    }
    return null;
}
function smi(b, u) {
    betal(meg, u.p);
    S.laas = 1.75;
    jeg.ny = Math.atan2(b.x - jeg.x, b.z - jeg.z);
    [0.05, 0.6, 1.15].forEach((v) => {
        snart(v, () => {
            jeg.slag = 0;
            jeg.slagTid = 0.45;
            jeg.truffet = true;
        });
        snart(v + 0.21, () => {
            lyd('smi');
            sprut(b.x, hoyde(b.x, b.z) + 1, b.z, 26, ['#ffd27a', '#ff9a3c', '#fff3c8'], 4.6, {
                glod: true,
            });
            S.rist = 0.3;
        });
    });
    snart(1.8, () => {
        S.utstyr++;
        S.slit = 1;
        jeg.vf.set('#eef4ff');
        jeg.vs = 1.05;
        if (S.utstyr > 2) jeg.skjold = meg.farge;
        lyd('seier', 0.6);
        sprut(jeg.x, jeg.y + 1.6, jeg.z, 40, ['#ffe08a', '#ffffff', '#ffb23e'], 5, { glod: true });
        banner(u.n, `${u.u}.`);
        hud();
    });
}
function spis() {
    if (jeg.hp >= 10 || meg.v.mat < 2) {
        flyt(jeg, jeg.hp >= 10 ? 'Du er mett' : 'Du trenger 2 mat', 'info');
        return;
    }
    meg.v.mat -= 2;
    jeg.hp = Math.min(10, jeg.hp + 5);
    lyd('spis');
    flyt(jeg, '+5 liv', 'bra');
    hud('mat');
}

/* ---------- styring ---------- */
const tast = new Set(),
    stikke = { x: 0, y: 0, id: null },
    finger = new Map();
let vilSlaa = 0,
    vilRulle = 0,
    klyp = 0;
const spiller = () => S.i === 'spill' && !S.demo;
function bruk() {
    if (!spiller() || S.laas > 0) return;
    const h = handling();
    if (!h) return;
    if (h.ok) h.f();
    else {
        flyt(jeg, S.bygg ? h.p : `Du trenger ${h.p.split(/[.]|, så/)[0]}`, 'info');
        lyd('stein', 0.3);
    }
}
function vink() {
    jeg.vink = 1.6;
    lyd('plukk', 0.6, 4);
    for (const f of alle())
        if (f !== jeg && !f.leir && Math.hypot(f.x - jeg.x, f.z - jeg.z) < 9)
            snart(0.3 + rnd() * 0.7, () => (f.vink = 1.5));
}
function velgBygg(k) {
    S.bygg = S.bygg === k ? null : k;
    document
        .querySelectorAll('#byggebar button')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.b === S.bygg)));
    if (S.bygg) lyd('plukk', 0.4, 1);
}
addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || S.i !== 'spill') return;
    const k = e.key.toLowerCase();
    tast.add(k);
    if (
        [' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) &&
        e.target === document.body
    )
        e.preventDefault();
    if (k === 'm') S.zMaal = S.zMaal > 0.4 ? 0 : 1;
    if (!spiller()) return;
    if (k === ' ' || k === 'j') S.bygg ? bruk() : (vilSlaa = 0.18);
    if (k === 'shift' || k === 'k') vilRulle = 0.18;
    if (k === 'e' || (k === 'enter' && e.target === document.body)) bruk();
    if (k === 'f') vink();
    if (k === 'q') spis();
    if (k === 'escape') velgBygg(null);
    const b = Object.keys(BYGG)['12345'.indexOf(k)];
    if (b && !document.querySelector(`#byggebar [data-b=${b}]`).hidden) velgBygg(b);
});
addEventListener('keyup', (e) => tast.delete(e.key.toLowerCase()));
addEventListener('blur', () => tast.clear());
lerret.addEventListener(
    'wheel',
    (e) => {
        e.preventDefault();
        S.zMaal = klem(S.zMaal + e.deltaY * 0.0009, 0, 1);
    },
    { passive: false }
);
lerret.addEventListener('pointerdown', (e) => {
    if (S.i !== 'spill') return;
    if (e.pointerType === 'mouse') {
        if (spiller()) S.bygg ? bruk() : (vilSlaa = 0.18);
        return;
    }
    document.body.classList.add('trykk');
    finger.set(e.pointerId, e);
    lerret.setPointerCapture(e.pointerId);
    if (finger.size === 2) {
        stikke.id = null;
        stikke.x = stikke.y = 0;
        $('stikke').style.display = 'none';
        klyp = 0;
    } else if (stikke.id === null && e.clientX < innerWidth * 0.6) {
        Object.assign(stikke, { id: e.pointerId, sx: e.clientX, sy: e.clientY });
        $('stikke').style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`;
    }
});
lerret.addEventListener('pointermove', (e) => {
    if (!finger.has(e.pointerId)) return;
    finger.set(e.pointerId, e);
    if (finger.size === 2) {
        const [a, b] = [...finger.values()],
            d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (klyp) S.zMaal = klem(S.zMaal - (d - klyp) * 0.004, 0, 1);
        klyp = d;
        return;
    }
    if (e.pointerId !== stikke.id) return;
    let dx = e.clientX - stikke.sx,
        dy = e.clientY - stikke.sy;
    const l = Math.min(1, 46 / (Math.hypot(dx, dy) || 1));
    dx *= l;
    dy *= l;
    stikke.x = dx / 46;
    stikke.y = dy / 46;
    $('stikke').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
});
for (const n of ['pointerup', 'pointercancel'])
    lerret.addEventListener(n, (e) => {
        finger.delete(e.pointerId);
        if (e.pointerId === stikke.id) {
            stikke.id = null;
            stikke.x = stikke.y = 0;
            $('stikke').style.display = 'none';
        }
    });
const trykk = (id, f) =>
        $(id).addEventListener('pointerdown', (e) => {
            e.preventDefault();
            f();
        }),
    klikk = (id, f) =>
        $(id).addEventListener('click', () => {
            f();
            $(id).blur();
        });
trykk('kSlaa', () => (S.bygg ? bruk() : (vilSlaa = 0.18)));
trykk('kRull', () => (vilRulle = 0.18));
klikk('kBruk', bruk);
klikk('hint', bruk);
klikk('liv', spis);
klikk('kart', () => (S.zMaal = S.zMaal > 0.4 ? 0 : 1));
let stille = false;
klikk('lyd', () => {
    stille = !stille;
    demp(stille);
    $('lyd').textContent = stille ? 'Lyd av' : 'Lyd på';
});
function begynn() {
    startLyd();
    demp(stille);
    S.demo = false;
    S.fart = 1;
    nyVerden();
    Object.assign(S, { i: 'spill', zoom: 0.5, zMaal: 0, dogn: 0.1, funnet: 0 });
    document.body.className = 'spiller';
    $('tittel').hidden = $('vekst').hidden = true;
    settSteg(0);
}
function seVekst() {
    startLyd();
    demp(stille);
    S.i = 'spill';
    S.demo = true;
    S.fart = 16;
    S.zMaal = 1;
    document.body.className = 'demo';
    $('tittel').hidden = true;
    $('vekst').hidden = false;
}
function taOver() {
    S.demo = false;
    S.fart = 1;
    S.zMaal = 0;
    document.body.className = 'spiller';
    $('vekst').hidden = true;
    meg.v.ved += 12;
    S.steg = 9;
    Object.assign(jeg, {
        x: meg.hex.x + 1,
        z: meg.hex.z + RADSETE[meg.niva] + 2,
        jobb: null,
        bor: false,
        hurra: 0,
    });
    meg.plan = null;
    for (const t of teiger.values())
        if (!t.sett) {
            t.sett = 1;
            malTeig(t);
        }
    oppdaterMaal(true);
    hud();
}
klikk('start', begynn);
klikk('seVokse', seVekst);
klikk('taOver', taOver);
klikk('forfra', begynn);
for (const [id, navn] of [
    ['kongeK', 'Konge'],
    ['kongeD', 'Dronning'],
    ['kongeH', 'Hersker'],
])
    klikk(id, () => {
        $('kroning').hidden = true;
        S.laas = 0;
        S.konge = navn;
        jeg.pyntY = 4;
        banner(`${navn}!`, 'Fordi naboene valgte deg.');
        lyd('seier');
        for (const r of riker) {
            r.sjef.hurra = 3;
            for (const f of r.folk) f.hurra = 3;
        }
        S.zMaal = 0.55;
        snart(6, () => (S.zMaal = 0));
        oppdaterMaal(true);
    });
function styrMeg(dt) {
    const j = jeg;
    for (const k of ['rull', 'rullPause', 'usaarlig', 'komboTid']) j[k] = Math.max(0, j[k] - dt);
    if (j.pyntY) j.pyntY = Math.max(0, j.pyntY - dt * 2.4);
    if (j.hurra > 0) {
        j.hurra -= dt;
        j.fase += dt * 5;
    }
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
            j.hp = 8;
            j.x = meg.hex.x + 1;
            j.z = meg.hex.z + RADSETE[meg.niva] + 2;
            j.usaarlig = 1.6;
            hud();
        }
        return;
    }
    if (j.hp < 10 && !rovere.some((d) => Math.hypot(d.x - j.x, d.z - j.z) < 14)) {
        j.hel = (j.hel ?? 0) + dt;
        if (j.hel > 4) {
            j.hel = 0;
            j.hp++;
            hud();
        }
    }
    j.vaapen =
        S.utstyr > 1 && rovere.some((d) => Math.hypot(d.x - j.x, d.z - j.z) < 9) ? 'sverd' : 'oks';
    let ix = stikke.x,
        iz = stikke.y;
    if (tast.has('a') || tast.has('arrowleft')) ix--;
    if (tast.has('d') || tast.has('arrowright')) ix++;
    if (tast.has('w') || tast.has('arrowup')) iz--;
    if (tast.has('s') || tast.has('arrowdown')) iz++;
    const l = Math.hypot(ix, iz);
    if (l > 1) {
        ix /= l;
        iz /= l;
    }
    if (vilRulle > 0 && j.rullPause <= 0) {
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
        const d = naermest(rovere),
            o =
                d && Math.hypot(d.x - j.x, d.z - j.z) < 3.4
                    ? d
                    : naermest([...rundtMeg('trer'), ...rundtMeg('berg')]);
        if (o && Math.hypot(o.x - j.x, o.z - j.z) < 3.4)
            j.r = j.ny = Math.atan2(o.x - j.x, o.z - j.z);
        else if (l > 0.1) j.r = j.ny = Math.atan2(ix, iz);
        if (o === d && d) {
            j.kx += Math.sin(j.r) * 3;
            j.kz += Math.cos(j.r) * 3;
        }
    }
    const sti = stiverdi(j.x, j.z) > 0.35 ? 1.16 : 1,
        f =
            (j.slag >= 0 ? 0.35 : 1) *
            5.6 *
            sti *
            (hoyde(j.x, j.z) < -0.15 ? 0.6 : 1) *
            (1 + kart.value * 1.3);
    if (l > 0.08) {
        j.x += ix * f * dt;
        j.z += iz * f * dt;
        traakk(j.x, j.z, dt * 0.09);
        if (j.slag < 0) j.ny = Math.atan2(ix, iz);
        const ff = j.fase;
        j.fase += dt * f * 2.5;
        j.fart = Math.min(1, j.fart + dt * 9);
        if (Math.floor(ff / PI) !== Math.floor(j.fase / PI))
            hoyde(j.x, j.z) < 0.02
                ? (sprut(j.x, 0.1, j.z, 5, ['#e8f6ff', '#9fd4dd'], 1.6), lyd('sving', 0.3))
                : puff(j.x, j.y + 0.08, j.z, 0.1, 0.25, 0.4, 0);
    } else j.fart = Math.max(0, j.fart - dt * 9);
    const t = hex(j.x, j.z);
    if (t && t !== S.sisteHex) {
        S.sisteHex = t;
        oppdag(t, 1);
    }
}
function felles(f, dt) {
    f.x += f.kx * dt;
    f.z += f.kz * dt;
    const br = Math.exp(-9 * dt);
    f.kx *= br;
    f.kz *= br;
    const r = 0.3 * Math.min(1.2, f.stor),
        s = kol.get(kk(f.x, f.z));
    if (s)
        for (const o of s) {
            const dx = f.x - o.x,
                dz = f.z - o.z,
                d = Math.hypot(dx, dz),
                m = o.r + r;
            if (d < m && d > 0.001) {
                f.x = o.x + (dx / d) * m;
                f.z = o.z + (dz / d) * m;
                if (!f.jeg || S.demo) {
                    f.x += (-dz / d) * dt * 2.4;
                    f.z += (dx / d) * dt * 2.4;
                }
            }
        }
    if (hoyde(f.x, f.z) < -0.75) {
        const d = Math.hypot(f.x, f.z) || 1;
        f.x -= (f.x / d) * dt * 7;
        f.z -= (f.z / d) * dt * 7;
    }
    let dr = f.ny - f.r;
    dr = Math.atan2(Math.sin(dr), Math.cos(dr));
    f.r += dr * Math.min(1, dt * (f.jeg ? 18 : 9));
    f.blink -= dt;
    f.vink = Math.max(0, f.vink - dt);
    f.kvetsj *= Math.exp(-11 * dt);
    f.y = bland(f.y, Math.max(-0.35, hoyde(f.x, f.z)), Math.min(1, dt * 16));
    if (f.slag >= 0 && !(f.varsel > 0)) {
        f.slag += dt / f.slagTid;
        if (f.slag >= 0.48 && !f.truffet && f.jeg && !S.demo) {
            f.truffet = true;
            mittTreff();
        }
        if (f.slag >= 1) f.slag = -1;
    }
}

/* ---------- lys, kamera og tekst ---------- */
const LYS = [
        ['#fff1d2', 3.1, '#c4e4ff', '#8a9350', 1.4, '#d5e9ee', 0.95, 0.65, 1.0, 0],
        ['#ffc27a', 3.3, '#ffdcb8', '#8a7442', 1.15, '#f6dab2', 0.5, 1.05, 1.0, 0.06],
        ['#ff8f5a', 2.3, '#a89ad8', '#5a4a50', 1.2, '#d99c90', 0.32, 1.25, 1.04, 0.45],
        ['#a5c4ff', 1.5, '#6a86cc', '#3a465e', 1.75, '#2b406c', 0.85, -0.6, 1.16, 1],
        ['#ffd3a8', 2.9, '#ffd9dc', '#7d8453', 1.25, '#f6d6ca', 0.55, -1.0, 1.02, 0.05],
        ['#fff1d2', 3.1, '#c4e4ff', '#8a9350', 1.4, '#d5e9ee', 0.95, 0.65, 1.0, 0],
    ].map((l) => l.map((v) => (typeof v === 'string' ? new T.Color(v) : v))),
    cA = new T.Color();
let natt = 0;
function settLys(dt) {
    if (S.demo || S.i === 'tittel') S.dogn = bland(S.dogn, 0.16, Math.min(1, dt));
    else S.dogn = (S.dogn + dt / 300) % 1;
    const dg = bland(S.dogn, S.dogn > 0.8 ? 1 : 0.16, jevn(kart.value, 0.3, 0.85)),
        t =
            dg < 0.5
                ? dg * 1.4
                : dg < 0.64
                  ? bland(0.7, 2.6, (dg - 0.5) / 0.14)
                  : dg < 0.86
                    ? bland(2.6, 3.3, (dg - 0.64) / 0.22)
                    : bland(3.3, 4.999, (dg - 0.86) / 0.14),
        i = Math.min(4, Math.floor(t)),
        u = jevn(t - i, 0, 1),
        a = LYS[i],
        b = LYS[i + 1],
        n = (k) => bland(a[k], b[k], u),
        c = (k) => cA.copy(a[k]).lerp(b[k], u);
    sol.color.copy(c(0));
    const hopp = i === 2 || i === 3;
    sol.intensity = n(1) * (hopp ? Math.max(0.12, Math.abs(u - 0.5) * 2) : 1);
    himmel.color.copy(c(2));
    himmel.groundColor.copy(c(3));
    himmel.intensity = n(4);
    scene.fog.color.copy(c(5));
    scene.background = scene.fog.color;
    vann.material.uniforms.taake.value.copy(c(5));
    natt = mod.nattU.value = n(9);
    const hh = hopp ? (u < 0.5 ? a : b)[6] : n(6),
        rr = hopp ? (u < 0.5 ? a : b)[7] : n(7),
        st = klem(bland(21, 132, jevn(kart.value, 0, 0.95)), 21, 132),
        D = st * 1.1 + 24,
        q = sol.shadow.camera;
    if (Math.abs(q.right - st) > 0.5) {
        q.left = -st;
        q.right = st;
        q.top = st;
        q.bottom = -st;
        q.updateProjectionMatrix();
    }
    const rut = (st * 2) / 256,
        fx = Math.round(kamF.x / rut) * rut,
        fz = Math.round(kamF.z / rut) * rut;
    sol.target.position.set(fx, 1, fz);
    sol.position.set(
        fx + Math.sin(rr) * D * Math.cos(hh),
        5 + D * Math.sin(hh),
        fz + Math.cos(rr) * D * Math.cos(hh) * (i === 1 ? 0.4 : 1)
    );
    rend.toneMappingExposure = n(8);
    vann.material.uniforms.lys.value
        .copy(himmel.color)
        .multiplyScalar(bland(0.98, 0.45, natt))
        .lerp(cA.copy(sol.color), 0.35 * (1 - natt));
    vann.material.uniforms.sol.value
        .copy(sol.color)
        .multiplyScalar(bland(1, 0.35, natt) * (1 - kart.value));
    F.sky.m.material.emissiveIntensity = bland(0.5, 0.12, natt);
    F.hus.m.material.emissive?.set('#000');
}
const kamF = new T.Vector3(),
    se = new T.Vector3();
function kamera(dt) {
    const smal = innerWidth < innerHeight;
    if (S.i === 'tittel') {
        const a = tid.value * 0.02;
        kart.value = 0.62;
        kamF.set(8, 0, 4);
        kam.position.set(8 + Math.sin(a) * 74, 58, 4 + Math.cos(a) * 74);
        kam.lookAt(smal ? 8 : -14, smal ? -30 : 0, smal ? 4 : 10);
        scene.fog.near = 110;
        scene.fog.far = 330;
        Object.assign(vann.material.uniforms, { tn: { value: 110 }, tf: { value: 330 } });
        return;
    }
    S.glimt = Math.max(0, (S.glimt ?? 0) - dt);
    S.zoom = bland(S.zoom, Math.max(S.zMaal, S.glimt > 0 ? 0.22 : 0), 1 - Math.exp(-2.6 * dt));
    const z = S.zoom,
        D = 17.5 * Math.pow(S.demo ? 14.4 : 13.2, z) * (smal ? 1.25 + z * 0.75 : 1),
        v = bland(0.7, 1.12, jevn(z, 0, 1));
    kart.value = z;
    let tx = jeg.x + Math.sin(jeg.r) * jeg.fart * 0.9,
        tz = jeg.z + Math.cos(jeg.r) * jeg.fart * 0.7;
    if (S.glimt > 0) {
        tx = bland(tx, meg.hex.x, 0.6);
        tz = bland(tz, meg.hex.z, 0.6);
    }
    const k = jevn(z, 0.35, 1);
    tx = bland(tx, 0, k);
    tz = bland(tz, S.demo ? 14 : 10, k);
    kamF.lerp(se.set(tx, jeg.y * (1 - k), tz), 1 - Math.exp(-5.5 * dt));
    S.rist = Math.max(0, S.rist - dt * 1.9);
    const r = ROLIG ? 0 : S.rist * S.rist * 0.5,
        t = tid.value;
    kam.position.set(
        kamF.x + Math.sin(t * 61) * r,
        kamF.y + D * Math.sin(v) + Math.sin(t * 73) * r,
        kamF.z + D * Math.cos(v)
    );
    kam.lookAt(kamF.x, kamF.y + 0.8, kamF.z);
    scene.fog.near = 34 + D * 1.1;
    scene.fog.far = 95 + D * 2.4;
    vann.material.uniforms.tn.value = scene.fog.near;
    vann.material.uniforms.tf.value = scene.fog.far;
}
const pool = (n, k) =>
        Array.from({ length: n }, () => {
            const e = document.createElement('div');
            e.className = k;
            $('lag').append(e);
            return e;
        }),
    flytere = pool(14, 'flyt').map((e) => ({ e, t: 9 })),
    navnelapper = pool(8, 'navn'),
    skilt = pool(10, 'skilt');
let fi = 0;
function flyt(o, tekst, klasse) {
    if (S.fort) return;
    const f = flytere[(fi = (fi + 1) % flytere.length)];
    f.o = { x: o.x + (rnd() - 0.5) * 0.5, y: o.y + 1.9 * (o.stor ?? 1), z: o.z };
    f.t = 0;
    f.e.textContent = tekst;
    f.e.className = `flyt ${klasse}`;
}
const skjerm = (x, y, z) => {
    se.set(x, y, z).project(kam);
    return [(se.x * 0.5 + 0.5) * innerWidth, (-se.y * 0.5 + 0.5) * innerHeight];
};
let bTid = 0;
function banner(t, u) {
    $('banner').hidden = false;
    $('bannerT').textContent = t;
    $('bannerU').textContent = u;
    $('banner').classList.remove('inn');
    void $('banner').offsetWidth;
    $('banner').classList.add('inn');
    bTid = 3.4;
}
const tittelNavn = (r) => (r.tittel === 3 && r === meg && S.konge ? S.konge : TITTEL[r.tittel]);
function hud(ny) {
    if (!meg) return;
    for (const k of ['ved', 'stein', 'mat', 'gull']) {
        const e = $(k);
        e.querySelector('b').textContent = Math.floor(meg.v[k]);
        if (ny === k) {
            e.classList.remove('hopp');
            void e.offsetWidth;
            e.classList.add('hopp');
        }
    }
    $('livF').style.transform = `scaleX(${jeg.hp / 10})`;
    $('oks').textContent = S.utstyr ? (S.slit > 0 ? 'Skjeggøks' : 'Sløv øks') : 'Gammel øks';
    $('slitF').style.transform = `scaleX(${S.utstyr ? S.slit : 1})`;
    document
        .querySelectorAll('#byggebar button')
        .forEach((b) => b.classList.toggle('raad', harRaad(meg, BYGG[b.dataset.b].p)));
    oppdaterMaal();
}
/* Målene: først en kort opplæring, så titlene */
const ledig = () => {
        let b = null,
            bd = 1e9;
        for (const t of meg.teiger)
            for (const n of naboer(t))
                if (n.land && !n.eier && n.spes !== 'leir') {
                    const d = Math.hypot(n.x - jeg.x, n.z - jeg.z);
                    if (d < bd) {
                        bd = d;
                        b = n;
                    }
                }
        return b;
    },
    naermestRike = () => {
        let b = null,
            bd = 1e9;
        for (const r of riker)
            if (r !== meg && r.herre !== meg) {
                const d =
                    Math.hypot(r.hex.x - jeg.x, r.hex.z - jeg.z) +
                    (r.teiger.size > meg.teiger.size ? 200 : 0);
                if (d < bd) {
                    bd = d;
                    b = r.hex;
                }
            }
        return b;
    };
const STEG = [
    {
        t: 'Hogg ved',
        u: 'Gå bort til et tre og slå. Du trenger 5 ved.',
        ok: () => meg.v.ved >= 5,
        s: () => naermest(rundtMeg('trer')),
    },
    {
        t: 'Bygg et hus',
        u: 'Velg Hus nederst, og sett det ned på teigen din.',
        ok: () => meg.bygg.hus.length > 0,
        b: ['hus'],
    },
    {
        t: 'Så en åker',
        u: 'Folk trenger mat. Hogg litt mer ved, og velg Åker.',
        ok: () => meg.bygg.aker.length > 0,
        b: ['aker'],
    },
    {
        t: 'Utforsk',
        u: 'Ingen vet hva som er bak skyene. Gå og se!',
        ok: () => (S.funnet ?? 0) > 6,
    },
    {
        t: 'Ta en teig',
        u: 'Gå til en ledig teig ved siden av din, og sett flagget der.',
        ok: () => meg.teiger.size > 1,
        s: ledig,
        b: ['smie', 'torg', 'tarn'],
    },
];
const TIPS = [
    '',
    'Teiger kan kjøpes. Røverleirer og bygder kan bli dine uten gull.',
    'Bygg flere hus og åkrer. Et torg gir gull.',
    'Ingen kan gjøre seg selv til konge. Gå med gaver til naboer som har mindre land enn deg.',
];
function settSteg(n) {
    S.steg = n;
    for (const [i, s] of STEG.entries())
        for (const b of s.b ?? []) document.querySelector(`#byggebar [data-b=${b}]`).hidden = i > n;
    oppdaterMaal(true);
}
function oppdaterMaal(ny) {
    if (S.i !== 'spill' || S.demo || !meg) return;
    if (S.steg >= STEG.length)
        document.querySelectorAll('#byggebar button').forEach((b) => (b.hidden = false));
    const s = STEG[S.steg];
    if (s) {
        if (s.ok()) {
            lyd('plukk', 0.8, 6);
            return settSteg(S.steg + 1);
        }
        $('maalT').textContent = s.t;
        $('maalU').textContent = s.u;
        $('krav').replaceChildren();
    } else if (meg.tittel < 3) {
        const n = meg.tittel + 1;
        $('maalT').textContent = `Bli ${TITTEL[n].toLowerCase()}`;
        $('maalU').textContent = TIPS[n];
        $('krav').replaceChildren(
            ...KRAV[n].map(([k, v, navn]) => {
                const e = document.createElement('li'),
                    h = Math.min(v, tall(meg, k));
                e.textContent = `${h} av ${v} ${navn}`;
                e.className = h >= v ? 'ok' : '';
                return e;
            })
        );
    } else {
        $('maalT').textContent = 'Riket er ditt';
        $('maalU').textContent =
            'Hold folk mette, og naboene fornøyde. Åpne kartet for å se alt som er ditt.';
        $('krav').replaceChildren();
    }
    $('tittelNavn').textContent = tittelNavn(meg);
    $('rikeTall').textContent =
        `${meg.teiger.size} ${meg.teiger.size === 1 ? 'teig' : 'teiger'} · ${meg.folk.length} folk`;
    if (ny) {
        $('maal').classList.remove('ny');
        void $('maal').offsetWidth;
        $('maal').classList.add('ny');
    }
}
let lappTid = 0,
    naer = [];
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
        lappTid = 0.3;
        naer =
            S.i === 'spill' && kart.value < 0.25
                ? riker
                      .filter(
                          (r) => r !== meg && Math.hypot(r.sjef.x - jeg.x, r.sjef.z - jeg.z) < 13
                      )
                      .slice(0, 8)
                : [];
        navnelapper.forEach(
            (e, i) => (e.textContent = naer[i] ? `${TITTEL[naer[i].tittel]} ${naer[i].navn}` : '')
        );
        riker.forEach((r, i) => {
            const e = skilt[i],
                q = r === meg ? `${tittelNavn(r)} (deg)` : `${TITTEL[r.tittel]} ${r.navn}`;
            if (e.textContent !== q) e.textContent = q;
            e.style.setProperty('--f', `#${r.farge.getHexString()}`);
            e.classList.toggle('konge', r.tittel === 3);
            e.classList.toggle('folger', !S.demo && r.herre === meg);
        });
        $('rikeTall2').textContent =
            `${riker.reduce((a, r) => a + r.folk.length, 0)} folk · ${riker.reduce((a, r) => a + Object.values(r.bygg).flat().length, 0)} bygninger · ${Math.floor(S.sekund / 60)} minutter spilt`;
    }
    navnelapper.forEach((e, i) => {
        const r = naer[i];
        if (!r) {
            e.style.opacity = 0;
            return;
        }
        const [x, y] = skjerm(r.sjef.x, r.sjef.y + 2.2, r.sjef.z);
        e.style.opacity = 0.95;
        e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    });
    const vis = S.i === 'spill' && kart.value > 0.3;
    riker.forEach((r, i) => {
        const e = skilt[i];
        if (!vis || !(S.demo || r.hex.sett)) {
            e.style.opacity = 0;
            return;
        }
        const [x, y] = skjerm(r.hex.x, 9, r.hex.z);
        e.style.opacity = jevn(kart.value, 0.3, 0.5);
        e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    });
    const h =
            spiller() &&
            S.laas <= 0 &&
            jeg.ned <= 0 &&
            kart.value < 0.45 &&
            !(bTid > 0 && innerWidth < 900)
                ? handling()
                : null,
        el = $('hint');
    if (h) {
        el.hidden = false;
        $('hintT').textContent = h.t;
        $('hintP').textContent = h.p;
        el.classList.toggle('nei', !h.ok);
        const [x, y] = skjerm(jeg.x, jeg.y + 2.6, jeg.z);
        el.style.transform = `translate(${klem(x, innerWidth > 760 && y < 250 ? 460 : 140, innerWidth - 140)}px,${Math.max(150, y)}px) translate(-50%,-100%)`;
    } else el.hidden = true;
    $('kBruk').classList.toggle('klar', !!h?.ok);
    const m =
            spiller() && S.steg < 5
                ? STEG[S.steg]?.s?.()
                : spiller() && meg.tittel === 2
                  ? naermestRike()
                  : null,
        p = $('pil');
    if (m && kart.value < 0.4 && Math.hypot(m.x - jeg.x, m.z - jeg.z) > 3.4) {
        const [x, y] = skjerm(m.x, hoyde(m.x, m.z) + 2.8, m.z),
            kx = klem(x, 46, innerWidth - 46),
            ky = klem(y, 130, innerHeight - 170),
            ute = kx !== x || ky !== y;
        p.hidden = false;
        p.style.transform = `translate(${kx}px,${ky + (ute || ROLIG ? 0 : Math.sin(tid.value * 5) * 5)}px) translate(-50%,-50%) rotate(${ute ? Math.atan2(y - ky, x - kx) - PI / 2 : 0}rad)`;
    } else p.hidden = true;
}
// Skyggebildet av det du skal bygge
const spokelse = {};
for (const k in BYGG) {
    const m = new T.Mesh(
        F[k].m.geometry,
        new T.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false })
    );
    m.visible = false;
    scene.add(m);
    spokelse[k] = m;
}
function visSpokelse() {
    for (const k in spokelse) spokelse[k].visible = false;
    if (!S.bygg || !spiller()) return;
    const a = jeg.r,
        r = BYGG[S.bygg].r + 1.5;
    S.gx = Math.round((jeg.x + Math.sin(a) * r) * 2) / 2;
    S.gz = Math.round((jeg.z + Math.cos(a) * r) * 2) / 2;
    S.gr = Math.round((Math.atan2(jeg.x - S.gx, jeg.z - S.gz) / PI) * 4) * (PI / 4);
    const m = spokelse[S.bygg];
    m.visible = true;
    m.position.set(S.gx, hoyde(S.gx, S.gz) + 0.04, S.gz);
    m.rotation.y = S.gr;
    m.scale.setScalar(1 + Math.sin(tid.value * 6) * 0.015);
    m.material.color.set(
        kanBygge(meg, S.bygg, S.gx, S.gz)
            ? '#ff5a48'
            : harRaad(meg, BYGG[S.bygg].p)
              ? '#8dff9a'
              : '#ffd23f'
    );
}

/* ---------- ett steg ---------- */
let sek = 0,
    pol = 0,
    stiT = 0;
function verden(dt) {
    // alt som lever av seg selv; kjøres flere ganger per bilde når tida spoles
    for (let i = koe.length - 1; i >= 0; i--) if ((koe[i].t -= dt) <= 0) koe.splice(i, 1)[0].f();
    const demo = S.demo || S.i === 'tittel';
    for (const r of riker) {
        if (r.robot || demo) styrSjef(r.sjef, dt);
        for (const f of r.folk) styrFolk(f, dt);
    }
    for (const t of teiger.values()) if (t.folk) for (const f of t.folk) styrFolk(f, dt);
    for (const d of rovere) styrRover(d, dt);
    const l = alle();
    for (const f of l) felles(f, dt);
    for (const t of aktiveTrer) {
        if (t.rist > 0) t.rist = Math.max(0, t.rist - dt);
        if (t.fall > 0) {
            t.fall += dt * 1.15;
            if (t.fall > 0.95) {
                t.fall = 0;
                t.borte = 70 + rnd() * 50;
                fjernKol(t.k);
                t.st = F.stubbe.ny();
                F.stubbe.sett(t.st, t.x, t.h - 0.02, t.z, 0, t.s);
                const lx = t.x + Math.sin(t.vei) * 1.8,
                    lz = t.z + Math.cos(t.vei) * 1.8;
                if (!S.fort) {
                    lyd('fall', t.mitt ? 1 : lytt(t) * 0.4);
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
                if (t.mitt) {
                    S.rist = Math.max(S.rist, 0.42);
                    slipp('ved', lx, lz, 3);
                    t.mitt = false;
                }
            }
        } else if (t.borte > 0) {
            t.borte -= dt;
            if (t.borte <= 0) {
                if (stiverdi(t.x, t.z) > 0.25) {
                    t.borte = 40;
                    continue;
                }
                t.hp = 4;
                t.voks = 0.03;
                F.stubbe.fjern(t.st);
                t.st = -1;
                t.k = nyKol(t.x, t.z, 0.22);
            } else if (!t.gjemt) {
                t.gjemt = true;
                plasserTre(t);
            }
            if (t.borte > 0) continue;
        } else if (t.voks < 1) t.voks = Math.min(1, t.voks + dt * 0.12);
        t.gjemt = false;
        plasserTre(t);
        if (!(t.rist > 0 || t.fall > 0 || t.borte > 0 || t.voks < 1)) aktiveTrer.delete(t);
    }
    for (const b of berger) {
        if (b.dod) continue;
        if (b.rist > 0) {
            b.rist = Math.max(0, b.rist - dt);
            plasserBerg(b);
        }
        if (b.borte > 0 && (b.borte -= dt) <= 0) {
            b.hp = 3;
            b.voks = 0.02;
            b.k = nyKol(b.x, b.z, 0.75);
        }
        if (b.voks < 1 && b.borte <= 0) {
            b.voks = Math.min(1, b.voks + dt);
            plasserBerg(b);
        }
    }
    S.sekund += dt;
    if ((sek += dt) >= 1) {
        sek -= 1;
        for (const r of riker) rikeSekund(r);
        if (S.steg < 5 || !S.demo) oppdaterMaal();
    }
    if ((pol += dt) > 14) {
        pol = 0;
        if (demo || S.sekund > 420) politikk();
    }
}
function steg(dtE) {
    let dt = dtE;
    if (S.stopp > 0) {
        S.stopp -= dtE;
        dt *= 0.06;
    }
    tid.value += dt;
    S.plukkTid -= dt;
    const demo = S.demo || S.i === 'tittel';
    S.fort = demo;
    if (spiller()) styrMeg(dt);
    if (demo) {
        const n = S.i === 'tittel' ? 5 : S.fart;
        for (let i = 0; i < n; i++) verden(Math.min(0.08, dt * 2.6));
        for (const t of teiger.values())
            if (!t.sett && S.i === 'tittel') {
                t.sett = 1;
                malTeig(t);
                t.skyer.forEach((q) => F.sky.sett(q.i, 0, -50, 0, 0, 0));
            } else if (!t.sett && rnd() < dt * 0.6) oppdag(t, 0);
    } else verden(dt);
    if (demo || spiller()) {
        const l = alle();
        if (!demo)
            for (let i = 0; i < l.length; i++)
                for (let j = i + 1; j < l.length; j++) {
                    const a = l[i],
                        b = l[j],
                        dx = b.x - a.x,
                        dz = b.z - a.z,
                        m = 0.34 * (a.stor + b.stor);
                    if (dx > m || dx < -m || dz > m || dz < -m) continue;
                    const d = Math.hypot(dx, dz);
                    if (d < m && d > 0.001) {
                        const k = ((m - d) / d) * 0.25;
                        a.x -= dx * k;
                        a.z -= dz * k;
                        b.x += dx * k;
                        b.z += dz * k;
                    }
                }
    }
    vokser = vokser.filter((v) => {
        v.t += dt * (v.lang ? 1.3 : 2.1) * (demo ? 2 : 1);
        const t = klem(v.t, 0, 1);
        if (v.sky) {
            const q = v.sky,
                u = jevn(t, 0, 1);
            F.sky.sett(
                q.i,
                q.x + u * 2,
                q.y + u * 5,
                q.z,
                q.r,
                q.s * (1 - u),
                q.s * 0.56 * (1 - u)
            );
            if (v.t >= 1) F.sky.sett(q.i, 0, -50, 0, 0, 0);
            return v.t < 1;
        }
        const p = 1 - Math.pow(1 - t, 3),
            e = p + Math.sin(t * PI) * 0.22 * (1 - t);
        v.flokk.sett(v.i, v.x, v.y, v.z, v.r, v.s * bland(0.7, 1, e) * (t > 0 ? 1 : 0), v.s * e);
        return v.t < 1;
    });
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
        const gr = Math.max(0, hoyde(b.x, b.z)) + b.s * 0.5;
        if (b.til && b.full - b.liv > 0.5) {
            const tx = b.til.x - b.x,
                ty = b.til.y + 0.9 - b.y,
                tz = b.til.z - b.z,
                d = Math.hypot(tx, ty, tz),
                v = Math.min(22, 7 + (b.full - b.liv) * 14);
            b.x += (tx / d) * v * dt;
            b.y += (ty / d) * v * dt;
            b.z += (tz / d) * v * dt;
            if (d < 0.55 || b.liv <= 0) {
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
    biteNett.instanceMatrix.needsUpdate = biteNett.instanceColor.needsUpdate = true;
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
    if (!demo)
        for (const r of riker)
            for (const b of r.bygg.hus)
                if (rnd() < dt * 0.9 && naerKam(b.x, b.z)) {
                    const c = Math.cos(b.r),
                        s = Math.sin(b.r);
                    puff(
                        b.x - 0.8 * c - 0.3 * s,
                        hoyde(b.x, b.z) + 3.3,
                        b.z + 0.8 * s - 0.3 * c,
                        0.2,
                        0.9,
                        2.4
                    );
                }
    if ((stiT += dtE) > 0.4) {
        lagreStier(stiT * (demo ? 8 : 1));
        stiT = 0;
    }
    settLys(dt);
    kamera(dtE);
    kam.updateMatrixWorld();
    fokus.value.set(kamF.x, kamF.z - 3);
    gress.visible = kart.value < 0.3;
    deg.value.set(jeg.x, jeg.y + 1, jeg.z).applyMatrix4(kam.matrixWorldInverse);
    if (S.i === 'tittel' || kart.value > 0.3) deg.value.set(0, 0, -999);
    visSpokelse();
    for (const k in del) antall[k] = 0;
    nSk = 0;
    const vid = kart.value > 0.25 ? 1e9 : 30;
    let nF = 0;
    for (const f of alle())
        if (
            nF < MAKS &&
            Math.abs(f.x - kamF.x) < vid &&
            Math.abs(f.z - kamF.z) < vid &&
            erSett(f)
        ) {
            nF++;
            tegnFigur(f);
        }
    for (const k in del) {
        del[k].count = antall[k];
        del[k].instanceMatrix.needsUpdate = true;
        del[k].instanceColor.needsUpdate = true;
    }
    skygge.count = nSk;
    skygge.instanceMatrix.needsUpdate = true;
    let q = 0;
    for (const d of rovere)
        if (d.varsel > 0 && q < 38) {
            const y = hoyde(d.vx, d.vz) + 0.09;
            ringer.setMatrixAt(
                q++,
                m4.compose(po.set(d.vx, y, d.vz), qu.identity(), sk.setScalar(d.vr))
            );
            ringer.setMatrixAt(
                q++,
                m4.compose(
                    po.set(d.vx, y + 0.02, d.vz),
                    qu.identity(),
                    sk.setScalar(d.vr * (1 - d.varsel / d.varselTid))
                )
            );
        }
    ringer.count = q;
    ringer.instanceMatrix.needsUpdate = true;
    prove.figurer = nF;
    lapper(dt);
    omgivelse(tid.value, jevn(0.9 - hoyde(jeg.x, jeg.z), 0, 1.4), 0, natt > 0.5);
}

/* ---------- størrelse, bilder på byggeknappene, kvalitet og løkke ---------- */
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
    if (kval > 1) gress.count = Math.min(gress.count, 3000);
}
(function knapper() {
    const sc = new T.Scene(),
        c = new T.PerspectiveCamera(30, 1, 0.1, 60),
        l = new T.DirectionalLight('#fff3da', 3.2);
    l.position.set(4, 7, 6);
    sc.add(l, new T.HemisphereLight('#dff0ff', '#9a8a60', 1.7));
    rend.setPixelRatio(1);
    rend.setSize(112, 112, false);
    rend.setClearColor(0, 0);
    const bar = $('byggebar');
    Object.entries(BYGG).forEach(([k, v], i) => {
        const m = new T.InstancedMesh(F[k].m.geometry, stoff(), 1);
        m.setMatrixAt(0, m4.identity());
        m.setColorAt(0, farge.set('#d8412f'));
        sc.add(m);
        const r = k === 'tarn' ? 13.5 : 8.6;
        c.position.set(r * 0.5, r * 0.62, r * 0.8);
        c.lookAt(0, k === 'tarn' ? 2.9 : 0.8, 0);
        rend.render(sc, c);
        const b = document.createElement('button'),
            l2 = document.createElement('canvas');
        l2.width = l2.height = 112;
        l2.getContext('2d').drawImage(lerret, 0, 0, 112, 112);
        b.dataset.b = k;
        b.append(l2);
        b.insertAdjacentHTML(
            'beforeend',
            `<span>${v.n}</span><small>${prisTekst(v.p).replace(', ', '<br>')}</small><kbd>${i + 1}</kbd>`
        );
        b.title = v.u;
        b.addEventListener('click', () => {
            velgBygg(k);
            b.blur();
        });
        bar.append(b);
        sc.remove(m);
    });
})();
addEventListener('resize', passe);
if (innerWidth < 900) kval = 1;
passe();
nyVerden();
let sisteT = 0,
    sum = 0,
    nB = 0;
const prove = {
    scene,
    S,
    rend,
    steg,
    handling,
    bruk,
    tast,
    begynn,
    seVekst,
    taOver,
    velgBygg,
    kanBygge,
    BYGG,
    hex,
    teiger,
    naboer,
    avstand,
    slaaNaa: () => (vilSlaa = 0.18),
    rullNaa: () => (vilRulle = 0.18),
    auto: true,
    tegn: () => rend.render(scene, kam),
    kval: () => kval,
    get jeg() {
        return jeg;
    },
    get meg() {
        return meg;
    },
    get riker() {
        return riker;
    },
    get rovere() {
        return rovere;
    },
    get leire() {
        return leire;
    },
    naermest,
    rundtMeg,
    ledig,
    naermestRike,
};
window.__prove = prove;
function lokke(t) {
    requestAnimationFrame(lokke);
    if (!prove.auto) return;
    const raa = (t - sisteT) / 1000;
    sisteT = t;
    if (document.hidden || raa > 0.5) return;
    steg(Math.min(0.05, raa));
    rend.render(scene, kam);
    sum += raa;
    if (++nB === 90) {
        if ((sum / 90) * 1000 > 26 && kval < 3 && S.i === 'spill') {
            kval++;
            passe();
        }
        sum = 0;
        nB = 0;
    }
}
requestAnimationFrame(lokke);
$('laster').hidden = true;
