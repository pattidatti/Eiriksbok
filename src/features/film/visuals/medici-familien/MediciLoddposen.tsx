import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Loddposen: slik styrte Cosimo Firenze uten tittel. Navnene til dem som kunne få de viktigste
 * vervene lå i en pose, og man trakk lodd. Cosimo og vennene passet på at bare navn de kunne
 * stole på lå i posen. Utad så alt ut som før.
 */

const B = 1600;
const H = 900;
const TEKST = '#0f172a';
const GRA = '#475569';
const VENN = FARGE.cosimo;
const ANDRE = '#64748b';

const OVERSKRIFTER = [
    'Fra 1434: den virkelige herren i Firenze',
    'De gamle reglene for valg står',
    'Loddtrekning om de viktigste vervene',
    'Bare navn Medici kan stole på',
    'Utenfra som før. Men Medici bestemmer.',
];

/** Lappene i posen: posisjon inni posen, og om navnet er en Medici-venn. */
const LAPPER = Array.from({ length: 12 }, (_, i) => ({
    x: 650 + (i % 4) * 100,
    y: 520 + Math.floor(i / 4) * 78,
    r: ((i * 37) % 14) - 7,
    venn: i % 3 === 0,
}));
/** Der lappene som tas ut havner: to kolonner på hver side. */
const UTE = (() => {
    const ut: Record<number, { x: number; y: number }> = {};
    let v = 0;
    let h = 0;
    LAPPER.forEach((l, i) => {
        if (l.venn) return;
        if (l.x < 800) {
            ut[i] = { x: 150 + (v % 2) * 130, y: 330 + Math.floor(v / 2) * 90 };
            v++;
        } else {
            ut[i] = { x: 1320 + (h % 2) * 130, y: 330 + Math.floor(h / 2) * 90 };
            h++;
        }
    });
    return ut;
})();

function Lapp({ farge, tekst = 'Navn' }: { farge: string; tekst?: string }) {
    return (
        <g>
            <rect
                x={-42}
                y={-26}
                width={84}
                height={52}
                rx={6}
                fill="#fffdf5"
                stroke={farge}
                strokeWidth={5}
            />
            <text x={0} y={10} textAnchor="middle" fontSize={26} fontWeight={700} fill={farge}>
                {tekst}
            </text>
        </g>
    );
}

function Etikett({
    x,
    y,
    linjer,
    farge = TEKST,
    str = 40,
    forsinkelse = 0,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    str?: number;
    forsinkelse?: number;
}) {
    const bredde = Math.max(...linjer.map((l, i) => l.length * str * (i === 0 ? 0.6 : 0.52))) + 48;
    const hoyde = 24 + linjer.length * str * 1.18;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            <rect
                x={x - bredde / 2}
                y={y - hoyde / 2}
                width={bredde}
                height={hoyde}
                rx={16}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x}
                    y={y - hoyde / 2 + 16 + str * (i + 0.92) * 1.12}
                    textAnchor="middle"
                    fontSize={i === 0 ? str : str * 0.85}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? TEKST : GRA}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

function Person({
    x,
    y,
    farge,
    skala = 1,
}: {
    x: number;
    y: number;
    farge: string;
    skala?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -42 0 Q -42 -88 0 -92 Q 42 -88 42 0 Z" fill={farge} />
            <circle cx={0} cy={-122} r={30} fill="#e8c4a0" />
        </g>
    );
}

/** Posen sett forfra. I beat 4 er det en vegg foran: bare trekningen synes. */
function Pose() {
    return (
        <g>
            <path
                d="M 600 440 Q 560 640 600 760 Q 800 820 1000 760 Q 1040 640 1000 440 Z"
                fill="#a16207"
                fillOpacity={0.18}
                stroke="#78350f"
                strokeWidth={8}
            />
            <path d="M 590 440 Q 800 400 1010 440" stroke="#78350f" strokeWidth={10} fill="none" />
        </g>
    );
}

export function MediciLoddposen({ beat }: VisualProps) {
    const overskrift = OVERSKRIFTER[Math.min(beat, OVERSKRIFTER.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f4ecdc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <rect x={0} y={H - 90} width={B} height={90} fill="#e3d5b8" />

                {beat === 0 && (
                    <g>
                        <Person x={800} y={800} farge={VENN} skala={1.6} />
                        <Etikett
                            x={800}
                            y={300}
                            linjer={['Cosimo', 'den virkelige herren fra 1434']}
                            farge={VENN}
                        />
                        <Etikett
                            x={340}
                            y={560}
                            linjer={['Offisiell tittel?']}
                            farge={GRA}
                            forsinkelse={0.6}
                        />
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1 }}
                        >
                            <text
                                x={340}
                                y={680}
                                textAnchor="middle"
                                fontSize={64}
                                fontWeight={900}
                                fill="#b91c1c"
                            >
                                Ingen
                            </text>
                        </motion.g>
                        <Etikett
                            x={1260}
                            y={560}
                            linjer={['Han levde som', 'en privatperson']}
                            farge={GRA}
                            forsinkelse={1.2}
                        />
                    </g>
                )}

                {beat === 1 && (
                    <g>
                        {/* Rådhuset med reglene på en tavle */}
                        <rect
                            x={520}
                            y={330}
                            width={560}
                            height={480}
                            fill="#e9dcc0"
                            stroke="#8b7d6b"
                            strokeWidth={5}
                        />
                        <rect
                            x={760}
                            y={180}
                            width={80}
                            height={150}
                            fill="#e9dcc0"
                            stroke="#8b7d6b"
                            strokeWidth={5}
                        />
                        <rect
                            x={600}
                            y={400}
                            width={400}
                            height={300}
                            rx={10}
                            fill="#fffdf5"
                            stroke="#78350f"
                            strokeWidth={5}
                        />
                        <text
                            x={800}
                            y={460}
                            textAnchor="middle"
                            fontSize={40}
                            fontWeight={800}
                            fill={TEKST}
                        >
                            Byens regler
                        </text>
                        {[0, 1, 2, 3].map((i) => (
                            <rect
                                key={i}
                                x={640}
                                y={500 + i * 45}
                                width={i === 3 ? 200 : 320}
                                height={14}
                                rx={7}
                                fill="#cbd5e1"
                            />
                        ))}
                        <Etikett
                            x={800}
                            y={860 - 10}
                            linjer={['Samme regler for valg som før']}
                            farge="#0f766e"
                            forsinkelse={0.4}
                            str={36}
                        />
                        <motion.text
                            x={1300}
                            y={520}
                            textAnchor="middle"
                            fontSize={200}
                            fontWeight={900}
                            fill="#b45309"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.9 }}
                        >
                            ?
                        </motion.text>
                    </g>
                )}

                {beat >= 2 && beat <= 3 && (
                    <g>
                        <Pose />
                        {LAPPER.map((l, i) => {
                            const fjernes = beat === 3 && !l.venn;
                            return (
                                <motion.g
                                    key={i}
                                    initial={{ x: l.x, y: l.y, rotate: l.r, opacity: 1 }}
                                    animate={
                                        fjernes
                                            ? { x: UTE[i].x, y: UTE[i].y, opacity: 0.75, rotate: 0 }
                                            : { x: l.x, y: l.y, opacity: 1, rotate: l.r }
                                    }
                                    transition={{
                                        duration: 1.2,
                                        delay: fjernes ? 0.2 + (i % 6) * 0.12 : 0,
                                    }}
                                >
                                    <Lapp
                                        farge={beat === 3 ? (l.venn ? VENN : ANDRE) : ANDRE}
                                        tekst={beat === 3 ? (l.venn ? 'Venn' : 'Navn') : 'Navn'}
                                    />
                                </motion.g>
                            );
                        })}
                        {beat === 2 && (
                            <Etikett
                                x={800}
                                y={270}
                                linjer={['Navnene ligger i en pose', 'man trekker lodd']}
                                farge="#78350f"
                            />
                        )}
                        {beat === 3 && (
                            <>
                                <Etikett
                                    x={800}
                                    y={250}
                                    linjer={[
                                        'Cosimo og vennene velger',
                                        'hvilke navn som får ligge',
                                    ]}
                                    farge={VENN}
                                    forsinkelse={0.2}
                                />
                                <Etikett
                                    x={215}
                                    y={720}
                                    linjer={['Tatt ut']}
                                    farge={ANDRE}
                                    str={34}
                                    forsinkelse={1.4}
                                />
                                <Etikett
                                    x={1385}
                                    y={720}
                                    linjer={['Tatt ut']}
                                    farge={ANDRE}
                                    str={34}
                                    forsinkelse={1.4}
                                />
                            </>
                        )}
                    </g>
                )}

                {beat === 4 && (
                    <g>
                        {/* Venstre: slik det så ut. Høyre: hva som lå i posen. */}
                        <rect
                            x={80}
                            y={190}
                            width={680}
                            height={620}
                            rx={24}
                            fill="#ffffff"
                            fillOpacity={0.6}
                            stroke="#0f766e"
                            strokeWidth={5}
                        />
                        <text
                            x={420}
                            y={260}
                            textAnchor="middle"
                            fontSize={42}
                            fontWeight={800}
                            fill="#0f766e"
                        >
                            Utenfra: et vanlig loddtrekk
                        </text>
                        <path
                            d="M 300 420 Q 280 560 300 650 Q 420 690 540 650 Q 560 560 540 420 Z"
                            fill="#a16207"
                            fillOpacity={0.25}
                            stroke="#78350f"
                            strokeWidth={7}
                        />
                        <motion.g
                            initial={{ x: 420, y: 520 }}
                            animate={{ x: 420, y: 340 }}
                            transition={{ duration: 1.2, delay: 0.4 }}
                        >
                            <Lapp farge={ANDRE} tekst="Navn" />
                        </motion.g>

                        <rect
                            x={840}
                            y={190}
                            width={680}
                            height={620}
                            rx={24}
                            fill="#ffffff"
                            fillOpacity={0.6}
                            stroke={VENN}
                            strokeWidth={5}
                        />
                        <text
                            x={1180}
                            y={260}
                            textAnchor="middle"
                            fontSize={42}
                            fontWeight={800}
                            fill={VENN}
                        >
                            Inni posen: bare venner
                        </text>
                        <path
                            d="M 1060 420 Q 1040 560 1060 650 Q 1180 690 1300 650 Q 1320 560 1300 420 Z"
                            fill="#a16207"
                            fillOpacity={0.25}
                            stroke="#78350f"
                            strokeWidth={7}
                        />
                        {[0, 1, 2, 3].map((i) => (
                            <g
                                key={i}
                                transform={`translate(${1125 + (i % 2) * 110} ${490 + Math.floor(i / 2) * 80})`}
                            >
                                <Lapp farge={VENN} tekst="Venn" />
                            </g>
                        ))}
                        <motion.g
                            initial={{ x: 1180, y: 520 }}
                            animate={{ x: 1180, y: 340 }}
                            transition={{ duration: 1.2, delay: 0.4 }}
                        >
                            <Lapp farge={VENN} tekst="Venn" />
                        </motion.g>
                    </g>
                )}
            </svg>
            <div className="absolute inset-x-0 flex justify-center" style={{ top: '4%' }}>
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl px-6 py-2 shadow-xl text-3xl font-black"
                    style={{ background: 'rgba(255,255,255,0.95)', color: TEKST }}
                >
                    {overskrift}
                </motion.div>
            </div>
        </div>
    );
}
