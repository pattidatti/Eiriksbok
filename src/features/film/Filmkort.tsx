import { Link } from 'react-router-dom';
import { Check, Clapperboard, Play } from 'lucide-react';
import { Image } from '../../components/Image';
import { getSubjectColor } from '../../utils/subjectColors';
import { klokke } from './klokke';
import { kanalLenke, type Kanal } from './kanaler';
import type { Film } from './useFilmer';

function alder(laget: number) {
    if (!laget) return null;
    const dager = Math.max(0, Math.floor((Date.now() - laget) / 864e5));
    if (dager === 0) return 'i dag';
    if (dager === 1) return 'i går';
    if (dager < 14) return `for ${dager} dager siden`;
    if (dager < 60) return `for ${Math.floor(dager / 7)} uker siden`;
    return `for ${Math.floor(dager / 30)} måneder siden`;
}

export function Avatar({ kanal, className = 'h-9 w-9' }: { kanal: Kanal; className?: string }) {
    return kanal.avatar ? (
        <img
            src={kanal.avatar}
            alt=""
            className={`${className} shrink-0 rounded-full object-cover ring-1 ring-slate-200`}
        />
    ) : (
        <span
            className={`${className} ${kanal.farge} flex shrink-0 items-center justify-center rounded-full text-white`}
        >
            <Clapperboard className="h-1/2 w-1/2" />
        </span>
    );
}

export function Miniatyr({ film, sett, stor }: { film: Film; sett: boolean; stor?: boolean }) {
    return (
        <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-200">
            <Image
                src={film.bilde}
                alt=""
                seed={film.sti}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                priority={stor}
            />
            <span className="absolute inset-0 flex items-center justify-center bg-slate-950/0 opacity-0 transition group-hover:bg-slate-950/20 group-hover:opacity-100">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-xl">
                    <Play className="ml-1 h-6 w-6 fill-current" />
                </span>
            </span>
            {film.varighet && (
                <span className="absolute right-2 bottom-2 rounded-md bg-slate-950/80 px-1.5 py-0.5 text-xs font-bold text-white tabular-nums">
                    {klokke(film.varighet)}
                </span>
            )}
            {sett && (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white">
                    <Check className="h-3 w-3" />
                    Sett
                </span>
            )}
        </div>
    );
}

function Undertekst({ film }: { film: Film }) {
    return (
        <p className="truncate text-sm text-slate-500">
            {[
                film.kanal.serie?.fagnavn ?? getSubjectColor(film.fag).label,
                film.emne,
                film.ny && alder(film.laget),
            ]
                .filter(Boolean)
                .join(' · ')}
        </p>
    );
}

/** Kortet i rutenettet. Med `stor` får det større tittel og beskrivelse. */
export function Filmkort({ film, sett, stor }: { film: Film; sett: boolean; stor?: boolean }) {
    return (
        <article className="min-w-0">
            <Link to={`/film/${film.sti}`} className="group block" tabIndex={-1} aria-hidden>
                <Miniatyr film={film} sett={sett} stor={stor} />
            </Link>
            <div className="mt-3 flex gap-3">
                <Link to={kanalLenke(film.kanal.id)} aria-label={film.kanal.navn}>
                    <Avatar kanal={film.kanal} className={stor ? 'h-11 w-11' : 'h-9 w-9'} />
                </Link>
                <div className="min-w-0 flex-1">
                    <h3
                        className={`leading-snug font-bold text-slate-900 ${stor ? 'text-xl' : 'line-clamp-2 text-base'}`}
                    >
                        <Link to={`/film/${film.sti}`} className="hover:text-indigo-700">
                            {film.tittel}
                        </Link>
                    </h3>
                    <Link
                        to={kanalLenke(film.kanal.id)}
                        className="mt-0.5 block truncate text-sm font-semibold text-slate-600 hover:text-slate-900"
                    >
                        {film.avsender ?? film.kanal.navn}
                    </Link>
                    <Undertekst film={film} />
                    {stor && film.beskrivelse && (
                        <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-slate-600">
                            {film.beskrivelse}
                        </p>
                    )}
                </div>
            </div>
        </article>
    );
}

/** Den liggende varianten i lista ved siden av spilleren. */
export function FilmkortLite({ film, sett }: { film: Film; sett: boolean }) {
    return (
        <Link to={`/film/${film.sti}`} className="group flex gap-3">
            <div className="w-40 shrink-0">
                <Miniatyr film={film} sett={sett} />
            </div>
            <div className="min-w-0 flex-1">
                <h3 className="line-clamp-2 text-[15px] leading-snug font-bold text-slate-900 group-hover:text-indigo-700">
                    {film.tittel}
                </h3>
                <p className="mt-1 truncate text-sm font-semibold text-slate-600">
                    {film.avsender ?? film.kanal.navn}
                </p>
                <Undertekst film={film} />
            </div>
        </Link>
    );
}
