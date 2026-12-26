import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, ListVideo } from 'lucide-react';
import { Avatar, FilmkortLite } from './Filmkort';
import { filmSti, type Filmvideo } from './filmvideo';
import { setteFilmer } from './filmIndex';
import { kanalLenke, kanalTil } from './kanaler';
import { nesteFilmer, useFilmer } from './useFilmer';
import { Forkunnskaper } from './Serieplan';
import { VideoSpiller } from './VideoSpiller';

/** Siden rundt en video: spilleren, kanalen, artikkelen den bygger på, og hva du kan se etterpå. */
export function FilmSide({ video, onFeil }: { video: Filmvideo; onFeil: () => void }) {
    const { filmer } = useFilmer();
    const [sett] = useState(setteFilmer);
    const sti = filmSti(video).slice(1);
    const film = filmer.find((f) => f.sti === sti);
    const neste = useMemo(
        () => (film ? nesteFilmer(filmer, film, sett, 10) : []),
        [filmer, film, sett]
    );
    const kanal = kanalTil(video);
    const beskrivelse = video.beskrivelse ?? film?.beskrivelse;

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            <div className="mx-auto grid max-w-[1700px] grid-cols-1 gap-6 px-3 pt-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
                <main className="min-w-0">
                    <Link
                        to="/oving/filmer"
                        className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-indigo-700"
                    >
                        <ArrowLeft className="h-4 w-4" /> Alle filmer
                    </Link>
                    <VideoSpiller video={video} onFeil={onFeil} innfelt />
                    <h1 className="mt-5 text-2xl leading-tight font-extrabold text-slate-900 md:text-3xl">
                        {video.tittel}
                    </h1>
                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link to={kanalLenke(kanal.id)} className="group flex items-center gap-3">
                            <Avatar kanal={kanal} className="h-12 w-12" />
                            <span>
                                <span className="block font-bold text-slate-900 group-hover:text-indigo-700">
                                    {video.avsender ?? kanal.navn}
                                </span>
                                <span className="block text-sm text-slate-500">
                                    {video.avsender ? kanal.navn : kanal.slagord}
                                </span>
                            </span>
                        </Link>
                        <Link
                            to={video.kilde || kanalLenke(kanal.id)}
                            className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 sm:ml-auto"
                        >
                            {video.kilde ? (
                                <>
                                    <BookOpen className="h-4 w-4" /> Les artikkelen
                                </>
                            ) : (
                                <>
                                    <ListVideo className="h-4 w-4" /> Se hele serien
                                </>
                            )}
                        </Link>
                    </div>
                    {beskrivelse && (
                        <p className="mt-4 max-w-3xl rounded-xl bg-slate-100 px-4 py-3 leading-relaxed text-slate-700">
                            {beskrivelse}
                        </p>
                    )}
                    {kanal.serie && <Forkunnskaper serie={kanal.id} nr={video.nr} />}
                    {video.kanal === 'klipp' && (
                        <p className="mt-3 max-w-3xl text-sm text-slate-600">
                            Klippet er diktet opp. Det du lærer i det, står i artikkelen.
                        </p>
                    )}
                </main>
                <aside aria-label="Neste filmer" className="min-w-0">
                    <h2 className="mb-3 text-lg font-extrabold text-slate-900 lg:mt-8">Neste</h2>
                    <div className="space-y-4">
                        {neste.map((f) => (
                            <FilmkortLite key={f.sti} film={f} sett={sett.has(f.sti)} />
                        ))}
                    </div>
                </aside>
            </div>
        </div>
    );
}
