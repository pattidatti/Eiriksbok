import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Veiskilt og vei-bilder i filmen om rettferdig krig.
 * «tre»: et veikryss med tre skilt, ett for hvert svar på om krig kan være rett.
 * «ikkevold»: et demonstrasjonstog (Gandhi, sivil ulydighet), så Galtungs to trinn: ingen krig og fred.
 * «to»: tilhengernes svar, og de to spørsmålene fra utilitarismen og pliktetikken.
 */

type Modus = 'tre' | 'ikkevold' | 'to';

const FONT = { fontFamily: 'Outfit, Inter, sans-serif' };

const SKILT = [
    { x: 300, y: 400, tittel: 'Aldri', under: 'Pasifistene', farge: '#0e7490' },
    {
        x: 800,
        y: 340,
        tittel: 'Moral gjelder ikke',
        under: 'Noen mener: realpolitikk',
        farge: '#475569',
    },
    { x: 1300, y: 400, tittel: 'Noen ganger', under: 'Med strenge regler', farge: '#b45309' },
];

function Skilt({
    x,
    y,
    tittel,
    under,
    farge,
    vis,
    dempet,
}: {
    x: number;
    y: number;
    tittel: string;
    under: string;
    farge: string;
    vis: boolean;
    dempet: boolean;
}) {
    return (
        <g opacity={dempet ? 0.35 : 1}>
            <rect x={x - 9} y={y} width={18} height={250} fill="#78350f" />
            <rect
                x={x - 230}
                y={y - 150}
                width={460}
                height={150}
                rx={18}
                fill={vis ? farge : '#e2e8f0'}
                stroke="#ffffff"
                strokeWidth={6}
            />
            {vis ? (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <text
                        x={x}
                        y={y - 85}
                        textAnchor="middle"
                        fontSize={40}
                        fontWeight={800}
                        fill="#ffffff"
                        style={FONT}
                    >
                        {tittel}
                    </text>
                    <text
                        x={x}
                        y={y - 35}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={600}
                        fill="#ffffff"
                        style={FONT}
                    >
                        {under}
                    </text>
                </motion.g>
            ) : (
                <text
                    x={x}
                    y={y - 58}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={800}
                    fill="#94a3b8"
                    style={FONT}
                >
                    ?
                </text>
            )}
        </g>
    );
}

function Tre({ beat }: { beat: number }) {
    const figurX = beat >= 3 ? 1050 : 800;
    return (
        <>
            <rect x={0} y={560} width={1600} height={340} fill="#9fbf7a" />
            {/* Tre veier fra krysset. */}
            <path d="M 760 900 L 840 900 L 330 650 L 270 650 Z" fill="#d6c7a1" />
            <path d="M 770 900 L 830 900 L 815 590 L 785 590 Z" fill="#d6c7a1" />
            <path d="M 760 900 L 840 900 L 1330 650 L 1270 650 Z" fill="#d6c7a1" />
            {SKILT.map((s, i) => (
                <Skilt
                    key={s.tittel}
                    {...s}
                    vis={beat >= i + 1}
                    dempet={beat >= 1 && beat !== i + 1}
                />
            ))}
            <motion.g initial={false} animate={{ x: figurX - 800 }} transition={{ duration: 2 }}>
                <Figur x={800} y={880} skala={1.1} farge="#7c3aed" />
            </motion.g>
            <Overskrift
                tekst={
                    [
                        'Kan krig noen gang være rett?',
                        'Svar 1',
                        'Svar 2',
                        'Svar 3: rettferdig krig',
                    ][Math.min(beat, 3)]
                }
            />
        </>
    );
}

function Banner({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 3} y={y} width={6} height={110} fill="#78350f" />
            <rect
                x={x - 60}
                y={y - 60}
                width={120}
                height={70}
                rx={6}
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth={3}
            />
        </g>
    );
}

function Ikkevold({ beat }: { beat: number }) {
    const tog = beat <= 1;
    return (
        <>
            {tog ? (
                <>
                    <rect x={0} y={640} width={1600} height={260} fill="#c9bfae" />
                    {[120, 420, 1180, 1460].map((x, i) => (
                        <rect
                            key={x}
                            x={x - 110}
                            y={320 + (i % 2) * 40}
                            width={220}
                            height={320 - (i % 2) * 40}
                            fill={['#e9d8b8', '#dccaa8'][i % 2]}
                        />
                    ))}
                    {Array.from({ length: 8 }, (_, i) => {
                        const x = 330 + i * 125;
                        const y = 760 + (i % 2) * 30;
                        return (
                            <g key={i}>
                                {i % 3 === 0 && <Banner x={x + 30} y={y - 210} />}
                                <Figur
                                    x={x}
                                    y={y}
                                    skala={1}
                                    farge={
                                        [
                                            '#f1f5f9',
                                            '#b45309',
                                            '#0e7490',
                                            '#f1f5f9',
                                            '#7c3aed',
                                            '#15803d',
                                            '#f1f5f9',
                                            '#be123c',
                                        ][i]
                                    }
                                    hud={
                                        [
                                            '#a8754f',
                                            '#c68e5f',
                                            '#e0b98a',
                                            '#a8754f',
                                            '#f0c9a0',
                                            '#c68e5f',
                                            '#a8754f',
                                            '#e0b98a',
                                        ][i]
                                    }
                                />
                            </g>
                        );
                    })}
                    <Vis vis={beat === 0}>
                        <Kort
                            x={800}
                            y={230}
                            tekst="Gandhi: Indias selvstendighet med ikkevold"
                            str={36}
                            kant="#b45309"
                            tekstFarge="#78350f"
                        />
                    </Vis>
                    <Vis vis={beat === 1}>
                        <Kort
                            x={800}
                            y={210}
                            tekst="Sivil ulydighet: bryte regler med vilje, uten vold"
                            str={34}
                            kant="#0e7490"
                            tekstFarge="#164e63"
                        />
                        <Kort
                            x={800}
                            y={310}
                            tekst="Mange pasifister: nektet verneplikt"
                            str={34}
                            kant="#475569"
                        />
                    </Vis>
                </>
            ) : (
                <>
                    <rect x={0} y={760} width={1600} height={140} fill="#c9bfae" />
                    {/* To trinn: ingen krig, og fred som er mer. */}
                    <rect x={260} y={560} width={540} height={200} fill="#94a3b8" />
                    <rect x={800} y={360} width={540} height={400} fill="#0e7490" />
                    <Tekst x={530} y={680} str={46} farge="#ffffff">
                        Ingen krig
                    </Tekst>
                    <Tekst x={1070} y={480} str={52} farge="#ffffff">
                        Fred
                    </Tekst>
                    <Tekst x={1070} y={540} str={28} farge="#e0f2fe" vekt={600}>
                        mer enn ingen krig
                    </Tekst>
                    <Figur x={530} y={560} skala={0.9} farge="#7c3aed" />
                    <Kort
                        x={800}
                        y={230}
                        tekst="Johan Galtung: fred er mer enn at det ikke er krig"
                        str={32}
                        kant="#0e7490"
                        tekstFarge="#164e63"
                    />
                    <Vis vis={beat >= 3}>
                        {[
                            'M 300 760 L 340 700 L 320 650 L 360 600',
                            'M 720 760 L 690 710 L 720 660',
                        ].map((d) => (
                            <path
                                key={d}
                                d={d}
                                fill="none"
                                stroke="#1e293b"
                                strokeWidth={6}
                                strokeLinejoin="round"
                            />
                        ))}
                        <Kort
                            x={800}
                            y={830}
                            tekst="Strukturell vold: urettferdighet bygd inn i samfunnet"
                            str={30}
                            farge="#1e293b"
                            kant="#1e293b"
                            tekstFarge="#ffffff"
                        />
                    </Vis>
                </>
            )}
            <Overskrift
                tekst={
                    [
                        'Pasifistene: fredelig kamp kan virke',
                        'Pasifistene: sivil ulydighet',
                        'Johan Galtung, fredsforsker',
                        'Johan Galtung: strukturell vold',
                    ][Math.min(beat, 3)]
                }
            />
        </>
    );
}

function Vekt({ x, y }: { x: number; y: number }) {
    return (
        <g
            transform={`translate(${x} ${y})`}
            stroke="#334155"
            strokeWidth={8}
            strokeLinecap="round"
            fill="none"
        >
            <line x1={0} y1={-120} x2={0} y2={60} />
            <line x1={-110} y1={-110} x2={110} y2={-110} />
            <line x1={-60} y1={60} x2={60} y2={60} />
            <line x1={-110} y1={-110} x2={-140} y2={-40} />
            <line x1={-110} y1={-110} x2={-80} y2={-40} />
            <line x1={110} y1={-110} x2={80} y2={-40} />
            <line x1={110} y1={-110} x2={140} y2={-40} />
            <path d="M -150 -40 Q -110 0 -70 -40 Z" fill="#cbd5e1" />
            <path d="M 70 -40 Q 110 0 150 -40 Z" fill="#cbd5e1" />
        </g>
    );
}

function Grense({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-150} y={-60} width={300} height={44} rx={10} fill="#dc2626" />
            {[-100, 0, 100].map((dx) => (
                <rect
                    key={dx}
                    x={dx - 22}
                    y={-60}
                    width={44}
                    height={44}
                    fill="#ffffff"
                    opacity={0.85}
                    transform={`skewX(-30)`}
                />
            ))}
            <rect x={-130} y={-16} width={16} height={90} fill="#475569" />
            <rect x={114} y={-16} width={16} height={90} fill="#475569" />
        </g>
    );
}

function To({ beat }: { beat: number }) {
    return (
        <>
            <Vis vis={beat === 0}>
                {/* Et land med hus og et skjold foran. */}
                {[560, 700, 840].map((x, i) => (
                    <g key={x} transform={`translate(${x} ${560 - (i % 2) * 20})`}>
                        <rect x={-55} y={0} width={110} height={90} fill="#efe2c4" />
                        <path d="M -70 0 L 0 -60 L 70 0 Z" fill="#b45309" />
                    </g>
                ))}
                <path
                    d="M 1060 470 L 1180 510 L 1180 600 Q 1180 680 1060 730 Q 940 680 940 600 L 940 510 Z"
                    fill="#1d4ed8"
                />
                <rect x={0} y={650} width={1600} height={250} fill="#9fbf7a" />
                <Kort
                    x={800}
                    y={260}
                    tekst="Tilhengerne: ikke alltid en fredelig vei"
                    str={38}
                    kant="#b45309"
                    tekstFarge="#78350f"
                />
                <Kort
                    x={800}
                    y={790}
                    tekst="Blir sivile drept, kan det å ikke forsvare seg også være et valg"
                    str={34}
                    kant="#475569"
                />
            </Vis>
            <Vis vis={beat >= 1}>
                <rect
                    x={90}
                    y={170}
                    width={680}
                    height={660}
                    rx={30}
                    fill="#ffffff"
                    opacity={beat === 2 ? 0.5 : 1}
                />
                <Tekst x={430} y={250} str={46} farge="#0f766e">
                    Utilitarismen
                </Tekst>
                <Vekt x={430} y={500} />
                <Tekst x={430} y={680} str={34}>
                    Hva gir minst
                </Tekst>
                <Tekst x={430} y={730} str={34}>
                    lidelse totalt?
                </Tekst>
            </Vis>
            <Vis vis={beat >= 2}>
                <rect x={830} y={170} width={680} height={660} rx={30} fill="#ffffff" />
                <Tekst x={1170} y={250} str={46} farge="#9f1239">
                    Pliktetikken
                </Tekst>
                <Grense x={1170} y={480} />
                <Tekst x={1170} y={660} str={32}>
                    Finnes det ting vi aldri kan
                </Tekst>
                <Tekst x={1170} y={710} str={32}>
                    gjøre mot et annet menneske,
                </Tekst>
                <Tekst x={1170} y={760} str={32}>
                    uansett hva det fører til?
                </Tekst>
            </Vis>
            <Overskrift
                tekst={
                    [
                        'Svaret fra tilhengerne',
                        'To måter å tenke etikk på',
                        'To måter å tenke etikk på',
                    ][Math.min(beat, 2)]
                }
            />
        </>
    );
}

export function RettferdigKrigVeier({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'tre';
    const bakgrunn = { tre: '#dcecf7', ikkevold: '#f3ead8', to: '#e6ebf2' }[modus];
    return (
        <div className="absolute inset-0" style={{ background: bakgrunn }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'tre' && <Tre beat={beat} />}
                {modus === 'ikkevold' && <Ikkevold beat={beat} />}
                {modus === 'to' && <To beat={beat} />}
            </svg>
        </div>
    );
}
