import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    Loader2,
    Maximize,
    Minimize,
    Pause,
    Play,
    RotateCcw,
    RotateCw,
    Volume2,
    VolumeX,
} from 'lucide-react';
import { sporFilm } from '../../lib/analytics';
import { useProgressStore } from '../progress/useProgressStore';
import { merkSomSett } from './filmIndex';
import { FilmSlutt } from './FilmSlutt';
import { LysbildeNav, useFraSti } from './lysbildeNav';
import { filmSti, videoAdresse, type Filmvideo } from './filmvideo';
import { kanalLenke, kanalTil } from './kanaler';

type Status = 'klar' | 'spiller' | 'pause' | 'ferdig';

const HOPP = 10;
const TEMPOER = [1, 1.15, 0.9];

const klokke = (s: number) =>
    `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function kapittelNr(video: Filmvideo, tid: number) {
    let nr = 0;
    video.kapitler.forEach((k, i) => {
        if (tid >= k.start) nr = i;
    });
    return nr;
}

/**
 * Spiller en ferdigrendret film. Tekstingen er alltid på og står i eget felt under bildet, så
 * den aldri dekker noe. `onFeil` kalles når videoen ikke kan lastes. Med `innfelt` er spilleren en
 * del av siden (FilmSide). Ellers fyller den hele vinduet, som i stier og på projektoren.
 */
export function VideoSpiller({
    video,
    onFeil,
    innfelt = false,
}: {
    video: Filmvideo;
    onFeil: () => void;
    innfelt?: boolean;
}) {
    const sti = filmSti(video);
    const fraSti = useFraSti();
    const lysbilde = useContext(LysbildeNav);
    const rammeRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const sporRef = useRef<HTMLTrackElement>(null);
    const [status, setStatus] = useState<Status>('klar');
    const [venter, setVenter] = useState(false);
    const [tid, setTid] = useState(0);
    const [tekst, setTekst] = useState('');
    const [helTekst, setHelTekst] = useState('');
    const [lydPaa, setLydPaa] = useState(true);
    const [tempo, setTempo] = useState(1);
    const [fullskjerm, setFullskjerm] = useState(false);
    const nr = kapittelNr(video, tid);

    const spill = useCallback(() => {
        // Avvises hvis videoen ikke kan lastes (da kommer også onError) eller stoppes med en gang.
        videoRef.current?.play().catch(() => {});
    }, []);
    const bytt = useCallback(() => {
        const v = videoRef.current;
        if (!v) return;
        if (v.paused) spill();
        else v.pause();
    }, [spill]);
    const gaTil = useCallback(
        (t: number) => {
            const v = videoRef.current;
            if (!v) return;
            v.currentTime = Math.max(0, Math.min(video.varighet - 0.2, t));
            setTid(v.currentTime);
            setStatus((s) => (s === 'ferdig' ? 'pause' : s));
        },
        [video.varighet]
    );
    const byttFullskjerm = useCallback(() => {
        if (document.fullscreenElement) document.exitFullscreen?.();
        else rammeRef.current?.requestFullscreen?.().catch(() => {});
    }, []);

    // Tekstingen leses fra vtt-fila, men tegnes av oss.
    useEffect(() => {
        const spor = sporRef.current;
        if (!spor) return;
        const t = spor.track;
        t.mode = 'hidden';
        const les = (c: TextTrackCue | undefined) => (c as VTTCue | undefined)?.text ?? '';
        const bytte = () => setTekst(les(t.activeCues?.[0]));
        const lastet = () => setHelTekst([...(t.cues ?? [])].map(les).join(' '));
        t.addEventListener('cuechange', bytte);
        spor.addEventListener('load', lastet);
        return () => {
            t.removeEventListener('cuechange', bytte);
            spor.removeEventListener('load', lastet);
        };
    }, []);

    useEffect(() => {
        const h = () => setFullskjerm(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', h);
        return () => document.removeEventListener('fullscreenchange', h);
    }, []);

    // Tastatur: mellomrom spiller/pauser, piler spoler ti sekunder, F gir fullskjerm.
    useEffect(() => {
        const h = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || status === 'ferdig') return;
            const na = videoRef.current?.currentTime ?? 0;
            if (e.key === ' ' || e.key === 'k') {
                e.preventDefault();
                bytt();
            } else if (e.key === 'ArrowRight') gaTil(na + HOPP);
            else if (e.key === 'ArrowLeft') gaTil(na - HOPP);
            else if (e.key === 'f') byttFullskjerm();
        };
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [bytt, gaTil, byttFullskjerm, status]);

    // Måling: én start per avspilling, og hvert kapittel telles første gang det nås.
    const maalt = useRef<Set<number> | null>(null);
    useEffect(() => {
        if (status === 'ferdig') maalt.current = null;
        if (status !== 'spiller') return;
        if (!maalt.current) {
            maalt.current = new Set();
            sporFilm(sti, { type: 'start' });
        }
        if (!maalt.current.has(nr)) {
            maalt.current.add(nr);
            sporFilm(sti, { type: 'scene', scene: nr });
        }
    }, [status, nr, sti]);

    const ferdig = () => {
        setStatus('ferdig');
        merkSomSett(sti);
        sporFilm(sti, { type: 'ferdig' });
        const serie = kanalTil(video).serie;
        const [fag, emne] = serie ? [serie.fag] : video.kilde.replace(/^\//, '').split('/');
        useProgressStore.getState().recordActivity({
            kind: 'film-watched',
            activityId: sti.replace(/^\//, ''),
            subjectId: fag,
            topicId: emne,
            title: video.tittel,
        });
    };

    const lenke =
        'flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-indigo-600';
    const knapp =
        'w-10 h-10 shrink-0 flex items-center justify-center rounded-full text-slate-700 hover:bg-slate-100';

    return (
        <div
            ref={rammeRef}
            className={
                innfelt && !fullskjerm
                    ? 'mx-auto flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-slate-200 select-none'
                    : 'fixed inset-0 z-50 flex flex-col bg-slate-200 select-none [--reserve:13rem] [@media(max-height:500px)]:[--reserve:9.5rem]'
            }
            // Hele spilleren, med tekst og knapper, skal få plass uten å rulle.
            style={
                innfelt && !fullskjerm
                    ? { maxWidth: 'max(18rem, calc((100dvh - 16rem) * 16 / 9))' }
                    : undefined
            }
        >
            {!fullskjerm && !innfelt && (
                // Liggende mobil har for lite høyde til topplinja; der går filmen foran.
                <header className="h-12 shrink-0 [@media(max-height:500px)]:hidden flex items-center gap-3 px-3 sm:px-5 bg-white border-b border-slate-200">
                    {lysbilde ? (
                        <button onClick={lysbilde.forrige} className={lenke}>
                            <ArrowLeft className="w-4 h-4" /> Forrige lysbilde
                        </button>
                    ) : (
                        <Link
                            to={fraSti ?? (video.kilde || kanalLenke(kanalTil(video).id))}
                            className={lenke}
                        >
                            <ArrowLeft className="w-4 h-4" />{' '}
                            {fraSti
                                ? 'Tilbake til stien'
                                : video.kilde
                                  ? 'Til artikkelen'
                                  : 'Til kanalen'}
                        </Link>
                    )}
                    <div className="flex-1 min-w-0 text-center truncate font-black text-slate-900">
                        {video.tittel}
                    </div>
                    {lysbilde ? (
                        <button onClick={lysbilde.neste} className={lenke}>
                            Neste lysbilde <ArrowRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <div className="hidden sm:block w-28" />
                    )}
                </header>
            )}

            <div
                className={
                    innfelt && !fullskjerm
                        ? ''
                        : 'flex-1 min-h-0 flex items-center justify-center p-2'
                }
            >
                <div
                    className={`@container flex flex-col overflow-hidden bg-white ${innfelt && !fullskjerm ? '' : 'rounded-xl shadow-2xl'}`}
                    style={{
                        width: fullskjerm
                            ? 'min(100%, calc((100dvh - 9.5rem) * 16 / 9))'
                            : innfelt
                              ? '100%'
                              : 'min(100%, calc((100dvh - var(--reserve)) * 16 / 9))',
                    }}
                >
                    <div className="relative aspect-video overflow-hidden bg-slate-900">
                        <video
                            ref={videoRef}
                            src={videoAdresse(video, 'film.mp4')}
                            poster={videoAdresse(video, 'plakat.jpg')}
                            crossOrigin="anonymous"
                            preload="metadata"
                            playsInline
                            className="absolute inset-0 h-full w-full"
                            onClick={bytt}
                            onPlay={() => setStatus('spiller')}
                            onPause={() => setStatus((s) => (s === 'ferdig' ? s : 'pause'))}
                            onWaiting={() => setVenter(true)}
                            onPlaying={() => setVenter(false)}
                            onCanPlay={() => setVenter(false)}
                            onTimeUpdate={(e) => setTid(e.currentTarget.currentTime)}
                            onEnded={ferdig}
                            onError={onFeil}
                        >
                            <track
                                ref={sporRef}
                                kind="subtitles"
                                srcLang="nb"
                                label="Norsk"
                                src={videoAdresse(video, 'tekst.vtt')}
                                default
                            />
                        </video>

                        {status === 'klar' && (
                            <button
                                onClick={spill}
                                className="group absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-slate-950/10"
                                aria-label="Spill av filmen"
                            >
                                {/* Innfelt står tittelen rett under spilleren. */}
                                {!innfelt && (
                                    <span className="max-w-3xl text-3xl font-black text-white drop-shadow-xl @3xl:text-5xl">
                                        {video.tittel}
                                    </span>
                                )}
                                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-2xl transition-transform group-hover:scale-105 group-active:scale-95 @3xl:h-24 @3xl:w-24">
                                    <Play className="ml-1.5 h-10 w-10 text-slate-900 group-hover:text-indigo-600" />
                                </span>
                                <span className="text-base font-semibold text-white/90 @3xl:text-lg">
                                    Film · {klokke(video.varighet)}
                                </span>
                            </button>
                        )}
                        {status === 'pause' && !venter && (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/85 shadow-xl">
                                    <Play className="ml-1 h-9 w-9 text-slate-900" />
                                </div>
                            </div>
                        )}
                        {venter && status !== 'ferdig' && (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <Loader2 className="h-14 w-14 animate-spin text-white drop-shadow-lg" />
                            </div>
                        )}
                        {status === 'ferdig' && (
                            <FilmSlutt
                                kilde={video.kilde}
                                sti={sti}
                                tittel={video.tittel}
                                tekst={helTekst}
                                fraSti={fraSti}
                                lysbilde={lysbilde}
                                omigjen={() => {
                                    gaTil(0);
                                    spill();
                                }}
                            />
                        )}
                    </div>
                    <div className="h-[4.5rem] @3xl:h-20 shrink-0 flex items-center justify-center px-4 @3xl:px-6 border-t border-slate-200">
                        <p className="text-slate-900 text-[15px] @md:text-base @3xl:text-xl font-semibold leading-snug text-center line-clamp-3">
                            {status === 'klar' || status === 'ferdig' ? '' : tekst}
                        </p>
                    </div>
                </div>
            </div>

            <div className="h-16 shrink-0 flex items-center gap-1.5 sm:gap-3 px-3 sm:px-5 bg-white border-t border-slate-200">
                <button
                    className={`${knapp} max-sm:hidden`}
                    onClick={() => gaTil(tid - HOPP)}
                    aria-label="Ti sekunder tilbake"
                    title="Ti sekunder tilbake (←)"
                >
                    <RotateCcw className="w-5 h-5" />
                </button>
                <button
                    className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700 shadow"
                    onClick={bytt}
                    aria-label={status === 'spiller' ? 'Pause' : 'Spill av'}
                    title="Spill av / pause (mellomrom)"
                >
                    {status === 'spiller' ? (
                        <Pause className="w-5 h-5" />
                    ) : (
                        <Play className="w-5 h-5 ml-0.5" />
                    )}
                </button>
                <button
                    className={`${knapp} max-sm:hidden`}
                    onClick={() => gaTil(tid + HOPP)}
                    aria-label="Ti sekunder fram"
                    title="Ti sekunder fram (→)"
                >
                    <RotateCw className="w-5 h-5" />
                </button>
                <Kapittellinje video={video} tid={tid} gaTil={gaTil} />
                <div className="hidden md:block w-44 truncate text-right text-sm font-bold text-slate-700">
                    {video.kapitler[nr]?.navn}
                </div>
                <div className="hidden sm:block text-xs font-bold text-slate-500 tabular-nums w-20 text-right">
                    {klokke(tid)} / {klokke(video.varighet)}
                </div>
                <button
                    className="max-sm:hidden px-2.5 h-9 shrink-0 rounded-full text-sm font-bold text-slate-700 hover:bg-slate-100 tabular-nums"
                    onClick={() => {
                        const neste = TEMPOER[(TEMPOER.indexOf(tempo) + 1) % TEMPOER.length];
                        setTempo(neste);
                        if (videoRef.current) videoRef.current.playbackRate = neste;
                    }}
                    title="Tempo"
                >
                    {tempo.toString().replace('.', ',')}x
                </button>
                <button
                    className={knapp}
                    onClick={() => {
                        if (videoRef.current) videoRef.current.muted = lydPaa;
                        setLydPaa(!lydPaa);
                    }}
                    aria-label={lydPaa ? 'Slå av lyd' : 'Slå på lyd'}
                    title={lydPaa ? 'Lyd av (bare tekst)' : 'Lyd på'}
                >
                    {lydPaa ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </button>
                <button
                    className={knapp}
                    onClick={byttFullskjerm}
                    aria-label="Fullskjerm"
                    title="Fullskjerm (F)"
                >
                    {fullskjerm ? (
                        <Minimize className="w-5 h-5" />
                    ) : (
                        <Maximize className="w-5 h-5" />
                    )}
                </button>
            </div>
        </div>
    );
}

/** Tidslinja: ett felt per kapittel. Et klikk hopper til akkurat det stedet i filmen. */
function Kapittellinje({
    video,
    tid,
    gaTil,
}: {
    video: Filmvideo;
    tid: number;
    gaTil: (t: number) => void;
}) {
    return (
        <div className="flex h-8 min-w-0 flex-1 items-center gap-[3px]">
            {video.kapitler.map((k, i) => {
                const slutt = video.kapitler[i + 1]?.start ?? video.varighet;
                const andel = Math.max(0, Math.min(1, (tid - k.start) / (slutt - k.start)));
                return (
                    <button
                        key={k.start}
                        className="group h-full min-w-0 cursor-pointer"
                        style={{ flexGrow: slutt - k.start, flexBasis: 0 }}
                        title={k.navn}
                        aria-label={`Gå til ${k.navn}`}
                        onClick={(e) => {
                            // detail er 0 når knappen trykkes fra tastaturet: da til kapittelstart.
                            const r = e.currentTarget.getBoundingClientRect();
                            const inn = e.detail ? (e.clientX - r.left) / r.width : 0;
                            gaTil(k.start + inn * (slutt - k.start));
                        }}
                    >
                        <span className="relative block h-3 overflow-hidden rounded-full bg-slate-200 group-hover:bg-slate-300">
                            <span
                                className="absolute inset-y-0 left-0 rounded-full bg-indigo-500"
                                style={{ width: `${andel * 100}%` }}
                            />
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
