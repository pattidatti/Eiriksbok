import type { CurvePoint } from './model';

/* Regning med kurver: tynne dem ut, gjenta dem, klippe dem og lage dem av det eleven skrur på. */

export type Curves = Record<string, CurvePoint[]>;

/** Så tett leses en bevegelse av, i slag. */
export const CURVE_STEP = 1 / 16;
const CLOSE = 0.02;

export function curveAt(curve: CurvePoint[], beat: number): number {
    if (curve.length === 0) return 1;
    const next = curve.findIndex((point) => point.at > beat);
    if (next === -1) return curve[curve.length - 1].v;
    if (next === 0) return curve[0].v;
    const [a, b] = [curve[next - 1], curve[next]];
    return a.v + ((b.v - a.v) * (beat - a.at)) / (b.at - a.at);
}

/** Tar bort punktene som ikke trengs for å tegne den samme linja. */
export function thin(points: CurvePoint[]): CurvePoint[] {
    if (points.length < 3) return points;
    const [a, b] = [points[0], points[points.length - 1]];
    let far = 0;
    let at = 0;
    for (let i = 1; i < points.length - 1; i++) {
        const straight = a.v + ((b.v - a.v) * (points[i].at - a.at)) / (b.at - a.at || 1);
        const off = Math.abs(points[i].v - straight);
        if (off > far) [far, at] = [off, i];
    }
    if (far <= CLOSE) return [a, b];
    return [...thin(points.slice(0, at + 1)).slice(0, -1), ...thin(points.slice(at))];
}

const mapCurves = (curves: Curves, change: (points: CurvePoint[]) => CurvePoint[]): Curves =>
    Object.fromEntries(Object.entries(curves).map(([id, points]) => [id, change(points)]));

/** Den samme kurven om igjen til den fyller `len`. */
export const repeatCurves = (curves: Curves | undefined, src: number, len: number) =>
    curves &&
    mapCurves(curves, (points) => {
        const out: CurvePoint[] = [];
        for (let start = 0; start < len - 1e-6; start += src) {
            // Et punkt i hver ende, så runden slutter der den skal og ikke glir over i neste.
            out.push(
                { at: start, v: curveAt(points, 0) },
                ...points
                    .filter(({ at }) => at > 1e-6 && at < src - 1e-3)
                    .map(({ at, v }) => ({ at: start + at, v })),
                { at: start + src - 1e-3, v: curveAt(points, src) }
            );
        }
        return thin(out.filter(({ at }) => at <= len));
    });

/** Biten av kurvene mellom to steder, talt fra starten av biten. */
export const cutCurves = (curves: Curves | undefined, from: number, len: number) =>
    curves &&
    mapCurves(curves, (points) => [
        { at: 0, v: curveAt(points, from) },
        ...points
            .filter(({ at }) => at > from + 1e-6 && at < from + len - 1e-6)
            .map(({ at, v }) => ({ at: at - from, v })),
        { at: len, v: curveAt(points, from + len) },
    ]);

/* --- Fra knott til kurve ------------------------------------------------------------------ */

export interface Turn {
    beat: number;
    v: number;
}

/** Så lenge knotten kan stå stille før det regnes som en ny bevegelse. */
const STILL = 1;

/**
 * Det eleven skrudde, som verdier på et tett rutenett. `place` gir stedet i mønsteret.
 * Det siste eleven gjorde på et sted, gjelder.
 */
export function gridOf(turns: Turn[], place: (beat: number) => number): Map<number, number> {
    const grid = new Map<number, number>();
    turns.forEach((turn, i) => {
        const next = turns[i + 1];
        const gap = next ? next.beat - turn.beat : 0;
        const end = gap > 0 && gap < STILL ? next.beat : turn.beat + CURVE_STEP / 2;
        for (let beat = turn.beat; beat < end; beat += CURVE_STEP) {
            grid.set(Math.round(place(beat) / CURVE_STEP), turn.v);
        }
    });
    return grid;
}

/** Rutenettet som en kurve. Mellom bevegelsene blir verdien stående der eleven slapp. */
export function curveOf(grid: Map<number, number>, before: number): CurvePoint[] {
    const steps = [...grid.keys()].sort((a, b) => a - b);
    if (steps.length === 0) return [];
    const out: CurvePoint[] = [];
    let last = before;
    if (steps[0] > 0) out.push({ at: (steps[0] - 1) * CURVE_STEP, v: before });
    steps.forEach((step, i) => {
        if (i > 0 && step - steps[i - 1] > 1) out.push({ at: (step - 1) * CURVE_STEP, v: last });
        last = grid.get(step)!;
        out.push({ at: step * CURVE_STEP, v: last });
    });
    return thin(out);
}

/** Setter en ny bit inn i en kurve. Resten av den gamle blir som før. */
export function spliceCurve(old: CurvePoint[], fresh: CurvePoint[]): CurvePoint[] {
    if (old.length === 0 || fresh.length === 0) return fresh.length ? fresh : old;
    const from = fresh[0].at;
    const to = fresh[fresh.length - 1].at;
    const [a, b] = [from - CURVE_STEP, to + CURVE_STEP];
    return [
        ...old.filter((p) => p.at < a),
        ...(a > 0 ? [{ at: a, v: curveAt(old, a) }] : []),
        ...fresh,
        { at: b, v: curveAt(old, b) },
        ...old.filter((p) => p.at > b),
    ];
}
