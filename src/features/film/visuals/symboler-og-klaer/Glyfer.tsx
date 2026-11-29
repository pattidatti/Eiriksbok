/**
 * Tegnene som enkle SVG-figurer, sentrert i (0, 0). Brukes på kartet og i tidslinja.
 */

/** Halvmåne som åpner seg mot høyre: en stor sirkel minus en forskjøvet, mindre sirkel. */
export function Halvmane({ r, farge }: { r: number; farge: string }) {
    const d = 0.36 * r;
    const r2 = 0.82 * r;
    const x = (r * r - r2 * r2 + d * d) / (2 * d);
    const y = Math.sqrt(r * r - x * x);
    return (
        <path
            d={`M ${x} ${-y} A ${r} ${r} 0 1 0 ${x} ${y} A ${r2} ${r2} 0 1 1 ${x} ${-y} Z`}
            fill={farge}
        />
    );
}

/** Sekskantet stjerne: to trekanter oppå hverandre. */
export function Hexagram({ r, farge }: { r: number; farge: string }) {
    const tre = (start: number) =>
        [0, 1, 2]
            .map((i) => {
                const a = ((start + i * 120) * Math.PI) / 180;
                return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
            })
            .join(' ');
    return (
        <g fill="none" stroke={farge} strokeWidth={r * 0.17} strokeLinejoin="round">
            <polygon points={tre(-90)} />
            <polygon points={tre(90)} />
        </g>
    );
}

/** Latinsk kors med høyden h. */
export function Kors2D({ h, farge }: { h: number; farge: string }) {
    const t = h * 0.16;
    return (
        <g fill={farge}>
            <rect x={-t / 2} y={-h / 2} width={t} height={h} />
            <rect x={-h * 0.32} y={-h * 0.22} width={h * 0.64} height={t} />
        </g>
    );
}

/**
 * Svastikaen som lykketegn. Uten `speil` peker toppen mot venstre (den som går mot klokka,
 * slik bon-tradisjonen bruker den). `prikker` gir de fire prikkene som er vanlige i India.
 */
export function Svastika({
    s,
    farge,
    speil = false,
    prikker = false,
}: {
    s: number;
    farge: string;
    speil?: boolean;
    prikker?: boolean;
}) {
    return (
        <g transform={speil ? 'scale(-1 1)' : undefined}>
            <path
                d={`M 0 ${-s} L 0 ${s} M ${-s} 0 L ${s} 0 M 0 ${-s} L ${-s} ${-s} M ${s} 0 L ${s} ${-s} M 0 ${s} L ${s} ${s} M ${-s} 0 L ${-s} ${s}`}
                stroke={farge}
                strokeWidth={s * 0.28}
                strokeLinecap="square"
                fill="none"
            />
            {prikker &&
                [
                    [-1, -1],
                    [1, -1],
                    [1, 1],
                    [-1, 1],
                ].map(([a, b]) => (
                    <circle
                        key={`${a}${b}`}
                        cx={a * s * 0.5}
                        cy={b * s * 0.5}
                        r={s * 0.14}
                        fill={farge}
                    />
                ))}
        </g>
    );
}
