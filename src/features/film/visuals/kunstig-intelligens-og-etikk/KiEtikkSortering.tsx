import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate, Kort, Maskin, Overskrift, Pil, Vis } from './felles';
import { FONT } from './verktoy';

/**
 * Skjevhet inn, skjevhet ut. «jobb»: en KI lærer av hvem selskapet ansatte før og sorterer
 * nye søknader etter det. «helse»: en sykdom som er sjelden i treningsbildene, blir oversett,
 * og Datatilsynets advarsel om skjult forskjellsbehandling.
 */

type Modus = 'jobb' | 'helse';

const MANN = '#2563eb';
const KVINNE = '#ea580c';

/** Liten figur med føttene i (x, y). Kvinne-figuren har langt hår og kjole. */
function Liten({ x, y, kvinne, s = 1 }: { x: number; y: number; kvinne: boolean; s?: number }) {
    const f = kvinne ? KVINNE : MANN;
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            {kvinne && <path d="M -15 -62 Q 0 -80 15 -62 L 17 -38 L -17 -38 Z" fill="#7c2d12" />}
            <circle cx={0} cy={-56} r={13} fill="#e0b98a" />
            {kvinne ? (
                <path d="M -12 -40 L 12 -40 L 24 0 L -24 0 Z" fill={f} />
            ) : (
                <path d="M -16 -40 L 16 -40 L 18 0 L -18 0 Z" fill={f} />
            )}
        </g>
    );
}

/** Tett haug med små figurer: for det meste menn. Ment som en utellbar mengde. */
const HAUG = Array.from({ length: 70 }, (_, i) => {
    const kol = i % 14;
    const rad = Math.floor(i / 14);
    return {
        x: 150 + kol * 26 + (rad % 2) * 13,
        y: 400 + rad * 46,
        kvinne: (i * 7) % 23 === 3,
    };
});

/** En søknad: et ark med en figur på. */
function Soknad({ kvinne }: { kvinne: boolean }) {
    return (
        <g>
            <rect x={-60} y={-75} width={120} height={150} rx={10} fill="#ffffff" stroke="#94a3b8" strokeWidth={3} />
            <Liten x={0} y={10} kvinne={kvinne} s={1.1} />
            <rect x={-40} y={30} width={80} height={9} rx={4} fill="#cbd5e1" />
            <rect x={-40} y={48} width={60} height={9} rx={4} fill="#cbd5e1" />
        </g>
    );
}

/** Nye søknader: hvor de ender (beat 3). */
const NYE = [
    { kvinne: false, x: 1180, y: 300 },
    { kvinne: true, x: 1180, y: 650 },
    { kvinne: false, x: 1320, y: 300 },
    { kvinne: true, x: 1320, y: 650 },
    { kvinne: false, x: 1460, y: 300 },
    { kvinne: true, x: 1460, y: 650 },
];

function Jobb({ beat }: { beat: number }) {
    return (
        <>
            <Vis vis={beat === 0}>
                <Kort x={300} y={470} tekst="Skjeve data" str={46} farge="#fee2e2" kant="#dc2626" tekstFarge="#991b1b" />
                <Pil x1={480} y1={470} x2={640} y2={470} />
                <Maskin x={800} y={470} />
                <Pil x1={960} y1={470} x2={1120} y2={470} />
                <Kort x={1300} y={470} tekst="Skjev KI" str={46} farge="#fee2e2" kant="#dc2626" tekstFarge="#991b1b" />
            </Vis>
            <Vis vis={beat >= 1}>
                <rect x={110} y={300} width={430} height={330} rx={24} fill="#ffffff" stroke="#94a3b8" strokeWidth={3} />
                <text x={325} y={350} textAnchor="middle" fontSize={34} fontWeight={800} fill="#334155" style={FONT}>
                    Ansatt før
                </text>
                {HAUG.map((p, i) => (
                    <Liten key={i} x={p.x} y={p.y + 40} kvinne={p.kvinne} s={0.7} />
                ))}
                <Pil x1={560} y1={470} x2={660} y2={470} farge="#0ea5e9" />
                <Maskin x={800} y={470} skala={0.9} />
                <Kort x={325} y={690} tekst="Lærer av fortiden" str={34} />
            </Vis>
            <Vis vis={beat === 2}>
                <Kort x={325} y={780} tekst="For det meste menn" str={34} farge="#dbeafe" kant={MANN} tekstFarge="#1e3a8a" />
                <Kort x={900} y={600} tekst="KI-en lærer: menn er de rette" str={34} farge="#fef3c7" kant="#d97706" tekstFarge="#78350f" />
            </Vis>
            <Vis vis={beat >= 3}>
                <rect x={1100} y={190} width={440} height={240} rx={24} fill="#dcfce7" stroke="#16a34a" strokeWidth={4} />
                <text x={1320} y={418} textAnchor="middle" fontSize={34} fontWeight={800} fill="#166534" style={FONT}>
                    Videre
                </text>
                <rect x={1100} y={540} width={440} height={240} rx={24} fill="#fee2e2" stroke="#dc2626" strokeWidth={4} />
                <text x={1320} y={768} textAnchor="middle" fontSize={34} fontWeight={800} fill="#991b1b" style={FONT}>
                    Luket ut
                </text>
                <Pil x1={930} y1={420} x2={1080} y2={320} farge="#16a34a" />
                <Pil x1={930} y1={520} x2={1080} y2={620} farge="#dc2626" />
                {NYE.map((n, i) => (
                    <motion.g
                        key={i}
                        initial={{ x: 800 - n.x, y: 470 - n.y, opacity: 0, scale: 0.4 }}
                        animate={{ x: 0, y: 0, opacity: 1, scale: 0.85 }}
                        transition={{ delay: 0.3 + i * 0.35, duration: 0.8 }}
                    >
                        <g transform={`translate(${n.x} ${n.y - 10})`}>
                            <Soknad kvinne={n.kvinne} />
                        </g>
                    </motion.g>
                ))}
            </Vis>
            <Vis vis={beat >= 4}>
                <rect x={300} y={800} width={1000} height={80} rx={20} fill="#0f172a" />
                <text x={800} y={853} textAnchor="middle" fontSize={38} fontWeight={800} fill="#ffffff" style={FONT}>
                    Fortidens skjevhet blir framtidens regel
                </text>
            </Vis>
            <Overskrift
                tekst={['Skjevhet inn, skjevhet ut', 'En KI som sorterer jobbsøknader', 'Hvem ble ansatt før?', 'Nye søknader blir sortert', 'Fra fortid til regel'][Math.min(beat, 4)]}
            />
        </>
    );
}

/** Et røntgenaktig bilde. `funn` gir en lilla flekk (den sjeldne sykdommen). */
function Skann({ funn = false }: { funn?: boolean }) {
    return (
        <g>
            <rect x={-70} y={-85} width={140} height={170} rx={12} fill="#0f172a" stroke="#475569" strokeWidth={4} />
            <ellipse cx={-28} cy={0} rx={24} ry={52} fill="#64748b" />
            <ellipse cx={28} cy={0} rx={24} ry={52} fill="#64748b" />
            {funn && <circle cx={26} cy={-14} r={14} fill="#c026d3" stroke="#f0abfc" strokeWidth={4} />}
        </g>
    );
}

const BUNKE = Array.from({ length: 30 }, (_, i) => ({
    x: 170 + (i % 10) * 40,
    y: 380 + Math.floor(i / 10) * 70,
    vri: ((i * 29) % 15) - 7,
    funn: i === 29,
}));

function Helse({ beat }: { beat: number }) {
    return (
        <>
            <Vis vis={beat <= 2}>
                {BUNKE.map((b, i) => (
                    <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.vri}) scale(0.75)`}>
                        <Skann funn={b.funn && beat >= 1} />
                        {b.funn && beat >= 1 && <circle cx={26} cy={-14} r={40} fill="none" stroke="#c026d3" strokeWidth={8} />}
                    </g>
                ))}
                <Kort x={350} y={730} tekst="Treningsbilder" str={36} />
                <Pil x1={620} y1={460} x2={710} y2={460} farge="#0ea5e9" />
                <Maskin x={860} y={460} skala={0.9} />
            </Vis>
            <Vis vis={beat === 1}>
                <Kort x={350} y={830} tekst="Én sykdom: sjelden i bildene" str={34} farge="#fae8ff" kant="#c026d3" tekstFarge="#86198f" />
            </Vis>
            <Vis vis={beat === 2}>
                <motion.g initial={{ x: 200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.9 }}>
                    <g transform="translate(1330 400)">
                        <Skann funn />
                    </g>
                </motion.g>
                <Pil x1={1240} y1={430} x2={1020} y2={450} farge="#64748b" />
                <Kort x={1180} y={620} tekst="Nytt bilde: KI-en ser det dårlig" str={32} farge="#fee2e2" kant="#dc2626" tekstFarge="#991b1b" />
            </Vis>
            <Vis vis={beat === 3}>
                <g transform="translate(800 440)">
                    <path d="M 0 -200 L 160 -140 L 160 10 Q 160 140 0 200 Q -160 140 -160 10 L -160 -140 Z" fill="#1d4ed8" />
                    <rect x={-14} y={-110} width={28} height={140} rx={14} fill="#ffffff" />
                    <circle cx={0} cy={80} r={18} fill="#ffffff" />
                </g>
                <Kort x={800} y={720} tekst="Datatilsynet passer på personvernet" str={36} />
                <Kort x={800} y={820} tekst="Advarer: KI kan gi skjult forskjellsbehandling" str={36} farge="#fee2e2" kant="#dc2626" tekstFarge="#991b1b" />
            </Vis>
            <Vis vis={beat >= 4}>
                {[0, 1, 2, 3, 4].map((i) => (
                    <Liten key={`a${i}`} x={330 + i * 70} y={560} kvinne={i % 2 === 1} s={1.6} />
                ))}
                {[0, 1, 2, 3, 4].map((i) => (
                    <g key={`b${i}`} opacity={0.35}>
                        <Liten x={990 + i * 70} y={560} kvinne s={1.6} />
                    </g>
                ))}
                <rect x={260} y={380} width={420} height={220} rx={24} fill="none" stroke="#16a34a" strokeWidth={5} />
                <rect x={920} y={380} width={420} height={220} rx={24} fill="none" stroke="#dc2626" strokeWidth={5} />
                <Kort x={470} y={680} tekst="Én gruppe" str={32} farge="#dcfce7" kant="#16a34a" tekstFarge="#166534" />
                <Kort x={1130} y={680} tekst="En annen: behandlet urettferdig" str={32} farge="#fee2e2" kant="#dc2626" tekstFarge="#991b1b" />
                <Kort x={800} y={810} tekst="Uten at noen bestemte det med vilje" str={36} farge="#0f172a" kant="#0f172a" tekstFarge="#ffffff" />
            </Vis>
            <Overskrift
                tekst={['En KI som finner sykdom på bilder', 'Sjelden i treningsbildene', 'Dårlig til å oppdage den', 'Datatilsynet advarer', 'Skjult forskjellsbehandling'][Math.min(beat, 4)]}
            />
        </>
    );
}

export function KiEtikkSortering({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'jobb';
    return (
        <Flate bakgrunn={modus === 'jobb' ? '#f1f5f9' : '#e2e8f0'}>
            {modus === 'jobb' ? <Jobb beat={beat} /> : <Helse beat={beat} />}
        </Flate>
    );
}
