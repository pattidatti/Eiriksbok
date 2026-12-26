import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Clock, Play } from 'lucide-react';
import { filmSti, type Filmvideo } from './filmvideo';
import type { Kanal } from './kanaler';
import { finnPost, seriedeler, type Seriepost } from './serier';
import { VIDEOER } from './videoer';

/** Videoene i en serie, med nummeret i planen som nøkkel. */
const videoerI = (serie: string) =>
    new Map(
        Object.values(VIDEOER)
            .filter((v) => v.kanal === serie && v.nr)
            .map((v) => [v.nr!, v])
    );

/** «5-7» blir «5.-7. trinn». Fag som 1T og R1 står som de er. */
function trinntekst(trinn: string) {
    const spenn = trinn.match(/^(\d+)-(\d+)$/);
    if (spenn) return `${spenn[1]}.-${spenn[2]}. trinn`;
    return { S: 'Matematikk S', U: 'Ekstra' }[trinn] ?? trinn;
}

function Post({ post, video, enhet }: { post: Seriepost; video?: Filmvideo; enhet: string }) {
    const under = post.om ?? (post.trinn && trinntekst(post.trinn));
    // Kodene i Mattebyen (T16) er bare for oss. Der får filmen nummer når den kommer.
    const visNr = /^\d+$/.test(post.nr);
    const innhold = (
        <>
            <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums ${video ? 'bg-aksent text-white' : 'bg-pille text-dempet'}`}
            >
                {video ? (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                ) : visNr ? (
                    post.nr
                ) : (
                    <Clock className="h-4 w-4" />
                )}
            </span>
            <span className="min-w-0">
                <span className="block leading-snug font-bold text-blekk">
                    {video?.tittel ?? post.tittel}
                    {video && <span className="sr-only">, {enhet.toLowerCase()} klar</span>}
                </span>
                {under && <span className="block text-sm leading-snug text-dempet">{under}</span>}
            </span>
        </>
    );
    const klasse = 'flex h-full items-center gap-3 rounded-xl px-3 py-2.5';
    return (
        <li>
            {video ? (
                <Link to={`/film${filmSti(video)}`} className={`${klasse} bg-band hover:bg-pille`}>
                    {innhold}
                </Link>
            ) : (
                <div className={klasse}>{innhold}</div>
            )}
        </li>
    );
}

/** Hele planen for en serie, del for del. Filmer som er klare, kan trykkes på. */
export function Serieplan({ kanal, sok }: { kanal: Kanal; sok: string }) {
    const videoer = useMemo(() => videoerI(kanal.id), [kanal.id]);
    const q = sok.trim().toLowerCase();
    const deler = seriedeler(kanal.id)
        .map((d) => ({
            ...d,
            poster: d.poster.filter((p) =>
                `${p.nr} ${p.tittel} ${p.om ?? ''}`.toLowerCase().includes(q)
            ),
        }))
        .filter((d) => d.poster.length > 0);
    if (deler.length === 0) return null;
    return (
        <section aria-labelledby="serieplan" className="mt-12">
            <h2 id="serieplan" className="text-2xl font-extrabold text-blekk">
                Hele serien
            </h2>
            <p className="mt-1 mb-5 text-dempet">
                Filmene med spill-knapp er klare. Resten er planlagt.
            </p>
            <div className="space-y-3">
                {deler.map((d) => {
                    const klare = d.poster.filter((p) => videoer.has(p.nr)).length;
                    return (
                        <details
                            key={`${d.navn}${q}`}
                            open={!!q || klare > 0}
                            className="group rounded-flate border border-linje bg-white"
                        >
                            <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
                                <span className="min-w-0 flex-1">
                                    <span className="block text-lg font-bold text-blekk">
                                        {d.navn}
                                    </span>
                                    <span className="block text-sm text-dempet">{d.om}</span>
                                </span>
                                <span className="shrink-0 text-sm font-semibold text-dempet tabular-nums">
                                    {klare} av {d.poster.length}
                                </span>
                                <ChevronDown className="h-5 w-5 shrink-0 text-dempet transition-transform group-open:rotate-180" />
                            </summary>
                            <ul className="grid gap-1 px-2 pb-3 md:grid-cols-2 xl:grid-cols-3">
                                {d.poster.map((p) => (
                                    <Post
                                        key={p.nr}
                                        post={p}
                                        video={videoer.get(p.nr)}
                                        enhet={kanal.serie!.enhet}
                                    />
                                ))}
                            </ul>
                        </details>
                    );
                })}
            </div>
        </section>
    );
}

/** Under spilleren: det eleven bør kunne før denne filmen. Lenker når filmen finnes. */
export function Forkunnskaper({ serie, nr }: { serie: string; nr?: string }) {
    const forst = finnPost(serie, nr)?.post.forst ?? [];
    if (forst.length === 0) return null;
    const videoer = videoerI(serie);
    return (
        <div className="mt-4 flex flex-wrap items-center gap-2">
            <p className="mr-1 font-bold text-blekk">Dette bør du kunne først:</p>
            {forst.map((f) => {
                const video = videoer.get(f);
                const navn = finnPost(serie, f)?.post.tittel ?? f;
                const klasse = 'rounded-full bg-pille px-3.5 py-1.5 text-sm font-semibold';
                return video ? (
                    <Link
                        key={f}
                        to={`/film${filmSti(video)}`}
                        className={`${klasse} text-aksent hover:underline`}
                    >
                        {navn}
                    </Link>
                ) : (
                    <span key={f} className={`${klasse} text-blekk`}>
                        {navn}
                    </span>
                );
            })}
        </div>
    );
}
