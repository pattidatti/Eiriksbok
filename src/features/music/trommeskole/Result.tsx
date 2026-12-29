import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, Gauge, RotateCcw, Turtle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { advice, GOOD_MS, looksLikeDelay, type Summary } from './judge';
import { KIT, padColor, PADS } from './kit';
import { nextLesson, starsAt, starSpeeds, type Lesson } from './lessons';

interface ResultProps {
    lesson: Lesson;
    bpm: number;
    summary: Summary;
    /** Maskinen spilte noe av rytmen, så runden gir ikke stjerner. */
    helped: boolean;
    anyPad: boolean;
    /** Farten på neste runde, når den starter av seg selv. */
    rampTo: number | null;
    onPlay: (bpm: number) => void;
    onBack: () => void;
    onNext: () => void;
    onFixDelay: () => void;
}

/** Et punkt per slag: til venstre for midten er for tidlig, til høyre er for sent. */
function Timing({ summary, anyPad }: { summary: Summary; anyPad: boolean }) {
    const rows = PADS.flatMap((id) => {
        const offs = summary.offs[id];
        return offs?.length ? [{ id, name: KIT[id].short, offs }] : [];
    });
    const shown = anyPad
        ? [{ id: 'snare' as const, name: 'Slagene', offs: rows.flatMap(({ offs }) => offs) }]
        : rows;
    return (
        <figure>
            <figcaption className="mb-1 flex justify-between pl-24 text-sm font-bold text-himmel">
                <span>For tidlig</span>
                <span>For sent</span>
            </figcaption>
            <div className="flex flex-col gap-1">
                {shown.map(({ id, name, offs }) => (
                    <div key={id} className="flex items-center gap-2">
                        <span className="w-22 shrink-0 truncate text-sm font-bold text-white">
                            {name}
                        </span>
                        <span className="relative h-5 flex-1 rounded-full bg-white/10">
                            <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white" />
                            {offs.map((off, i) => (
                                <span
                                    key={i}
                                    className="absolute top-1/2 size-2.5 -translate-1/2 rounded-full opacity-70"
                                    style={{
                                        left: `${50 + (off / GOOD_MS) * 47}%`,
                                        background: padColor(id),
                                    }}
                                />
                            ))}
                        </span>
                    </div>
                ))}
            </div>
        </figure>
    );
}

export function Result(props: ResultProps) {
    const { lesson, bpm, summary, helped, anyPad, rampTo, onPlay, onBack, onNext, onFixDelay } =
        props;
    const { passed, score, longest, medianMs } = summary;
    const stars = passed && !helped ? starsAt(lesson, bpm) : 0;
    const faster = starSpeeds(lesson).find((speed) => speed > bpm);
    const next = nextLesson(lesson);
    const late = looksLikeDelay(summary);

    const partyRef = useRef(stars === 3);
    useEffect(() => {
        if (!partyRef.current) return;
        partyRef.current = false;
        void confetti({
            particleCount: 120,
            spread: 80,
            origin: { x: 0.6, y: 0.6 },
            disableForReducedMotion: true,
            zIndex: 60,
        });
    }, []);

    const title = !passed
        ? 'Nesten!'
        : helped
          ? 'Det satt!'
          : ['Bra! Prøv fortere', 'Den satt!', 'Enda bedre!', 'Full fart!'][stars];

    let primary: { label: string; icon: React.ReactNode; run: () => void };
    if (!passed) {
        primary = {
            label: 'Prøv igjen',
            icon: <RotateCcw className="size-5" />,
            run: () => onPlay(bpm),
        };
    } else if (helped) {
        primary = {
            label: 'Nå alt selv',
            icon: <ArrowRight className="size-5" />,
            run: onBack,
        };
    } else if (faster) {
        primary = {
            label: `Fortere: ${faster}`,
            icon: <Gauge className="size-5" />,
            run: () => onPlay(faster),
        };
    } else {
        primary = {
            label: next ? `Neste: ${next.name}` : 'Tilbake til øvelsene',
            icon: <ArrowRight className="size-5" />,
            run: onNext,
        };
    }

    return (
        <div className="flex flex-col gap-4">
            <div aria-live="polite">
                <p className="text-4xl tracking-widest" aria-label={`${stars} av 3 stjerner`}>
                    <span className="text-gul">{'★'.repeat(stars)}</span>
                    <span className="text-white/30">{'★'.repeat(3 - stars)}</span>
                </p>
                <h2 className="text-dor text-white">{title}</h2>
                <p className="mt-1 text-lg leading-snug text-white">
                    {late
                        ? `Slagene dine ligger ${Math.abs(Math.round(medianMs))} tusendels sekund for ${medianMs > 0 ? 'sent' : 'tidlig'}, like mye hver gang. Da er det ofte lyden som er treg, ikke du.`
                        : advice(summary, anyPad)}
                </p>
                {late && (
                    <button
                        type="button"
                        onClick={onFixDelay}
                        className="focus-ring mt-1 rounded-lg py-2 font-bold text-gul underline"
                    >
                        Rett det opp for meg
                    </button>
                )}
            </div>
            <dl className="flex gap-7">
                {[
                    [`${score}`, 'poeng av 100'],
                    [`${longest}`, 'på rad'],
                    [`${bpm}`, 'i fart'],
                ].map(([value, label]) => (
                    <div key={label} className="flex flex-col-reverse">
                        <dt className="text-sm text-himmel">{label}</dt>
                        <dd className="text-seksjon text-white tabular-nums">{value}</dd>
                    </div>
                ))}
            </dl>
            {summary.hit > 0 && <Timing summary={summary} anyPad={anyPad} />}

            {rampTo !== null ? (
                <div className="flex flex-col gap-2">
                    <p className="text-lg font-bold text-gul" aria-live="polite">
                        Neste runde starter snart: {rampTo}
                    </p>
                    <Button variant="lys" onClick={onBack}>
                        Ta en pause
                    </Button>
                </div>
            ) : (
                <div className="flex flex-col gap-2">
                    <Button
                        variant="gul"
                        autoFocus
                        icon={primary.icon}
                        onClick={primary.run}
                        className="min-h-14 text-lg"
                    >
                        {primary.label}
                    </Button>
                    <div className="flex flex-wrap gap-2 *:flex-1">
                        {!passed ? (
                            <Button
                                size="liten"
                                variant="lys"
                                icon={<Turtle className="size-5" />}
                                onClick={() => onPlay(Math.max(30, Math.round(bpm * 0.88)))}
                            >
                                Saktere
                            </Button>
                        ) : (
                            <Button
                                size="liten"
                                variant="lys"
                                icon={<RotateCcw className="size-5" />}
                                onClick={() => onPlay(bpm)}
                            >
                                Igjen
                            </Button>
                        )}
                        {passed && faster && next && !helped ? (
                            <Button size="liten" variant="lys" onClick={onNext}>
                                Neste øvelse
                            </Button>
                        ) : (
                            <Button size="liten" variant="lys" onClick={onBack}>
                                Endre
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
