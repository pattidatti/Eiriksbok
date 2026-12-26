/**
 * De ferdigrendrede filmene. En fil i `video/<fag>/<emne>/<leksjon>.json` hører til artikkelen
 * `/<fag>/<emne>/<leksjon>`. Den skrives av `storfilm/motor/publiser.mjs`. Selve videoen,
 * tekstingen og plakaten ligger i Cloudflare R2, aldri i repoet.
 */
export interface Filmvideo {
    /** Mappenavnet i R2 og under storfilm/filmer/. */
    film: string;
    tittel: string;
    /** Lenke tilbake til artikkelen. Tom for seriene (Øya og Mattebyen), som ikke bygger på en artikkel. */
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
    /** Nummeret i planen til en serie, for eksempel «1» eller «T16» (se serier.ts). */
    nr?: string;
    /** Nummeret eleven ser i en serie. Står også først i tittelen: «1: Skipbruddet». */
    episode?: number;
    /** Hvem som «la ut» et klipp i Tidsklipp, for eksempel «Nilen i kveld». Alltid oppdiktet. */
    avsender?: string;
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
