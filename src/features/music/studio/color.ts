/* Farger etter hvor lyse øyet ser dem (OKLCH), så alle temaene får like god kontrast. */

export interface Shade {
    /** Lyshet fra 0 til 1, metning fra 0 til cirka 0,3, og farge i grader. */
    l: number;
    c: number;
    h: number;
}

type Rgb = [number, number, number];

function toLinear({ l, c, h }: Shade): Rgb {
    const angle = (h * Math.PI) / 180;
    const [a, b] = [c * Math.cos(angle), c * Math.sin(angle)];
    const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
        4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
        -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
        -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
    ];
}

const fits = (rgb: Rgb) => rgb.every((v) => v > -0.0005 && v < 1.0005);

/** Finnes ikke fargen på skjermen, tones den ned til den gjør det. Lysheten holdes. */
function onScreen(shade: Shade): Rgb {
    let rgb = toLinear(shade);
    if (fits(rgb)) return rgb;
    let [low, high] = [0, shade.c];
    for (let i = 0; i < 12; i++) {
        const c = (low + high) / 2;
        rgb = toLinear({ ...shade, c });
        if (fits(rgb)) low = c;
        else high = c;
    }
    return toLinear({ ...shade, c: low });
}

export function toHex(shade: Shade): string {
    const part = (v: number) => {
        const x = Math.min(1, Math.max(0, v));
        const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
        return Math.round(s * 255)
            .toString(16)
            .padStart(2, '0');
    };
    return `#${onScreen(shade).map(part).join('')}`;
}

function brightness(shade: Shade): number {
    const [r, g, b] = onScreen(shade).map((v) => Math.min(1, Math.max(0, v)));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(one: Shade, two: Shade): number {
    const [a, b] = [brightness(one), brightness(two)];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Flytter lysheten bort fra bakgrunnen til teksten kan leses. */
export function readable(shade: Shade, ground: Shade, least: number): Shade {
    const step = shade.l > ground.l ? 0.01 : -0.01;
    let next = shade;
    while (contrast(next, ground) < least && next.l > 0 && next.l < 1) {
        next = { ...next, l: Math.min(1, Math.max(0, next.l + step)) };
    }
    return next;
}
