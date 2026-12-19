import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { VisualProps } from '../../types';

/**
 * 2D-scener om ideene i opplysningstiden.
 * «lys»: en lampe kaster lys over mørket. Det gamle (kirken, tradisjoner, bøker) mot de nye
 *        idealene, og en bok som både underholder og lærer bort.
 * «sprak»: latin for de få utdannede mot dansk for mange flere lesere.
 * «satire»: ikke pekefinger, men et speil som overdriver, og publikum som kjenner seg igjen.
 * «slutning»: Erasmus beviser at mor er en stein, og hvor slutningen går galt.
 */

type Modus = 'lys' | 'sprak' | 'satire' | 'slutning';

const B = 1600;
const H = 900;

function Inn({
    children,
    forsinkelse = 0,
    k,
}: {
    children: ReactNode;
    forsinkelse?: number;
    k?: string;
}) {
    return (
        <motion.g
            key={k}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

function Kort({
    x,
    y,
    b,
    h = 96,
    tekst,
    fs = 40,
    fyll = '#ffffff',
    farge = '#0f172a',
    strek,
}: {
    x: number;
    y: number;
    b: number;
    h?: number;
    tekst: string;
    fs?: number;
    fyll?: string;
    farge?: string;
    strek?: string;
}) {
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={20}
                fill={fyll}
                stroke={strek}
                strokeWidth={strek ? 5 : 0}
            />
            <text
                x={x}
                y={y + fs * 0.36}
                textAnchor="middle"
                fontSize={fs}
                fontWeight={800}
                fill={farge}
            >
                {tekst}
            </text>
        </g>
    );
}

/** Bredde på et kort ut fra teksten (fet skrift). */
const bredde = (tekst: string, fs: number) => tekst.length * fs * 0.62 + fs * 1.4;

function Lampe({ x, y, styrke }: { x: number; y: number; styrke: number }) {
    return (
        <g>
            <circle
                cx={x}
                cy={y - 40}
                r={120 + styrke * 260}
                fill="url(#glod)"
                opacity={0.5 + styrke * 0.4}
                style={{ transition: 'r 1.4s, opacity 1.4s' }}
            />
            <rect x={x - 40} y={y + 30} width={80} height={24} rx={6} fill="#78350f" />
            <path
                d={`M ${x - 30} ${y + 30} L ${x - 18} ${y - 40} L ${x + 18} ${y - 40} L ${x + 30} ${y + 30} Z`}
                fill="#fde68a"
                stroke="#b45309"
                strokeWidth={4}
            />
            <path d={`M ${x} ${y - 20} q -14 -22 0 -46 q 14 24 0 46 z`} fill="#f97316" />
        </g>
    );
}

function Lys({ beat }: { beat: number }) {
    const styrke = beat === 0 ? 0.2 : beat === 1 ? 0.1 : beat === 2 ? 0.6 : 1;
    const bakgrunn = beat <= 1 ? '#1c1a2b' : beat === 2 ? '#3b3555' : '#f5ecd6';
    const gamle = ['Kirken', 'Gamle tradisjoner', 'Eldgamle bøker'];
    const nye = ['Vitenskap', 'Fornuft', 'Frihet', 'Toleranse'];
    return (
        <>
            <motion.rect
                x={0}
                y={0}
                width={B}
                height={H}
                initial={false}
                animate={{ fill: bakgrunn }}
                transition={{ duration: 1.2 }}
            />
            <defs>
                <radialGradient id="glod">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#fde68a" stopOpacity={0} />
                </radialGradient>
            </defs>
            {beat <= 3 && (
                <Lampe x={beat >= 3 ? 220 : 800} y={beat >= 3 ? 560 : 520} styrke={styrke} />
            )}
            {beat === 0 && (
                <Inn forsinkelse={0.6}>
                    <Kort
                        x={800}
                        y={760}
                        b={bredde('Opplyse: kaste lys over det mørke', 44)}
                        tekst="Opplyse: kaste lys over det mørke"
                        fs={44}
                        fyll="#fef3c7"
                    />
                </Inn>
            )}
            {beat === 1 && (
                <>
                    <Inn>
                        <text
                            x={800}
                            y={250}
                            textAnchor="middle"
                            fontSize={44}
                            fontWeight={800}
                            fill="#cbd5e1"
                        >
                            Før: de viktigste kildene til sannhet
                        </text>
                    </Inn>
                    {gamle.map((g, i) => (
                        <Inn key={g} forsinkelse={0.6 + i * 0.6}>
                            <Kort
                                x={300 + i * 500}
                                y={760}
                                b={bredde(g, 40)}
                                tekst={g}
                                fyll="#334155"
                                farge="#e2e8f0"
                            />
                        </Inn>
                    ))}
                </>
            )}
            {beat === 2 && (
                <Inn forsinkelse={0.4}>
                    <Kort
                        x={800}
                        y={250}
                        b={bredde('Fornuft: tenke klart og logisk', 46)}
                        tekst="Fornuft: tenke klart og logisk"
                        fs={46}
                        fyll="#fde68a"
                        farge="#422006"
                    />
                    {/* Et hode med et lyspunkt der tankene er */}
                    <circle cx={1250} cy={560} r={110} fill="#e2e8f0" />
                    <rect x={1205} y={650} width={90} height={110} rx={30} fill="#e2e8f0" />
                    <circle cx={1250} cy={540} r={34} fill="#facc15" />
                </Inn>
            )}
            {beat === 3 &&
                nye.map((n, i) => (
                    <Inn key={n} forsinkelse={0.4 + i * 0.7}>
                        <Kort
                            x={580 + (i % 2) * 560}
                            y={360 + Math.floor(i / 2) * 200}
                            b={440}
                            h={130}
                            tekst={n}
                            fs={52}
                            fyll="#ffffff"
                            farge="#92400e"
                            strek="#f59e0b"
                        />
                    </Inn>
                ))}
            {beat === 3 && (
                <Inn forsinkelse={3.4}>
                    <text
                        x={860}
                        y={780}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill="#475569"
                    >
                        Toleranse: godta at andre tror og mener noe annet
                    </text>
                </Inn>
            )}
            {beat >= 4 && (
                <>
                    <Inn>
                        <text
                            x={800}
                            y={200}
                            textAnchor="middle"
                            fontSize={50}
                            fontWeight={900}
                            fill="#422006"
                        >
                            En god tekst skulle ...
                        </text>
                    </Inn>
                    {/* Oppslått bok med to sider */}
                    <Inn forsinkelse={0.4}>
                        <path
                            d="M 300 330 Q 550 290 800 340 L 800 760 Q 550 710 300 750 Z"
                            fill="#ffffff"
                            stroke="#92400e"
                            strokeWidth={6}
                        />
                        <path
                            d="M 1300 330 Q 1050 290 800 340 L 800 760 Q 1050 710 1300 750 Z"
                            fill="#ffffff"
                            stroke="#92400e"
                            strokeWidth={6}
                        />
                    </Inn>
                    <Inn forsinkelse={0.9}>
                        <text
                            x={550}
                            y={560}
                            textAnchor="middle"
                            fontSize={56}
                            fontWeight={900}
                            fill="#be185d"
                        >
                            underholde
                        </text>
                        <text x={550} y={480} textAnchor="middle" fontSize={64}>
                            😄
                        </text>
                    </Inn>
                    <Inn forsinkelse={1.8}>
                        <text
                            x={1050}
                            y={560}
                            textAnchor="middle"
                            fontSize={56}
                            fontWeight={900}
                            fill="#1d4ed8"
                        >
                            lære bort
                        </text>
                        <text x={1050} y={480} textAnchor="middle" fontSize={64}>
                            💡
                        </text>
                    </Inn>
                </>
            )}
        </>
    );
}

/** En tett, utellbar mengde lesere: små hoder i en sky. */
function Mengde({
    x,
    y,
    b,
    h,
    farge,
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    farge: string;
}) {
    const prikker = [];
    for (let i = 0; i < 260; i++) {
        const a = Math.sin(i * 12.9898) * 43758.5453;
        const c = Math.sin(i * 78.233) * 12543.123;
        const fx = a - Math.floor(a);
        const fy = c - Math.floor(c);
        prikker.push(
            <circle
                key={i}
                cx={x + (fx - 0.5) * b}
                cy={y + (fy - 0.5) * h}
                r={9}
                fill={farge}
                opacity={0.85}
            />
        );
    }
    return <g>{prikker}</g>;
}

function Bok({
    x,
    y,
    tittel,
    fyll,
    apen,
}: {
    x: number;
    y: number;
    tittel: string;
    fyll: string;
    apen: boolean;
}) {
    return (
        <g>
            <rect
                x={x - 120}
                y={y - 150}
                width={240}
                height={300}
                rx={14}
                fill={fyll}
                stroke="#1f2937"
                strokeWidth={5}
            />
            <rect x={x - 96} y={y - 90} width={192} height={70} rx={10} fill="#fef3c7" />
            <text
                x={x}
                y={y - 42}
                textAnchor="middle"
                fontSize={44}
                fontWeight={900}
                fill="#1f2937"
            >
                {tittel}
            </text>
            {!apen && (
                <g>
                    {/* Hengelås */}
                    <path
                        d={`M ${x - 24} ${y + 50} v -26 a 24 24 0 0 1 48 0 v 26`}
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth={9}
                    />
                    <rect x={x - 38} y={y + 48} width={76} height={60} rx={10} fill="#e5e7eb" />
                </g>
            )}
        </g>
    );
}

function Sprak({ beat }: { beat: number }) {
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill="#f1ead8" />
            <Inn>
                <Bok x={420} y={430} tittel="LATIN" fyll="#475569" apen={false} />
                <Kort
                    x={420}
                    y={700}
                    b={bredde('Bare de utdannede', 36)}
                    h={80}
                    tekst="Bare de utdannede"
                    fs={36}
                    fyll="#e2e8f0"
                    farge="#1e293b"
                />
            </Inn>
            {beat >= 1 && (
                <>
                    <Inn forsinkelse={0.3}>
                        <Bok x={1000} y={430} tittel="DANSK" fyll="#b91c1c" apen />
                    </Inn>
                    <Inn forsinkelse={1.2}>
                        <Mengde x={1330} y={500} b={360} h={300} farge="#b91c1c" />
                    </Inn>
                    <Inn forsinkelse={1.8}>
                        <Kort
                            x={1250}
                            y={790}
                            b={bredde('Mange flere lesere', 38)}
                            h={84}
                            tekst="Mange flere lesere"
                            fs={38}
                            fyll="#fee2e2"
                            farge="#7f1d1d"
                        />
                    </Inn>
                </>
            )}
            {beat >= 2 && (
                <Inn forsinkelse={0.4}>
                    <path
                        d="M 1000 270 Q 1000 210 920 200"
                        fill="none"
                        stroke="#7f1d1d"
                        strokeWidth={8}
                        markerEnd="url(#pil)"
                    />
                    <defs>
                        <marker
                            id="pil"
                            viewBox="0 0 10 10"
                            refX="5"
                            refY="5"
                            markerWidth="5"
                            markerHeight="5"
                            orient="auto"
                        >
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#7f1d1d" />
                        </marker>
                    </defs>
                    <Kort
                        x={560}
                        y={190}
                        b={bredde('Del av bakgrunnen for norsk skriftspråk', 30)}
                        h={76}
                        tekst="Del av bakgrunnen for norsk skriftspråk"
                        fs={30}
                        fyll="#ffffff"
                        farge="#7f1d1d"
                        strek="#b91c1c"
                    />
                </Inn>
            )}
        </>
    );
}

/** Enkel figur i SVG: hode og kropp. `bred` overdriver kroppen (speilet). */
function Person({
    x,
    y,
    farge,
    bred = 1,
    hode = 1,
}: {
    x: number;
    y: number;
    farge: string;
    bred?: number;
    hode?: number;
}) {
    return (
        <g>
            <path
                d={`M ${x - 70 * bred} ${y + 220} Q ${x} ${y - 20} ${x + 70 * bred} ${y + 220} Z`}
                fill={farge}
            />
            <circle cx={x} cy={y - 30 * hode} r={50 * hode} fill="#f1c9a5" />
        </g>
    );
}

function Satire({ beat }: { beat: number }) {
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill="#fdf6e3" />
            {beat === 0 && (
                <>
                    <Inn>
                        {/* Pekefinger */}
                        <rect
                            x={330}
                            y={380}
                            width={150}
                            height={190}
                            rx={40}
                            fill="#f1c9a5"
                            stroke="#b45309"
                            strokeWidth={4}
                        />
                        <rect
                            x={380}
                            y={200}
                            width={50}
                            height={200}
                            rx={25}
                            fill="#f1c9a5"
                            stroke="#b45309"
                            strokeWidth={4}
                        />
                        <text
                            x={405}
                            y={680}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={800}
                            fill="#1f2937"
                        >
                            Pekefinger
                        </text>
                    </Inn>
                    <Inn forsinkelse={1.4}>
                        <path
                            d="M 540 260 L 660 380 M 660 260 L 540 380"
                            stroke="#dc2626"
                            strokeWidth={18}
                            strokeLinecap="round"
                        />
                    </Inn>
                    <Inn forsinkelse={2.4}>
                        {/* Komediemaske */}
                        <ellipse
                            cx={1150}
                            cy={420}
                            rx={170}
                            ry={200}
                            fill="#facc15"
                            stroke="#a16207"
                            strokeWidth={6}
                        />
                        <ellipse cx={1090} cy={370} rx={30} ry={22} fill="#1f2937" />
                        <ellipse cx={1210} cy={370} rx={30} ry={22} fill="#1f2937" />
                        <path
                            d="M 1060 470 Q 1150 560 1240 470"
                            fill="none"
                            stroke="#1f2937"
                            strokeWidth={14}
                            strokeLinecap="round"
                        />
                        <text
                            x={1150}
                            y={700}
                            textAnchor="middle"
                            fontSize={48}
                            fontWeight={900}
                            fill="#a16207"
                        >
                            Satire
                        </text>
                    </Inn>
                </>
            )}
            {beat >= 1 && beat <= 2 && (
                <>
                    <Person x={420} y={420} farge="#2563eb" />
                    {/* Speilet */}
                    <rect
                        x={820}
                        y={160}
                        width={520}
                        height={620}
                        rx={40}
                        fill="#e0f2fe"
                        stroke="#a16207"
                        strokeWidth={14}
                    />
                    <Inn k={`speil-${beat}`} forsinkelse={0.3}>
                        <Person x={1080} y={430} farge="#2563eb" bred={2.1} hode={1.5} />
                    </Inn>
                    {beat === 1 && (
                        <>
                            <text
                                x={420}
                                y={820}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={700}
                                fill="#334155"
                            >
                                Slik er det
                            </text>
                            <text
                                x={1080}
                                y={840}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={700}
                                fill="#334155"
                            >
                                Overdrevet
                            </text>
                        </>
                    )}
                </>
            )}
            {beat === 1 &&
                ['Dumskap', 'Grådighet', 'Maktmisbruk'].map((o, i) => (
                    <Inn key={o} forsinkelse={1 + i * 0.7}>
                        <Kort
                            x={1450 - (i === 1 ? 0 : 20)}
                            y={250 + i * 180}
                            b={bredde(o, 32)}
                            h={74}
                            tekst={o}
                            fs={32}
                            fyll="#fee2e2"
                            farge="#7f1d1d"
                        />
                    </Inn>
                ))}
            {beat === 2 && (
                <Inn forsinkelse={0.5}>
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <g key={i}>
                            <circle cx={170 + i * 252} cy={830} r={46} fill="#f1c9a5" />
                            <path
                                d={`M ${148 + i * 252} ${838} Q ${170 + i * 252} ${866} ${192 + i * 252} ${838}`}
                                stroke="#7f1d1d"
                                strokeWidth={6}
                                fill="none"
                            />
                        </g>
                    ))}
                </Inn>
            )}
            {beat === 2 && (
                <Inn forsinkelse={1.4}>
                    <Kort
                        x={800}
                        y={60}
                        b={bredde('Publikum ler og kjenner seg igjen', 36)}
                        h={80}
                        tekst="Publikum ler og kjenner seg igjen"
                        fs={36}
                        fyll="#fef3c7"
                        farge="#78350f"
                    />
                </Inn>
            )}
            {beat >= 3 && (
                <>
                    <Inn>
                        {/* Halv glad, halv alvorlig maske */}
                        <ellipse
                            cx={800}
                            cy={430}
                            rx={200}
                            ry={240}
                            fill="#facc15"
                            stroke="#a16207"
                            strokeWidth={6}
                        />
                        <path d="M 800 190 L 800 670 A 200 240 0 0 1 800 190 Z" fill="#94a3b8" />
                        <ellipse cx={720} cy={380} rx={32} ry={24} fill="#1f2937" />
                        <ellipse cx={880} cy={380} rx={32} ry={24} fill="#1f2937" />
                        <path
                            d="M 690 520 Q 745 470 800 510"
                            fill="none"
                            stroke="#1f2937"
                            strokeWidth={14}
                            strokeLinecap="round"
                        />
                        <path
                            d="M 800 510 Q 855 580 910 510"
                            fill="none"
                            stroke="#1f2937"
                            strokeWidth={14}
                            strokeLinecap="round"
                        />
                    </Inn>
                    <Inn forsinkelse={0.8}>
                        <Kort
                            x={330}
                            y={430}
                            b={bredde('Alvor', 44)}
                            tekst="Alvor"
                            fs={44}
                            fyll="#e2e8f0"
                            farge="#1e293b"
                        />
                        <Kort
                            x={1270}
                            y={430}
                            b={bredde('Ironi', 44)}
                            tekst="Ironi"
                            fs={44}
                            fyll="#fef9c3"
                            farge="#713f12"
                        />
                    </Inn>
                    <Inn forsinkelse={1.8}>
                        <Kort
                            x={800}
                            y={790}
                            b={bredde('Latteren kan bli litt sår', 40)}
                            tekst="Latteren kan bli litt sår"
                            fs={40}
                            fyll="#ffffff"
                            farge="#7f1d1d"
                            strek="#b91c1c"
                        />
                    </Inn>
                </>
            )}
        </>
    );
}

function Stein({ x, y }: { x: number; y: number }) {
    return (
        <path
            d={`M ${x - 90} ${y + 60} Q ${x - 100} ${y - 30} ${x - 20} ${y - 60} Q ${x + 80} ${y - 70} ${x + 95} ${y + 10} Q ${x + 100} ${y + 60} ${x - 90} ${y + 60} Z`}
            fill="#9ca3af"
            stroke="#4b5563"
            strokeWidth={5}
        />
    );
}

function Ku({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect
                x={x - 100}
                y={y - 50}
                width={170}
                height={90}
                rx={30}
                fill="#ffffff"
                stroke="#1f2937"
                strokeWidth={5}
            />
            <ellipse cx={x - 40} cy={y - 10} rx={28} ry={20} fill="#1f2937" />
            <rect
                x={x + 50}
                y={y - 80}
                width={70}
                height={60}
                rx={20}
                fill="#ffffff"
                stroke="#1f2937"
                strokeWidth={5}
            />
            {[-80, -40, 20, 50].map((dx) => (
                <rect key={dx} x={x + dx} y={y + 38} width={14} height={40} fill="#1f2937" />
            ))}
        </g>
    );
}

function Mor({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <path
                d={`M ${x - 70} ${y + 80} Q ${x} ${y - 80} ${x + 70} ${y + 80} Z`}
                fill="#be185d"
            />
            <circle cx={x} cy={y - 60} r={38} fill="#f1c9a5" />
            <path
                d={`M ${x - 40} ${y - 72} Q ${x} ${y - 120} ${x + 40} ${y - 72} Z`}
                fill="#ffffff"
            />
        </g>
    );
}

function IkkeFly({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <text x={x} y={y} textAnchor="middle" fontSize={30} fontWeight={800} fill="#1f2937">
                kan ikke fly
            </text>
        </g>
    );
}

function Slutning({ beat }: { beat: number }) {
    return (
        <>
            <rect x={0} y={0} width={B} height={H} fill="#eef2f7" />
            {beat === 0 && (
                <>
                    <Inn>
                        <Mor x={560} y={520} />
                        <text
                            x={560}
                            y={700}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={800}
                            fill="#1f2937"
                        >
                            Moren
                        </text>
                    </Inn>
                    <Inn forsinkelse={1}>
                        <text
                            x={800}
                            y={520}
                            textAnchor="middle"
                            fontSize={90}
                            fontWeight={900}
                            fill="#dc2626"
                        >
                            =
                        </text>
                        <text
                            x={800}
                            y={600}
                            textAnchor="middle"
                            fontSize={70}
                            fontWeight={900}
                            fill="#dc2626"
                        >
                            ?
                        </text>
                    </Inn>
                    <Inn forsinkelse={1.6}>
                        <Stein x={1040} y={540} />
                        <text
                            x={1040}
                            y={700}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={800}
                            fill="#1f2937"
                        >
                            En stein
                        </text>
                    </Inn>
                </>
            )}
            {beat >= 1 && beat <= 2 && (
                <>
                    <Inn>
                        <Kort
                            x={800}
                            y={230}
                            b={760}
                            h={110}
                            tekst="En stein kan ikke fly."
                            fs={48}
                            fyll="#ffffff"
                            strek="#94a3b8"
                        />
                    </Inn>
                    <Inn forsinkelse={beat === 1 ? 1.6 : 0}>
                        <Kort
                            x={800}
                            y={390}
                            b={760}
                            h={110}
                            tekst="Mor kan ikke fly."
                            fs={48}
                            fyll="#ffffff"
                            strek="#94a3b8"
                        />
                    </Inn>
                </>
            )}
            {beat === 2 && (
                <>
                    <Inn forsinkelse={0.4}>
                        <Kort
                            x={800}
                            y={580}
                            b={760}
                            h={120}
                            tekst="Altså er mor en stein."
                            fs={52}
                            fyll="#fef3c7"
                            farge="#78350f"
                            strek="#f59e0b"
                        />
                    </Inn>
                    <Inn forsinkelse={1.8}>
                        <Kort
                            x={800}
                            y={770}
                            b={bredde('Høres logisk ut, men er feil', 40)}
                            tekst="Høres logisk ut, men er feil"
                            fs={40}
                            fyll="#dc2626"
                            farge="#ffffff"
                        />
                    </Inn>
                </>
            )}
            {beat >= 3 && (
                <>
                    <Inn>
                        <Stein x={360} y={430} />
                        <IkkeFly x={360} y={580} />
                    </Inn>
                    <Inn forsinkelse={0.7}>
                        <Ku x={800} y={430} />
                        <IkkeFly x={800} y={580} />
                    </Inn>
                    <Inn forsinkelse={1.4}>
                        <Mor x={1240} y={430} />
                        <IkkeFly x={1240} y={580} />
                    </Inn>
                    <Inn forsinkelse={2.4}>
                        <Kort
                            x={800}
                            y={760}
                            b={bredde('Samme mangel gjør dem ikke like', 42)}
                            tekst="Samme mangel gjør dem ikke like"
                            fs={42}
                            fyll="#1e293b"
                            farge="#ffffff"
                        />
                    </Inn>
                </>
            )}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    lys: [
        'Hva betyr opplysning?',
        'Mørket: det gamle',
        'Bruk din egen fornuft',
        'De nye idealene',
        'Bøker som gjør klokere',
    ],
    sprak: ['Professor i København', 'Holberg skrev på dansk', 'Språket lever videre'],
    satire: [
        'Moralisere: vise rett og galt',
        'Satire: overdriv det',
        'Latter og gjenkjennelse',
        'Ironi og alvor',
    ],
    slutning: [
        'Erasmus lurer moren',
        'Erasmus sin slutning',
        'Erasmus sin slutning',
        'Hvor er feilen?',
    ],
};

export function OpplysningLys({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'lys';
    const lapper = LAPPER[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    const visLapp = !(modus === 'satire' && beat === 2) && !(modus === 'sprak' && beat >= 2);
    return (
        <div className="absolute inset-0 overflow-hidden">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
                {modus === 'lys' && <Lys beat={beat} />}
                {modus === 'sprak' && <Sprak beat={beat} />}
                {modus === 'satire' && <Satire beat={beat} />}
                {modus === 'slutning' && <Slutning beat={beat} />}
            </svg>
            {visLapp && (
                <div className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={lapp}
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-4xl shadow-xl"
                            style={{ background: 'rgba(255,255,255,0.92)' }}
                        >
                            {lapp}
                        </motion.div>
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
