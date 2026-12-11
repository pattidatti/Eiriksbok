import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Great Gatsby-kurven som skisse (ingen målte tall). x: forskjeller mellom rik og fattig,
 * y: sosial mobilitet. To moduser:
 * - gatsby: kurven tegnes, Norden i den ene enden, Chile, Sør-Afrika og USA i den andre,
 *   og hjørnet med store forskjeller og mye mobilitet er tomt.
 * - norge: Norge i 1930 der USA er i dag, og flyttingen for barn født 1930 til 1950.
 */

type Modus = 'gatsby' | 'norge';

const B = 1600;
const H = 900;
const BLEKK = '#0f172a';
const GRA = '#334155';
const TEAL = '#0d9488';
const ORANSJE = '#ea580c';

const X0 = 230;
const X1 = 1450;
const Y0 = 180;
const Y1 = 740;

/** Punkt på kurven, s fra 0 (små forskjeller) til 1 (store forskjeller). */
function punkt(s: number): [number, number] {
    const x = X0 + 120 + s * (X1 - X0 - 240);
    const y = Y0 + 70 + Math.pow(s, 0.75) * (Y1 - Y0 - 160);
    return [x, y];
}

const KURVE = Array.from({ length: 41 }, (_, i) => punkt(i / 40))
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');

const fram = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.6 } };

function Akser() {
    return (
        <g>
            <line
                x1={X0}
                y1={Y1}
                x2={X1}
                y2={Y1}
                stroke={BLEKK}
                strokeWidth={6}
                markerEnd="url(#mob-kurve-pil)"
            />
            <line
                x1={X0}
                y1={Y1}
                x2={X0}
                y2={Y0 - 20}
                stroke={BLEKK}
                strokeWidth={6}
                markerEnd="url(#mob-kurve-pil)"
            />
            <text
                x={(X0 + X1) / 2}
                y={Y1 + 62}
                textAnchor="middle"
                fontSize={36}
                fontWeight={800}
                fill={BLEKK}
            >
                Forskjeller mellom rik og fattig →
            </text>
            <text
                x={X0 - 40}
                y={(Y0 + Y1) / 2}
                textAnchor="middle"
                fontSize={36}
                fontWeight={800}
                fill={BLEKK}
                transform={`rotate(-90 ${X0 - 40} ${(Y0 + Y1) / 2})`}
            >
                Sosial mobilitet →
            </text>
            <text x={X1} y={Y1 + 120} textAnchor="end" fontSize={30} fontWeight={700} fill={GRA}>
                Skisse: viser mønsteret, ikke målte tall
            </text>
        </g>
    );
}

function Prikk({
    s,
    tekst,
    farge,
    dx = 0,
    dy = -36,
    anker = 'middle',
    r = 20,
}: {
    s: number;
    tekst: string;
    farge: string;
    dx?: number;
    dy?: number;
    anker?: 'start' | 'middle' | 'end';
    r?: number;
}) {
    const [x, y] = punkt(s);
    return (
        <motion.g {...fram}>
            <circle cx={x} cy={y} r={r} fill={farge} stroke="#ffffff" strokeWidth={5} />
            <text
                x={x + dx}
                y={y + dy}
                textAnchor={anker}
                fontSize={34}
                fontWeight={900}
                fill={farge}
            >
                {tekst}
            </text>
        </motion.g>
    );
}

function Tittel({ tekst }: { tekst: string }) {
    return (
        <motion.text
            key={tekst}
            x={B / 2}
            y={80}
            textAnchor="middle"
            fontSize={50}
            fontWeight={900}
            fill={BLEKK}
            {...fram}
        >
            {tekst}
        </motion.text>
    );
}

function Gatsby({ beat }: { beat: number }) {
    return (
        <>
            <Tittel tekst={beat <= 1 ? 'Forskerne fant et mønster' : 'Great Gatsby-kurven'} />
            {beat >= 1 && (
                <motion.path
                    d={KURVE}
                    fill="none"
                    stroke={GRA}
                    strokeWidth={10}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.6, ease: 'easeInOut' }}
                />
            )}
            {beat === 1 && (
                <>
                    <Prikk
                        s={0}
                        tekst="Små forskjeller: mye mobilitet"
                        farge={TEAL}
                        dx={-10}
                        dy={-40}
                        anker="start"
                        r={14}
                    />
                    <Prikk
                        s={1}
                        tekst="Store forskjeller: lite mobilitet"
                        farge={ORANSJE}
                        dx={10}
                        dy={62}
                        anker="end"
                        r={14}
                    />
                </>
            )}
            {beat === 2 && (
                <motion.g {...fram}>
                    <rect x={980} y={190} width={110} height={150} rx={10} fill="#1e3a8a" />
                    <rect x={992} y={200} width={14} height={130} fill="#fbbf24" />
                    <text x={1110} y={250} fontSize={34} fontWeight={900} fill={BLEKK}>
                        Amerikansk roman
                    </text>
                    <text x={1110} y={300} fontSize={30} fontWeight={700} fill={GRA}>
                        En fattig gutt vil
                    </text>
                    <text x={1110} y={340} fontSize={30} fontWeight={700} fill={GRA}>
                        inn i overklassen
                    </text>
                </motion.g>
            )}
            {beat >= 3 && (
                <Prikk
                    s={0.03}
                    tekst="De nordiske landene, med Norge"
                    farge={TEAL}
                    dx={-20}
                    dy={-42}
                    anker="start"
                    r={26}
                />
            )}
            {beat >= 4 && (
                <>
                    <Prikk s={0.9} tekst="USA" farge={ORANSJE} dx={0} dy={-40} />
                    <Prikk s={0.96} tekst="Chile" farge={ORANSJE} dx={40} dy={70} anker="end" />
                    <Prikk
                        s={1}
                        tekst="Sør-Afrika"
                        farge={ORANSJE}
                        dx={30}
                        dy={-44}
                        anker="start"
                    />
                </>
            )}
            {beat >= 5 && (
                <motion.g {...fram}>
                    <rect
                        x={980}
                        y={170}
                        width={440}
                        height={200}
                        rx={24}
                        fill="#ffffff"
                        stroke={ORANSJE}
                        strokeWidth={5}
                        strokeDasharray="18 12"
                    />
                    <text
                        x={1200}
                        y={240}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill={BLEKK}
                    >
                        Store forskjeller
                    </text>
                    <text
                        x={1200}
                        y={285}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={900}
                        fill={BLEKK}
                    >
                        og mye mobilitet?
                    </text>
                    <text
                        x={1200}
                        y={340}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill={ORANSJE}
                    >
                        OECD fant ingen
                    </text>
                </motion.g>
            )}
        </>
    );
}

/** Pinnefigur i SVG. */
function Figur({ x, y, farge }: { x: number; y: number; farge: string }) {
    return (
        <g>
            <circle cx={x} cy={y} r={16} fill="#f1c27d" />
            <rect
                x={x - 16}
                y={y + 20}
                width={32}
                height={52}
                rx={12}
                fill={farge}
                stroke={BLEKK}
                strokeWidth={3}
            />
        </g>
    );
}

function Norge({ beat }: { beat: number }) {
    const [ux, uy] = punkt(0.9);
    const [nx, ny] = punkt(0.03);
    const der = beat >= 1 ? [nx, ny] : [ux, uy];
    return (
        <>
            <Tittel tekst="Norge før og nå, ifølge Salvanes" />
            <path d={KURVE} fill="none" stroke="#cbd5e1" strokeWidth={10} strokeLinecap="round" />
            <circle cx={ux} cy={uy} r={18} fill="#ffffff" stroke={ORANSJE} strokeWidth={6} />
            <text
                x={ux + 30}
                y={uy + 70}
                textAnchor="middle"
                fontSize={32}
                fontWeight={800}
                fill={ORANSJE}
            >
                USA i dag
            </text>
            {beat >= 1 && (
                <motion.path
                    d={KURVE}
                    fill="none"
                    stroke={TEAL}
                    strokeWidth={6}
                    opacity={0.7}
                    {...fram}
                />
            )}
            {beat === 0 && (
                <motion.text
                    x={ux - 90}
                    y={uy + 70}
                    textAnchor="end"
                    fontSize={36}
                    fontWeight={900}
                    fill={TEAL}
                    {...fram}
                >
                    Norge 1930: like stor ulikhet
                </motion.text>
            )}
            {beat >= 1 && (
                <motion.g {...fram}>
                    <text x={nx + 50} y={ny + 70} fontSize={34} fontWeight={900} fill={TEAL}>
                        Norge nå
                    </text>
                    <rect
                        x={720}
                        y={300}
                        width={600}
                        height={70}
                        rx={18}
                        fill="#ffffff"
                        stroke={TEAL}
                        strokeWidth={4}
                    />
                    <text
                        x={1020}
                        y={347}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill={BLEKK}
                    >
                        Barn født ca. 1930 til 1950
                    </text>
                </motion.g>
            )}
            {beat >= 2 && (
                <motion.g {...fram}>
                    <rect x={720} y={400} width={600} height={70} rx={18} fill={TEAL} />
                    <text
                        x={1020}
                        y={447}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        Samme år: mye lenger på skole
                    </text>
                </motion.g>
            )}
            {beat >= 3 && (
                <motion.g {...fram}>
                    <rect
                        x={300}
                        y={470}
                        width={380}
                        height={230}
                        rx={22}
                        fill="#ffffff"
                        stroke={TEAL}
                        strokeWidth={4}
                    />
                    <Figur x={370} y={510} farge="#eab308" />
                    <Figur x={490} y={510} farge="#facc15" />
                    <Figur x={610} y={510} farge="#e2e8f0" />
                    <text
                        x={490}
                        y={640}
                        textAnchor="middle"
                        fontSize={28}
                        fontWeight={800}
                        fill={BLEKK}
                    >
                        Fisker, fisker, lege:
                    </text>
                    <text
                        x={490}
                        y={678}
                        textAnchor="middle"
                        fontSize={28}
                        fontWeight={800}
                        fill={TEAL}
                    >
                        mange norske familier
                    </text>
                </motion.g>
            )}
            <motion.g
                initial={false}
                animate={{ x: der[0], y: der[1] }}
                transition={{ duration: 2.4, ease: 'easeInOut' }}
            >
                <circle cx={0} cy={0} r={24} fill={TEAL} stroke="#ffffff" strokeWidth={6} />
            </motion.g>
        </>
    );
}

export function MobilitetKurve({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'gatsby';
    return (
        <div className="absolute inset-0" style={{ background: '#f8fafc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                <defs>
                    <marker
                        id="mob-kurve-pil"
                        viewBox="0 0 10 10"
                        refX={6}
                        refY={5}
                        markerWidth={4}
                        markerHeight={4}
                        orient="auto"
                    >
                        <path d="M 0 0 L 10 5 L 0 10 z" fill={BLEKK} />
                    </marker>
                </defs>
                <Akser />
                {modus === 'gatsby' && <Gatsby beat={beat} />}
                {modus === 'norge' && <Norge beat={beat} />}
            </svg>
        </div>
    );
}
