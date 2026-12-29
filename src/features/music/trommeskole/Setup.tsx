import { useEffect, useRef, useState } from 'react';
import { Cable, Hand, Keyboard, Mic, X, type LucideIcon } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { microphoneLevel, limitFor, type InputState } from './inputs';
import { median } from './judge';
import { KIT, PADS, padColor, type PadId } from './kit';
import { KitDrawing } from './KitDrawing';
import type { Stroke } from './practice';
import { click, getContext, heardNow, lookAhead, openBus, wake } from './sound';
import { delayFor, type Saved, type Source } from './storage';
import { freeStroke, useStrokes } from './strokes';

const SOURCES: { id: Source; name: string; text: string; icon: LucideIcon }[] = [
    { id: 'tast', name: 'Tastaturet', text: 'Fingrene på tastene', icon: Keyboard },
    { id: 'skjerm', name: 'Skjermen', text: 'Trykk på trommene', icon: Hand },
    { id: 'midi', name: 'El-trommer', text: 'Med USB-kabel', icon: Cable },
    { id: 'mik', name: 'Ekte trommer', text: 'Eller en øvingspute', icon: Mic },
];

const PROBLEMS: Record<Source, Partial<Record<InputState['status'], string>>> = {
    tast: {},
    skjerm: {},
    midi: {
        venter: 'Leter etter trommene. Spør nettleseren om lov, så svar ja.',
        ingen: 'Vi finner ingen el-trommer. Koble USB-kabelen fra trommene til maskinen, og skru på trommene.',
        nektet: 'Nettleseren fikk ikke lov. Trykk på ikonet til venstre for adressen, og tillat MIDI.',
        mangler: 'Denne nettleseren kan ikke snakke med el-trommer. Bruk Chrome eller Edge.',
    },
    mik: {
        venter: 'Venter på mikrofonen. Spør nettleseren om lov, så svar ja.',
        ingen: 'Vi finner ingen mikrofon på denne maskinen.',
        nektet: 'Nettleseren fikk ikke lov. Trykk på ikonet til venstre for adressen, og tillat mikrofonen.',
        mangler: 'Denne nettleseren gir oss ikke mikrofonen. Bruk Chrome eller Edge.',
    },
};

/* --- Lydnivået i rommet --------------------------------------------------------------------- */

function LevelMeter({ limit }: { limit: number }) {
    const barRef = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        let frame = 0;
        let shown = 0;
        const draw = () => {
            shown = Math.max(microphoneLevel(), shown * 0.9);
            if (barRef.current)
                barRef.current.style.width = `${Math.min(100, shown ** 0.5 * 100)}%`;
            frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(frame);
    }, []);
    return (
        <span
            className="relative block h-5 overflow-hidden rounded-full bg-linje/60"
            aria-hidden="true"
        >
            <span ref={barRef} className="absolute inset-y-0 left-0 rounded-full bg-aksent" />
            <span
                className="absolute inset-y-0 w-1 bg-blekk"
                style={{ left: `${limit ** 0.5 * 100}%` }}
            />
        </span>
    );
}

/* --- Treg lyd --------------------------------------------------------------------------------- */

const TEST_CLICKS = 12;
const LISTEN_FROM = 4;
const GAP_SEC = 0.7;

type TestResult = { kind: 'ok'; ms: number } | { kind: 'few' } | { kind: 'uneven' };

/** Eleven slår sammen med klikkene. Det faste avviket er forsinkelsen i utstyret. */
function DelayTest({ delay, onDelay }: { delay: number; onDelay: (ms: number) => void }) {
    const [running, setRunning] = useState(false);
    const [result, setResult] = useState<TestResult | null>(null);
    const startRef = useRef(0);
    const offsRef = useRef<number[]>([]);
    const stopRef = useRef<(() => void) | null>(null);
    useEffect(() => () => stopRef.current?.(), []);

    useStrokes(({ atMs }) => {
        if (!stopRef.current) return;
        const since = heardNow(atMs) - startRef.current;
        // Trådløs lyd kommer sent, aldri tidlig. Derfor leter vi mest bakover.
        const nearest = Math.floor((since + GAP_SEC * 0.25) / GAP_SEC);
        if (nearest < LISTEN_FROM || nearest >= TEST_CLICKS) return;
        offsRef.current.push((since - nearest * GAP_SEC) * 1000);
    });

    const start = async () => {
        stopRef.current?.();
        await wake();
        const bus = openBus();
        offsRef.current = [];
        startRef.current = getContext().currentTime + 0.3;
        setResult(null);
        setRunning(true);
        let next = 0;
        const stopLooking = lookAhead((until) => {
            while (next < TEST_CLICKS && startRef.current + next * GAP_SEC < until) {
                click(next % 4 === 0, startRef.current + next * GAP_SEC, bus.out, 2.5);
                next += 1;
            }
        });
        const timer = window.setTimeout(
            () => {
                stopRef.current?.();
                const offs = offsRef.current;
                const middle = median(offs);
                const spread = median(offs.map((off) => Math.abs(off - middle)));
                if (offs.length < 5) return setResult({ kind: 'few' });
                if (spread > 45) return setResult({ kind: 'uneven' });
                setResult({ kind: 'ok', ms: Math.round(middle) });
                onDelay(Math.round(middle));
            },
            (0.3 + TEST_CLICKS * GAP_SEC + 0.4) * 1000
        );
        stopRef.current = () => {
            window.clearTimeout(timer);
            stopLooking();
            bus.close();
            stopRef.current = null;
            setRunning(false);
        };
    };

    return (
        <div className="rounded-rad bg-band p-4">
            <h3 className="text-kort text-blekk">Får du alltid «litt sent»?</h3>
            <p className="mt-1 text-under text-dempet" aria-live="polite">
                {running
                    ? 'Hør på de fire første klikkene, og slå så på hvert klikk til det blir stille.'
                    : result?.kind === 'ok'
                      ? `Ferdig! Lyden din er ${Math.abs(result.ms)} tusendels sekund ${result.ms >= 0 ? 'sen' : 'tidlig'}, og det retter vi for deg nå.`
                      : result?.kind === 'few'
                        ? 'Vi hørte for få slag. Prøv en gang til, og slå på hvert klikk.'
                        : result?.kind === 'uneven'
                          ? 'Slagene spriket for mye til at vi kan stole på dem. Prøv en gang til.'
                          : 'Trådløse hodetelefoner gjør lyden treg. Slå sammen med tolv klikk, så retter vi det.'}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                    size="liten"
                    variant="lys"
                    onClick={() => (running ? stopRef.current?.() : void start())}
                >
                    {running ? 'Avbryt' : 'Still inn lyden'}
                </Button>
                {delay !== 0 && !running && (
                    <Button size="liten" variant="lys" onClick={() => onDelay(0)}>
                        Nullstill ({delay})
                    </Button>
                )}
            </div>
        </div>
    );
}

/* --- Selve oppsettet ---------------------------------------------------------------------------- */

interface SetupProps {
    saved: Saved;
    onSaved: (change: Partial<Saved>) => void;
    input: InputState;
    /** Tallet fra en el-tromme vi ikke kjenner igjen. */
    unknown: number | null;
    onKnown: () => void;
    onClose: () => void;
}

export function Setup({ saved, onSaved, input, unknown, onKnown, onClose }: SetupProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [heard, setHeard] = useState(0);
    useEffect(() => dialogRef.current?.showModal(), []);
    useStrokes((stroke: Stroke) => {
        freeStroke(stroke, saved);
        if (!stroke.struck) setHeard((count) => count + 1);
    });

    const { source } = saved;
    const problem = PROBLEMS[source][input.status];
    const place = (pad: PadId) => {
        if (unknown === null) return;
        onSaved({ midiMap: { ...saved.midiMap, [unknown]: pad } });
        onKnown();
    };

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            aria-labelledby="oppsett-tittel"
            className="m-auto max-h-[94vh] w-[min(62rem,96vw)] overflow-y-auto rounded-flate bg-side p-5 text-blekk backdrop:bg-blekk/70 sm:p-6"
        >
            <div className="flex items-start justify-between gap-4">
                <h2 id="oppsett-tittel" className="text-seksjon">
                    Hva spiller du på?
                </h2>
                <button
                    type="button"
                    aria-label="Lukk"
                    onClick={() => dialogRef.current?.close()}
                    className="focus-ring grid size-11 place-items-center rounded-full bg-pille hover:bg-valgt"
                >
                    <X className="size-5" />
                </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
                {SOURCES.map(({ id, name, text, icon: Icon }) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={source === id}
                        onClick={() => onSaved({ source: id })}
                        className={`pressable focus-ring flex items-center gap-3 rounded-rad p-3 text-left ${
                            source === id ? 'bg-blekk text-white' : 'bg-pille hover:bg-valgt'
                        }`}
                    >
                        <Icon className="size-6 shrink-0" />
                        <span className="leading-tight">
                            <span className="block font-bold">{name}</span>
                            <span
                                className={`text-sm ${source === id ? 'text-himmel' : 'text-dempet'}`}
                            >
                                {text}
                            </span>
                        </span>
                    </button>
                ))}
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-[1.15fr_1fr]">
                <div className="rounded-rad bg-band p-3">
                    {source === 'mik' ? (
                        <div className="grid h-full min-h-56 place-items-center text-center">
                            <div>
                                <p className="text-7xl font-extrabold tabular-nums">{heard}</p>
                                <p className="mt-2 text-dempet">slag har vi hørt</p>
                            </div>
                        </div>
                    ) : (
                        <KitDrawing
                            onStroke={(stroke) => freeStroke(stroke, saved)}
                            showKeys={source === 'tast'}
                            className="mx-auto max-h-72 w-full"
                        />
                    )}
                </div>
                <div className="flex flex-col gap-3">
                    {problem ? (
                        <p role="alert" className="rounded-rad bg-gul p-4 font-bold">
                            {problem}
                        </p>
                    ) : (
                        <p className="text-lg leading-snug" aria-live="polite">
                            {source === 'tast' &&
                                'Mellomrom er stortromma. F og J er skarptromma, D og K er hi-haten. To taster gir deg én til hver hånd.'}
                            {source === 'skjerm' &&
                                'Trykk rett på trommene. Du kan bruke mange fingre samtidig.'}
                            {source === 'midi' &&
                                `Koblet til: ${input.name ?? 'el-trommer'}. Slå på en tromme, så lyser den her.`}
                            {source === 'mik' &&
                                'Vi hører når du slår, men ikke hvilken tromme. Bruk hodetelefoner, ellers hører mikrofonen bandet også. Lyden blir ikke lagret.'}
                        </p>
                    )}
                    {source === 'midi' && unknown !== null && (
                        <div className="rounded-rad bg-gul p-4">
                            <p className="font-bold">Denne kjenner vi ikke. Hva slo du på?</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {PADS.map((id) => (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => place(id)}
                                        className="focus-ring flex min-h-11 items-center gap-2 rounded-full bg-side px-3.5 font-bold"
                                    >
                                        <span
                                            className="size-3 rounded-full"
                                            style={{ background: padColor(id) }}
                                        />
                                        {KIT[id].short}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {source === 'midi' && (
                        <label className="flex min-h-11 items-center gap-3 font-bold">
                            <input
                                type="checkbox"
                                checked={saved.midiSound}
                                onChange={(e) => onSaved({ midiSound: e.target.checked })}
                                className="focus-ring size-5 accent-aksent"
                            />
                            Spill trommelyden fra maskinen
                        </label>
                    )}
                    {source === 'mik' && input.status === 'klar' && (
                        <label className="block">
                            <span className="font-bold">Hvor lett skal vi høre deg?</span>
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.05}
                                value={saved.sensitivity}
                                onChange={(e) => onSaved({ sensitivity: Number(e.target.value) })}
                                className="focus-ring my-2 block w-full accent-aksent"
                            />
                            <LevelMeter limit={limitFor(saved.sensitivity)} />
                            <span className="mt-1 block text-under text-dempet">
                                Slagene skal gå forbi den mørke streken. Prat og støy skal ikke.
                            </span>
                        </label>
                    )}
                    <DelayTest
                        key={source}
                        delay={delayFor(saved)}
                        onDelay={(ms) => onSaved({ delay: { ...saved.delay, [source]: ms } })}
                    />
                    <Button onClick={() => dialogRef.current?.close()}>Ferdig</Button>
                </div>
            </div>
        </dialog>
    );
}
