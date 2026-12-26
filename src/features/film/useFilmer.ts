import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useManifest } from '../../hooks/useManifest';
import type { Manifest } from '../../types';
import { alleFilmer } from './filmIndex';
import { filmSti, videoAdresse } from './filmvideo';
import { kanalTil, type Kanal } from './kanaler';
import { LYD_BASE } from './useFilmNarrator';
import { finnPost } from './serier';
import { VIDEOER } from './videoer';

/** En film slik lista på /oving/filmer og siden rundt spilleren trenger den. */
export interface Film {
    /** Stien på /film, uten skråstrek foran. */
    sti: string;
    /** Artikkelen filmen bygger på, uten skråstrek foran. Tom for seriene. */
    artikkel: string;
    tittel: string;
    beskrivelse?: string;
    bilde?: string;
    fag: string;
    emneId: string;
    emne: string;
    /** Millisekunder. 0 når datoen er ukjent. */
    laget: number;
    varighet?: number;
    kanal: Kanal;
    /** Vises i stedet for kanalnavnet på klipp. */
    avsender?: string;
    /** Nummeret i en serie (Øya og Mattebyen). */
    episode?: number;
    /** Den nye typen: ferdig video. De vises alltid foran arkivet. */
    ny: boolean;
}

interface LydOversikt {
    filmer: Record<string, { varighet?: number; laget?: string }>;
}

function useLydOversikt() {
    return useQuery<LydOversikt | null>({
        queryKey: ['film-lyd-oversikt'],
        queryFn: async () => {
            const svar = await fetch(`${LYD_BASE}/filmer.json`);
            return svar.ok ? ((await svar.json()) as LydOversikt) : null;
        },
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
}

/** Slår opp hver film i manifestet. Filmer uten artikkel i manifestet tas bare med når de hører til en serie. */
function byggFilmer(manifest: Manifest, lyd: LydOversikt | null | undefined): Film[] {
    const finnes = new Set(alleFilmer());
    const kanalvideoer = Object.values(VIDEOER).filter((v) => v.kanal);
    const ut: Film[] = [];
    for (const fag of manifest.subjects) {
        for (const emne of fag.topics || []) {
            const grupper = [
                { mappe: `${fag.id}/${emne.id}`, lessons: emne.lessons || [] },
                ...(emne.subTopics || []).map((u) => ({
                    mappe: `${fag.id}/${emne.id}/${u.id}`,
                    lessons: u.lessons || [],
                })),
            ];
            for (const { mappe, lessons } of grupper) {
                for (const l of lessons) {
                    const artikkel = `${mappe}/${l.id}`;
                    const felles = {
                        artikkel,
                        fag: fag.id,
                        emneId: emne.id,
                        emne: emne.title,
                    };
                    if (finnes.has(artikkel)) {
                        const info = lyd?.filmer?.[artikkel];
                        const video = VIDEOER[artikkel];
                        ut.push({
                            ...felles,
                            sti: artikkel,
                            tittel: video?.tittel ?? l.title,
                            beskrivelse: l.description,
                            bilde: video ? videoAdresse(video, 'plakat.jpg') : l.image,
                            laget: Date.parse(video?.laget ?? info?.laget ?? '') || 0,
                            varighet: video?.varighet ?? info?.varighet,
                            kanal: kanalTil(video),
                            ny: !!video,
                        });
                    }
                    for (const v of kanalvideoer) {
                        if (v.kilde !== `/${artikkel}` || kanalTil(v).serie) continue;
                        ut.push({
                            ...felles,
                            sti: filmSti(v).slice(1),
                            tittel: v.tittel,
                            beskrivelse: v.beskrivelse,
                            bilde: videoAdresse(v, 'plakat.jpg'),
                            laget: Date.parse(v.laget) || 0,
                            varighet: v.varighet,
                            kanal: kanalTil(v),
                            avsender: v.avsender,
                            ny: true,
                        });
                    }
                }
            }
        }
    }
    // Seriene bygger ikke på en artikkel, så de finnes ikke i manifestet.
    for (const v of kanalvideoer) {
        const kanal = kanalTil(v);
        if (!kanal.serie) continue;
        ut.push({
            sti: filmSti(v).slice(1),
            artikkel: '',
            fag: kanal.serie.fag,
            emneId: kanal.id,
            emne: finnPost(kanal.id, v.nr)?.del.navn ?? kanal.navn,
            tittel: v.tittel,
            beskrivelse: v.beskrivelse,
            bilde: videoAdresse(v, 'plakat.jpg'),
            laget: Date.parse(v.laget) || 0,
            varighet: v.varighet,
            kanal,
            episode: v.episode,
            ny: true,
        });
    }
    return ut.sort(nyestForst);
}

/** De nye videoene først, så etter dato. */
export const nyestForst = (a: Film, b: Film) => Number(b.ny) - Number(a.ny) || b.laget - a.laget;

export function useFilmer() {
    const { data: manifest, isLoading } = useManifest();
    const { data: lyd } = useLydOversikt();
    const filmer = useMemo(() => (manifest ? byggFilmer(manifest, lyd) : []), [manifest, lyd]);
    return { filmer, isLoading };
}

/** Hva som er naturlig å se etterpå: samme kanal og emne først, så samme fag, helst noe nytt. */
export function nesteFilmer(filmer: Film[], naa: Film, sett: Set<string>, antall: number): Film[] {
    const poeng = (f: Film) =>
        // I en serie er neste episode alltid først.
        (naa.episode && f.kanal.id === naa.kanal.id && f.episode === naa.episode + 1 ? 100 : 0) +
        (f.emneId === naa.emneId && f.fag === naa.fag ? 4 : 0) +
        (f.kanal.id === naa.kanal.id ? 3 : 0) +
        (f.ny ? 3 : 0) +
        (f.fag === naa.fag ? 1 : 0) -
        (sett.has(f.sti) ? 5 : 0);
    return filmer
        .filter((f) => f.sti !== naa.sti)
        .sort((a, b) => poeng(b) - poeng(a) || nyestForst(a, b))
        .slice(0, antall);
}
