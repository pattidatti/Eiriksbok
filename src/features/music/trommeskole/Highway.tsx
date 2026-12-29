import { useEffect, useRef } from 'react';
import type { Kind } from './groove';
import { onHit } from './hits';
import type { RoundNote } from './judge';
import { KIT, PADS, type PadId } from './kit';
import type { Practice } from './practice';

/* Banen der slagene faller mot streken. Hver tromme har sin kolonne, og stortromma er en bred
   bjelke, fordi foten hører til under alt det andre. */

/** Hvis en farge mangler i temaet på siden, brukes denne. */
const SPARE = '#bfdcff';
const HIT_FROM_BOTTOM = 30;
const NOTE_H = 20;
const GUTTER = 40;
const FLASH_MS = 650;
const LABELS: Partial<Record<Kind, string>> = { open: 'åpen', rim: 'kant', pedal: 'fot' };
const BURST_MS = 260;

/** Hvor mange slag som er synlige. Færre når det er tett mellom slagene. */
const visibleBeats = (perBeat: number, unit: number) => {
    if (unit === 8) return 6.5;
    return (
        ({ 1: 4.5, 2: 4.2, 3: 3.4, 4: 3, 6: 2.2, 8: 1.7 } as Record<number, number>)[perBeat] ?? 3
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
        bad: read('--color-korall'),
    };
}

export function Highway({ practice }: { practice: Practice }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const pen = canvas?.getContext('2d');
        if (!canvas || !pen) return;
        const colors = readColors();
        const { groove } = practice.lesson;
        const lanes: PadId[] = practice.pads.filter((id) => id !== 'kick');
        const bursts = new Map<PadId, number>();
        const off = onHit(({ pad }) => bursts.set(pad, performance.now()));
        let [width, height, frame] = [0, 0, 0];

        const fit = () => {
            const scale = Math.min(2, window.devicePixelRatio || 1);
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            canvas.width = width * scale;
            canvas.height = height * scale;
            pen.setTransform(scale, 0, 0, scale, 0, 0);
        };
        const observer = new ResizeObserver(fit);
        observer.observe(canvas);
        fit();

        const box = (x: number, y: number, w: number, h: number, radius: number) => {
            pen.beginPath();
            pen.roundRect(x, y, w, h, Math.min(radius, h / 2, w / 2));
        };
        const write = (text: string, x: number, y: number, size: number, weight = 700) => {
            pen.font = `${weight} ${size}px "Schibsted Grotesk Variable", system-ui, sans-serif`;
            pen.textAlign = 'center';
            pen.textBaseline = 'middle';
            pen.fillText(text, x, y);
        };

        const draw = () => {
            frame = requestAnimationFrame(draw);
            const now = performance.now();
            const beat = practice.beat();
            const hitY = height - HIT_FROM_BOTTOM;
            const perBeatPx = hitY / visibleBeats(groove.perBeat, groove.unit);
            const laneW = lanes.length ? (width - GUTTER) / lanes.length : width - GUTTER;
            const laneX = (id: PadId) => GUTTER + lanes.indexOf(id) * laneW;
            const yOf = (at: number) => hitY - (at - beat) * perBeatPx;
            const noteH = Math.min(NOTE_H, (perBeatPx / groove.perBeat) * 0.78);

            pen.clearRect(0, 0, width, height);

            // Kolonnene, med et lysglimt når eleven slår
            lanes.forEach((id, i) => {
                pen.globalAlpha = i % 2 ? 0.05 : 0.09;
                pen.fillStyle = colors.soft;
                pen.fillRect(laneX(id), 0, laneW, height);
                const age = now - (bursts.get(id) ?? -Infinity);
                if (age < BURST_MS) {
                    pen.globalAlpha = 0.34 * (1 - age / BURST_MS);
                    pen.fillStyle = colors.pads[id];
                    pen.fillRect(laneX(id), 0, laneW, height);
                }
            });

            // Rutene, med det trommeslageren teller høyt
            const first = Math.floor((beat - 0.5) * groove.perBeat);
            const last = Math.ceil((beat + hitY / perBeatPx) * groove.perBeat);
            for (let step = first; step <= last; step++) {
                const y = yOf(step / groove.perBeat);
                const onBeat = step % groove.perBeat === 0;
                const onBar = onBeat && (step / groove.perBeat) % groove.beats === 0;
                pen.fillStyle = colors.soft;
                pen.globalAlpha = onBar ? 0.6 : onBeat ? 0.26 : 0.09;
                pen.fillRect(GUTTER, y - (onBar ? 1.5 : 0.75), width - GUTTER, onBar ? 3 : 1.5);
                const word = practice.countAt(step);
                if (word && (onBeat || perBeatPx / groove.perBeat > 15)) {
                    pen.globalAlpha = onBeat ? 1 : 0.65;
                    write(word, GUTTER / 2, y, onBeat ? 18 : 14, onBeat ? 800 : 600);
                }
            }

            // Streken og målene
            pen.globalAlpha = 1;
            pen.fillStyle = '#fff';
            box(GUTTER, hitY - 2, width - GUTTER, 4, 2);
            pen.fill();
            pen.lineWidth = 2.5;
            lanes.forEach((id) => {
                const age = now - (bursts.get(id) ?? -Infinity);
                const grow = age < BURST_MS ? 7 * (1 - age / BURST_MS) : 0;
                const w = Math.min(150, laneW * 0.8) + grow * 2;
                box(laneX(id) + (laneW - w) / 2, hitY - 13 - grow, w, 26 + grow * 2, 13 + grow);
                pen.fillStyle = grow ? colors.pads[id] : colors.ink;
                pen.fill();
                pen.strokeStyle = colors.pads[id];
                pen.stroke();
            });
            const kickAge = now - (bursts.get('kick') ?? -Infinity);
            if (kickAge < BURST_MS) {
                pen.globalAlpha = 1 - kickAge / BURST_MS;
                pen.fillStyle = colors.pads.kick;
                box(GUTTER, hitY - 7, width - GUTTER, 14, 7);
                pen.fill();
            }

            const paint = (note: RoundNote) => {
                if (note.state === 'perfect' || note.state === 'good') return;
                const y = yOf(note.at);
                if (y < -NOTE_H || y > height + NOTE_H) return;
                const kick = note.pad === 'kick';
                const missed = note.state === 'miss';
                const ghost = note.kind === 'ghost';
                const accent = note.kind === 'accent';
                const h = kick ? Math.min(11, noteH) : accent ? noteH + 5 : noteH;
                const w = kick
                    ? width - GUTTER - 8
                    : Math.min(150, laneW * 0.8) * (ghost ? 0.45 : 1);
                const x = kick ? GUTTER + 4 : laneX(note.pad) + (laneW - w) / 2;
                const color = missed ? colors.soft : colors.pads[note.pad];
                pen.globalAlpha = missed ? 0.25 : note.auto ? 0.4 : 1;
                if (note.kind === 'flam') {
                    pen.fillStyle = color;
                    box(x + w * 0.15, y + h / 2 + 2, w * 0.35, 6, 3);
                    pen.fill();
                }
                box(x, y - h / 2, w, h, 10);
                if (note.kind === 'open') {
                    pen.lineWidth = 4;
                    pen.strokeStyle = color;
                    pen.fillStyle = colors.ink;
                    pen.fill();
                    pen.stroke();
                } else {
                    pen.fillStyle = color;
                    pen.fill();
                    if (accent) {
                        pen.lineWidth = 3;
                        pen.strokeStyle = '#fff';
                        pen.stroke();
                    }
                }
                const label = note.hand ?? LABELS[note.kind];
                if (label && h > 10) {
                    pen.fillStyle = note.kind === 'open' ? color : colors.ink;
                    write(label, x + w / 2, y + 1, note.hand ? 15 : 13, 800);
                }
            };
            practice.notes.forEach((note) => note.pad === 'kick' && paint(note));
            practice.notes.forEach((note) => note.pad !== 'kick' && paint(note));

            // «Midt på!», «Litt sent» over tromma som ble slått
            practice.flashes.forEach(({ pad, text, good, atMs }) => {
                const age = now - atMs;
                if (age > FLASH_MS) return;
                pen.globalAlpha = Math.min(1, 2 - (2 * age) / FLASH_MS);
                const size = good ? 19 : 17;
                const center =
                    pad && pad !== 'kick' && lanes.includes(pad)
                        ? laneX(pad) + laneW / 2
                        : GUTTER + (width - GUTTER) / 2;
                const y = hitY - (pad === 'kick' ? 66 : 38) - (age / FLASH_MS) * 22;
                pen.font = `800 ${size}px "Schibsted Grotesk Variable", system-ui, sans-serif`;
                const w = pen.measureText(text).width + 20;
                const x = Math.min(width - w / 2 - 4, Math.max(GUTTER + w / 2, center));
                pen.fillStyle = good ? colors.good : '#fff';
                box(x - w / 2, y - 14, w, 28, 14);
                pen.fill();
                pen.fillStyle = colors.ink;
                write(text, x, y + 1, size, 800);
            });
            pen.globalAlpha = 1;
        };
        frame = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            off();
        };
    }, [practice]);

    return (
        <canvas
            ref={canvasRef}
            className="block h-full w-full"
            role="img"
            aria-label="Banen der slagene faller mot streken"
        />
    );
}
