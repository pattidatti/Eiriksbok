import { useRef, type PointerEvent, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { findKey } from '../latverksted/theory';
import { recordSlot } from './actions';
import { keyDown, keyUp, pitchFor, shiftOctave, useKeys } from './keyboard';
import { inScale, pitchName, TRACK_COLORS, type Track } from './model';
import { IconButton, SmallButton } from './parts';
import type { Layout } from './screen';
import { padName } from './kits';
import { CatchThis } from './Transport';
import { DRUMS } from './sounds';
import { set, useStudio } from './store';

const BLACK = [1, 3, 6, 8, 10];
const range = (count: number) => Array.from({ length: count }, (_, i) => i);

interface TouchKeysProps {
    track: Track;
    keyId: string;
    layout: Layout;
}

/** Tangenter og puter for fingre. Flere fingre om gangen, og en kan skli fra tone til tone. */
export function TouchKeys({ track, keyId, layout }: TouchKeysProps) {
    const onlyKey = useStudio((s) => s.onlyKey);
    const octave = useStudio((s) => s.octave);
    const drums = track.kind === 'drums';
    const tall = layout === 'mobil';
    const key = findKey(keyId);

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
            <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto">
                <RecordHere trackId={track.id} />
                <CatchThis />
                {!drums && (
                    <>
                        <SmallButton on={onlyKey} onClick={() => set({ onlyKey: !onlyKey })}>
                            Bare {key.name}
                        </SmallButton>
                        <span className="ml-auto" />
                        <IconButton
                            label="Dypere"
                            disabled={octave <= 1}
                            onClick={() => shiftOctave(-1)}
                        >
                            <ChevronDown className="size-5" />
                        </IconButton>
                        <IconButton
                            label="Lysere"
                            disabled={octave >= 6}
                            onClick={() => shiftOctave(1)}
                        >
                            <ChevronUp className="size-5" />
                        </IconButton>
                    </>
                )}
            </div>
            <Fingers>
                {drums ? (
                    <div className={`grid h-full gap-2 ${tall ? 'grid-cols-4' : 'grid-cols-8'}`}>
                        {DRUMS.map((name, i) => (
                            <Pad
                                key={name}
                                code={`pute${i}`}
                                // Myk bindestrek, så lange navn deles pent på smale puter.
                                name={padName(track, i).replace('tromme', '\u00ADtromme')}
                                color={TRACK_COLORS[track.color]}
                            />
                        ))}
                    </div>
                ) : onlyKey ? (
                    <Scale tall={tall} keyId={keyId} />
                ) : (
                    <div className="flex h-full flex-col gap-3">
                        {(tall ? [12, 0] : [0]).map((from) => (
                            <PianoRow key={from} from={from} whites={tall ? 8 : 15} keyId={keyId} />
                        ))}
                    </div>
                )}
            </Fingers>
        </div>
    );
}

/** Lyse toner øverst. Med sju i bredden står den samme tonen rett over i neste oktav. */
function Scale({ tall, keyId }: { tall: boolean; keyId: string }) {
    const key = findKey(keyId);
    // Tegnes på nytt når eleven bytter oktav.
    useStudio((s) => s.octave);
    const [columns, rows] = tall ? [4, 5] : [7, 3];
    return (
        <div
            className="grid h-full gap-2"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
            {range(rows)
                .reverse()
                .flatMap((row) => range(columns).map((i) => row * columns + i))
                .map((step) => (
                    <Pad
                        key={step}
                        code={`trinn${step}`}
                        name={pitchName(key, pitchFor(`trinn${step}`) ?? 0)}
                        color={step % 7 === 0 ? 'bg-gul' : 'bg-himmel'}
                    />
                ))}
        </div>
    );
}

/** Tar opp rett inn i ruta eleven står på. */
export function RecordHere({ trackId }: { trackId: string }) {
    const view = useStudio((s) => s.view);
    const scene = useStudio((s) => s.scene);
    const busy = useStudio((s) => s.slotRecording !== null);
    if (view !== 'rute') return null;
    return (
        <button
            type="button"
            aria-label={busy ? 'Ferdig' : `Ta opp i rad ${scene + 1}`}
            onClick={() => void recordSlot(trackId, scene)}
            className={`pressable focus-ring flex h-11 shrink-0 items-center gap-2 rounded-full px-3.5 text-under font-bold whitespace-nowrap ${busy ? 'animate-pulse bg-rose-600 text-white' : 'bg-rose-100 text-blekk'}`}
        >
            <span className={`size-3.5 rounded-full ${busy ? 'bg-white' : 'bg-rose-600'}`} />
            {busy ? (
                'Ferdig'
            ) : (
                <span>
                    Ta opp<span className="hidden min-[380px]:inline"> i rad {scene + 1}</span>
                </span>
            )}
        </button>
    );
}

/** Holder styr på hvilken tangent hver finger ligger på. */
function Fingers({ children }: { children: ReactNode }) {
    const held = useRef(new Map<number, string>());
    const codeAt = (e: PointerEvent) =>
        document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-tast]')
            ?.dataset.tast;
    const put = (id: number, code: string | undefined) => {
        const old = held.current.get(id);
        if (old === code) return;
        held.current.delete(id);
        // En annen finger kan fortsatt holde den samme tangenten.
        if (old && ![...held.current.values()].includes(old)) keyUp(old);
        if (!code) return;
        held.current.set(id, code);
        keyDown(code);
    };
    const up = (e: PointerEvent) => put(e.pointerId, undefined);
    return (
        <div
            className="min-h-0 flex-1 touch-none"
            onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                put(e.pointerId, codeAt(e));
            }}
            onPointerMove={(e) => held.current.has(e.pointerId) && put(e.pointerId, codeAt(e))}
            onPointerUp={up}
            onPointerCancel={up}
        >
            {children}
        </div>
    );
}

function Pad({ code, name, color }: { code: string; name: string; color: string }) {
    const down = useKeys((s) => s.down.includes(code));
    return (
        <button
            type="button"
            data-tast={code}
            className={`focus-ring min-h-0 min-w-0 overflow-hidden rounded-rad px-0.5 text-[max(var(--minst,13px),0.8125rem)] leading-tight sm:text-under font-bold transition-transform duration-75 ${down ? 'scale-95 bg-blekk text-white' : `text-blekk ${color}`}`}
        >
            {name}
        </button>
    );
}

/** Én rad tangenter. På en smal skjerm ligger to rader over hverandre. */
function PianoRow({ from, whites, keyId }: { from: number; whites: number; keyId: string }) {
    const octave = useStudio((s) => s.octave);
    const down = useKeys((s) => s.down);
    const key = findKey(keyId);
    const base = 12 * (octave + 1);
    const white = range(26)
        .map((i) => from + i)
        .filter((i) => !BLACK.includes(i % 12))
        .slice(0, whites);
    const label = (i: number) => (
        <>
            {inScale(key, base + i) && (
                <span className="mb-0.5 size-2.5 rounded-full bg-gul ring-1 ring-blekk" />
            )}
            <span className="text-under font-bold">{pitchName(key, base + i)}</span>
        </>
    );
    return (
        <div className="studio-tangenter flex min-h-0 flex-1">
            {white.map((i, at) => {
                const code = `tone${i}`;
                const black = BLACK.includes((i + 1) % 12) && at < white.length - 1;
                return (
                    <div key={i} className="relative min-w-0 flex-1">
                        <button
                            type="button"
                            data-tast={code}
                            className={`focus-ring flex h-full w-full flex-col items-center justify-end rounded-b-lg border border-blekk pb-2 text-blekk ${down.includes(code) ? 'bg-himmel' : 'bg-side'}`}
                        >
                            {label(i)}
                        </button>
                        {black && (
                            <button
                                type="button"
                                data-tast={`tone${i + 1}`}
                                className={`focus-ring absolute top-0 right-0 z-10 flex h-[58%] w-3/5 translate-x-1/2 flex-col items-center justify-end rounded-b-lg pb-1.5 text-white ${down.includes(`tone${i + 1}`) ? 'bg-aksent' : 'bg-blekk'}`}
                            >
                                {label(i + 1)}
                            </button>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
