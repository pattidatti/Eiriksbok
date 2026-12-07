import type { CSSProperties, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { FARGE } from './felles';

/**
 * 2D-visualene i baptistfilmen, tegnet på flaten på 1000x562.
 * «krav»: treet (protestantene og baptistene), så en livslinje der dåpen står på ulike steder,
 * og til slutt ordet baptizein.
 * «tosyn»: et tenkt eksempel (døpt som baby, blir baptist, døpes på nytt) og de to synene på det.
 * Hvert syn har avsender på kortet.
 * «tresvar»: tre kirker, tre begrunnelser. Rekkefølgen dåp og valg snus hos baptistene.
 * «splitt»: baptistene i USA, nord og sør, fra 1700-tallet til 2006.
 */

type Modus = 'krav' | 'tosyn' | 'tresvar' | 'splitt';

const LAPP: Record<Modus, string[]> = {
    krav: ['Protestantene', 'Hvem kan døpes?', 'Baptistene: nei til barnedåp', 'Ordet dåp'],
    tosyn: ['Troendes dåp', 'Tenkt eksempel', 'To syn på samme dåp', 'To syn på samme dåp'],
    tresvar: [
        'Tre kirker, tre svar',
        'Tre kirker, tre svar',
        'Tre kirker, tre svar',
        'Tre kirker, tre svar',
        'Tre kirker, tre svar',
    ],
    splitt: [
        'Baptistene i USA',
        'Baptistene i USA',
        'Baptistene i USA',
        'Baptistene i USA',
        'Baptistene i USA',
        'Baptistene i USA',
    ],
};

function Inn({
    children,
    stil,
    forsinkelse = 0.2,
    klasse = '',
}: {
    children: ReactNode;
    stil: CSSProperties;
    forsinkelse?: number;
    klasse?: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
            className={`absolute ${klasse}`}
            style={stil}
        >
            {children}
        </motion.div>
    );
}

/** En vanndråpe (dåp). */
function Drape({
    x,
    y,
    s = 1,
    farge = FARGE.vann,
    opacity = 1,
}: {
    x: number;
    y: number;
    s?: number;
    farge?: string;
    opacity?: number;
}) {
    return (
        <path
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M 0 -26 C 10 -12 18 -2 18 8 A 18 18 0 0 1 -18 8 C -18 -2 -10 -12 0 -26 Z"
            fill={farge}
            stroke="#ffffff"
            strokeWidth={3}
            opacity={opacity}
        />
    );
}

/** Rødt kryss, satt ved siden av det det gjelder (aldri strek over tekst). */
function Kryss({ x, y }: { x: number; y: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <circle cx={x} cy={y} r={20} fill="#ffffff" stroke={FARGE.rod} strokeWidth={4} />
            <line
                x1={x - 9}
                y1={y - 9}
                x2={x + 9}
                y2={y + 9}
                stroke={FARGE.rod}
                strokeWidth={5}
                strokeLinecap="round"
            />
            <line
                x1={x + 9}
                y1={y - 9}
                x2={x - 9}
                y2={y + 9}
                stroke={FARGE.rod}
                strokeWidth={5}
                strokeLinecap="round"
            />
        </motion.g>
    );
}

function Krav({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                    <path
                        d="M 500 540 L 500 360"
                        stroke="#78350f"
                        strokeWidth={26}
                        strokeLinecap="round"
                    />
                    <path
                        d="M 500 380 Q 420 300 300 250"
                        stroke="#a8a29e"
                        strokeWidth={16}
                        fill="none"
                        strokeLinecap="round"
                    />
                    <motion.path
                        d="M 500 380 Q 590 300 680 250"
                        stroke={FARGE.baptist}
                        strokeWidth={18}
                        fill="none"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1, delay: 0.3 }}
                    />
                    <motion.path
                        d="M 680 250 Q 720 200 780 170"
                        stroke={FARGE.baptist}
                        strokeWidth={10}
                        fill="none"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: 1.3 }}
                    />
                </svg>
                <Inn stil={{ left: 400, top: 488, width: 200, textAlign: 'center' }}>
                    <span
                        className="rounded-xl bg-white/95 px-3 py-1 shadow"
                        style={{ fontSize: 24, fontWeight: 900 }}
                    >
                        Kristendommen
                    </span>
                </Inn>
                <Inn stil={{ left: 120, top: 252, width: 230, textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                        Andre greiner
                    </div>
                </Inn>
                <Inn stil={{ left: 700, top: 258, width: 290 }} forsinkelse={0.8}>
                    <div style={{ fontSize: 26, fontWeight: 900, color: FARGE.baptist }}>
                        Protestantene
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 700, color: FARGE.tekst }}>
                        vokste fram under reformasjonen, 1500-tallet
                    </div>
                </Inn>
                <Inn stil={{ left: 795, top: 140, width: 190 }} forsinkelse={1.8}>
                    <div
                        className="rounded-xl bg-white/95 px-3 py-1 shadow"
                        style={{ fontSize: 28, fontWeight: 900, color: FARGE.baptist }}
                    >
                        Baptistene
                    </div>
                </Inn>
            </>
        );
    }
    if (beat >= 3) {
        return (
            <>
                <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                    {[0, 1, 2].map((i) => (
                        <motion.path
                            key={i}
                            d={`M 120 ${400 + i * 34} Q 220 ${380 + i * 34} 320 ${400 + i * 34} T 520 ${400 + i * 34} T 720 ${400 + i * 34} T 920 ${400 + i * 34}`}
                            stroke={FARGE.vann}
                            strokeWidth={8}
                            fill="none"
                            strokeLinecap="round"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.8 - i * 0.2 }}
                            transition={{ delay: 0.8 + i * 0.2 }}
                        />
                    ))}
                    <motion.path
                        d="M 500 300 L 500 380"
                        stroke={FARGE.tekst}
                        strokeWidth={8}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 1.2, duration: 0.6 }}
                    />
                    <motion.polygon
                        points="482,372 518,372 500,398"
                        fill={FARGE.tekst}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.7 }}
                    />
                </svg>
                <Inn stil={{ left: 0, right: 0, top: 110, textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                        Å døpe heter på gresk
                    </div>
                    <div
                        style={{
                            fontSize: 76,
                            fontWeight: 900,
                            color: FARGE.tekst,
                            letterSpacing: 2,
                        }}
                    >
                        baptizein
                    </div>
                </Inn>
                <Inn stil={{ left: 560, top: 300, width: 360 }} forsinkelse={1.2}>
                    <div
                        className="rounded-xl bg-white/95 px-4 py-2 shadow"
                        style={{ fontSize: 30, fontWeight: 900, color: FARGE.vann }}
                    >
                        = å dyppe, å dykke
                    </div>
                </Inn>
            </>
        );
    }
    // Livslinja (beat 1 og 2).
    const stasjoner = [
        { x: 190, navn: 'Baby' },
        { x: 400, navn: 'Barn' },
        { x: 610, navn: 'Ungdom' },
        { x: 820, navn: 'Voksen' },
    ];
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                <line
                    x1={110}
                    y1={300}
                    x2={900}
                    y2={300}
                    stroke="#94a3b8"
                    strokeWidth={6}
                    strokeLinecap="round"
                />
                <polygon points="900,288 926,300 900,312" fill="#94a3b8" />
                {stasjoner.map((s) => (
                    <circle
                        key={s.x}
                        cx={s.x}
                        cy={300}
                        r={10}
                        fill="#ffffff"
                        stroke="#94a3b8"
                        strokeWidth={4}
                    />
                ))}
                {/* Øverst: mange andre kirker døper som baby. */}
                <line
                    x1={110}
                    y1={170}
                    x2={900}
                    y2={170}
                    stroke={FARGE.andre}
                    strokeWidth={3}
                    strokeDasharray="8 10"
                    opacity={0.5}
                />
                <Drape x={190} y={172} s={1.1} farge={FARGE.andre} />
                {/* Nederst: baptistene. */}
                <line
                    x1={110}
                    y1={440}
                    x2={900}
                    y2={440}
                    stroke={FARGE.baptist}
                    strokeWidth={3}
                    strokeDasharray="8 10"
                    opacity={0.5}
                />
                <motion.g
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                    style={{ transformOrigin: '715px 442px' }}
                >
                    <Drape x={715} y={442} s={1.3} farge={FARGE.baptist} />
                </motion.g>
                {beat >= 2 && (
                    <>
                        <Drape x={190} y={442} s={1.1} farge="#cbd5e1" />
                        <Kryss x={240} y={440} />
                    </>
                )}
            </svg>
            {stasjoner.map((s) => (
                <div
                    key={s.x}
                    className="absolute text-center"
                    style={{
                        left: s.x - 70,
                        width: 140,
                        top: 314,
                        fontSize: 20,
                        fontWeight: 800,
                        color: '#475569',
                    }}
                >
                    {s.navn}
                </div>
            ))}
            <div
                className="absolute"
                style={{ left: 30, top: 104, fontSize: 22, fontWeight: 900, color: FARGE.andre }}
            >
                Mange andre kirker: barnedåp
            </div>
            <div
                className="absolute"
                style={{ left: 30, top: 476, fontSize: 22, fontWeight: 900, color: FARGE.baptist }}
            >
                Baptistene
            </div>
            <Inn stil={{ left: 560, top: 470, width: 340, textAlign: 'center' }} forsinkelse={0.8}>
                <div style={{ fontSize: 21, fontWeight: 800, color: FARGE.baptist }}>
                    dåp når du selv kan stå for troen din
                </div>
            </Inn>
            {beat >= 2 && (
                <Inn stil={{ left: 270, top: 380, width: 260 }} forsinkelse={0.6}>
                    <div style={{ fontSize: 24, fontWeight: 900, color: FARGE.rod }}>
                        Nei til barnedåp
                    </div>
                </Inn>
            )}
        </>
    );
}

function ToSyn({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                    <circle
                        cx={330}
                        cy={330}
                        r={62}
                        fill="#ffffff"
                        stroke={FARGE.baptist}
                        strokeWidth={6}
                    />
                    <path
                        d="M 300 330 L 322 354 L 364 306"
                        stroke={FARGE.baptist}
                        strokeWidth={12}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <motion.path
                        d="M 410 330 L 580 330"
                        stroke={FARGE.tekst}
                        strokeWidth={7}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.6, duration: 0.6 }}
                    />
                    <polygon points="580,316 606,330 580,344" fill={FARGE.tekst} />
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.1 }}
                    >
                        <circle
                            cx={680}
                            cy={330}
                            r={62}
                            fill="#ffffff"
                            stroke={FARGE.vann}
                            strokeWidth={6}
                        />
                        <Drape x={680} y={330} s={1.4} />
                    </motion.g>
                </svg>
                <Inn stil={{ left: 0, right: 0, top: 96, textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                        Baptistene:
                    </div>
                    <div style={{ fontSize: 34, fontWeight: 900 }}>
                        Dåpen bekrefter et valg du allerede har tatt
                    </div>
                </Inn>
                <div
                    className="absolute text-center"
                    style={{
                        left: 230,
                        width: 200,
                        top: 404,
                        fontSize: 24,
                        fontWeight: 900,
                        color: FARGE.baptist,
                    }}
                >
                    Valget
                </div>
                <Inn
                    stil={{ left: 580, width: 200, top: 404, textAlign: 'center' }}
                    forsinkelse={1.1}
                >
                    <div style={{ fontSize: 24, fontWeight: 900, color: FARGE.vann }}>Dåpen</div>
                </Inn>
                <Inn stil={{ left: 0, right: 0, top: 470, textAlign: 'center' }} forsinkelse={1.4}>
                    <div style={{ fontSize: 24, fontWeight: 800 }}>
                        troendes dåp, også kalt voksendåp
                    </div>
                </Inn>
            </>
        );
    }
    const steg = [
        { x: 180, tekst: 'Døpt som baby', drape: true },
        { x: 500, tekst: 'Melder seg inn i en baptistmenighet', drape: false },
        { x: 820, tekst: 'Døpes på nytt', drape: true },
    ];
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                <line x1={180} y1={160} x2={820} y2={160} stroke="#94a3b8" strokeWidth={6} />
                {steg.map((s, i) =>
                    s.drape ? (
                        <motion.g
                            key={s.x}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.5 }}
                        >
                            <circle
                                cx={s.x}
                                cy={160}
                                r={40}
                                fill="#ffffff"
                                stroke={FARGE.vann}
                                strokeWidth={5}
                            />
                            <Drape x={s.x} y={162} s={1} />
                        </motion.g>
                    ) : (
                        <motion.g
                            key={s.x}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.5 }}
                        >
                            <circle
                                cx={s.x}
                                cy={160}
                                r={40}
                                fill="#ffffff"
                                stroke={FARGE.baptist}
                                strokeWidth={5}
                            />
                            <path
                                d={`M ${s.x - 20} 178 L ${s.x - 20} 156 L ${s.x} 138 L ${s.x + 20} 156 L ${s.x + 20} 178 Z`}
                                fill={FARGE.baptist}
                            />
                        </motion.g>
                    )
                )}
            </svg>
            {steg.map((s, i) => (
                <Inn
                    key={s.x}
                    stil={{ left: s.x - 130, width: 260, top: 210, textAlign: 'center' }}
                    forsinkelse={0.3 + i * 0.5}
                >
                    <div style={{ fontSize: 22, fontWeight: 900 }}>{s.tekst}</div>
                </Inn>
            ))}
            <div
                className="absolute"
                style={{ left: 40, top: 96, fontSize: 18, fontWeight: 800, color: FARGE.dempet }}
            >
                Tenkt eksempel
            </div>
            {beat >= 2 && (
                <Inn
                    stil={{ left: 50, top: 300, width: 430 }}
                    klasse="rounded-2xl bg-white shadow-xl"
                    forsinkelse={0.3}
                >
                    <div
                        style={{
                            padding: '16px 20px',
                            borderTop: `8px solid ${FARGE.baptist}`,
                            borderRadius: 16,
                        }}
                    >
                        <div style={{ fontSize: 22, fontWeight: 900, color: FARGE.baptist }}>
                            Baptistene mener:
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>
                            Barnedåpen var aldri en gyldig dåp. Ingen blir døpt om igjen.
                        </div>
                    </div>
                </Inn>
            )}
            {beat >= 3 && (
                <Inn
                    stil={{ left: 520, top: 300, width: 430 }}
                    klasse="rounded-2xl bg-white shadow-xl"
                    forsinkelse={0.3}
                >
                    <div
                        style={{
                            padding: '16px 20px',
                            borderTop: `8px solid ${FARGE.andre}`,
                            borderRadius: 16,
                        }}
                    >
                        <div style={{ fontSize: 22, fontWeight: 900, color: FARGE.andre }}>
                            Kirker som døper barn, mener:
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>
                            Den første dåpen var gyldig. Den nye er en gjendåp.
                        </div>
                    </div>
                </Inn>
            )}
        </>
    );
}

const KIRKER = [
    {
        navn: 'Den katolske kirke',
        farge: FARGE.katolsk,
        fra: 1,
        linjer: [
            'Spedbarn er født med noe ødelagt i seg',
            'Må fødes på nytt i dåpen',
            'Å vente: å ta fra barnet en gave',
        ],
        rekke: ['Dåp som spedbarn'],
    },
    {
        navn: 'Den norske kirke',
        farge: FARGE.norsk,
        fra: 2,
        linjer: [
            'Troen og tilgivelsen, som dåpen er et tegn på, er en gave',
            'Ingen kan gjøre seg fortjent til den',
            'Derfor døpes barn',
        ],
        rekke: ['Barnedåp'],
    },
    {
        navn: 'Baptistene',
        farge: FARGE.baptist,
        fra: 3,
        linjer: ['Menigheten: folk som selv har valgt å la seg døpe', 'Dåpen bekrefter valget'],
        rekke: ['1. Eget valg', '2. Dåp'],
    },
];

function TreSvar({ beat }: { beat: number }) {
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                {/* Den samme boka øverst, tre linjer ned til kirkene. */}
                <g transform="translate(500 120)">
                    <path
                        d="M -46 -22 L 0 -14 L 46 -22 L 46 22 L 0 30 L -46 22 Z"
                        fill="#ffffff"
                        stroke={FARGE.tekst}
                        strokeWidth={4}
                    />
                    <line x1={0} y1={-14} x2={0} y2={30} stroke={FARGE.tekst} strokeWidth={4} />
                </g>
                {[170, 500, 830].map((x, i) => (
                    <motion.path
                        key={x}
                        d={`M 500 154 Q ${(500 + x) / 2} 170 ${x} 188`}
                        stroke={KIRKER[i].farge}
                        strokeWidth={5}
                        fill="none"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.3 + i * 0.2, duration: 0.7 }}
                    />
                ))}
            </svg>
            <div
                className="absolute"
                style={{
                    left: 560,
                    top: 96,
                    fontSize: 18,
                    fontWeight: 800,
                    color: FARGE.dempet,
                    width: 300,
                }}
            >
                mange av de samme bibeltekstene
            </div>
            {KIRKER.map((k, i) => {
                const vis = beat >= k.fra;
                const venstre = 20 + i * 330;
                return (
                    <div
                        key={k.navn}
                        className="absolute"
                        style={{ left: venstre, top: 192, width: 300 }}
                    >
                        <div
                            className="rounded-xl text-center text-white shadow"
                            style={{
                                background: k.farge,
                                fontSize: 23,
                                fontWeight: 900,
                                padding: '6px 8px',
                            }}
                        >
                            {k.navn}
                        </div>
                        {vis && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                            >
                                <div
                                    className="rounded-xl bg-white shadow"
                                    style={{ marginTop: 8, padding: '10px 14px', minHeight: 150 }}
                                >
                                    {k.linjer.map((l) => (
                                        <div
                                            key={l}
                                            style={{
                                                fontSize: 19,
                                                fontWeight: 800,
                                                marginBottom: 6,
                                                color: FARGE.tekst,
                                            }}
                                        >
                                            {l}
                                        </div>
                                    ))}
                                </div>
                                <div
                                    className="flex justify-center items-center"
                                    style={{ marginTop: 10, gap: 8 }}
                                >
                                    {k.rekke.map((r, j) => (
                                        <span
                                            key={r}
                                            className="flex items-center"
                                            style={{ gap: 8 }}
                                        >
                                            {j > 0 && (
                                                <span
                                                    style={{
                                                        fontSize: 24,
                                                        fontWeight: 900,
                                                        color: k.farge,
                                                    }}
                                                >
                                                    →
                                                </span>
                                            )}
                                            <span
                                                className="rounded-full"
                                                style={{
                                                    border: `3px solid ${k.farge}`,
                                                    padding: '3px 14px',
                                                    fontSize: 20,
                                                    fontWeight: 900,
                                                    color: k.farge,
                                                    background: '#ffffff',
                                                }}
                                            >
                                                {r}
                                            </span>
                                        </span>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </div>
                );
            })}
            {beat >= 3 && (
                <Inn
                    stil={{ left: 690, top: 498, width: 280, textAlign: 'center' }}
                    forsinkelse={1}
                >
                    <div style={{ fontSize: 19, fontWeight: 900, color: FARGE.baptist }}>
                        Baptistene snur rekkefølgen
                    </div>
                </Inn>
            )}
            {beat >= 4 && (
                <Inn
                    stil={{ left: 120, right: 120, top: 26, textAlign: 'center' }}
                    forsinkelse={0.2}
                >
                    <span
                        className="rounded-2xl shadow-xl"
                        style={{
                            background: FARGE.tekst,
                            color: '#ffffff',
                            padding: '8px 22px',
                            fontSize: 26,
                            fontWeight: 900,
                        }}
                    >
                        Alle tre mener de følger Bibelen
                    </span>
                </Inn>
            )}
        </>
    );
}

const SPLITT_KORT = [
    {
        topp: '1700-tallet',
        tekst: 'Baptister var blant de viktigste kritikerne av slaveriet i USA.',
        farge: FARGE.baptist,
    },
    {
        topp: 'Senere, i noen baptistkirker',
        tekst: 'Motstanden ble dempet. Predikanter i sørstatene ba slaveeierne behandle slavene godt.',
        farge: '#b45309',
    },
    {
        topp: '1840-tallet: splittelsen blir dypere',
        tekst: 'Baptistene i nord markerte motstanden mot slaveri tydeligere.',
        farge: FARGE.norsk,
    },
    {
        topp: '1845: baptistkirkene i sør',
        tekst: 'opprettet Southern Baptist Convention. Den ville drive misjon blant svarte uten å gjøre opp med slaveriet.',
        farge: '#b45309',
    },
    {
        topp: '1995: Southern Baptist Convention',
        tekst: 'sa offentlig fra seg sin gamle støtte til slaveriet.',
        farge: '#b45309',
    },
    {
        topp: '2006: Southern Baptist Convention brøt med Baptist World Alliance',
        tekst: 'Den mente: alliansen var for åpen i synet på homofilt samliv og kvinnelige prester.',
        farge: '#b45309',
    },
];

function Splitt({ beat }: { beat: number }) {
    const kort = SPLITT_KORT[Math.min(beat, SPLITT_KORT.length - 1)];
    const sorStasjoner = [
        { x: 560, ar: '1845', fra: 3 },
        { x: 740, ar: '1995', fra: 4 },
        { x: 910, ar: '2006', fra: 5 },
    ];
    return (
        <>
            <svg viewBox="0 0 1000 562" className="absolute inset-0" width={1000} height={562}>
                <line
                    x1={60}
                    y1={200}
                    x2={440}
                    y2={200}
                    stroke="#64748b"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
                <circle
                    cx={130}
                    cy={200}
                    r={14}
                    fill={beat === 0 ? FARGE.baptist : '#94a3b8'}
                    stroke="#ffffff"
                    strokeWidth={4}
                />
                {beat >= 1 && (
                    <circle
                        cx={290}
                        cy={200}
                        r={14}
                        fill={beat === 1 ? '#b45309' : '#94a3b8'}
                        stroke="#ffffff"
                        strokeWidth={4}
                    />
                )}
                {beat >= 2 && (
                    <>
                        <motion.path
                            d="M 440 200 Q 480 130 560 130 L 960 130"
                            stroke={FARGE.norsk}
                            strokeWidth={8}
                            fill="none"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1 }}
                        />
                        <motion.path
                            d="M 440 200 Q 480 270 560 270 L 960 270"
                            stroke="#b45309"
                            strokeWidth={8}
                            fill="none"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1 }}
                        />
                    </>
                )}
                {sorStasjoner
                    .filter((s) => beat >= s.fra)
                    .map((s) => (
                        <circle
                            key={s.ar}
                            cx={s.x}
                            cy={270}
                            r={14}
                            fill={beat === s.fra ? '#b45309' : '#d6a77a'}
                            stroke="#ffffff"
                            strokeWidth={4}
                        />
                    ))}
            </svg>
            <div
                className="absolute text-center"
                style={{
                    left: 60,
                    width: 140,
                    top: 222,
                    fontSize: 18,
                    fontWeight: 800,
                    color: '#475569',
                }}
            >
                1700-tallet
            </div>
            {beat >= 1 && (
                <div
                    className="absolute text-center"
                    style={{
                        left: 230,
                        width: 120,
                        top: 222,
                        fontSize: 18,
                        fontWeight: 800,
                        color: '#475569',
                    }}
                >
                    senere
                </div>
            )}
            {beat >= 2 && (
                <>
                    <div
                        className="absolute"
                        style={{
                            left: 600,
                            top: 92,
                            fontSize: 22,
                            fontWeight: 900,
                            color: FARGE.norsk,
                        }}
                    >
                        Nord
                    </div>
                    <div
                        className="absolute"
                        style={{
                            left: 330,
                            top: 290,
                            fontSize: 22,
                            fontWeight: 900,
                            color: '#b45309',
                        }}
                    >
                        Sør
                    </div>
                </>
            )}
            {sorStasjoner
                .filter((s) => beat >= s.fra)
                .map((s) => (
                    <div
                        key={s.ar}
                        className="absolute text-center"
                        style={{
                            left: s.x - 50,
                            width: 100,
                            top: 222,
                            fontSize: 18,
                            fontWeight: 800,
                            color: '#92400e',
                        }}
                    >
                        {s.ar}
                    </div>
                ))}
            <AnimatePresence mode="wait">
                <motion.div
                    key={beat}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45 }}
                    className="absolute rounded-2xl bg-white shadow-xl"
                    style={{
                        left: 70,
                        right: 70,
                        top: 340,
                        padding: '16px 26px',
                        borderLeft: `12px solid ${kort.farge}`,
                    }}
                >
                    <div style={{ fontSize: 23, fontWeight: 900, color: kort.farge }}>
                        {kort.topp}
                    </div>
                    <div
                        style={{ fontSize: 26, fontWeight: 800, marginTop: 6, color: FARGE.tekst }}
                    >
                        {kort.tekst}
                    </div>
                </motion.div>
            </AnimatePresence>
        </>
    );
}

export function BaptisteneDap({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'krav';
    const lapper = LAPP[modus];
    const lapp = lapper[Math.min(beat, lapper.length - 1)];
    const visLapp = modus !== 'tresvar' || beat < 4;
    return (
        <Flate bakgrunn="#f1f5f9">
            {modus === 'krav' && <Krav beat={beat} />}
            {modus === 'tosyn' && <ToSyn beat={beat} />}
            {modus === 'tresvar' && <TreSvar beat={beat} />}
            {modus === 'splitt' && <Splitt beat={beat} />}
            {visLapp && (
                <div className="absolute inset-x-0 flex justify-center" style={{ top: 22 }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={lapp}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-2xl bg-white text-slate-900 shadow-xl whitespace-nowrap"
                            style={{ padding: '8px 24px', fontSize: 32, fontWeight: 900 }}
                        >
                            {lapp}
                        </motion.div>
                    </AnimatePresence>
                </div>
            )}
        </Flate>
    );
}
