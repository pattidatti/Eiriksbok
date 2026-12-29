// Tegningen Falk har laget av vingen din, sett ovenfra. Det dere har bygd, er malt. Resten er bare streker.

const V = 1.95,
    /** Fra meter til ruter i tegningen. */
    X = (x: number) => +(200 + x * 92).toFixed(1),
    Y = (z: number) => +(82 - z * 92).toFixed(1),
    kant = (a: number) => 1 - 0.55 * a * a;
/** Et sted på duken: u går fra venstre til høyre, v fra forkanten og bakover. De samme tallene som modellen. */
const duk = (u: number, v: number) => {
    const x = (u - 0.5) * 2,
        a = Math.abs(x);
    return [
        X(x * V * (1 - 0.06 * v)),
        Y(
            0.62 * kant(a) -
                0.25 * a -
                v * (1.12 * kant(a) + 0.12) +
                0.09 * Math.abs(Math.sin(u * Math.PI * 6)) * v
        ),
    ];
};
const linje = (p: number[][]) => `M${p.map(([x, y]) => `${x} ${y}`).join('L')}`,
    rad = (n: number, f: (t: number) => number[]) =>
        Array.from({ length: n + 1 }, (_, i) => f(i / n)),
    felt = (a: number, b: number) =>
        `${linje([
            ...rad(12, (t) => duk(a + (b - a) * t, 0)),
            ...rad(12, (t) => duk(b + (a - b) * t, 1)),
        ])}Z`,
    HELE = felt(0, 1),
    GULE = [felt(0.278, 0.333), felt(0.667, 0.722)],
    LYSE = [felt(0.111, 0.167), felt(0.444, 0.556), felt(0.833, 0.889)],
    FORKANT = linje(rad(24, (t) => duk(t, 0))),
    RIBBER = [0.06, 0.2, 0.35, 0.5, 0.65, 0.8, 0.94].map((u) =>
        linje([duk(u, 0), duk(u, 0.5), duk(u, 1)])
    ),
    FJAER = [-1, 1].flatMap((s) =>
        [0, 1, 2].map((i) => {
            const v = 0.22 + i * 0.36,
                l = 44 - i * 6,
                x = X(s * (V - 0.05 - i * 0.06)),
                y = Y(0.04 - i * 0.13),
                dx = s * Math.cos(v),
                dy = Math.sin(v),
                p = (langs: number, ut: number) =>
                    `${(x + dx * l * langs - dy * ut).toFixed(1)} ${(y + dy * l * langs + dx * ut).toFixed(1)}`;
            return {
                hel: `M${p(0, 0)}Q${p(0.4, 8)} ${p(1, 0)}Q${p(0.4, -8)} ${p(0, 0)}Z`,
                spiss: `M${p(0.66, 4.6)}Q${p(0.86, 3.6)} ${p(1, 0)}Q${p(0.86, -3.6)} ${p(0.66, -4.6)}Z`,
            };
        })
    );

/** Det Falk har skrevet på tegningen, med en strek bort til delen: teksten, der den står, og der streken går. */
const NOTATER = [
    { d: 'ramma', tekst: 'tre og jern', x: 128, y: 8, fra: [128, 14], til: [134, 44] },
    { d: 'duken', tekst: 'silke og skinn', x: 214, y: 186, fra: [214, 170], til: [228, 112] },
    { d: 'fjaer', tekst: 'ørnefjær', x: 352, y: 38, fra: [354, 45], til: [364, 78] },
] as const;

export const Vingetegning = ({
    har,
    naa,
    farge,
}: {
    har: { ramma: boolean; duken: boolean; fjaer: boolean };
    /** Delen dere holder på med. */
    naa: string | null;
    /** Fargen din. Den er på duken også. */
    farge: string;
}) => {
    const k = (d: 'ramma' | 'duken' | 'fjaer') => (har[d] ? 'har' : naa === d ? 'naa' : '');
    return (
        <svg
            viewBox="0 -8 400 204"
            className="taake-vingetegning"
            role="img"
            aria-label="Tegning av vingen din"
        >
            <g className={`duken ${k('duken')}`}>
                {har.duken && <path d={HELE} style={{ fill: farge }} />}
                {har.duken && LYSE.map((d) => <path key={d} d={d} className="lys" />)}
                {har.duken && GULE.map((d) => <path key={d} d={d} className="gul" />)}
                <path d={HELE} className="strek" />
            </g>
            <g className={`ramma ${k('ramma')}`}>
                {RIBBER.map((d) => (
                    <path key={d} d={d} className="strek" />
                ))}
                <path d={FORKANT} className="strek tykk" />
                <path d={`M${X(-0.34)} ${Y(0.06)}H${X(0.34)}`} className="strek tykk" />
            </g>
            <g className={`fjaer ${k('fjaer')}`}>
                {FJAER.map((q) => (
                    <g key={q.hel}>
                        <path d={q.hel} className="flate strek" />
                        <path d={q.spiss} className="spiss" />
                    </g>
                ))}
            </g>
            {NOTATER.map(({ d, tekst, x, y, fra: [a, b], til: [e, f] }) => (
                <g key={d} className={`notat ${k(d)}`}>
                    <path d={`M${a} ${b}Q${a + 6} ${(b + f) / 2} ${e} ${f}`} />
                    <circle cx={e} cy={f} r="2.2" />
                    <text x={x} y={y} textAnchor="middle">
                        {tekst}
                    </text>
                </g>
            ))}
        </svg>
    );
};
