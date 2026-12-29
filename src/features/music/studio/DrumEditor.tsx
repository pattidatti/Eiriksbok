import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Replace, Wand2 } from 'lucide-react';
import { touch } from './actions';
import { repeatCurves } from './curves';
import { placeIn, usePlayhead, useRoom } from './hooks';
import { padName } from './kits';
import { clamp, mapClip, newId, TRACK_COLORS, type Clip, type Note, type Track } from './model';
import { SmallButton } from './parts';
import { ToolStrip } from './ToolStrip';
import { DRUMS } from './sounds';
import { useCompact } from './screen';
import { useScale } from './size';
import { edit, set, showPanel } from './store';
import { grab } from './touch';

const STEP = 0.25;
const WEAK = 0.45;
const STRONG = 0.9;

/** Det et trykk i en rute gjør. De tre siste går ett hakk videre for hvert trykk. */
type Pen = 'slag' | 'svakt' | 'sjanse' | 'gjenta' | 'skyv';
const PENS: { id: Pen; name: string; title: string }[] = [
    { id: 'slag', name: 'Slag', title: 'Sett inn vanlige slag' },
    { id: 'svakt', name: 'Svakt', title: 'Sett inn svake slag' },
    {
        id: 'sjanse',
        name: 'Sjanse',
        title: 'Slaget kommer bare noen ganger: 75, 50 eller 25 prosent',
    },
    { id: 'gjenta', name: 'Gjenta', title: 'Del slaget i to, tre, fire eller seks raske' },
    { id: 'skyv', name: 'Skyv', title: 'Slaget kommer litt sent, mer sent eller litt tidlig' },
];
const CHANCES = [undefined, 0.75, 0.5, 0.25];
const REPEATS = [undefined, 2, 3, 4, 6];
const PUSHES = [0, 0.05, 0.1, -0.05];
const HINTS: Record<Pen, string> = {
    slag: 'Trykk i rutene. Dra for å fylle flere.',
    svakt: 'Trykk i rutene. Dra for å fylle flere.',
    sjanse: 'Trykk på et slag til det står så ofte du vil ha det.',
    gjenta: 'Trykk på et slag for å dele det i flere.',
    skyv: 'Trykk på et slag for å flytte det litt.',
};
const nextOf = <T,>(list: T[], now: T) => list[(list.indexOf(now) + 1) % list.length];
const pushOf = (note: Note) => note.at - Math.round(note.at / STEP) * STEP;
const nearest = (push: number) =>
    PUSHES.reduce((a, b) => (Math.abs(b - push) < Math.abs(a - push) ? b : a));

/** Ett hakk videre for det pennen styrer. */
function turned(note: Note, pen: Pen): Partial<Note> {
    if (pen === 'sjanse') return { chance: nextOf(CHANCES, note.chance) };
    if (pen === 'gjenta') return { rep: nextOf(REPEATS, note.rep) };
    const home = Math.round(note.at / STEP) * STEP;
    return { at: Math.max(0, home + nextOf(PUSHES, nearest(pushOf(note)))) };
}

interface DrumEditorProps {
    clip: Clip;
    track: Track;
    keyId: string;
}

const at = (note: Note, drum: number, step: number) =>
    note.pitch === drum && Math.round(note.at / STEP) === step;

export function DrumEditor({ clip, track, keyId }: DrumEditorProps) {
    const compact = useCompact();
    const scale = useScale();
    const [least, ROW, NAMES] = (compact ? [42, 42, 128] : [30, 24, 148]).map((v) => v * scale);
    const [pen, setPen] = useState<Pen>('slag');
    const [tools, setTools] = useState(false);
    const weak = pen === 'svakt';
    const special = pen === 'sjanse' || pen === 'gjenta' || pen === 'skyv';
    const line = useRef<HTMLDivElement>(null);
    const scroller = useRef<HTMLDivElement>(null);
    useEffect(() => {
        // Spiller klippet bare trommer langt nede på lista, viser vi dem.
        const first = Math.min(...clip.notes.map((n) => n.pitch));
        if (scroller.current && first > 5 && first < 99) {
            scroller.current.scrollTop = (first - 1) * ROW;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clip.id]);
    const steps = Math.max(1, Math.round(clip.src / STEP));
    // Korte klipp får bredere ruter, så feltet er fullt.
    const room = useRoom(scroller);
    const CELL = clamp(Math.floor((room - NAMES - 24) / steps), least, least * 2);

    usePlayhead((beat) => {
        if (!line.current) return;
        const place = placeIn(track.id, clip, beat);
        line.current.style.opacity = place === null ? '0' : '1';
        const step = Math.floor((place ?? 0) / STEP);
        line.current.style.transform = `translateX(${step * CELL}px)`;
    });

    const paint = (drum: number, step: number, on: boolean, stroke: string) => {
        const vel = weak ? WEAK : STRONG;
        edit(
            (p) =>
                mapClip(p, clip.id, (c) => {
                    const rest = c.notes.filter((n) => !at(n, drum, step));
                    const hit = { id: newId(), at: step * STEP, len: STEP, pitch: drum, vel };
                    return { ...c, notes: on ? [...rest, hit] : rest };
                }),
            stroke
        );
        if (on) touch(track, drum, vel);
    };

    /** Sjanse, gjentakelse og skyv. Drar eleven videre, får de andre slagene det samme. */
    const change = (event: PointerEvent, drum: number, step: number, old?: Note) => {
        const stroke = `slag${newId()}`;
        const first = old ?? { id: newId(), at: step * STEP, len: STEP, pitch: drum, vel: STRONG };
        const part = turned(first, pen);
        const push = part.at === undefined ? 0 : part.at - step * STEP;
        const seen = new Set<string>();
        const put = (d: number, s: number) => {
            if (seen.has(`${d}-${s}`)) return;
            seen.add(`${d}-${s}`);
            const mine = seen.size === 1;
            edit(
                (p) =>
                    mapClip(p, clip.id, (c) => {
                        const notes = mine && !old ? [...c.notes, first] : c.notes;
                        return {
                            ...c,
                            notes: notes.map((n) => {
                                if (!at(n, d, s)) return n;
                                if (pen !== 'skyv') return { ...n, ...part };
                                return { ...n, at: Math.max(0, s * STEP + push) };
                            }),
                        };
                    }),
                stroke
            );
        };
        const move = (_: number, __: number, e: globalThis.PointerEvent) => {
            const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-rute]');
            const [d, s] = (cell?.getAttribute('data-rute') ?? '').split('-').map(Number);
            if (cell) put(d, s);
        };
        grab(event, {
            start: () => {
                put(drum, step);
                touch(track, drum, first.vel);
            },
            move,
        });
    };

    /** Ett trykk setter eller fjerner et slag. Dra for å fylle flere ruter. */
    const start = (event: PointerEvent, drum: number, step: number) => {
        if (event.button !== 0) return;
        if (event.pointerType === 'mouse') event.preventDefault();
        const old = clip.notes.find((n) => at(n, drum, step));
        if (special) return change(event, drum, step, old);
        const same = old && Math.abs(old.vel - (weak ? WEAK : STRONG)) < 0.2;
        const on = !same;
        const stroke = `slag${newId()}`;
        const seen = new Set([`${drum}-${step}`]);
        const move = (_: number, __: number, e: globalThis.PointerEvent) => {
            const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-rute]');
            const id = cell?.getAttribute('data-rute');
            if (!id || seen.has(id)) return;
            seen.add(id);
            const [d, s] = id.split('-').map(Number);
            paint(d, s, on, stroke);
        };
        grab(event, { start: () => paint(drum, step, on, stroke), move });
    };

    const double = () => {
        const again = clip.notes.map((n) => ({ ...n, id: newId(), at: n.at + clip.src }));
        edit((p) =>
            mapClip(p, clip.id, (c) => ({
                ...c,
                src: c.src * 2,
                len: Math.max(c.len, c.src * 2),
                notes: [...c.notes, ...again],
                curves: repeatCurves(c.curves, c.src, c.src * 2),
            }))
        );
    };
    /** Litt nytt i rytmen: noen svake ekstraslag, og noen hi-hat-slag som blir borte. */
    const vary = () =>
        edit((p) =>
            mapClip(p, clip.id, (c) => {
                const notes = c.notes.filter((n) => n.pitch !== 4 || Math.random() > 0.12);
                for (let i = 0; i < Math.max(2, steps / 8); i++) {
                    const step = Math.floor(Math.random() * steps);
                    const drum = [0, 1, 3, 4, 10][Math.floor(Math.random() * 5)];
                    if (step % 4 === 0 || notes.some((n) => at(n, drum, step))) continue;
                    notes.push({ id: newId(), at: step * STEP, len: STEP, pitch: drum, vel: WEAK });
                }
                return { ...c, notes };
            })
        );

    const swap = (drum: number) => {
        set({ pad: drum, trackId: track.id });
        showPanel('enheter');
        touch(track, drum, STRONG);
    };

    return (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2 overflow-x-auto px-3 py-1.5">
                <div className="flex shrink-0 rounded-full bg-pille p-0.5">
                    {PENS.map(({ id, name, title }) => (
                        <button
                            key={id}
                            type="button"
                            title={title}
                            aria-pressed={pen === id}
                            onClick={() => setPen(id)}
                            className={`focus-ring h-8 rounded-full px-3 text-under font-bold pointer-coarse:h-10 ${pen === id ? 'bg-blekk text-white' : 'text-blekk hover:bg-valgt'}`}
                        >
                            {name}
                        </button>
                    ))}
                </div>
                <SmallButton
                    on={tools}
                    onClick={() => setTools(!tools)}
                    title="Lag en rytme, eller gjør den mer levende"
                >
                    <Wand2 className="size-4" /> Verktøy
                </SmallButton>
                <SmallButton
                    disabled={clip.notes.length === 0}
                    onClick={() => edit((p) => mapClip(p, clip.id, (c) => ({ ...c, notes: [] })))}
                >
                    Tøm
                </SmallButton>
                <SmallButton onClick={double} title="Dobbelt så langt mønster">
                    Doble
                </SmallButton>
                <SmallButton
                    disabled={clip.notes.length === 0}
                    onClick={vary}
                    title="Endrer rytmen litt. Trykk flere ganger, og angre hvis det ble feil."
                >
                    Varier
                </SmallButton>
                <span className="text-under whitespace-nowrap text-dempet">
                    {compact && !special
                        ? 'Trykk i rutene. Hold inne og dra for å fylle flere.'
                        : HINTS[pen]}
                </span>
            </div>
            {tools && <ToolStrip clip={clip} keyId={keyId} drums onClose={() => setTools(false)} />}
            <div
                ref={scroller}
                className="min-h-0 flex-1 overflow-auto overscroll-contain border-t border-linje"
            >
                <div className="flex" style={{ width: NAMES + steps * CELL + 20 }}>
                    <div className="sticky left-0 z-10 shrink-0 bg-side" style={{ width: NAMES }}>
                        {DRUMS.map((name, drum) => (
                            <div key={name} className="group flex" style={{ height: ROW }}>
                                <button
                                    type="button"
                                    onClick={() => touch(track, drum, STRONG)}
                                    title="Trykk for å høre"
                                    className={`focus-ring min-w-0 flex-1 truncate text-left ${compact ? 'pl-2' : 'pl-3'} text-under font-bold text-blekk hover:bg-pille`}
                                >
                                    {padName(track, drum)}
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Bytt ${padName(track, drum)}`}
                                    title="Bytt denne trommen"
                                    onClick={() => swap(drum)}
                                    className="focus-ring grid w-7 shrink-0 pointer-coarse:w-6 place-items-center text-dempet hover:bg-pille hover:text-blekk"
                                >
                                    <Replace className="size-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                    <div data-hold className="relative select-none">
                        {DRUMS.map((name, drum) => (
                            <div key={name} className="flex" style={{ height: ROW }}>
                                {Array.from({ length: steps }, (_, step) => {
                                    const hit = clip.notes.find((n) => at(n, drum, step));
                                    const beat = Math.floor(step / 4);
                                    return (
                                        <button
                                            key={step}
                                            type="button"
                                            data-rute={`${drum}-${step}`}
                                            aria-label={`${name}, slag ${beat + 1}, del ${(step % 4) + 1}`}
                                            aria-pressed={Boolean(hit)}
                                            onPointerDown={(e) => start(e, drum, step)}
                                            onKeyDown={(e) => {
                                                if (e.key !== 'Enter') return;
                                                if (special && hit) {
                                                    const part = turned(hit, pen);
                                                    edit((p) =>
                                                        mapClip(p, clip.id, (c) => ({
                                                            ...c,
                                                            notes: c.notes.map((n) =>
                                                                n.id === hit.id
                                                                    ? { ...n, ...part }
                                                                    : n
                                                            ),
                                                        }))
                                                    );
                                                } else paint(drum, step, !hit, '');
                                            }}
                                            className={`focus-ring shrink-0 p-0.5 ${step % 16 === 0 && step > 0 ? 'border-l-2 border-blekk' : ''}`}
                                            style={{ width: CELL }}
                                        >
                                            <span
                                                className={`grid h-full place-items-center overflow-hidden rounded-md text-[max(var(--minst,13px),0.8125rem)] leading-none font-bold text-blekk transition-transform duration-100 ${
                                                    hit
                                                        ? `${hit.chance === undefined ? TRACK_COLORS[track.color] : 'bg-side'} border-2 border-blekk ${hit.vel < 0.6 ? 'scale-75 opacity-70' : ''}`
                                                        : beat % 2 === 0
                                                          ? 'bg-pille'
                                                          : 'bg-slate-200'
                                                }`}
                                                style={
                                                    hit && Math.abs(pushOf(hit)) > 0.01
                                                        ? {
                                                              translate: `${(pushOf(hit) / STEP) * CELL}px`,
                                                          }
                                                        : undefined
                                                }
                                            >
                                                {hit &&
                                                    [
                                                        hit.chance !== undefined &&
                                                            Math.round(hit.chance * 100),
                                                        hit.chance === undefined &&
                                                            hit.rep &&
                                                            hit.rep > 1 &&
                                                            `×${hit.rep}`,
                                                    ].filter(Boolean)}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        ))}
                        <div
                            ref={line}
                            className="pointer-events-none absolute inset-y-0 left-0 rounded-md border-2 border-korall"
                            style={{ width: CELL }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
