import { useEffect, useRef, useState } from 'react';
import { Ear, Play, Square } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { SelectField } from '../../../components/ui/Choices';
import { BANDS, type BandId } from './band';
import { meter, repeat, type Meter } from './groove';
import { showHit } from './hits';
import type { RoundNote } from './judge';
import { KitDrawing } from './KitDrawing';
import { LESSONS } from './lessons';
import type { Stroke } from './practice';
import { heardNow, prepare, startRound, wake, type Round } from './sound';
import type { Saved } from './storage';
import { freeStroke, useStrokes } from './strokes';
import { TempoPicker } from './TempoPicker';

const METERS: Partial<Record<BandId, Meter>> = {
    vals: meter(3, 3),
    seks: meter(6, 1, 8, [3, 3]),
    fem: meter(5, 2),
    sju: meter(7, 1, 8, [2, 2, 3]),
};
const STYLES = (Object.keys(BANDS) as BandId[]).map((id) => ({ id, label: BANDS[id].name }));
/** Rundt åtte minutter i vanlig fart. Da stopper bandet av seg selv. */
const MANY_BARS = 200;

/** En beat som passer til bandet, hentet fra øvelsene. */
const beatFor = (id: BandId) =>
    LESSONS.filter(({ band, concert }) => band === id && !concert).sort(
        (a, b) =>
            new Set(b.groove.notes.map((n) => n.pad)).size -
            new Set(a.groove.notes.map((n) => n.pad)).size
    )[0];

type Mode = 'jam' | 'example' | 'replay';

/** Eleven spiller fritt sammen med bandet, og kan høre seg selv etterpå. */
export function Jam({ saved, covered }: { saved: Saved; covered: boolean }) {
    const [style, setStyle] = useState<BandId>('rock');
    const [bpm, setBpm] = useState(90);
    const [mode, setMode] = useState<Mode | null>(null);
    const [failed, setFailed] = useState(false);
    const [count, setCount] = useState<number | null>(null);
    const [take, setTake] = useState<{ notes: RoundNote[]; bars: number } | null>(null);

    const roundRef = useRef<Round | null>(null);
    const recordRef = useRef<RoundNote[]>([]);
    const frameRef = useRef(0);
    const settingsRef = useRef(saved);
    const sessionRef = useRef(0);
    useEffect(() => {
        settingsRef.current = saved;
    }, [saved]);
    const time = METERS[style] ?? meter(4, 4);

    const halt = () => {
        sessionRef.current += 1;
        cancelAnimationFrame(frameRef.current);
        roundRef.current?.stop();
        roundRef.current = null;
    };
    useEffect(() => halt, []);

    const stop = () => {
        const round = roundRef.current;
        if (mode === 'jam' && round && recordRef.current.length > 0) {
            const last = recordRef.current[recordRef.current.length - 1].at;
            setTake({ notes: recordRef.current, bars: Math.floor(last / time.beats) + 1 });
        }
        halt();
        setMode(null);
        setCount(null);
    };

    const start = async (next: Mode) => {
        halt();
        const session = sessionRef.current;
        await wake();
        const ready = await prepare(style);
        if (session !== sessionRef.current) return;
        setFailed(!ready);
        if (!ready) return;

        let notes: RoundNote[] = [];
        let bars = MANY_BARS;
        const beat = beatFor(style);
        if (next === 'example' && beat) {
            bars = 8;
            const rhythm = repeat(beat.groove, bars);
            notes = rhythm.notes.map(({ step, pad, kind }) => ({
                at: step / rhythm.perBeat,
                pad,
                kind,
                state: 'wait',
            }));
        }
        if (next === 'replay' && take) ({ notes, bars } = take);
        if (next === 'jam') recordRef.current = [];

        const round = startRound({
            time,
            bpm,
            bars,
            notes,
            band: style,
            getSettings: () => ({ band: true, click: settingsRef.current.click && next === 'jam' }),
            demo: next !== 'jam',
        });
        roundRef.current = round;
        setMode(next);

        let shown = 0;
        const look = () => {
            const now = (heardNow() - round.startTime) / round.secPerBeat;
            while (shown < notes.length && notes[shown].at <= now) {
                showHit({ pad: notes[shown].pad, loud: 1 });
                shown += 1;
            }
            setCount(now < 0 ? Math.max(1, Math.floor(now + round.countIn) + 1) : null);
            if (now > round.beats + 0.5) {
                halt();
                setMode(null);
                return;
            }
            frameRef.current = requestAnimationFrame(look);
        };
        look();
    };

    const stroke = (hit: Stroke) => {
        freeStroke(hit, saved);
        const round = roundRef.current;
        if (mode !== 'jam' || !round || !hit.struck) return;
        const at = (heardNow(hit.atMs) - round.startTime) / round.secPerBeat;
        if (at < -0.2) return;
        const { pad, open, rim } = hit.struck;
        recordRef.current.push({
            at: Math.max(0, at),
            pad,
            kind: open ? 'open' : rim ? 'rim' : hit.loud < 0.35 ? 'ghost' : 'normal',
            state: 'wait',
        });
    };
    useStrokes((hit) => {
        if (!covered) stroke(hit);
    });

    const choose = (id: BandId) => {
        if (mode) stop();
        setStyle(id);
        setTake(null);
        setBpm(Math.round((beatFor(id)?.bpm ?? 100) * 0.9));
    };

    return (
        <section className="grid gap-4 rounded-flate bg-band p-4 sm:p-5 lg:grid-cols-[1fr_19rem]">
            <div className="relative">
                <KitDrawing
                    onStroke={stroke}
                    showKeys={saved.source === 'tast'}
                    className="mx-auto max-h-[58vh] w-full"
                />
                {count !== null && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 grid place-items-center text-[8rem] font-extrabold text-aksent"
                    >
                        {count}
                    </span>
                )}
            </div>
            <div className="flex flex-col gap-4">
                <SelectField
                    label="Velg band"
                    options={STYLES}
                    value={style}
                    onChange={(id) => choose(id as BandId)}
                />
                <p className="text-lg leading-snug text-blekk" aria-live="polite">
                    {mode === 'jam'
                        ? 'Bandet spiller. Spill hva du vil! Vi tar opp alt du gjør.'
                        : mode === 'example'
                          ? 'Slik kan det låte. Prøv å herme etterpå.'
                          : mode === 'replay'
                            ? 'Dette er deg, sammen med bandet.'
                            : take
                              ? 'Hvordan ble det? Hør deg selv, eller ta en runde til.'
                              : 'Ingen poeng og ingen feil. Bandet følger deg i tykt og tynt.'}
                </p>
                {failed && (
                    <p role="alert" className="rounded-rad bg-gul p-4 font-bold text-blekk">
                        Vi fikk ikke hentet lydene. Sjekk nettet, og prøv igjen.
                    </p>
                )}
                {mode ? (
                    <Button onClick={stop} icon={<Square className="size-5 fill-current" />}>
                        Stopp
                    </Button>
                ) : (
                    <>
                        <Button
                            variant="aksent"
                            onClick={() => void start('jam')}
                            icon={<Play className="size-5 fill-current" />}
                        >
                            Spill med bandet
                        </Button>
                        {take && (
                            <Button
                                onClick={() => void start('replay')}
                                icon={<Ear className="size-5" />}
                            >
                                Hør deg selv
                            </Button>
                        )}
                        <Button
                            variant="lys"
                            onClick={() => void start('example')}
                            icon={<Ear className="size-5" />}
                        >
                            Hør et eksempel
                        </Button>
                    </>
                )}
                <TempoPicker
                    bpm={bpm}
                    onBpm={(next) => {
                        if (mode) stop();
                        setTake(null);
                        setBpm(next);
                    }}
                />
            </div>
        </section>
    );
}
