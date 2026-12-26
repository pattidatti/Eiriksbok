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
    /**
     * Bare for seriene (Øya og Mattebyen): faget slik det vises, og faget filmene telles under.
     * Filmene i en serie bygger ikke på en artikkel, og planen ligger i serier.json.
     */
    serie?: { fagnavn: string; fag: string; enhet: string };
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
        id: 'oya',
        navn: 'Øya',
        slagord: 'Økonomi fra begynnelsen',
        om: 'Liv har mistet båten og strander på ei øde øy. Der må hun velge, spare og bytte, og etter hvert blir øya til en hel by. Se episodene i rekkefølge, for historien henger sammen.',
        avatar: '/images/kanaler/oya-avatar.webp',
        banner: '/images/kanaler/oya-banner.webp',
        farge: 'bg-amber-600',
        serie: { fagnavn: 'Økonomi', fag: 'samfunnskunnskap', enhet: 'Episode' },
    },
    {
        id: 'matte',
        navn: 'Mattebyen',
        slagord: 'Én film for hver ting du lurer på',
        om: 'Selma og Gjert løser problemer i en by der hver bydel er en del av matematikken. Finn det du lurer på, og se hvorfor det virker før du lærer regelen.',
        avatar: '/images/kanaler/matte-avatar.webp',
        banner: '/images/kanaler/matte-banner.webp',
        farge: 'bg-red-600',
        serie: { fagnavn: 'Matematikk', fag: 'matematikk', enhet: 'Film' },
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
        id: 'kaare',
        navn: 'Grammatikk-gymmen',
        slagord: 'Tunge setninger. Lett forklart.',
        om: 'Kåre er trener, og setninger er vektene hans. Han løfter dem, mister dem og retter på teknikken. Han roper høyt, men gråter når noen får til en leddsetning.',
        vert: 'Kåre',
        avatar: '/images/kanaler/kaare-avatar.webp',
        banner: '/images/kanaler/kaare-banner.webp',
        farge: 'bg-gradient-to-br from-emerald-500 to-teal-700',
    },
    {
        id: 'zara',
        navn: 'Samfunn speedrun',
        slagord: 'Samfunnet på tid. Reglene vinner.',
        om: 'Zara spiller samfunnet som et spill og prøver å runde det så fort hun kan. Hver gang er det en regel som stopper henne, og den regelen er det verdt å kunne.',
        vert: 'Zara',
        avatar: '/images/kanaler/zara-avatar.webp',
        banner: '/images/kanaler/zara-banner.webp',
        farge: 'bg-gradient-to-br from-sky-400 to-pink-500',
    },
    {
        id: 'kraaka',
        navn: 'Kråka spør',
        slagord: 'Ett spørsmål. Ingen fasit.',
        om: 'Kråka tar ett vanskelig spørsmål om rett og galt, hører på to svar og krangler med begge. Til slutt er det du som må bestemme deg.',
        vert: 'Kråka',
        avatar: '/images/kanaler/kraaka-avatar.webp',
        banner: '/images/kanaler/kraaka-banner.webp',
        farge: 'bg-gradient-to-br from-indigo-600 to-blue-900',
    },
    {
        id: 'vera',
        navn: 'Uløst',
        slagord: 'Gåtene historien ikke har løst.',
        om: 'Vera Natt er detektiv i fortida. Hun følger sporene, veier dem mot hverandre og sier høyt hva vi vet, hva vi tror og hva ingen vet.',
        vert: 'Vera Natt',
        avatar: '/images/kanaler/vera-avatar.webp',
        banner: '/images/kanaler/vera-banner.webp',
        farge: 'bg-gradient-to-br from-blue-800 to-indigo-950',
    },
    {
        id: 'klipp',
        navn: 'Tidsklipp',
        slagord: 'Tenk om noen hadde filmet det.',
        om: 'Talkshow fra Egypt, mobilfilm fra et vikingskip og værmelding fra istida. Klippene er diktet opp, men det du lærer i dem, står i Eiriksbok.',
        farge: 'bg-gradient-to-br from-fuchsia-600 to-violet-700',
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
