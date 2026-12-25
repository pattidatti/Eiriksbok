import type { Filmvideo } from './filmvideo';

/**
 * Kanalene på /oving/filmer. En kanal er enten en av Eiriksboks egne (artikkelfilmene) eller en
 * youtuber: en figur med egen stil, stemme og tone. Videoene til en youtuber ligger i
 * `video/kanal/<kanal>/<film>.json` og spilles av på `/film/kanal/<kanal>/<film>`.
 * Personlighetene er beskrevet i docs/filmer/kanaler.md.
 */
export interface Kanal {
    id: string;
    navn: string;
    slagord: string;
    om: string;
    /** Uten bilde vises filmikonet på fargen. */
    avatar?: string;
    banner?: string;
    /** Tailwind-klasser til avataren og banneret når bildet mangler. */
    farge: string;
    /** Figuren som er vert. Bare youtuberne har en. */
    vert?: string;
}

export const KANALER: Kanal[] = [
    {
        id: 'film',
        navn: 'Eiriksbok Film',
        slagord: 'De nye, håndlagde filmene',
        om: 'Hver film har sin egen stil: glassmaleri, akvarell, papirteater og mer. Det kommer nye filmer hele tiden.',
        farge: 'bg-gradient-to-br from-rose-500 to-orange-500',
    },
    {
        id: 'tuva',
        navn: 'Tuva i feil tid',
        slagord: 'Feil år. Riktige fakta.',
        om: 'Tuva har en mikrobølgeovn som er tidsmaskin. Hun stiller den på et årstall, trykker start og filmer det hun finner. Hun smaker, spør og roter seg bort, men alt hun forteller står i Eiriksbok.',
        vert: 'Tuva',
        avatar: '/images/kanaler/tuva-avatar.webp',
        banner: '/images/kanaler/tuva-banner.webp',
        farge: 'bg-gradient-to-br from-amber-400 to-orange-500',
    },
    {
        id: 'arkiv',
        navn: 'Eiriksbok Arkiv',
        slagord: 'De første filmene våre',
        om: 'De eldre filmene, med kart, tall og 3D. Her er det film om det meste.',
        farge: 'bg-gradient-to-br from-slate-500 to-slate-700',
    },
];

const FINN = new Map(KANALER.map((k) => [k.id, k]));

export const finnKanal = (id: string): Kanal | undefined => FINN.get(id);

/** Kanalen til en film: youtuberen, ellers de nye filmene (video) eller arkivet. */
export function kanalTil(video: Filmvideo | undefined): Kanal {
    if (!video) return FINN.get('arkiv')!;
    return FINN.get(video.kanal ?? 'film') ?? FINN.get('film')!;
}

export const kanalLenke = (id: string) => `/oving/filmer?kanal=${id}`;
