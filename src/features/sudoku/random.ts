// Tilfeldige tall fra et frø, og brett som stokkes om så de ser nye ut.

import { shapeOf, type Grid } from './grid';

export type Random = () => number;

export function seeded(seed: number): Random {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function shuffled<T>(items: readonly T[], random: Random): T[] {
    const list = items.slice();
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
}

/** Bytter om på linjer, men holder dem i samme bånd, så boksene fortsatt stemmer. */
function lineOrder(size: number, band: number, random: Random): number[] {
    const bands = Array.from({ length: size / band }, (_, b) =>
        Array.from({ length: band }, (_, i) => b * band + i)
    );
    return shuffled(bands, random).flatMap((lines) => shuffled(lines, random));
}

/** Samme sudoku i ny drakt: like vanskelig, men med andre tall på andre steder. */
export function reshuffle(grid: Grid, random: Random): Grid {
    const { size, boxRows, boxCols, digits } = shapeOf(grid);
    const names = [0, ...shuffled(digits, random)];
    const rows = lineOrder(size, boxRows, random);
    const cols = lineOrder(size, boxCols, random);
    const flip = boxRows === boxCols && random() < 0.5;
    return grid.map((_, cell) => {
        const row = rows[Math.floor(cell / size)];
        const col = cols[cell % size];
        return names[grid[flip ? col * size + row : row * size + col]];
    });
}
