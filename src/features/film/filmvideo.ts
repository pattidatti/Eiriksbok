/**
 * De ferdigrendrede filmene. En fil i `video/<fag>/<emne>/<leksjon>.json` hører til artikkelen
 * `/<fag>/<emne>/<leksjon>`. Den skrives av `storfilm/motor/publiser.mjs`. Selve videoen,
 * tekstingen og plakaten ligger i Cloudflare R2, aldri i repoet.
 */
export interface Filmvideo {
    /** Mappenavnet i R2 og under storfilm/filmer/. */
    film: string;
    tittel: string;
    /** Bildet på filmkortet, i public/images/film/. Tegnet for seg, med noen få store ord. */
    miniatyr?: string;
    /** Lenke tilbake til artikkelen. */
    kilde: string;
    /** Sekunder. */
    varighet: number;
    laget: string;
    /** Fingeravtrykk av videofila. Står i adressen, så en ny utgave aldri blandes med en gammel. */
    utgave: string;
    kapitler: { navn: string; start: number }[];
    /** Youtuberen som eier videoen (se kanaler.ts). Mangler på vanlige artikkelfilmer. */
    kanal?: string;
    /** Én eller to setninger under videoen. Artikkelfilmer bruker beskrivelsen fra artikkelen. */
    beskrivelse?: string;
}

/**
 * Stien filmen har på /film. En artikkelfilm har samme sti som artikkelen. En kanalvideo har sin
 * egen, så en artikkel kan ha både en film og flere kanalvideoer uten at de blandes.
 */
export const filmSti = (v: Filmvideo) => (v.kanal ? `/kanal/${v.kanal}/${v.film}` : v.kilde);

const BASE =
    (import.meta.env.VITE_FILM_LYD_BASE as string | undefined) ??
    'https://eiriksbok-lyd.eiriksbok.workers.dev';

export type Videofil = 'film.mp4' | 'tekst.vtt' | 'plakat.jpg';

export const videoAdresse = (v: Filmvideo, fil: Videofil) =>
    `${BASE}/video/${v.film}/${fil}?u=${v.utgave}`;

export const miniatyrTil = (v: Filmvideo) => v.miniatyr ?? videoAdresse(v, 'plakat.jpg');
