import { useQuery } from '@tanstack/react-query';
import { hentManus, hentVideo } from './filmIndex';
import { videoAdresse } from './filmvideo';
import { LYD_BASE } from './useFilmNarrator';

/** Tittel, plakat og lengde for en film. Manuset eller videoen slås først opp når noen spør. */
export function useFilmInfo(sti: string) {
    const { data: lyd } = useQuery<Record<string, { varighet?: number }> | null>({
        queryKey: ['film-lyd-varighet'],
        queryFn: async () => {
            const svar = await fetch(`${LYD_BASE}/filmer.json`);
            return svar.ok ? ((await svar.json()).filmer ?? null) : null;
        },
        staleTime: 1000 * 60 * 5,
        retry: 1,
    });
    const { data: video } = useQuery({
        queryKey: ['film-video', sti],
        queryFn: () => hentVideo(sti),
        staleTime: Infinity,
    });
    const { data: manus } = useQuery({
        queryKey: ['film-manus', sti],
        queryFn: () => hentManus(sti),
        staleTime: Infinity,
    });
    const minutter = (s?: number) => (s ? `${Math.max(1, Math.round(s / 60))} min` : null);
    if (video)
        return {
            tittel: video.tittel,
            bilde: videoAdresse(video, 'plakat.jpg'),
            scener: video.kapitler.length,
            lengde: minutter(video.varighet),
        };
    const sek = lyd?.[sti.replace(/^\//, '')]?.varighet;
    return {
        tittel: manus?.tittel,
        bilde: manus?.bilde,
        scener: manus?.scener.length,
        lengde: minutter(sek),
    };
}
