// Formene i landet: berghyller med stup, tjern, fosser, steinsøyler, kløfter og trappetrinn i åsene.
// De legges oppå det myke landet i kart.ts, men aldri der det går en vei, renner en elv eller bor folk.

import {
    BYRADIUS,
    DALGROTTA,
    KANT,
    LEIRTAKET,
    STED,
    UTKIKKEN,
    elvVed,
    landIPunkt,
    utenVei,
    landveiVed,
} from './kart';
import { TJERNET } from './oya';
import { bland, jevn, klem, lagTilfeldig, rutetall, stoy } from './tall';

export type Form = {
    /** Berghylle med stup, tjern, hylle med foss, steinsøyler, knaus, eller en botn i fjellet der en stor foss faller. */
    slag: 'bord' | 'tjern' | 'foss' | 'spir' | 'knaus' | 'botn';
    x: number;
    z: number;
    r: number;
    /** Høyden på toppen, og hvor høyt det rager over landet rundt. */
    topp: number;
    h: number;
    /** Retningen rampa går. Fossen faller motsatt vei. */
    vei: number;
    trinn: boolean;
    /** Så langt ut formen rekker. */
    rand: number;
    /** Vannet: midten, radien og høyden på flata. r = 0 betyr at det ikke er noe. */
    vann: { x: number; z: number; r: number; y: number };
};
const INGEN = { x: 0, z: 0, r: 0, y: 0 };

/** De store fossene. Retningen er den vannet faller mot. */
export const STORFOSS = { x: -420, z: -1500, y: 59.65 };
const FASTE: Form[] = [
    // Elva kommer ut av fjellveggen. Fossen synes fra hele dalen.
    {
        slag: 'botn',
        x: STORFOSS.x,
        z: STORFOSS.z,
        r: 34,
        topp: 0,
        h: 0,
        vei: Math.atan2(320, 90) + Math.PI,
        trinn: false,
        rand: 82,
        vann: { x: STORFOSS.x, z: STORFOSS.z, r: 25, y: STORFOSS.y },
    },
    // Fossen, stedet i fjellet som har navn etter den.
    {
        slag: 'botn',
        x: -1330,
        z: -2452,
        r: 27,
        topp: 0,
        h: 0,
        vei: -0.42,
        trinn: false,
        rand: 74,
        vann: { x: -1330, z: -2452, r: 19, y: 196 },
    },
    // Tjernet på øya der alle begynner. Bunnen står i oya.ts.
    {
        slag: 'tjern',
        x: TJERNET.x,
        z: TJERNET.z,
        r: TJERNET.r,
        topp: 0,
        h: 0,
        vei: 0,
        trinn: false,
        rand: 60,
        vann: TJERNET,
    },
];

const STOR = 230,
    LITEN = 78,
    w = new Float32Array(6);
const store = new Map<number, Form | null>(),
    smaa = new Map<number, Form | null>();

/** Ligger punktet trygt unna alt som må være flatt? */
const fritt = (x: number, z: number, r: number) => {
    if (x < KANT.x0 + 300 || x > KANT.x1 - 300 || z < KANT.z0 + 300 || z > KANT.z1 - 300)
        return false;
    if (Math.hypot(x, z) < BYRADIUS + 62 + r) return false;
    if (Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z) < 175 + r) return false;
    if (Math.hypot(x - DALGROTTA.x, z - DALGROTTA.z) < 95 + r) return false;
    if (Math.hypot(x - LEIRTAKET.x, z - LEIRTAKET.z) < 34 + r) return false;
    for (const s of STED) if (s.i && Math.hypot(x - s.x, z - s.z) < 96 + r) return false;
    for (const f of FASTE) if (Math.hypot(x - f.x, z - f.z) < f.rand + r) return false;
    if (landveiVed(x, z).d < 13 + r) return false;
    return elvVed(x, z).d > 20 + r;
};
/** Laveste og høyeste punkt på en ring. */
const ring = (x: number, z: number, r: number): [number, number] => {
    let a = 1e9,
        b = -1e9;
    for (let k = 0; k < 8; k++) {
        const h = utenVei(x + Math.cos(k * 0.785) * r, z + Math.sin(k * 0.785) * r);
        a = Math.min(a, h);
        b = Math.max(b, h);
    }
    return [a, b];
};

const lagStor = (i: number, j: number): Form | null => {
    const r = lagTilfeldig(1 + Math.floor(rutetall(i, j, 811) * 2e9)),
        valg = r(),
        vei = r() * 6.283,
        str = r();
    // Finn en plass i ruta der det er rom for noe.
    for (let n = 0; n < 5; n++) {
        const x0 = (i + 0.36 + r() * 0.28) * STOR,
            z0 = (j + 0.36 + r() * 0.28) * STOR;
        landIPunkt(x0, z0, w);
        let l = 0;
        for (let k = 1; k < 6; k++) if (w[k] > w[l]) l = k;
        const grunn = utenVei(x0, z0);
        if (w[l] < 0.55) {
            // Bauta-steiner i sjøen utenfor kysten.
            if (w[2] > 0.2 && grunn < 2 && grunn > -9 && valg < 0.75 && fritt(x0, z0, 24))
                return {
                    slag: 'spir',
                    x: x0,
                    z: z0,
                    r: 7 + str * 4,
                    topp: 13 + str * 16,
                    h: 13 + str * 16,
                    vei,
                    trinn: false,
                    rand: 44,
                    vann: INGEN,
                };
            continue;
        }
        if (l === 5 || (l === 4 && valg > 0.62)) {
            if (valg < 0.3 || grunn < 4) return null;
            if (!fritt(x0, z0, 30)) continue;
            const h = l === 5 ? 24 + str * 34 : 14 + str * 16;
            return {
                slag: 'spir',
                x: x0,
                z: z0,
                r: 6.5 + r() * 5,
                topp: grunn + h,
                h,
                vei,
                trinn: false,
                rand: 48,
                vann: INGEN,
            };
        }
        // Oppe i de bratte fjellene er det nok former fra før.
        const [lav, hoy] = ring(x0, z0, 44);
        if (hoy - lav > (l === 3 ? 34 : 24) || lav < 3.5) continue;
        if (valg > 0.86) return null;
        if (valg < 0.3 && l !== 4 && hoy - lav < 11) {
            const rad = 13 + str * 19;
            if (!fritt(x0, z0, rad + 6)) continue;
            const [a] = ring(x0, z0, rad);
            return {
                slag: 'tjern',
                x: x0,
                z: z0,
                r: rad,
                topp: a,
                h: 0,
                vei,
                trinn: false,
                rand: rad * 1.25 + 16,
                vann: { x: x0, z: z0, r: rad, y: a - 0.5 },
            };
        }
        const foss = valg < 0.52 && l !== 4,
            rad = (foss ? 24 : 20) + str * 16,
            h = (l === 0 ? 11 : l === 2 ? 13 : 15) + r() * 13;
        if (!fritt(x0, z0, rad + (foss ? 16 : 4))) continue;
        let vann = INGEN;
        if (foss) {
            const vr = 9 + r() * 4,
                a = vei + Math.PI,
                vx = x0 + Math.cos(a) * (rad + vr * 0.72),
                vz = z0 + Math.sin(a) * (rad + vr * 0.72);
            vann = { x: vx, z: vz, r: vr, y: ring(vx, vz, vr)[0] - 0.4 };
        }
        return {
            slag: foss ? 'foss' : 'bord',
            x: x0,
            z: z0,
            r: rad,
            topp: Math.max(grunn, lav) + h,
            h,
            vei,
            trinn: !foss && r() < 0.42,
            rand: Math.min(rad * 1.25 + h * 2.4, STOR * 0.36),
            vann,
        };
    }
    return null;
};
/** Knauser og små stup, tettere enn de store formene. Noe å klatre i overalt. */
const lagSmaa = (i: number, j: number): Form | null => {
    if (rutetall(i, j, 812) > 0.3) return null;
    const x = (i + 0.36 + 0.28 * rutetall(i, j, 813)) * LITEN,
        z = (j + 0.36 + 0.28 * rutetall(i, j, 814)) * LITEN,
        str = rutetall(i, j, 815),
        r = 4.5 + str * 6;
    landIPunkt(x, z, w);
    const land = w[0] + w[1] + w[2] + w[3] + w[4] + w[5];
    if (land < 0.7 || !fritt(x, z, r)) return null;
    const s = storI(x, z);
    if (s && Math.hypot(x - s.x, z - s.z) < s.rand + r) return null;
    const grunn = utenVei(x, z);
    if (grunn < 3) return null;
    const h = 2.6 + str * 3.6 + rutetall(i, j, 816) * 3 * (w[0] > 0.5 ? 0.6 : 1.2);
    return {
        slag: 'knaus',
        x,
        z,
        r,
        topp: grunn + h,
        h,
        vei: rutetall(i, j, 817) * 6.283,
        trinn: false,
        rand: Math.min(r * 1.3 + h * 2.2, LITEN * 0.36),
        vann: INGEN,
    };
};
const hent = (
    m: Map<number, Form | null>,
    C: number,
    lag: (i: number, j: number) => Form | null,
    x: number,
    z: number
) => {
    const i = Math.floor(x / C),
        j = Math.floor(z / C),
        k = (i + 1024) * 4096 + j + 1024;
    let f = m.get(k);
    if (f === undefined) m.set(k, (f = lag(i, j)));
    return f;
};
const storI = (x: number, z: number) => hent(store, STOR, lagStor, x, z);
/** Den store formen i ruta du står i, eller en av de faste. */
export const formVed = (x: number, z: number): Form | null => {
    for (const f of FASTE) if (Math.abs(x - f.x) < f.rand && Math.abs(z - f.z) < f.rand) return f;
    return storI(x, z);
};
/** Alle store former i nærheten. */
export const formerNaer = (x: number, z: number, d: number) => {
    const ut: Form[] = FASTE.filter((f) => Math.hypot(f.x - x, f.z - z) < d);
    for (let i = Math.floor((x - d) / STOR); i <= Math.floor((x + d) / STOR); i++)
        for (let j = Math.floor((z - d) / STOR); j <= Math.floor((z + d) / STOR); j++) {
            const f = storI((i + 0.5) * STOR, (j + 0.5) * STOR);
            if (f && Math.hypot(f.x - x, f.z - z) < d) ut.push(f);
        }
    return ut;
};
export { FASTE as FASTEFORMER };

const strand = (f: Form, x: number, z: number) => {
    const v = f.vann;
    return (
        Math.hypot(x - v.x, z - v.z) -
        v.r * (1 + 0.17 * stoy(x / 11 + v.x, z / 11) + 0.06 * stoy(x / 4, z / 4 + v.z))
    );
};
/** Hvor langt det er til vannkanten i et tjern. Mindre enn 0 er uti. `y` er høyden på vannet. */
export const tjernVed = (x: number, z: number, ut: { d: number; y: number }) => {
    const f = formVed(x, z);
    ut.d = 1e9;
    if (
        f &&
        f.vann.r &&
        Math.abs(x - f.vann.x) < f.vann.r + 40 &&
        Math.abs(z - f.vann.z) < f.vann.r + 40
    ) {
        ut.d = strand(f, x, z);
        ut.y = f.vann.y;
    }
    return ut;
};

const hylle = (f: Form, x: number, z: number, h: number) => {
    const dx = x - f.x,
        dz = z - f.z,
        d = Math.hypot(dx, dz);
    if (d > f.rand) return h;
    const kant = f.r * (1 + 0.16 * stoy(x / 17 + f.r, z / 17) + 0.07 * stoy(x / 6, z / 6)),
        // Én side er slak nok til å gå opp. Resten er stup.
        rampe = jevn((dx * Math.cos(f.vei) + dz * Math.sin(f.vei)) / (d || 1), 0.74, 0.94),
        bred = bland(f.slag === 'knaus' ? 2.6 : 3.4, Math.min(f.h * 2.2, f.rand - f.r), rampe),
        topp = f.topp + 0.7 * stoy(x / 13, z / 13 + f.r);
    let ny = bland(topp, h, jevn(d - kant, 0, bred));
    if (f.trinn)
        ny = Math.max(
            ny,
            bland(topp + f.h * 0.55, h, jevn(d - kant * 0.55, 0, bland(3, f.h * 1.3, rampe)))
        );
    return Math.max(h, ny);
};
const spirer = (f: Form, x: number, z: number, h: number) => {
    let ut = h;
    for (let k = 0; k < 4; k++) {
        const a = f.vei + k * 2.3,
            av = k ? 13 + ((k * 7.3 + f.r * 3) % 14) : 0,
            r = f.r * (k ? 0.72 - k * 0.1 : 1),
            d = Math.hypot(x - f.x - Math.cos(a) * av, z - f.z - Math.sin(a) * av);
        if (d > r + 9) continue;
        const kant = r * (1 + 0.2 * stoy(x / 5 + k, z / 5)),
            topp = f.topp - f.h * (k ? 0.2 + 0.17 * k : 0);
        // Smalest øverst, og bredere fot.
        ut = Math.max(
            ut,
            bland(
                topp + 0.8 * stoy(x / 4, z / 4),
                h,
                Math.pow(jevn(d, kant * 0.55, kant + 3.5), 0.75)
            )
        );
    }
    return ut;
};
const tjern = (f: Form, x: number, z: number, h: number) => {
    const v = f.vann,
        a = Math.abs(x - v.x),
        b = Math.abs(z - v.z);
    if (a > v.r + 34 || b > v.r + 34) return h;
    const d = strand(f, x, z);
    if (d > 13) return h;
    if (d < 0) return Math.min(h, v.y + 0.3 + Math.max(-3.6, d * 0.42));
    // Strandkanten: aldri lavere enn vannet, og slakt opp til landet rundt.
    const kant = v.y + 0.3 + d * 0.1;
    return bland(kant, Math.max(h, kant), jevn(d, 0.5, f.slag === 'tjern' ? 13 : 5));
};

const TRINN = [6.5, 9, 7, 0, 12, 8];
/** Legger formene på landet. `h` er høyden fra kart.ts, og `v` hvor mye det er av hver landsdel. */
export const formet = (x: number, z: number, h: number, v: Float32Array) => {
    const land = v[0] + v[1] + v[2] + v[3] + v[4] + v[5];
    if (land < 0.05) return formSjo(x, z, h);
    const by = Math.hypot(x, z),
        fri =
            jevn(by, 130, 260) *
            jevn(Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z), 165, 230) *
            jevn(land, 0.5, 0.85);
    if (fri > 0 && h > 4) {
        // Åsene går i trinn noen steder, med små stup imellom.
        const m = jevn(stoy(x / 260 + 70, z / 260), 0.04, 0.3) * fri * (1 - v[3]);
        if (m > 0.01) {
            let T = 0;
            for (let l = 0; l < 6; l++) T += v[l] * TRINN[l];
            T = T / land || 8;
            const q = h / T + 0.35 * stoy(x / 70, z / 70 + 30),
                f = Math.floor(q),
                bratt = v[0] + v[2] > 0.5 ? 0.055 : 0.09;
            h += (f + jevn(q - f, 0.5 - bratt, 0.5 + bratt) - q) * T * m * 0.92;
        }
        // Kløfter: smale og dype, i skogen, fjellet og Ildlandet.
        const k = v[1] + v[3] * 0.8 + v[4];
        if (k > 0.3) {
            const n = Math.abs(stoy(x / 330 + 13, z / 330) + 0.3 * stoy(x / 85, z / 85 + 3));
            if (n < 0.06)
                h -= Math.min(
                    h - 3,
                    11 *
                        k *
                        fri *
                        (1 - jevn(n, 0.012, 0.055)) *
                        jevn(stoy(x / 500, z / 500 + 60), -0.25, 0.1)
                );
        }
    }
    const f = formVed(x, z);
    if (f) {
        if (f.slag === 'botn') {
            const d = Math.hypot(x - f.x, z - f.z);
            if (d < f.rand)
                h = bland(
                    f.vann.y + 1,
                    h,
                    Math.pow(jevn(d + 5 * stoy(x / 14, z / 14), f.r, f.rand), 0.8)
                );
        } else if (f.slag === 'spir') h = spirer(f, x, z, h);
        else if (f.slag !== 'tjern') h = hylle(f, x, z, h);
        if (f.vann.r) h = tjern(f, x, z, h);
    }
    const s = hent(smaa, LITEN, lagSmaa, x, z);
    return s ? hylle(s, x, z, h) : h;
};
const formSjo = (x: number, z: number, h: number) => {
    const f = h > -14 ? storI(x, z) : null;
    return f?.slag === 'spir' ? spirer(f, x, z, h) : h;
};

/** Fossene: fra foten av stupet og opp, retningen de faller, og hvor brede de er. */
export type Foss = {
    x: number;
    z: number;
    ut: number;
    bred: number;
    hoy: number;
    y: number;
    langt: number;
};
export const fossAv = (f: Form): Foss | null => {
    if (f.slag !== 'foss' && f.slag !== 'botn') return null;
    const v = f.vann,
        ut = f.vei + Math.PI,
        stor = f.slag === 'botn';
    return {
        x: v.x,
        z: v.z,
        ut,
        y: v.y,
        bred: stor ? klem(v.r * 0.62, 8, 16) : klem(v.r * 0.42, 3, 5.5),
        hoy: stor ? 0 : f.topp - v.y,
        langt: stor ? f.rand + 14 : v.r + 12,
    };
};
