/** En kurve til en WaveShaper: x går fra -1 til 1. */
export const curve = (f: (x: number) => number, size = 2049): Float32Array<ArrayBuffer> => {
    const out = new Float32Array(size);
    for (let i = 0; i < size; i++) out[i] = f((2 * i) / (size - 1) - 1);
    return out;
};

/** Tre topper som flytter seg gjennom U, O, A, E og I. Verdien er cent over 200 Hz. */
export const MOUTH = [
    [300, 450, 760, 520, 290],
    [650, 850, 1200, 1800, 2300],
    [2200, 2400, 2600, 2700, 3200],
].map((tops) =>
    curve((x) => {
        const at = Math.min(0.9999, Math.max(0, x)) * (tops.length - 1);
        const low = Math.floor(at);
        const f = tops[low] * (tops[low + 1] / tops[low]) ** (at - low);
        return Math.log2(f / 200) / 5;
    })
);
