// Glidevingen, som du bygger sammen med Falk på Utkikken. Det tar lang tid, og hver del er en tur ut i landet:
//   ramma    tre og jernbarrer
//   duken    silke fra Storskogen og skinn
//   fjærene  fra ørnereirene oppå de bratte toppene i Fjellet
//   prøven   ned gjennom ringene bak Falk, når du klatrer godt nok til å tåle høyden
// Materialene gir du ham litt om gangen, og ingenting forsvinner. De som hadde vinge før Falk kom, har den ennå.

import { UTKIKKEN, bakke } from './kart';
import { ENGA } from './skog';
import { niva, teller, type Spiller } from './spiller';
import { klem, vinkel } from './tall';
import { antall, ta, type Tingen } from './ting';

/** Så godt må du klatre før Falk lar deg hoppe. */
export const FLYNIVA = 20;
export const FJAER = 3;
export type Vingedel = 'ramma' | 'duken' | 'fjaer';
type Byggedel = { navn: string; om: string; trengs: [Tingen, number][]; fjaer?: number };
export const VINGEDELER: Record<Vingedel, Byggedel> = {
    ramma: {
        navn: 'Ramma',
        om: 'Lett tre, med jern der det bøyer seg.',
        trengs: [
            ['tre', 40],
            ['jernbarre', 8],
        ],
    },
    duken: {
        navn: 'Duken',
        om: 'Silke er tynt, men vinden slipper ikke gjennom.',
        trengs: [
            ['silke', 24],
            ['skinn', 10],
        ],
    },
    fjaer: {
        navn: 'Fjærene',
        om: 'Med ørnefjær ytterst kan du svinge.',
        trengs: [],
        fjaer: FJAER,
    },
};
export const DELENE = Object.keys(VINGEDELER) as Vingedel[];
/** Hvor langt du har kommet. `hils` før du har møtt Falk, og null når du har vingen. */
export type Vingesteg = 'hils' | Vingedel | 'prove';
type Eier = Pick<Spiller, 'gjort'>;
export const steget = (s: Eier): Vingesteg | null => {
    const g = s.gjort;
    if (g.vinge) return null;
    if (!g['mott:falk']) return 'hils';
    return DELENE.find((d) => !g[`vinge:${d}`]) ?? 'prove';
};
/** Fikk du vingen før Falk kom til Utkikken? */
export const arvet = (s: Eier) => !!s.gjort.vinge && !s.gjort['vinge:ramma'];

/* ---------- hvor ting står på Utkikken ---------- */
/** Verkstedet står på vestsida, med åpningen mot stien. Vingen står på et stativ foran. */
export const VERKSTED = { x: 14.3, z: 324.4, r: Math.PI / 2 };
export const VINGEN = { x: 18.2, z: 324.4 };
/** Der Falk står, ved enden av vingen, og der du står når dere bygger. */
export const FALKPLASS = { x: 18.9, z: 320.7 };
export const DINPLASS = { x: 21.8, z: 326.4 };
/** Stedet midt i verkstedet et punkt i modellen havner. */
export const iVerkstedet = (x: number, z: number) => ({
    x: VERKSTED.x + Math.cos(VERKSTED.r) * x + Math.sin(VERKSTED.r) * z,
    z: VERKSTED.z - Math.sin(VERKSTED.r) * x + Math.cos(VERKSTED.r) * z,
});

/* ---------- ørnefjærene ---------- */
/**
 * Reirene ligger oppå flate, bratte topper i Fjellet, midt på. Du trenger tre av dem, og det er fem, så ingen må ta
 * den som er lengst unna. Fjæra tar du når du kommer dit, også om du ikke har møtt Falk ennå.
 */
export const ORNEREIR = [
    { id: '800,-1506', x: 800, z: -1506 },
    { id: '795,-1714', x: 795, z: -1714 },
    { id: '1506,-1473', x: 1506, z: -1473 },
    { id: '-1969,-1018', x: -1969, z: -1018 },
    { id: '-1754,-2670', x: -1754, z: -2670 },
];
export const fjaerene = (s: Spiller) => teller(s, 'fjaer:*');
export const reirIgjen = (s: Eier) => ORNEREIR.filter((r) => !s.gjort[`fjaer:${r.id}`]);

/* ---------- å gi og å bygge ---------- */
export type Rest = { ting: Tingen; har: number; n: number };
/** Det du har gitt Falk til denne delen så langt. */
export const levert = (s: Eier, d: Vingedel): Rest[] =>
    VINGEDELER[d].trengs.map(([ting, n]) => ({
        ting,
        har: Math.min(n, s.gjort[`falk:${ting}`] ?? 0),
        n,
    }));
/** Det du har i sekken som Falk kan bruke nå. */
export const kanGi = (s: Spiller): [Tingen, number][] => {
    const d = steget(s);
    if (!d || !(d in VINGEDELER)) return [];
    return levert(s, d as Vingedel).flatMap((r): [Tingen, number][] => {
        const n = Math.min(r.n - r.har, antall(s.sekk, r.ting));
        return n > 0 ? [[r.ting, n]] : [];
    });
};
/** Gir ham alt du har som han trenger. Svarer med det han fikk. */
export const giFalk = (s: Spiller) => {
    const l = kanGi(s);
    for (const [t, n] of l) {
        ta(s.sekk, t, n);
        s.gjort[`falk:${t}`] = (s.gjort[`falk:${t}`] ?? 0) + n;
    }
    return l;
};
/** Har dere alt som skal til for å bygge delen du er på? */
export const kanBygge = (s: Spiller): Vingedel | null => {
    const d = steget(s);
    if (!d || !(d in VINGEDELER)) return null;
    const del = d as Vingedel;
    return levert(s, del).every((r) => r.har >= r.n) && fjaerene(s) >= (VINGEDELER[del].fjaer ?? 0)
        ? del
        : null;
};
export const kanHoppe = (s: Spiller) => steget(s) === 'prove' && niva(s, 'klatre') >= FLYNIVA;

/** Det neste du skal gjøre med vingen, til lista over det du holder på med. */
export type Vingemaal = {
    tekst: string;
    om: string;
    ikon: string;
    /** Falk selv, et reir, en topp å øve på, eller det Falk mangler. */
    sted: 'vinge' | 'reir' | 'topp' | Tingen;
    har: number;
    av: number;
};
export const vingemaal = (s: Spiller): Vingemaal | null => {
    const d = steget(s);
    if (!d || d === 'hils') return null;
    if (d === 'prove') {
        const har = Math.min(FLYNIVA, niva(s, 'klatre')),
            klar = har >= FLYNIVA;
        return {
            tekst: 'Prøv vingen med Falk',
            om: klar
                ? 'Falk venter på Utkikken.'
                : `Klatre mer først. Du må opp på nivå ${FLYNIVA}.`,
            ikon: 'vinge',
            sted: klar ? 'vinge' : 'topp',
            har: klar ? 0 : har,
            av: klar ? 1 : FLYNIVA,
        };
    }
    const q = VINGEDELER[d],
        felles = { tekst: `Vingen: ${q.navn}`, ikon: 'vinge' };
    if (q.fjaer) {
        const har = Math.min(q.fjaer, fjaerene(s)),
            nok = har >= q.fjaer;
        return {
            ...felles,
            om: nok ? 'Ta fjærene med til Falk.' : 'Ørnene bor på toppene i Fjellet.',
            sted: nok ? 'vinge' : 'reir',
            har,
            av: q.fjaer,
        };
    }
    // Det du har i sekken, teller med. Det er jo på vei.
    const l = levert(s, d).map((r) => ({
            ...r,
            alt: Math.min(r.n, r.har + antall(s.sekk, r.ting)),
        })),
        rest = l.find((r) => r.alt < r.n);
    return {
        ...felles,
        om: rest ? '' : 'Du har alt. Gå til Falk på Utkikken.',
        ikon: rest?.ting ?? 'vinge',
        sted: rest?.ting ?? 'vinge',
        har: rest?.alt ?? 0,
        av: rest?.n ?? 1,
    };
};

/* ---------- prøveturen ---------- */
type Punkt = { x: number; y: number; z: number; r: number };
/** Så mye synker du for hver meter du kommer fram. */
const SYNK = 0.178;
/** Veien fra stupet og ned til enga: en myk bue i nitti små steg. */
const VEIEN: Punkt[] = (() => {
    const p = [
            [26, 298],
            [22, 196],
            [-24, 152],
            [-108, 152],
        ],
        ved = (t: number) => {
            const u = 1 - t,
                v = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
            return [0, 1].map((k) => v.reduce((a, q, i) => a + q * p[i][k], 0));
        },
        ut: Punkt[] = [];
    let y = UTKIKKEN.topp - 0.2,
        [x, z] = ved(0);
    for (let i = 1; i <= 90; i++) {
        const [nx, nz] = ved(i / 90);
        y -= Math.hypot(nx - x, nz - z) * SYNK;
        ut.push({
            x: nx,
            y: Math.max(y, bakke(nx, nz) + 4.2),
            z: nz,
            r: Math.atan2(nx - x, nz - z),
        });
        [x, z] = [nx, nz];
    }
    return ut;
})();
/** Lysringene langs veien. */
export const RINGENE = VEIEN.filter((_, i) => i % 10 === 9);
/** Et sted på veien, 0 ved stupet og 1 over enga. */
export const paaVeien = (t: number): Punkt => {
    const i = klem(t, 0, 1) * (VEIEN.length - 1),
        a = VEIEN[Math.floor(i)],
        b = VEIEN[Math.min(VEIEN.length - 1, Math.floor(i) + 1)],
        f = i - Math.floor(i);
    return {
        x: a.x + (b.x - a.x) * f,
        y: a.y + (b.y - a.y) * f,
        z: a.z + (b.z - a.z) * f,
        r: a.r + vinkel(a.r, b.r) * f,
    };
};
/** Hvor langt på veien du er. */
export const langsVeien = (x: number, z: number) => {
    let best = 0,
        d = 1e9;
    VEIEN.forEach((p, i) => {
        const a = Math.hypot(p.x - x, p.z - z);
        if (a < d) {
            d = a;
            best = i;
        }
    });
    return best / (VEIEN.length - 1);
};
/**
 * Den første turen skal ende på enga, også når du styrer litt feil. Svarer med hvilken vei vinden trekker, og hvor
 * fort du skal synke for å komme fram. Null når du er framme, eller heller vil et annet sted.
 */
export const medvindNed = (j: { x: number; y: number; z: number; r: number }, fart: number) => {
    const igjen = Math.hypot(ENGA.x - j.x, ENGA.z - j.z);
    if (igjen < 12) return null;
    // Den neste ringen, eller enga når det ikke er flere foran deg.
    let naer = 55,
        til = { x: ENGA.x, y: bakke(ENGA.x, ENGA.z), z: ENGA.z };
    for (const q of RINGENE) {
        const d = Math.hypot(q.x - j.x, q.z - j.z);
        if (d > naer || d < 5 || Math.hypot(ENGA.x - q.x, ENGA.z - q.z) > igjen - 5) continue;
        naer = d;
        til = q;
    }
    const dx = til.x - j.x,
        dz = til.z - j.z,
        r = Math.atan2(dx, dz);
    // Vil du heller bort derfra, slipper vinden taket.
    if (Math.abs(vinkel(j.r, r)) > 1.7) return null;
    const foran = bakke(j.x + Math.sin(j.r) * 14, j.z + Math.cos(j.r) * 14),
        // Det siste stykket går det rett ned, så du ikke seiler forbi.
        naerme = igjen < 34,
        vy = klem(
            (til.y - 1 - j.y) / (Math.max(3, Math.hypot(dx, dz) - (naerme ? 10 : 0)) / fart),
            -4.6,
            2.2
        );
    // Over skogen skal du aldri bli lavere enn trærne.
    return { r, vy: !naerme && j.y - foran < 9 ? Math.max(vy, 2.4) : vy };
};
