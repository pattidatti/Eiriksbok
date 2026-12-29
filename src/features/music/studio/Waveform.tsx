import { useEffect, useRef } from 'react';
import { useThemeStamp } from './theme';
import { getSound, PEAK_RATE } from './audioBank';

interface WaveformProps {
    soundId: string;
    /** Biten av lyden som vises, i sekunder. */
    offset: number;
    seconds: number;
    width: number;
    height: number;
    gain: number;
    reverse?: boolean;
}

const MAX_WIDTH = 3000;

export function Waveform({
    soundId,
    offset,
    seconds,
    width,
    height,
    gain,
    reverse,
}: WaveformProps) {
    const stamp = useThemeStamp();
    const canvas = useRef<HTMLCanvasElement>(null);
    const pixels = Math.max(1, Math.min(MAX_WIDTH, Math.round(width)));

    useEffect(() => {
        const context = canvas.current?.getContext('2d');
        const peaks = getSound(soundId)?.peaks;
        if (!context) return;
        context.clearRect(0, 0, pixels, height);
        if (!peaks) return;
        context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(
            '--color-blekk'
        );
        const perPixel = (seconds * PEAK_RATE) / pixels;
        for (let x = 0; x < pixels; x++) {
            const at = reverse ? pixels - 1 - x : x;
            const from = Math.floor(offset * PEAK_RATE + at * perPixel);
            let top = 0;
            for (let i = from; i <= from + perPixel; i++) top = Math.max(top, peaks[i] ?? 0);
            // Roten løfter det svake, så stille sang også synes.
            const h = Math.max(1, Math.min(1, Math.sqrt(top) * gain) * height);
            context.fillRect(x, (height - h) / 2, 1, h);
        }
    }, [soundId, offset, seconds, pixels, height, gain, reverse, stamp]);

    return (
        <canvas
            ref={canvas}
            width={pixels}
            height={height}
            style={{ width, height }}
            className="pointer-events-none block"
        />
    );
}
