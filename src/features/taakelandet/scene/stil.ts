// Utseendet på verden: «Kaldt nord». Grått vær, mose, våt stein og lav sol.
//
// Her står fargene på alt som bygges, lyset gjennom døgnet, hvor slitt flatene er, og hvordan det ferdige
// bildet ser ut. Morgen og kveld glir over i «Gyllen kveld», og når det skyer til og regner, i «Uvær».

export type Stemning = {
    /** Klokka, 0-24. */
    t: number;
    sol: string;
    styrke: number;
    opp: string;
    ned: string;
    fyll: number;
    topp: string;
    dis: string;
    varm: string;
    natt: number;
    /** Hvor tett den lave tåka i dalene er. */
    lav: number;
    /** Hvor mye av «Gyllen kveld» det er i bildet. */
    gull?: number;
};
/**
 * Lufta i en landsdel: farge, hvor mye den slår inn, hvor mye tettere disen er, ekstra lav tåke, lyset i skyggene,
 * hvor mye det fjerne får luftfargen (dybden), og fargen sola får der og hvor mye.
 */
export type Luft = [string, number, number, number, number, number, string, number];
type Tre3 = [number, number, number];

export type Stil = {
    /** Hvordan fargene på modellene gjøres om. */
    farge: {
        /** Hvor mye av fargen som blir igjen, og det sterkeste den får være. */
        mett: number;
        tak: number;
        /** Mørke og lyse farger dras mot disse, så alt ser ut til å høre til samme verden. */
        mork: string;
        lys: string;
        mye: number;
        /** Hvor lyst alt er, og hvor mye mørkere det mørke blir. */
        styrke: number;
        gamma: number;
    };
    /** Marka: farger som erstatter dem landet ellers har. Rekkefølgen er vanlig, lys, mørk, berg. */
    mark: Record<
        'dal' | 'skog' | 'kyst' | 'fjell' | 'ild' | 'taake',
        [string, string, string, string]
    >;
    grunn: Record<'sno' | 'sand' | 'vei' | 'by' | 'barn' | 'mose', string>;
    skog: Record<'dal' | 'skog' | 'kyst' | 'fjell' | 'ild' | 'taake', string>;
    /** Løv: mørk, mellom og lys. */
    lauv: {
        eik: Tre3s;
        ask: Tre3s;
        lind: Tre3s;
        bjork: Tre3s;
        furu: Tre3s;
        gran: Tre3s;
        snogran: Tre3s;
    };
    /** Slitasje på det som er bygd: korn, mose på det som vender opp, skitt, og hvor blankt det er. */
    slitt: { korn: number; mose: number; mosefarge: Tre3; skitt: number; glans: number };
    stemning: Stemning[];
    luft: Luft[];
    /** Hvor tett disen er, i forhold til vanlig. */
    dis: number;
    himmel: {
        /** Hvor mye av himmelen som er dekket, 0-1, og hvor store skyene er. */
        dekke: number;
        stor: number;
        /** Harde kanter gir godværsskyer, myke gir et grått dekke. */
        myk: number;
    };
    eksponering: number;
    /** Siste behandling av bildet, til vanlig, i gyllent lys og i uvær. */
    grad: { vanlig: Grad; gull: Grad; uvaer: Grad };
    /** Det lyset og lufta dras mot når det er helt overskyet. */
    uvaer: Drag & { tett: number };
};
/** Kontrast, metning, farge i skyggene og i det lyse, og hvor mørke hjørnene er. */
type Grad = { kontrast: number; mett: number; skygge: Tre3; lys: Tre3; hjorner: number };
type Drag = Partial<Record<'sol' | 'opp' | 'ned' | 'topp' | 'dis' | 'varm', [string, number]>> & {
    styrke: number;
    fyll: number;
    lav: number;
};
type Tre3s = [string, string, string];

export const STIL: Stil = {
    farge: {
        mett: 0.52,
        tak: 0.42,
        mork: '#1d2326',
        lys: '#a9a79b',
        mye: 0.3,
        styrke: 0.74,
        gamma: 1.22,
    },
    mark: {
        dal: ['#5b6034', '#82784a', '#3f4a2c', '#5f6365'],
        skog: ['#434a2c', '#625a38', '#2e3a28', '#565a5c'],
        kyst: ['#6b6c48', '#8f8661', '#4f583e', '#6d6b68'],
        fjell: ['#6a6644', '#857b56', '#4c523c', '#5d6166'],
        ild: ['#453733', '#5d463b', '#2f2829', '#3f393b'],
        taake: ['#4d5157', '#686a6c', '#363b44', '#4b4f58'],
    },
    grunn: {
        sno: '#ccd8e6',
        sand: '#8f8873',
        vei: '#6a5a45',
        by: '#6b6350',
        barn: '#4e3b25',
        mose: '#6b7030',
    },
    skog: {
        dal: '#39452a',
        skog: '#22302a',
        fjell: '#28352f',
        kyst: '#434c31',
        ild: '#2b2524',
        taake: '#3c414b',
    },
    lauv: {
        eik: ['#323b20', '#5c6030', '#8f8646'],
        ask: ['#333e25', '#616532', '#968a4a'],
        lind: ['#374023', '#6a6833', '#a4954c'],
        bjork: ['#4c4a22', '#8d7a34', '#c4a24c'],
        furu: ['#293a30', '#45583e', '#75794f'],
        gran: ['#1d2c27', '#31463c', '#566650'],
        snogran: ['#1c2a2a', '#7f8f94', '#c9d2d8'],
    },
    slitt: { korn: 1, mose: 0.75, mosefarge: [0.13, 0.15, 0.045], skitt: 0.6, glans: 0.55 },
    // prettier-ignore
    stemning: [
        { t: 0,    sol: '#8fb0dc', styrke: 1.0,  opp: '#5c79a8', ned: '#23282f', fyll: 1.5,  topp: '#0a1220', dis: '#1e2c3e', varm: '#4a6184', natt: 1,    lav: 0.0035 },
        { t: 4.6,  sol: '#8fb0dc', styrke: 0.95, opp: '#607da8', ned: '#262b32', fyll: 1.5,  topp: '#101a2a', dis: '#2f3f52', varm: '#6b7890', natt: 1,    lav: 0.006 },
        { t: 5.9,  sol: '#ffa268', styrke: 2.2,  opp: '#8294b0', ned: '#4b4641', fyll: 1.5,  topp: '#34455a', dis: '#8d8c8d', varm: '#e0a274', natt: 0.35, lav: 0.009 },
        { t: 7.2,  sol: '#f8caa0', styrke: 3.0,  opp: '#93a5bd', ned: '#5b564a', fyll: 1.45, topp: '#4e6379', dis: '#a9aca9', varm: '#f0c492', natt: 0,    lav: 0.008 },
        { t: 9.4,  sol: '#f6e4cb', styrke: 3.1,  opp: '#9bb0c6', ned: '#5f5b4a', fyll: 1.75, topp: '#566f88', dis: '#a9b4ba', varm: '#ecd8b6', natt: 0,    lav: 0.0032 },
        { t: 13,   sol: '#f2ece0', styrke: 3.1,  opp: '#a3b7ca', ned: '#605e4e', fyll: 1.75, topp: '#587189', dis: '#a8b5bd', varm: '#dcd9cd', natt: 0,    lav: 0.0016 },
        { t: 16.6, sol: '#fadfb8', styrke: 3.3,  opp: '#9aabc0', ned: '#5d5546', fyll: 1.7,  topp: '#526679', dis: '#a8aba8', varm: '#eccd9d', natt: 0,    lav: 0.0024 },
        { t: 18.6, sol: '#ff9c5a', styrke: 3.4,  opp: '#7f8fae', ned: '#4c423b', fyll: 1.75, topp: '#3b4a60', dis: '#94837a', varm: '#ee9d58', natt: 0.15, lav: 0.0045 },
        { t: 19.7, sol: '#d97a58', styrke: 1.8,  opp: '#64779b', ned: '#322f33', fyll: 1.45, topp: '#1f2b3e', dis: '#5a5559', varm: '#b9694a', natt: 0.7,  lav: 0.005 },
        { t: 21,   sol: '#8fb0dc', styrke: 1.0,  opp: '#5c79a8', ned: '#23282f', fyll: 1.5,  topp: '#0c1524', dis: '#223042', varm: '#4e6587', natt: 1,    lav: 0.004 },
        { t: 24,   sol: '#8fb0dc', styrke: 1.0,  opp: '#5c79a8', ned: '#23282f', fyll: 1.5,  topp: '#0a1220', dis: '#1e2c3e', varm: '#4a6184', natt: 1,    lav: 0.0035 },
    ],
    // prettier-ignore
    luft: [
        ['#b7c3a2', 0.3,  1,   0.0005, 1.22, 0.36, '#ffd596', 0.22],
        ['#5c9484', 0.55, 1.7, 0.0022, 1.85, 0.46, '#d2e89c', 0.25],
        ['#9cc4d8', 0.45, 1.2, 0.0012, 1.22, 0.38, '#fff0cc', 0.12],
        ['#aec6ee', 0.45, 1.4, 0,      1.15, 0.36, '#d8e6ff', 0.2],
        ['#a8533a', 0.7,  2.4, 0.002,  1.2,  0.48, '#ff965a', 0.4],
        ['#776a9e', 0.7,  5.2, 0.013,  1.35, 0.4,  '#c2b0ff', 0.35],
    ],
    dis: 1.7,
    himmel: { dekke: 0.8, stor: 1, myk: 0.8 },
    eksponering: 1.5,
    // prettier-ignore
    grad: {
        vanlig: { kontrast: 1.22, mett: 0.96, skygge: [0.93, 0.99, 1.07], lys: [1.02, 1.01, 0.97], hjorner: 0.26 },
        gull:   { kontrast: 1.25, mett: 1.06, skygge: [0.93, 0.98, 1.08], lys: [1.08, 1.01, 0.88], hjorner: 0.28 },
        uvaer:  { kontrast: 1.26, mett: 0.86, skygge: [0.9, 1, 1.1],      lys: [0.99, 1.01, 1.01], hjorner: 0.34 },
    },
    uvaer: {
        sol: ['#b4c4cf', 0.8],
        varm: ['#a9b6b8', 0.75],
        dis: ['#76858c', 0.7],
        topp: ['#36434e', 0.75],
        opp: ['#8a9fb0', 0.4],
        styrke: 0.5,
        fyll: 1.25,
        lav: 2.4,
        tett: 1.45,
    },
};

/* ---------- Gyllen kveld ---------- */
const bland2 = (a: string, b: string, t: number) =>
    '#' +
    [1, 3, 5]
        .map((i) => {
            const x = parseInt(a.slice(i, i + 2), 16),
                y = parseInt(b.slice(i, i + 2), 16);
            return Math.round(x + (y - x) * t)
                .toString(16)
                .padStart(2, '0');
        })
        .join('');
const GULL: Drag = {
        sol: ['#ffb060', 0.72],
        varm: ['#ffbe6a', 0.75],
        dis: ['#cfa878', 0.5],
        topp: ['#4f6272', 0.4],
        ned: ['#6a5238', 0.4],
        styrke: 1.22,
        fyll: 0.86,
        lav: 1.4,
    },
    /** Hvor gyllent det er på hvert klokkeslett i tabellen. Midt på dagen er det bare kaldt og grått. */
    NAAR: Record<number, number> = { 5.9: 0.9, 7.2: 1, 9.4: 0.25, 16.6: 0.9, 18.6: 1, 19.7: 0.6 };
STIL.stemning = STIL.stemning.map((s) => {
    const m = NAAR[s.t] ?? 0,
        ut = { ...s, gull: m };
    for (const k of ['sol', 'opp', 'ned', 'topp', 'dis', 'varm'] as const) {
        const d = GULL[k];
        if (d) ut[k] = bland2(s[k], d[0], d[1] * m);
    }
    ut.styrke *= 1 + (GULL.styrke - 1) * m;
    ut.fyll *= 1 + (GULL.fyll - 1) * m;
    ut.lav *= 1 + (GULL.lav - 1) * m;
    return ut;
});

const MINNE = new Map<string, string>();
// Fargene som er valgt for hånd, skal ikke gjøres om én gang til.
for (const del of [STIL.mark, STIL.grunn, STIL.skog, STIL.lauv])
    for (const f of Object.values(del).flat()) MINNE.set(f, f);

/* ---------- fargene ---------- */
const les = (h: string): Tre3 => {
    const n = parseInt(
        h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1, 7),
        16
    );
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
/**
 * Gjør en farge om til stilen: mattere, dratt mot verdens egne farger, og uten rosa og lilla.
 * Med `bare` endres bare hvor sterk fargen er. Det brukes på deler som ganges med en farge til.
 */
export const stilfarge = (h: string, bare = false): string => {
    if (h[0] !== '#') return h;
    const nokkel = bare ? '!' + h : h,
        har = MINNE.get(nokkel);
    if (har) return har;
    const c = les(h),
        f = STIL.farge,
        maks = Math.max(...c),
        minst = Math.min(...c),
        l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11,
        d = maks - minst;
    // Fargetonen, 0-6. Lilla og rosa hører til i eventyret, så de mister mest.
    let tone = 0;
    if (d > 0.001)
        tone =
            maks === c[0]
                ? ((c[1] - c[2]) / d + 6) % 6
                : maks === c[1]
                  ? (c[2] - c[0]) / d + 2
                  : (c[0] - c[1]) / d + 4;
    const lilla = Math.max(0, 1 - Math.abs(tone - 4.9) / 0.95),
        gronn = Math.max(0, 1 - Math.abs(tone - 2.4) / 1.1),
        sterk = Math.min(
            f.mett * (1 - lilla * 0.72) * (1 - gronn * 0.3),
            f.tak / Math.max(d, 0.01),
            // Mørkeblått og mørkelilla ser sterke ut selv om de er dempet.
            tone > 3.4 && tone < 5.7 ? (0.36 * maks) / Math.max(d, 0.01) : 1
        ),
        A = les(f.mork),
        B = les(f.lys),
        ut = c.map((v, i) => {
            let q = l + (v - l) * sterk;
            if (bare) return q;
            q = Math.pow(Math.max(q, 0), f.gamma) * f.styrke;
            return q + (A[i] + (B[i] - A[i]) * l - q) * f.mye;
        }),
        r =
            '#' +
            ut
                .map((v) =>
                    Math.round(Math.max(0, Math.min(1, v)) * 255)
                        .toString(16)
                        .padStart(2, '0')
                )
                .join('');
    MINNE.set(nokkel, r);
    return r;
};
/** Det samme for en ferdig blandet farge (lineær), rett i fargen selv. */
export const stilblanding = <F extends { r: number; g: number; b: number }>(c: F): F => {
    const h = [c.r, c.g, c.b].map((v) => {
            const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
            // Fem trinn av 255 synes ikke, og holder lista over kjente farger kort.
            return Math.round(Math.max(0, Math.min(1, s)) * 51) * 5;
        }),
        u = les(stilfarge('#' + h.map((v) => v.toString(16).padStart(2, '0')).join('')));
    [c.r, c.g, c.b] = u.map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    return c;
};
const n = (v: number) => {
    const t = String(+v.toFixed(4));
    return /[.e]/.test(t) ? t : t + '.';
};
export const v3 = (v: Tre3) => `vec3(${v.map(n).join(',')})`;
export const tall = n;
/**
 * Siste behandling av fargene, slik de vises på skjermen. `p` er plassen på skjermen, 0-1.
 * `gradU` sier hvor gyllent det er (x) og hvor mye uvær det er (y). Under null er behandlingen av, til
 * bilder som skal inn i verden igjen.
 */
export const GRAD = () => {
    const { vanlig: a, gull: b, uvaer: c } = STIL.grad,
        tre = (f: (g: Grad) => string) => `mix(mix(${f(a)}, ${f(b)}, gradU.x), ${f(c)}, gradU.y)`;
    return `uniform vec2 gradU;
vec3 grad(vec3 c, vec2 p) {
 if (gradU.x < 0.) return c;
 c = clamp(c, 0., 1.); float l = dot(c, vec3(.3, .59, .11));
 c = mix(vec3(l), c, ${tre((g) => n(g.mett))});
 c = mix(c, c * c * (3. - 2. * c), ${tre((g) => n((g.kontrast - 1) * 1.6))});
 c *= mix(${tre((g) => v3(g.skygge))}, ${tre((g) => v3(g.lys))}, smoothstep(.1, .75, l));
 vec2 h = (p - .5) * vec2(1., .85); c *= 1. - ${tre((g) => n(g.hjorner))} * smoothstep(.12, .62, dot(h, h) * 1.55);
 // Skyggene blir aldri helt svarte, så du ser hva som er i dem.
 return max(c, 0.) * .975 + vec3(.012, .015, .019);
}
`;
};
