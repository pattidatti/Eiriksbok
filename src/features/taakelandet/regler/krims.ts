// Kong Krimskrams: planen for hula hans, gåtene i den, og hvor langt eleven har kommet i historien.
// Rene regler uten grafikk, så hula kan spilles ferdig i en test og tjeneren kan bruke den samme planen.
//
// Alt om historien står i `sp.gjort`:
//   krims          hvor langt du har kommet, se TRINN
//   krims:oda      du har sett på sporet hos Oda (og det samme for Signe)
//   tatt:<frø>:p   portene som er åpnet i hula i dag, som en bit per port

import type { Spiller } from './spiller';
import { lagTilfeldig } from './tall';

/* ---------- planen ---------- */
export type Planrom = {
    i: number;
    x: number;
    z: number;
    y: number;
    r: number;
    slag: 'rom' | 'nisje' | 'skatt' | 'sal';
};
/** En hule som er tegnet for hånd. Rommene ligger på samme sted hver dag. */
export type Plan = {
    /** Ryggen til trollungen: ingen vegger, bare kanter. Se haug.ts. */
    rygg?: true;
    /** Berget til huldrefolket: ingen åpning i fjellet, for det løfter seg selv. Se bryllup.ts. */
    fest?: true;
    /** Brua til trollet: ute, uten vegger, og plankene kan ryke. Se brutroll.ts. */
    bru?: true;
    rom: Planrom[];
    /** Fra og til, som plassen i `rom`, og halve bredden. */
    ganger: [number, number, number][];
    /** Porter som må åpnes: nummer, og gangen den står i. */
    porter: { id: number; gang: number }[];
    /** Rom med et bål du våkner ved, i tillegg til det første. */
    baal: { rom: number; x: number; z: number }[];
    soyler: [number, number, number][];
    olje: [number, number, number][];
    /** Her står det noe fra før, så ingen stein eller sopp havner der. */
    holdes: [number, number, number][];
    /** Skrothauger i en ring: rommet, hvor mange det er plass til, hvor de begynner, og hvor store. */
    hauger: [rom: number, n: number, fase: number, s: number][];
    trone: [x: number, z: number, vei: number];
    /** Fargene i hvert rom. */
    soner: Record<number, number>;
};
export type P = { x: number; z: number };
const paa = (m: P, v: number, d: number): P => ({
    x: m.x + Math.sin(v) * d,
    z: m.z + Math.cos(v) * d,
});

/** Rommene, så de kan nevnes ved navn. */
export const ROM = { klokker: 2, bakhold: 3, speil: 4, topp: 5, lunta: 6, konge: 7 } as const;
const KLOKKEROM = { x: 0, z: -24 },
    SPEILROM = { x: 46, z: -26 },
    TOPPEN = { x: 46, z: -76 },
    LUNTEROM = { x: 18, z: -86 },
    KONGEROM = { x: -17, z: -78 };

/* ---------- rom 2: klokkene ---------- */
/** De fire klokkene står i en halvsirkel. Den første er dypest. */
export const KLOKKER: (P & { r: number })[] = [-1.95, -0.7, 0.7, 1.95].map((v) => {
    const a = v + 3.35;
    return { ...paa(KLOKKEROM, a, 5.9), r: a + Math.PI };
});
/** Så mange toner er det i hver runde. */
export const RUNDER = [2, 3, 4];
/** Melodien for i dag. Aldri den samme klokka to ganger på rad, og alle fire er med. */
export const melodien = (fro: number): number[] => {
    const r = lagTilfeldig(fro * 97 + 41),
        l = [0, 1, 2, 3];
    // De første tallene er nesten like fra dag til dag.
    for (let i = 0; i < 6; i++) r();
    for (let i = 3; i > 0; i--) {
        const k = Math.floor(r() * (i + 1));
        [l[i], l[k]] = [l[k], l[i]];
    }
    return l;
};
/** Du har slått på noen klokker. `null` er at du er midt i runden. */
export const spilte = (melodi: number[], runde: number, slaatt: number[]) => {
    if (slaatt.some((k, i) => k !== melodi[i])) return 'feil' as const;
    return slaatt.length >= RUNDER[runde] ? ('riktig' as const) : null;
};

/* ---------- rom 4: lyset ---------- */
/** Statuene med krystall. De sender lyset dit de ser, og hvert slag snur dem en åttedels runde. */
export const SPEIL: (P & { vei: number })[] = [
    { x: SPEILROM.x - 5.5, z: SPEILROM.z + 4.5, vei: 0 },
    { x: SPEILROM.x + 4, z: SPEILROM.z + 4.5, vei: 2 },
    { x: SPEILROM.x, z: SPEILROM.z + 0.5, vei: 1 },
];
/** Øyet over porten, og det skjulte øyet i veggen til skattkammeret. */
export const OYNE: (P & { port: number })[] = [
    { x: SPEILROM.x, z: SPEILROM.z - 10.6, port: ROM.speil },
    { x: SPEILROM.x + 10.6, z: SPEILROM.z + 0.5, port: 104 },
];
const RETNING = Math.PI / 4;
export type Lysvei = { punkter: P[]; oye: number };
/** Veien lyset går fra den første statuen. `lengde` svarer med hvor langt det er til veggen. */
export const lysveien = (veier: number[], lengde: (p: P, v: number) => number): Lysvei => {
    const punkter: P[] = [{ x: SPEIL[0].x, z: SPEIL[0].z }],
        sett = new Set([0]);
    let naa = 0;
    for (;;) {
        const fra = SPEIL[naa],
            v = (veier[naa] % 8) * RETNING,
            ux = Math.sin(v),
            uz = Math.cos(v),
            /** Så langt framme punktet er, hvis strålen går rett gjennom det. */
            treff = (p: P, r: number) => {
                const dx = p.x - fra.x,
                    dz = p.z - fra.z,
                    fram = dx * ux + dz * uz;
                return fram > 0.5 && Math.abs(dx * uz - dz * ux) < r ? fram : 1e9;
            };
        let best = 1e9,
            neste = -1;
        SPEIL.forEach((q, i) => {
            const d = i === naa ? 1e9 : treff(q, 0.35);
            if (d < best) {
                best = d;
                neste = i;
            }
        });
        if (neste >= 0) {
            punkter.push({ x: SPEIL[neste].x, z: SPEIL[neste].z });
            // Går lyset i ring, stopper det der det har vært.
            if (sett.has(neste)) return { punkter, oye: -1 };
            sett.add(neste);
            naa = neste;
            continue;
        }
        const oye = OYNE.findIndex((q) => treff(q, 0.7) < 1e9),
            d = oye >= 0 ? treff(OYNE[oye], 0.7) : lengde(fra, v);
        punkter.push({ x: fra.x + ux * d, z: fra.z + uz * d });
        return { punkter, oye };
    }
};

/* ---------- gangen opp til rom 5: steinene ---------- */
export const RULL = {
    x: SPEILROM.x,
    /** Der de slippes, og der de går i knas. */
    fra: TOPPEN.z + 7.6,
    til: SPEILROM.z - 13.4,
    fart: 8.2,
    /** Sekunder mellom hver. */
    hvert: 3.1,
    r: 1.65,
    skade: 13,
};
export const NISJER = [
    { x: RULL.x + 4.1, z: -43.5 },
    { x: RULL.x - 4.1, z: -51.5 },
    { x: RULL.x + 4.1, z: -59.5 },
];
/** Står du i veien for en stein som er her? */
export const truffetAvStein = (steinZ: number, p: P) =>
    Math.abs(p.x - RULL.x) < 2.25 && Math.abs(p.z - steinZ) < RULL.r + 0.3;

/* ---------- rom 6: lunta ---------- */
const kongen = Math.atan2(KONGEROM.x - LUNTEROM.x, KONGEROM.z - LUNTEROM.z);
/** Tønnene som sprenger porten. */
export const TONNER = paa(LUNTEROM, kongen, 9.2);
/** Der lunta begynner, og hullet midt i den. */
export const LUNTESTART = paa(LUNTEROM, kongen + Math.PI, 6.2);
const LUNTE = Array.from({ length: 18 }, (_, i) => {
    const u = i / 17,
        s = Math.sin(u * Math.PI * 2) * 1.5;
    return {
        x: LUNTESTART.x + (TONNER.x - LUNTESTART.x) * u + Math.cos(kongen) * s,
        z: LUNTESTART.z + (TONNER.z - LUNTESTART.z) * u - Math.sin(kongen) * s,
        u,
    };
});
export const HULLET = LUNTE[8];
/** Oljen som ligger der fra før. Den er borte midt på, og der må du helle ny. */
export const LUNTA: [number, number, number][] = LUNTE.filter(
    (p) => Math.hypot(p.x - HULLET.x, p.z - HULLET.z) > 2.6
).map((p) => [p.x, p.z, 0.95]);
/** Kurven med krukker. */
export const KURVEN = paa(LUNTEROM, kongen + 1.9, 7.2);

/** Tårnklokka, snudd opp ned over et bål. Tussene koker suppe i den. */
export const SUPPA = paa(KONGEROM, kongen + 2.45, 11.6);
/** Forsiden av suppa er mot midten av salen. */
export const SUPPEVEI = Math.atan2(KONGEROM.x - SUPPA.x, KONGEROM.z - SUPPA.z);

/** Trona står innerst, rett mot porten. */
const TRONA = paa(KONGEROM, kongen, 12.9);

/* ---------- alt sammen ---------- */
const romliste: Planrom[] = [
    { i: 1, x: 0, z: 0, y: 0, r: 6.8, slag: 'rom' },
    { i: 2, ...KLOKKEROM, y: -1.3, r: 9.6, slag: 'rom' },
    { i: 3, x: 22, z: -38, y: -2.6, r: 9.2, slag: 'rom' },
    { i: 4, ...SPEILROM, y: -3.9, r: 10.8, slag: 'rom' },
    { i: 5, ...TOPPEN, y: -2.9, r: 9, slag: 'rom' },
    { i: 6, ...LUNTEROM, y: -4.2, r: 11, slag: 'rom' },
    { i: 7, ...KONGEROM, y: -5.5, r: 15.5, slag: 'sal' },
    { i: 104, x: SPEILROM.x + 19.5, z: SPEILROM.z + 0.5, y: -3.9, r: 4.6, slag: 'skatt' },
    ...NISJER.map((n) => ({ i: 105, ...n, y: -3.4, r: 2.4, slag: 'nisje' as const })),
];
export const KRIMSPLAN: Plan = {
    rom: romliste,
    ganger: [
        [0, 1, 2.4],
        [1, 2, 2.4],
        [2, 3, 2.4],
        [3, 4, 2.4],
        [4, 5, 2.5],
        [5, 6, 2.7],
        [3, 7, 1.9],
    ],
    porter: [
        { id: ROM.klokker, gang: 1 },
        { id: ROM.bakhold, gang: 2 },
        { id: ROM.speil, gang: 3 },
        { id: ROM.lunta, gang: 5 },
        { id: 104, gang: 6 },
    ],
    baal: [{ rom: ROM.topp, x: TOPPEN.x + 4.6, z: TOPPEN.z - 3.4 }],
    soyler: [0.55, 2.2, 4.08, 5.73].map((v) => {
        const p = paa(KONGEROM, v, 8.6);
        return [p.x, p.z, 1.15];
    }),
    olje: LUNTA,
    holdes: [
        [KLOKKEROM.x, KLOKKEROM.z, 3],
        ...KLOKKER.map((k): [number, number, number] => [k.x, k.z, 1.7]),
        ...SPEIL.map((k): [number, number, number] => [k.x, k.z, 1.8]),
        [KURVEN.x, KURVEN.z, 1.6],
        [TONNER.x, TONNER.z, 2.4],
        [SUPPA.x, SUPPA.z, 2.4],
        ...LUNTE.map((p): [number, number, number] => [p.x, p.z, 1.2]),
    ],
    hauger: [
        [1, 7, 0.7, 0.8],
        [ROM.bakhold, 9, 0.2, 1],
        [ROM.topp, 7, 0.5, 0.9],
        [ROM.konge, 17, 0.1, 1.15],
    ],
    trone: [TRONA.x, TRONA.z, kongen + Math.PI],
    soner: { 1: 0, 2: 4, 3: 0, 4: 1, 5: 2, 6: 5, 7: 0 },
};

/* ---------- historien ---------- */
export const TRINN = {
    /** Rolf har fortalt om klokka. Du ser etter spor hos Oda og Signe. */
    spor: 1,
    /** Tyven går blant folk på torget. Finn ham. */
    finn: 2,
    /** Han stikker av, og du løper etter. */
    jakt: 3,
    /** Han hoppet ned i hula. */
    hule: 4,
    /** Kongen er slått, og du har tingene. Klokka skal henges opp i tårnet. */
    lever: 5,
    ferdig: 6,
} as const;
type Eier = Pick<Spiller, 'gjort'>;
export const trinnet = (s: Eier) => s.gjort.krims ?? 0;
/** Har du tatt tilbake pengekassa for Sigrun, er du klar. Da har du et sverd, og du har øvd på å slåss. */
export const kanBegynne = (s: Eier) => {
    const g = s.gjort;
    return (
        !trinnet(s) &&
        !!g.iland &&
        !!(g['prove:vaktsjef1'] || g.skjote || g['kjempe:dal'] || g['laert:alt'])
    );
};
export const iGang = (s: Eier) => trinnet(s) > 0 && trinnet(s) < TRINN.ferdig;
export const VITNER = ['kokk', 'klesbod'] as const;
export type Vitne = (typeof VITNER)[number];
export const sett = (s: Eier, v: Vitne) => !!s.gjort[`krims:${v}`];
/** Videre i historien, men aldri tilbake. */
export const videre = (s: Eier, til: number) => {
    if (trinnet(s) >= til) return false;
    s.gjort.krims = til;
    return true;
};

/* ---------- det de sier ---------- */
export type Gest = 'vinke' | 'peke' | 'prate' | 'juble' | null;
export type Replikk = [hvem: string, tekst: string, gest?: Gest];
/** Høyst ti ord i hver, og én ting om gangen. */
export const SIER = {
    roper: 'Tyv! Tyv! Klokka i tårnet er borte!',
    start: [
        ['utroper', 'Noen har stjålet klokka i tårnet!', 'peke'],
        ['utroper', 'Nå må jeg rope ut timene selv.', 'prate'],
        ['utroper', 'Oda og Signe mistet også noe. Spør dem!', 'peke'],
    ],
    kokk: [
        ['kokk', 'Den største gryta mi er vekk!', 'prate'],
        ['kokk', 'Se der. Noen har tråkket i sota.', 'peke'],
    ],
    kokkSett: [
        ['kokk', 'Så små føtter! Og ingen sko.', 'prate'],
        ['kokk', 'Seks føtter? Det er rart.', 'prate'],
    ],
    klesbod: [
        ['klesbod', 'Kongekappa mi er borte! Den røde!', 'prate'],
        ['klesbod', 'Tyven rev den opp på kroken der.', 'peke'],
    ],
    klesbodSett: [
        ['klesbod', 'Grønne hår? Det var ikke et menneske.', 'prate'],
        ['klesbod', 'Han tok en stor frakk også.', 'prate'],
    ],
    finn: [
        ['utroper', 'Tyven er her ennå. Jeg så små fotspor!', 'prate'],
        ['utroper', 'Snakk med de fremmede på torget.', 'peke'],
    ],
    venter: ['Har du spurt både Oda og Signe?', 'Jeg er helt hes. Finn klokka!'],
    lett: ['Se på føttene. Og hør godt etter.'],
    heng: ['Heng den opp i tårnet! Tussene knuste trappa.'],
    hengt: [
        ['utroper', 'Klokka! Hør så fint den slår!', 'juble'],
        ['kokk', 'Og gryta mi! Full av bulker!', 'juble'],
        ['klesbod', 'Kappa lukter tusse. Men den er hel!', 'juble'],
        ['utroper', 'Behold krona. Den stjal han sikkert også.', 'prate'],
        ['utroper', 'Han har en søster. Hun samler på hus.', 'prate'],
    ],
} satisfies Record<string, string | string[] | Replikk[]>;
/** De fremmede på torget. Bare én av dem er tyven. */
export const FREMMEDE: {
    id: 'bonde' | 'feier' | 'frakk';
    navn: string;
    rolle: string;
    prat: string[];
    /** Svaret når du sier at det er hen. */
    nei: string;
}[] = [
    {
        id: 'bonde',
        navn: 'Gunnar',
        rolle: 'Selger kål',
        prat: ['Kål! Fin kål! Nesten ingen mark!'],
        nei: 'Meg? Jeg har størrelse 47 i sko!',
    },
    {
        id: 'feier',
        navn: 'Frida',
        rolle: 'Feier piper',
        prat: ['Sot? Ja, det er jobben min.'],
        nei: 'Jeg var på et tak i hele natt!',
    },
    {
        id: 'frakk',
        navn: 'Herr Menneske',
        rolle: 'Helt vanlig mann',
        prat: ['God dag! Fint vær for oss mennesker.', 'Au! Ikke stå på hodet mitt!'],
        nei: 'Øh. LØP!',
    },
];
export const ERTER = [
    'Hi hi! For treg!',
    'Kom igjen da!',
    'Beina dine er for lange!',
    'Ta meg om du kan!',
    'Kongen blir så glad!',
];
/** Det du hører nede i hula. */
export const KONGEN = {
    inne: ['Hvem lukter på suppa mi?', 'MINE ting! Alt er MITT!'],
    /** Det kokkene sier når de stikker av. */
    kokk: 'Suppa er ferdig! Vi går!',
    gryte: 'Ikke hatten min!',
    kappe: 'Nå fryser jeg!',
    svimmel: 'Hvem flyttet veggen?',
    slutt: 'Jeg ville bare ha noe fint...',
    unger: 'Kongen falt! Løp!',
};
/** Navnet på hvert rom, og hva du skal gjøre der. */
export const ROMTEKST: Record<number, [navn: string, gjor: string]> = {
    [ROM.klokker]: ['De syngende klokkene', 'Hør på melodien. Slå den samme.'],
    [ROM.bakhold]: ['Lageret', 'Det er noen bak tønnene'],
    [ROM.speil]: ['Lyshallen', 'Slå på statuene, så snur de seg'],
    [ROM.topp]: ['Toppen', 'Hvil deg ved bålet'],
    [ROM.lunta]: ['Oljerommet', 'Krukkene står i kurven. Lunta har et hull.'],
};

/* ---------- portene ---------- */
/** Alle numrene en port kan ha, også i de andre hulene. Plassen ligger i lagringen, så nye legges til sist. */
export const PORTNR = [...KRIMSPLAN.porter.map((p) => p.id), 5];
export const aapnePorter = (s: Eier, fro: number) =>
    PORTNR.filter((_, i) => ((s.gjort[`tatt:${fro}:p`] ?? 0) >> i) & 1);
export const huskPort = (s: Eier, fro: number, id: number) => {
    const i = PORTNR.indexOf(id),
        k = `tatt:${fro}:p`;
    if (i >= 0) s.gjort[k] = (s.gjort[k] ?? 0) | (1 << i);
};
