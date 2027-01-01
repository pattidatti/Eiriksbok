// Tårnklokka i Klokkeheim: den henger i tårnet, tussene koker suppe i den, og du bærer den hjem på ryggen.
// Det er den samme klokka alle tre stedene, så den skal se lik ut: blank bronse med irr, stjerner og runer.

import * as T from 'three';
import { klem } from '../regler/tall';
import { BLANK, fro, ny, rent, stoffhint, tilf } from './bygg';
import { EMNE } from './emner';
import { ball, dreid, ring, stang } from './former';
import { stasstoff } from './stas';

const TAU = Math.PI * 2,
    BRONSE = '#a86f1e',
    LYS = '#e3a638',
    MORK = '#7a4a16',
    IRR = '#3f7f6c',
    JERN = '#4b4a55',
    JERN2 = '#6a6976';
/** Så stor er klokka der den henger og der den koker, og så stor på ryggen din. Formen er én meter høy. */
export const STOR = 1.7,
    PAA_RYGGEN = 0.8;
/** Fra gulvet i klokkerommet og opp til der klokka er festet. */
export const KROKEN = 3.92;

/** Bronse er blank, og det gror ingenting på den. Resten følger det vanlige stoffet. */
const metall = (bygg: () => T.BufferGeometry) => {
    const for_ = stoffhint.v;
    stoffhint.v = () => EMNE.slitt;
    try {
        const g = bygg(),
            t = g.attributes.tint,
            l = new Float32Array(t.count * 2);
        for (let i = 0; i < t.count; i++) l[i * 2 + 1] = Math.abs(t.getX(i) - BLANK) < 1e-3 ? 2 : 0;
        g.setAttribute('duk', new T.BufferAttribute(l, 2));
        return g;
    } finally {
        stoffhint.v = for_;
    }
};
/** Profilen utenpå, ovenfra og ned. Leppa nederst svinger ut. */
const PROFIL: [number, number][] = [
    [0, -0.13],
    [0.17, -0.14],
    [0.27, -0.19],
    [0.31, -0.27],
    [0.325, -0.4],
    [0.35, -0.58],
    [0.395, -0.74],
    [0.46, -0.87],
    [0.545, -0.97],
    [0.55, -1.01],
    [0.5, -1.03],
];
/** Hvor bred klokka er i høyden `y`. */
const bredde = (y: number) => {
    const i = Math.max(
            1,
            PROFIL.findIndex(([, h]) => h <= y)
        ),
        [a, b] = PROFIL[i - 1],
        [c, d] = PROFIL[i];
    return a + (c - a) * klem((b - y) / (b - d || 1), 0, 1);
};
/** Klokka henger ned fra null. Med `tau` er den surret til å bæres på ryggen, med `sot` har den stått på ilden. */
export const klokkeform = (o: { tau?: boolean; sot?: boolean } = {}) =>
    metall(() => {
        fro(412);
        const b = ny();
        dreid(b, [...PROFIL].reverse(), 26, (_, y) =>
            o.sot && y > -0.42
                ? '#3a2f2c'
                : o.sot && y > -0.55
                  ? '%#5a3a18'
                  : y < -0.93
                    ? `%${MORK}`
                    : `%${BRONSE}`
        );
        // Innsiden er mørk, så du ser at den er hul.
        dreid(
            b,
            [
                [0.5, -1.03],
                [0.42, -0.84],
                [0.3, -0.5],
                [0.2, -0.24],
                [0, -0.2],
            ],
            20,
            '#3b2a22'
        );
        // Opphevede bånd rundt.
        for (const [y, t, f] of [
            [-0.3, 0.014, LYS],
            [-0.36, 0.01, LYS],
            [-0.7, 0.012, LYS],
            [-0.88, 0.018, LYS],
            [-0.985, 0.022, LYS],
        ] as [number, number, string][])
            ring(b, bredde(y) + 0.004, t, `%${f}`, TAU, 26, 0, y, 0, Math.PI / 2);
        // Krona øverst: hankene den henger i.
        for (let i = 0; i < 3; i++)
            ring(b, 0.085, 0.026, `%${MORK}`, Math.PI, 8, 0, -0.14, 0, 0, (i * Math.PI) / 3);
        ball(b, 0.05, `%${LYS}`, 0, -0.045, 0, 0, 0, 0, 1, 1);
        // Åtte stjerner på magen, og en rad med runer under.
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU,
                r = bredde(-0.52) + 0.006;
            for (const v of [0, Math.PI / 4])
                b.boks(
                    0.085,
                    0.085,
                    0.02,
                    `%${LYS}`,
                    Math.sin(a) * r,
                    -0.52,
                    Math.cos(a) * r,
                    -0.13,
                    a,
                    v
                );
        }
        for (let i = 0; i < 22; i++) {
            const a = (i / 22) * TAU,
                r = bredde(-0.79) + 0.004;
            b.boks(
                0.016,
                0.075,
                0.016,
                `%${LYS}`,
                Math.sin(a) * r,
                -0.79,
                Math.cos(a) * r,
                -0.42,
                a,
                (i % 3) * 0.5 - 0.5
            );
        }
        // Irr der regnet har rent. Den flate delen vender utover.
        for (let i = 0; i < 9; i++) {
            const a = tilf() * TAU,
                y = -0.34 - tilf() * 0.5,
                r = bredde(y) - 0.008;
            ball(
                b,
                0.045 + tilf() * 0.03,
                IRR,
                Math.sin(a) * r,
                y,
                Math.cos(a) * r,
                0,
                a,
                0,
                [0.7, 1.7, 0.28],
                1
            );
        }
        if (o.tau) {
            // Tauet du har surret rundt, så du får den på ryggen.
            const TAUET = '#d8b878';
            ring(b, bredde(-0.46) + 0.03, 0.03, TAUET, TAU, 20, 0, -0.46, 0, Math.PI / 2);
            ring(b, bredde(-0.5) + 0.035, 0.03, TAUET, TAU, 20, 0, -0.515, 0, Math.PI / 2, 0.02);
            ball(b, 0.06, TAUET, 0, -0.49, -bredde(-0.49) - 0.04, 0, 0, 0, [1.3, 1, 0.8], 1);
        }
        return b.geo(0.12);
    });
/** Kolven inni. Den henger fra taket i klokka. */
export const kolvform = () =>
    metall(() => {
        const b = ny();
        stang(b, [0, 0, 0], [0, -0.7, 0], 0.025, 0.035, `%${JERN}`, 6);
        ball(b, 0.1, `%${JERN2}`, 0, -0.74, 0, 0, 0, 0, 1, 1);
        return b.geo(0);
    });

/** Lyden synes: ringer av lys som brer seg ut over byen hver gang klokka slår. */
const RINGTID = 2.4;
class Lydringer {
    readonly rot = new T.Group();
    private geo = new T.RingGeometry(0.965, 1, 80).rotateX(-Math.PI / 2);
    private l = [0, 1, 2, 3].map(() => {
        const m = new T.Mesh(
            this.geo,
            rent({
                color: '#ffc74a',
                transparent: true,
                opacity: 0,
                depthWrite: false,
                side: T.DoubleSide,
            })
        );
        m.visible = m.frustumCulled = false;
        m.renderOrder = 5;
        this.rot.add(m);
        return { m, t: 9 };
    });
    private nr = 0;
    vis() {
        for (const u of [0, -0.16]) this.l[this.nr++ % 4].t = u;
    }
    steg(dt: number) {
        for (const q of this.l) {
            q.t += dt / RINGTID;
            q.m.visible = q.t > 0 && q.t < 1;
            if (!q.m.visible) continue;
            const u = 1 - (1 - q.t) ** 2;
            q.m.scale.setScalar(1.2 + u * 27);
            q.m.position.y = u * 1.5;
            q.m.material.opacity = (1 - q.t) ** 1.3 * 0.95;
        }
    }
    dispose() {
        this.geo.dispose();
        for (const q of this.l) q.m.material.dispose();
    }
}

/** Klokka der den henger. Den svinger som en pendel, og kolven henger etter. */
export class Tarnklokke {
    readonly rot = new T.Group();
    private pivot = new T.Group();
    private kolv: T.Mesh;
    readonly mat = stasstoff();
    private ringer = new Lydringer();
    private sving = 0;
    private v = 0;
    private kv = 0;
    private ks = 0;
    constructor() {
        const m = new T.Mesh(klokkeform(), this.mat);
        m.castShadow = true;
        this.kolv = new T.Mesh(kolvform(), this.mat);
        this.kolv.position.y = -0.26;
        this.pivot.add(m, this.kolv);
        this.pivot.scale.setScalar(STOR);
        this.ringer.rot.position.y = -1;
        this.rot.add(this.pivot, this.ringer.rot);
    }
    set henger(ja: boolean) {
        this.pivot.visible = ja;
    }
    /** Et lite rykk, som når den hektes på. */
    rugg(v: number) {
        this.v += v;
    }
    slaa(styrke = 1) {
        // Dyttes alltid den veien den alt er på vei.
        this.v += (this.v < 0 ? -1 : 1) * 2.3 * styrke;
        this.ringer.vis();
    }
    steg(dt: number) {
        this.ringer.steg(dt);
        if (Math.abs(this.v) + Math.abs(this.sving) < 1e-3) return;
        // To små steg, så et hakk i bildet ikke slår den løs.
        for (let i = 0; i < 2; i++) {
            const h = Math.min(dt, 0.05) / 2;
            this.v += (-this.sving * 15 - this.v * 0.42) * h;
            this.v = klem(this.v, -3, 3);
            this.sving += this.v * h;
            this.kv += (-(this.ks + this.sving) * 9 - this.kv * 0.8) * h;
            this.ks = klem(this.ks + this.kv * h, -0.42, 0.42);
        }
        this.pivot.rotation.x = this.sving;
        this.kolv.rotation.x = this.ks;
    }
    dispose() {
        this.pivot.traverse((o) => o instanceof T.Mesh && o.geometry.dispose());
        this.ringer.dispose();
        this.mat.dispose();
    }
}
