import { useEffect, useRef } from 'react';
import type { Kind } from './groove';
import { onHit } from './hits';
import type { RoundNote } from './judge';
import { keyName, KIT, PADS, type PadId } from './kit';
import {
    fallen,
    flatOf,
    HORIZON,
    kitLayout,
    onLane,
    slotAt,
    type KitLayout,
    type Slot,
} from './kitLayout';
import type { Practice } from './practice';

/* Scenen: trommesettet nederst, og skiver som faller fra horisonten og lander på tromma eleven
   skal slå på. Alt tegnes på ett lerret, så skivene treffer skinnet nøyaktig. */

/** Hvis en farge mangler i temaet på siden, brukes denne. */
const SPARE = '#bfdcff';
const FONT = '"Schibsted Grotesk Variable", system-ui, sans-serif';
const BURST_MS = 280;
const FLASH_MS = 700;
const BIG_MS = 1100;
const SPARKS = 9;
const LABELS: Partial<Record<Kind, string>> = { open: 'åpen', rim: 'kant', pedal: 'fot' };

/** Hvor mange slag som er synlige. Færre når det er tett mellom slagene. */
const visibleBeats = (perBeat: number, unit: number) => {
    if (unit === 8) return 5;
    return (
        ({ 1: 4, 2: 3.4, 3: 2.6, 4: 2.2, 6: 1.6, 8: 1.3 } as Record<number, number>)[perBeat] ?? 2.4
    );
};

function readColors() {
    const style = getComputedStyle(document.documentElement);
    const read = (name: string) => style.getPropertyValue(name).trim() || SPARE;
    return {
        pads: Object.fromEntries(PADS.map((id) => [id, read(KIT[id].color)])) as Record<
            PadId,
            string
        >,
        ink: read('--color-blekk'),
        soft: read('--color-himmel'),
        good: read('--color-gul'),
    };
}

interface KitStageProps {
    practice: Practice;
    /** Viser tastene på trommene. */
    showKeys: boolean;
    /** Skivene faller. Av når eleven leser noter i stedet. */
    falling: boolean;
}

export function KitStage({ practice, showKeys, falling }: KitStageProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const pen = canvas?.getContext('2d');
        if (!canvas || !pen) return;
        const colors = readColors();
        const { groove } = practice.lesson;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const bursts = new Map<PadId, number>();
        const off = onHit(({ pad }) => bursts.set(pad, performance.now()));
        const look = visibleBeats(groove.perBeat, groove.unit);
        let [width, height, frame] = [0, 0, 0];
        let layout: KitLayout = { slots: [], top: 0 };

        const fit = () => {
            const scale = Math.min(2, window.devicePixelRatio || 1);
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = width * scale;
            canvas.height = height * scale;
            pen.setTransform(scale, 0, 0, scale, 0, 0);
            layout = kitLayout(practice.pads, width, height, falling);
        };
        const observer = new ResizeObserver(fit);
        observer.observe(canvas);
        fit();

        const press = (e: PointerEvent) => {
            const rect = canvas.getBoundingClientRect();
            const slot = slotAt(layout, e.clientX - rect.left, e.clientY - rect.top);
            if (!slot) return;
            e.preventDefault();
            practice.stroke({ struck: { pad: slot.pad }, loud: 0.8, atMs: e.timeStamp });
        };
        canvas.addEventListener('pointerdown', press);

        /* --- Små tegnehjelpere ------------------------------------------------------------ */

        const oval = (x: number, y: number, rx: number, ry: number) => {
            pen.beginPath();
            pen.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2);
        };
        const box = (x: number, y: number, w: number, h: number, radius: number) => {
            pen.beginPath();
            pen.roundRect(x, y, w, h, Math.min(radius, h / 2, w / 2));
        };
        const write = (text: string, x: number, y: number, size: number, weight = 800) => {
            pen.font = `${weight} ${size}px ${FONT}`;
            pen.textAlign = 'center';
            pen.textBaseline = 'middle';
            pen.fillText(text, x, y);
        };
        const partOf = (at: number, beat: number) => fallen((at - beat) / look);

        /* --- Settet ------------------------------------------------------------------------- */

        const drawLane = (slot: Slot, glow: number) => {
            const far = onLane(slot, width, 0);
            pen.beginPath();
            pen.moveTo(far.x - slot.r * far.scale, far.y);
            pen.lineTo(far.x + slot.r * far.scale, far.y);
            pen.lineTo(slot.x + slot.r, slot.y);
            pen.lineTo(slot.x - slot.r, slot.y);
            pen.closePath();
            pen.fillStyle = colors.pads[slot.pad];
            pen.globalAlpha = 0.13 + glow * 0.3;
            pen.fill();
        };

        const drawStand = ({ pad, shape, x, y, r }: Slot) => {
            if (shape === 'kick') return;
            const from = shape === 'drum' ? y + r * 0.6 : y;
            const floor = height - 8;
            pen.globalAlpha = 0.3;
            pen.strokeStyle = colors.soft;
            pen.lineWidth = 4;
            pen.lineCap = 'round';
            pen.beginPath();
            if (pad === 'tom1' || pad === 'tom2') return;
            pen.moveTo(x, from);
            pen.lineTo(x, floor - 14);
            pen.moveTo(x - r * 0.4, floor);
            pen.lineTo(x, floor - 24);
            pen.lineTo(x + r * 0.4, floor);
            pen.stroke();
        };

        const drawPart = (slot: Slot, glow: number, on: boolean) => {
            const { pad, shape, x, y } = slot;
            const r = slot.r * (1 + glow * 0.07);
            const ry = r * flatOf(slot.shape);
            const color = colors.pads[pad];
            const small = slot.r < 34;
            pen.lineWidth = 3;
            pen.strokeStyle = colors.ink;
            /** Trommer som ikke er med, er dempet, men tette, så stativet ikke skinner gjennom. */
            const fill = (paint: string) => {
                pen.globalAlpha = 1;
                pen.fillStyle = on ? paint : colors.ink;
                pen.fill();
                if (on) return;
                pen.globalAlpha = 0.3;
                pen.fillStyle = paint;
                pen.fill();
                pen.globalAlpha = 1;
            };
            if (shape === 'kick') {
                oval(x, y, r, r);
                fill(color);
                oval(x, y, r * 0.8, r * 0.8);
                fill(on ? '#fff' : colors.soft);
            } else if (shape === 'drum') {
                const depth = slot.r * 0.62;
                pen.beginPath();
                pen.moveTo(x - r, y);
                pen.lineTo(x - r, y + depth);
                pen.ellipse(x, y + depth, r, ry, 0, Math.PI, 0, true);
                pen.lineTo(x + r, y);
                pen.closePath();
                fill(color);
                oval(x, y, r, ry);
                fill(on ? '#fff' : colors.soft);
                pen.stroke();
            } else {
                if (pad === 'hat') {
                    oval(x, y + 9, r, ry);
                    fill(color);
                    pen.stroke();
                }
                oval(x, y, r, ry);
                fill(color);
                pen.stroke();
            }
            if (glow > 0) {
                pen.globalAlpha = glow * 0.85;
                oval(x, y, r * 0.98, shape === 'kick' ? r : ry);
                pen.fillStyle = color;
                pen.fill();
            }
            // Navnet
            const { tiny, short } = KIT[pad];
            pen.globalAlpha = on ? 1 : 0.5;
            const name = small || pad === 'kick' ? tiny : short;
            const size = small ? 12 : 15;
            if (shape === 'kick') {
                pen.fillStyle = colors.ink;
                write(r < 60 ? 'Stor' : name, x, y + r * 0.42, size);
            } else if (shape === 'drum') {
                pen.fillStyle = on ? colors.ink : '#fff';
                write(name, x, y + ry + (slot.r * 0.62) / 2, size);
            } else {
                pen.fillStyle = '#fff';
                write(name, x, y + ry + (pad === 'hat' ? 24 : 15), size);
            }
        };

        /** Tastene ligger øverst, så de synes også når en skive ligger på tromma. */
        const drawKeys = (slot: Slot) => {
            const names = KIT[slot.pad].keys.map(keyName);
            const on = practice.pads.includes(slot.pad);
            pen.fillStyle = on ? colors.ink : '#fff';
            pen.globalAlpha = on ? 1 : 0.4;
            const size = slot.pad === 'kick' ? slot.r * 0.21 : Math.min(26, slot.r * 0.4);
            const gap = slot.r * 0.42;
            names.forEach((name, i) =>
                write(name, slot.x + (i - (names.length - 1) / 2) * gap * 2, slot.y + 1, size, 900)
            );
        };

        /* --- Skivene ------------------------------------------------------------------------ */

        const drawDisc = (note: RoundNote, slot: Slot, beat: number) => {
            const missed = note.state === 'miss';
            const past = beat - note.at;
            if (note.at - beat > look || past > 0.45) return;
            const part = past > 0 ? 1 : partOf(note.at, beat);
            const { x, y, scale } = onLane(slot, width, part);
            const accent = note.kind === 'accent';
            const share = note.kind === 'ghost' ? 0.42 : accent ? 0.92 : 0.8;
            const rx = slot.r * share * scale;
            const row = ((slot.y - HORIZON) / look / groove.perBeat) * (0.6 + 0.5 * part);
            const ry = Math.min(rx * flatOf(slot.shape), Math.max(4, row * 0.44));
            const thick = Math.min(9, row * 0.25) * scale;
            const color = missed ? colors.soft : colors.pads[note.pad];
            const alpha = missed
                ? 0.35 * Math.max(0, 1 - past / 0.45)
                : (note.auto ? 0.4 : 1) * Math.min(1, part * 6);
            pen.globalAlpha = alpha;
            // Kanten på skiva
            oval(x, y + thick, rx, ry);
            pen.fillStyle = color;
            pen.fill();
            pen.globalAlpha = alpha * 0.45;
            pen.fillStyle = colors.ink;
            pen.fill();
            pen.globalAlpha = alpha;
            oval(x, y, rx, ry);
            pen.lineWidth = accent ? 4 : 2;
            if (note.kind === 'open') {
                pen.fillStyle = colors.ink;
                pen.fill();
                pen.lineWidth = 5 * scale;
                pen.strokeStyle = color;
            } else {
                pen.fillStyle = color;
                pen.fill();
                pen.strokeStyle = '#fff';
            }
            pen.stroke();
            if (note.kind === 'flam') {
                oval(x - rx * 0.55, y - ry * 1.3, rx * 0.4, ry * 0.45);
                pen.fillStyle = color;
                pen.fill();
            }
            const label = note.hand ?? LABELS[note.kind];
            if (label && ry > 7 && !(showKeys && part > 0.86)) {
                pen.fillStyle = note.kind === 'open' ? color : colors.ink;
                write(label, x, y + 1, Math.min(note.hand ? 19 : 15, ry * 1.5));
            }
        };

        /** En strek mellom skiver som skal slås samtidig. */
        const drawTies = (notes: RoundNote[], beat: number, slotOf: Map<PadId, Slot>) => {
            const together = new Map<number, Slot[]>();
            notes.forEach(({ at, pad, state }) => {
                if (state !== 'wait' || at < beat || at - beat > look) return;
                const slot = slotOf.get(pad);
                if (slot) together.set(at, [...(together.get(at) ?? []), slot]);
            });
            pen.strokeStyle = '#fff';
            pen.lineWidth = 2.5;
            together.forEach((slots, at) => {
                if (slots.length < 2) return;
                const part = partOf(at, beat);
                pen.globalAlpha = 0.5 * Math.min(1, part * 5);
                pen.beginPath();
                slots
                    .sort((a, b) => a.x - b.x)
                    .forEach((slot, i) => {
                        const { x, y } = onLane(slot, width, part);
                        if (i) pen.lineTo(x, y);
                        else pen.moveTo(x, y);
                    });
                pen.stroke();
            });
        };

        /** Lyser rundt trommene som står for tur, sterkere jo nærmere slaget er. */
        const drawNext = (beat: number, now: number, slotOf: Map<PadId, Slot>) => {
            const waiting = practice.notes.filter(
                ({ at, state, auto }) => state === 'wait' && !auto && at > beat - 0.25
            );
            const [first] = waiting;
            if (!first) return;
            const steps = practice.getState().phase === 'steps';
            const near = Math.max(0, 1 - Math.max(0, first.at - beat) / 1.2);
            const pulse = steps && !still ? 0.65 + 0.35 * Math.sin(now / 130) : near;
            if (pulse <= 0) return;
            waiting
                .filter(({ at }) => at === first.at)
                .forEach(({ pad }) => {
                    const slot = slotOf.get(pad);
                    if (!slot) return;
                    const grow = slot.r * (steps ? 1.12 : 1.06 + 0.3 * (1 - near));
                    pen.globalAlpha = pulse;
                    pen.strokeStyle = '#fff';
                    pen.lineWidth = steps ? 6 : 4;
                    oval(
                        slot.x,
                        slot.y,
                        grow,
                        slot.shape === 'kick' ? grow : grow * flatOf(slot.shape)
                    );
                    pen.stroke();
                });
        };

        /* --- Ordene ------------------------------------------------------------------------- */

        const drawCount = (beat: number) => {
            if (beat < -groove.beats || !practice.running) return;
            const now = ((Math.floor(beat + 0.02) % groove.beats) + groove.beats) % groove.beats;
            const [gap, r] = width < 560 ? [27, 12] : [40, 17];
            for (let i = 0; i < groove.beats; i++) {
                const x = 28 + i * gap;
                const on = i === now;
                pen.globalAlpha = on ? 1 : 0.16;
                pen.fillStyle = on ? colors.good : colors.soft;
                oval(x, 28, r, r);
                pen.fill();
                pen.globalAlpha = on ? 1 : 0.8;
                pen.fillStyle = on ? colors.ink : '#fff';
                write(String(i + 1), x, 29, r + 1);
            }
        };

        const drawFlashes = (now: number, slotOf: Map<PadId, Slot>) =>
            practice.flashes.forEach(({ pad, text, good, atMs, big }) => {
                const age = now - atMs;
                const life = big ? BIG_MS : FLASH_MS;
                if (age > life) return;
                const part = Math.max(0, age / life);
                const slot = pad ? slotOf.get(pad) : undefined;
                const center = slot?.x ?? width / 2;
                const base = slot?.y ?? layout.top;
                if (good && slot && !still && part < 0.75) {
                    pen.fillStyle = colors.pads[slot.pad];
                    pen.globalAlpha = 1 - part / 0.75;
                    for (let i = 0; i < SPARKS; i++) {
                        const angle = Math.PI * (1.06 + (0.88 * i) / (SPARKS - 1));
                        const far = slot.r * 0.5 + 110 * part * (i % 2 ? 1 : 0.7);
                        const size = 9 * (1 - part);
                        pen.fillRect(
                            center + Math.cos(angle) * far * 1.2 - size / 2,
                            base + Math.sin(angle) * far + 90 * part * part - size / 2,
                            size,
                            size
                        );
                    }
                }
                // Et slag midt på trenger ingen ord, og ordet ville dekket neste skive.
                if (good && !big && practice.getState().phase === 'play') return;
                pen.globalAlpha = Math.min(1, 2 - 2 * part);
                const size = big ? 42 : 19;
                const lift = slot
                    ? slot.r * (slot.shape === 'kick' ? 0.75 : flatOf(slot.shape)) + 26
                    : 0;
                const y = big
                    ? Math.max(40, layout.top * 0.45) - part * 14
                    : base - lift - part * 20;
                pen.font = `800 ${size}px ${FONT}`;
                const w = pen.measureText(text).width + size;
                const h = size * 1.55;
                const x = Math.min(width - w / 2 - 4, Math.max(w / 2 + 4, center));
                pen.fillStyle = good ? colors.good : '#fff';
                box(x - w / 2, y - h / 2, w, h, h / 2);
                pen.fill();
                pen.fillStyle = colors.ink;
                write(text, x, y + 1, size);
            });

        /* --- Ett bilde ------------------------------------------------------------------------ */

        const draw = () => {
            frame = requestAnimationFrame(draw);
            const now = performance.now();
            const beat = practice.beat();
            const { slots } = layout;
            const slotOf = new Map(slots.map((slot) => [slot.pad, slot]));
            const glowOf = (pad: PadId) =>
                Math.max(0, 1 - (now - (bursts.get(pad) ?? -Infinity)) / BURST_MS);
            const used = slots.filter(({ pad }) => practice.pads.includes(pad));

            pen.clearRect(0, 0, width, height);
            if (falling) used.forEach((slot) => drawLane(slot, glowOf(slot.pad)));
            slots.forEach(drawStand);
            slots.forEach((slot) =>
                drawPart(slot, glowOf(slot.pad), practice.pads.includes(slot.pad))
            );
            if (practice.running) drawNext(beat, now, slotOf);
            if (falling) {
                drawTies(practice.notes, beat, slotOf);
                // Bakerst først, så den nærmeste skiva ligger øverst.
                for (let i = practice.notes.length - 1; i >= 0; i--) {
                    const note = practice.notes[i];
                    const slot = slotOf.get(note.pad);
                    if (slot && (note.state === 'wait' || note.state === 'miss')) {
                        drawDisc(note, slot, beat);
                    }
                }
                drawCount(beat);
            }
            if (showKeys && width >= 560) slots.forEach(drawKeys);
            drawFlashes(now, slotOf);
            pen.globalAlpha = 1;
        };
        frame = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            canvas.removeEventListener('pointerdown', press);
            off();
        };
    }, [practice, showKeys, falling]);

    return (
        <canvas
            ref={canvasRef}
            className="block h-full w-full cursor-pointer touch-none select-none"
            role="img"
            aria-label={`Trommesettet. Du skal bruke ${practice.pads.map((id) => KIT[id].the).join(', ')}.`}
        />
    );
}
