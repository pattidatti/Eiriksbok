// Søket i ferdighetene. Det leser de samme listene som vinduet viser, så alt nytt du kan lære, kommer med av seg selv.

import { LITT, belonninger, type Belonning } from './evner';
import { FERDIGHET, TING, UTSTYRNAVN, type Ferdighet, type Tingen } from './ting';

export type Treff = {
    f: Ferdighet;
    b: Belonning;
    /** Tingen du søkte på, når det er noe du trenger og ikke det du lager. */
    trenger?: string;
};
export type Svar = {
    ferdigheter: Ferdighet[];
    treff: Treff[];
    /** Ingenting passet helt, så dette er det som ligner. */
    ligner: boolean;
};
/** Det du må ha for å lage eller bygge det. */
export const trengsTil = (b: Belonning): [Tingen, number][] => b.op?.inn ?? b.koster ?? [];

/** «Øks», «oks» og «oeks» er det samme. Ikke alle har æ, ø og å på tastaturet. */
export const enkel = (s: string) =>
    s
        .toLowerCase()
        .replace(/å|aa/g, 'a')
        .replace(/ø|oe/g, 'o')
        .replace(/æ|ae/g, 'a')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
const iOrd = (tekst: string, q: string) => ` ${tekst}`.includes(` ${q}`);

type Linje = {
    f: Ferdighet;
    b: Belonning;
    navn: string;
    om: string;
    ferdighet: string;
    trenger: [enkelt: string, navn: string][];
};
let minne: Linje[] | null = null;
const linjene = () =>
    (minne ??= (Object.keys(FERDIGHET) as Ferdighet[]).flatMap((f) =>
        belonninger(f).map((b) => ({
            f,
            b,
            navn: enkel(b.navn),
            om: enkel(b.om),
            ferdighet: enkel(FERDIGHET[f]),
            trenger: [
                ...trengsTil(b).map(([t]) => TING[t].navn),
                ...(b.hent?.redskap === 'hakke' && b.hent.trinn
                    ? [UTSTYRNAVN('hakke', b.hent.trinn)]
                    : []),
            ].map((n): [string, string] => [enkel(n), n]),
        }))
    ));
/** Hvor godt ett ord passer. Lavt er best, og null er ikke i det hele tatt. */
const passer = (l: Linje, q: string): [poeng: number, trenger?: string] | null => {
    if (l.navn.startsWith(q)) return [0];
    if (iOrd(l.navn, q)) return [1];
    // «hjelm» skal finne Kobberhjelm, men én bokstav midt i et ord sier ingenting.
    if (q.length > 1 && l.navn.includes(q)) return [2];
    if (q.length < 2) return null;
    const t = l.trenger.find(([n]) => iOrd(n, q)) ?? l.trenger.find(([n]) => n.includes(q));
    if (t) return [10, t[1]];
    if (iOrd(l.om, q)) return [20];
    return iOrd(l.ferdighet, q) ? [30] : null;
};
const finn = (ord: string[]): Treff[] =>
    linjene()
        .flatMap((l) => {
            let sum = 0,
                trenger: string | undefined;
            for (const q of ord) {
                const p = passer(l, q);
                if (!p) return [];
                sum += p[0];
                trenger ??= p[1];
            }
            return [{ sum, t: { f: l.f, b: l.b, trenger } }];
        })
        .sort((a, b) => a.sum - b.sum || a.t.b.niva - b.t.b.niva)
        .map((q) => q.t);

/** Leter gjennom alle ferdighetene på én gang: navn, det du trenger, og hva det gjør. */
export const sok = (tekst: string): Svar => {
    const ord = enkel(tekst).split(' ').filter(Boolean);
    if (!ord.length) return { ferdigheter: [], treff: [], ligner: false };
    const hele = ord.join(' '),
        ferdigheter = (Object.keys(FERDIGHET) as Ferdighet[]).filter(
            (f) =>
                enkel(FERDIGHET[f]).startsWith(hele) ||
                (hele.length > 2 && iOrd(enkel(LITT[f]), hele))
        ),
        treff = finn(ord);
    if (treff.length || ferdigheter.length) return { ferdigheter, treff, ligner: false };
    // En skrivefeil på slutten skal ikke gi en tom side: ta bort én bokstav om gangen.
    for (let q = hele.slice(0, -1); q.length > 2; q = q.slice(0, -1)) {
        const l = finn(q.split(' ').filter(Boolean));
        if (l.length) return { ferdigheter: [], treff: l, ligner: true };
    }
    return { ferdigheter: [], treff: [], ligner: false };
};
