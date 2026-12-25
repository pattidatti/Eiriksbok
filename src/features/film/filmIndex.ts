import type { FilmManus } from './types';
import type { Filmvideo } from './filmvideo';

/**
 * Filmene finnes automatisk: et manus i `manus/<fag>/<emne>/<leksjon>.json` hører til
 * artikkelen `/<fag>/<emne>/<leksjon>` og spilles av på `/film/<fag>/<emne>/<leksjon>`.
 * Manusene lastes først når filmen åpnes.
 *
 * Nye filmer er ferdig video (se videoer.ts) og ligger på samme måte i `video/`. Har en
 * artikkel begge deler, vises videoen.
 */
const MANUS = import.meta.glob<{ default: FilmManus }>('./manus/**/*.json');
/** Brukes bare til å se hvilke videoer som finnes. Innholdet hentes samlet fra videoer.ts. */
const VIDEO = import.meta.glob('./video/**/*.json');

function nokkel(artikkelSti: string, mappe: 'manus' | 'video' = 'manus') {
    return `./${mappe}${artikkelSti.replace(/\/$/, '')}.json`;
}

/** Lenke til filmen for en artikkel, eller null hvis den ikke har film. */
export function filmLenke(artikkelSti: string): string | null {
    const finnes = nokkel(artikkelSti, 'video') in VIDEO || nokkel(artikkelSti) in MANUS;
    return finnes ? `/film${artikkelSti.replace(/\/$/, '')}` : null;
}

export async function hentVideo(artikkelSti: string): Promise<Filmvideo | null> {
    if (!VIDEO[nokkel(artikkelSti, 'video')]) return null;
    const { VIDEOER } = await import('./videoer');
    return VIDEOER[artikkelSti.replace(/^\/|\/$/g, '')] ?? null;
}

export async function hentManus(artikkelSti: string): Promise<FilmManus | null> {
    const last = MANUS[nokkel(artikkelSti)];
    return last ? (await last()).default : null;
}

/** Artikkel-stiene (uten skråstrek foran) til alle filmer som finnes. Laster ingen manus eller videoer. */
export function alleFilmer(): string[] {
    const stier = [...Object.keys(MANUS), ...Object.keys(VIDEO)].map((k) =>
        k.replace(/^\.\/(manus|video)\//, '').slice(0, -'.json'.length)
    );
    return [...new Set(stier)];
}

const SETT_NOKKEL = 'eiriksbok-filmer-sett';

/** Filmene eleven har sett ferdig på denne maskinen. */
export function setteFilmer(): Set<string> {
    try {
        return new Set(JSON.parse(localStorage.getItem(SETT_NOKKEL) || '[]') as string[]);
    } catch {
        return new Set();
    }
}

export function merkSomSett(artikkelSti: string) {
    try {
        const sett = setteFilmer();
        sett.add(artikkelSti.replace(/^\/|\/$/g, ''));
        localStorage.setItem(SETT_NOKKEL, JSON.stringify([...sett]));
    } catch {
        // Privat vindu eller blokkert lagring: filmen virker like fullt.
    }
}
