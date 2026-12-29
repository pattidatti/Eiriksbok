import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { Check, Maximize, Minimize, Minus, Palette, Plus } from 'lucide-react';
import { Dial, IconButton, SmallButton } from './parts';
import { changeScale, resetSizes, SCALE_MAX, SCALE_MIN, setScale, useScale } from './size';
import {
    changeLook,
    paletteOf,
    pickTheme,
    resetLook,
    themeOf,
    THEMES,
    TONES,
    useTheme,
    type Look,
    type Theme,
} from './theme';

/* Utseende: temaer, farger og størrelse. Åpnes øverst på pc og fra menyen på mobil. */

const percent = (v: number) => `${Math.round(v * 100)} %`;
const signed = (v: number) => (v > 0 ? `+${v}` : `${v}`);

/** Et lite Studio i fargene til temaet, så eleven ser hva som venter. */
function Sample({ look, theme }: { look: Look; theme: Theme }) {
    const c = useMemo(() => paletteOf(look, theme), [look, theme]);
    const rows = [
        [c.gul, c.himmel, c.pille, c['violet-300']],
        [c.gul, c.pille, c['emerald-300'], c['violet-300']],
        [c.pille, c.himmel, c['emerald-300'], c.pille],
    ];
    return (
        <svg viewBox="0 0 84 52" className="block w-full" aria-hidden>
            <rect width={84} height={52} fill={c.side} />
            <rect width={84} height={9} fill={c.band} />
            <circle cx={42} cy={4.5} r={2.8} fill={c.blekk} />
            <circle cx={50} cy={4.5} r={2.2} fill={c.korall} />
            <rect x={5} y={3} width={16} height={3} rx={1.5} fill={c.dempet} />
            {rows.map((row, y) =>
                row.map((fill, x) => (
                    <rect
                        key={`${x}${y}`}
                        x={4 + x * 19.5}
                        y={12.5 + y * 7.5}
                        width={17.5}
                        height={5.8}
                        rx={1.4}
                        fill={fill}
                    />
                ))
            )}
            <rect y={37} width={84} height={15} fill={c.band} />
            <rect y={36.6} width={84} height={0.8} fill={c.linje} />
            <path
                d="M4 47C14 47 15 41 24 41S36 49 46 45 62 40 80 43"
                fill="none"
                stroke={c.aksent}
                strokeWidth={1.8}
                strokeLinecap="round"
            />
        </svg>
    );
}

/** Størrelsen endres når eleven slipper, ellers ville glideren flyttet seg under fingeren. */
function SizeSteps() {
    const scale = useScale();
    const [held, setHeld] = useState<number | null>(null);
    const done = () => {
        if (held !== null) setScale(held);
        setHeld(null);
    };
    return (
        <div>
            <div className="flex items-center gap-2">
                <IconButton
                    label="Mindre (Ctrl + Alt + -)"
                    disabled={scale <= SCALE_MIN}
                    onClick={() => changeScale(-1)}
                >
                    <Minus className="size-5" />
                </IconButton>
                <input
                    type="range"
                    aria-label="Størrelse på knapper og tekst"
                    aria-valuetext={percent(held ?? scale)}
                    min={SCALE_MIN}
                    max={SCALE_MAX}
                    step={0.05}
                    value={held ?? scale}
                    onChange={(e) => setHeld(Number(e.target.value))}
                    onPointerUp={done}
                    onKeyUp={done}
                    onBlur={done}
                    className="h-9 min-w-0 flex-1 cursor-pointer accent-aksent"
                />
                <IconButton
                    label="Større (Ctrl + Alt + +)"
                    disabled={scale >= SCALE_MAX}
                    onClick={() => changeScale(1)}
                >
                    <Plus className="size-5" />
                </IconButton>
                <span className="w-14 text-right text-kort whitespace-nowrap tabular-nums">
                    {percent(held ?? scale)}
                </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
                {[0.75, 1, 1.25, 1.5].map((size) => (
                    <SmallButton key={size} on={scale === size} onClick={() => setScale(size)}>
                        {percent(size)}
                    </SmallButton>
                ))}
                <SmallButton onClick={resetSizes} title="Vanlig størrelse på alle feltene">
                    Nullstill
                </SmallButton>
            </div>
        </div>
    );
}

function fillScreen() {
    const change = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    change.catch(() => undefined);
}

export function LookPanel() {
    const look = useTheme();
    const now = themeOf(look);
    const [fine, setFine] = useState(false);
    const heading = 'mb-2 text-kort';
    return (
        <div className="flex flex-col gap-4 text-left">
            <section>
                <h2 className={heading}>Tema</h2>
                <div className="grid grid-cols-3 gap-2">
                    {THEMES.map((theme) => {
                        const on = theme.id === now.id;
                        return (
                            <button
                                key={theme.id}
                                type="button"
                                aria-pressed={on}
                                onClick={(e) => pickTheme(theme, { x: e.clientX, y: e.clientY })}
                                className="pressable focus-ring group min-w-0 rounded-xl text-under font-bold text-blekk"
                            >
                                <span
                                    className={`relative block overflow-hidden rounded-xl border-2 transition-shadow ${on ? 'border-aksent ring-2 ring-aksent' : 'border-linje group-hover:border-dempet'}`}
                                >
                                    <Sample look={look} theme={theme} />
                                    {on && (
                                        <span className="absolute right-1 bottom-1 grid size-5 place-items-center rounded-full bg-aksent text-white">
                                            <Check className="size-3.5" strokeWidth={3} />
                                        </span>
                                    )}
                                </span>
                                <span className="mt-1 block">{theme.name}</span>
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        aria-pressed={look.follow}
                        title="Lyst om dagen og mørkt når maskinen er satt til mørkt"
                        onClick={(e) =>
                            changeLook(
                                { follow: !look.follow, night: now.dark },
                                { x: e.clientX, y: e.clientY }
                            )
                        }
                        className={`pressable focus-ring mb-auto grid aspect-84/52 place-items-center rounded-xl border-2 px-1 text-under leading-tight font-bold ${look.follow ? 'border-aksent bg-aksent text-white' : 'border-dashed border-linje text-blekk hover:bg-valgt'}`}
                    >
                        Følg maskinen
                    </button>
                </div>
            </section>
            <section>
                <h2 className={heading}>Tone</h2>
                <div className="flex flex-wrap gap-1.5">
                    {TONES.map(({ id, name }) => (
                        <SmallButton
                            key={id}
                            on={look.tone === id}
                            onClick={() => changeLook({ tone: id })}
                        >
                            {name}
                        </SmallButton>
                    ))}
                    <SmallButton
                        on={look.strong}
                        title="Sterkere streker og tydeligere tekst"
                        onClick={() => changeLook({ strong: !look.strong })}
                    >
                        Høy kontrast
                    </SmallButton>
                </div>
            </section>
            <section>
                <h2 className={heading}>Størrelse</h2>
                <SizeSteps />
            </section>
            {fine && (
                <section className="grid grid-cols-2 gap-x-5 gap-y-3">
                    <Dial
                        label="Lysstyrke"
                        value={look.bright * 100}
                        min={-100}
                        max={100}
                        step={5}
                        rest={0}
                        show={signed}
                        onChange={(v) => changeLook({ bright: v / 100 })}
                    />
                    <Dial
                        label="Fargestyrke"
                        value={look.color}
                        min={0}
                        max={1.5}
                        step={0.05}
                        rest={1}
                        show={percent}
                        onChange={(color) => changeLook({ color })}
                    />
                    <Dial
                        label="Fargehjul"
                        value={look.hue}
                        min={-180}
                        max={180}
                        step={5}
                        rest={0}
                        show={(v) => `${signed(v)}°`}
                        onChange={(hue) => changeLook({ hue })}
                    />
                    <Dial
                        label="Rutelinjer"
                        value={look.grid}
                        min={0}
                        max={2}
                        step={0.1}
                        rest={1}
                        show={percent}
                        onChange={(grid) => changeLook({ grid })}
                    />
                </section>
            )}
            <div className="flex flex-wrap gap-1.5 border-t border-linje pt-3">
                <SmallButton on={fine} onClick={() => setFine(!fine)}>
                    Finjuster
                </SmallButton>
                {fine && <SmallButton onClick={resetLook}>Vanlige farger</SmallButton>}
                {document.fullscreenEnabled && (
                    <SmallButton onClick={fillScreen} title="Mer plass til låta (F11)">
                        {document.fullscreenElement ? (
                            <Minimize className="size-4" />
                        ) : (
                            <Maximize className="size-4" />
                        )}
                        Fullskjerm
                    </SmallButton>
                )}
            </div>
        </div>
    );
}

export function LookButton() {
    const button = useRef<HTMLSpanElement>(null);
    const card = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [place, setPlace] = useState<CSSProperties>({});
    const show = () => {
        const box = button.current!.getBoundingClientRect();
        setPlace({
            top: box.bottom + 8,
            right: Math.max(8, window.innerWidth - box.right),
            maxHeight: window.innerHeight - box.bottom - 16,
        });
        card.current!.togglePopover();
    };
    return (
        <>
            <span ref={button}>
                <IconButton label="Utseende: tema, farger og størrelse" on={open} onClick={show}>
                    <Palette className="size-5" />
                </IconButton>
            </span>
            <div
                ref={card}
                popover="auto"
                aria-label="Utseende"
                onToggle={(e) => setOpen(e.newState === 'open')}
                style={place}
                className="fixed inset-auto m-0 w-100 max-w-[96vw] overflow-y-auto rounded-rad border-2 border-linje bg-side p-4 text-blekk shadow-lg transition-[opacity,translate] duration-150 starting:-translate-y-2 starting:opacity-0"
            >
                {open && <LookPanel />}
            </div>
        </>
    );
}
