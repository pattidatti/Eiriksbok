// Gjør et lite lerret om til få farger med rutemønster, som på gamle spillmaskiner.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const faaFarger = (g: CanvasRenderingContext2D, steg = 26) => {
    const { width: b, height: h } = g.canvas;
    const bilde = g.getImageData(0, 0, b, h);
    const d = bilde.data;
    for (let y = 0; y < h; y++)
        for (let x = 0; x < b; x++) {
            const i = (y * b + x) * 4;
            const terskel = BAYER[(y % 4) * 4 + (x % 4)] / 16;
            for (let k = 0; k < 3; k++)
                d[i + k] = Math.floor(d[i + k] / steg + terskel * 0.55 + 0.22) * steg;
        }
    g.putImageData(bilde, 0, 0);
};
