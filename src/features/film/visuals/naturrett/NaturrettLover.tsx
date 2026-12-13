import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Hake, Kort, Kryss, Overskrift, Pil, Tekst, Vis } from './felles';

/**
 * Lovene i to lag: den høyere loven øverst, lovene vi mennesker lager under.
 * «kilde»: hvor loven kommer fra, og at menneskelige lover må passe med den høyere.
 * «test»: Aquinas' test med tre porter, og loven om å drepe naboen som stopper.
 * «king»: Kings to typer lover, segregeringslovene og den som tar straffen.
 * «kritikk»: hva er naturlig, og Benthams «tullprat på stylter».
 */

type Modus = 'kilde' | 'test' | 'king' | 'kritikk';

const GULL = '#b45309';
const GULL_LYS = '#fef3c7';

/** Et lovark: et papir med en tittel. */
function Lovark({
    x,
    y,
    tekst,
    farge = '#ffffff',
    kant = '#94a3b8',
    b = 300,
}: {
    x: number;
    y: number;
    tekst: string[];
    farge?: string;
    kant?: string;
    b?: number;
}) {
    const h = 66 + tekst.length * 50;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={12}
                fill={farge}
                stroke={kant}
                strokeWidth={4}
            />
            {tekst.map((t, i) => (
                <Tekst key={i} x={x} y={y - h / 2 + 62 + i * 50} str={32}>
                    {t}
                </Tekst>
            ))}
        </g>
    );
}

function Kilde({ beat }: { beat: number }) {
    const overskrift = [
        'Naturretten: hvor kommer loven fra?',
        'Naturretten: rettigheter fordi du er menneske',
        'Én moralsk lov for alle, til alle tider',
        'Menneskets lover må passe med den høyere',
    ][Math.min(beat, 3)];
    return (
        <>
            {/* Den høyere loven: et gyllent bånd øverst */}
            <rect
                x={160}
                y={150}
                width={1280}
                height={120}
                rx={30}
                fill={GULL_LYS}
                stroke={GULL}
                strokeWidth={5}
            />
            <Tekst x={800} y={204} str={40} farge={GULL}>
                Den høyere loven
            </Tekst>
            <Tekst x={800} y={250} str={30} farge="#78350f" vekt={600}>
                fra naturen, eller fra Gud
            </Tekst>

            <Vis vis={beat === 0}>
                {/* Parlamentet nede til venstre, dempet: loven kommer ikke derfra */}
                <g opacity={0.45}>
                    <rect x={240} y={520} width={300} height={160} fill="#cbd5e1" />
                    <polygon points="220,520 390,430 560,520" fill="#94a3b8" />
                    {[270, 330, 390, 450, 510].map((x) => (
                        <rect key={x} x={x - 12} y={540} width={24} height={140} fill="#e2e8f0" />
                    ))}
                </g>
                <Kort
                    x={390}
                    y={740}
                    tekst="Ikke fra politikerne"
                    str={32}
                    farge="#ffffff"
                    kant="#94a3b8"
                    tekstFarge="#475569"
                />
                <Kryss x={590} y={460} r={34} />
                <Pil x1={1100} y1={290} x2={1100} y2={500} farge={GULL} tykk={12} />
                <Kort
                    x={1100}
                    y={570}
                    tekst="Loven"
                    str={44}
                    farge={GULL}
                    kant={GULL}
                    tekstFarge="#ffffff"
                />
            </Vis>

            <Vis vis={beat === 1}>
                <Figur x={800} y={720} farge="#b45309" skala={1.6} />
                <Pil x1={800} y1={290} x2={800} y2={470} farge={GULL} tykk={10} />
                <Kort
                    x={520}
                    y={560}
                    tekst="Rettigheter"
                    str={38}
                    farge="#dbeafe"
                    kant="#2563eb"
                    tekstFarge="#1e3a8a"
                />
                <Kort
                    x={1080}
                    y={560}
                    tekst="Plikter"
                    str={38}
                    farge="#dcfce7"
                    kant="#16a34a"
                    tekstFarge="#14532d"
                />
                <Tekst x={800} y={800} str={32} farge="#334155">
                    bare fordi du er et menneske
                </Tekst>
            </Vis>

            <Vis vis={beat === 2}>
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <g key={i}>
                        <Figur
                            x={260 + i * 180}
                            y={720}
                            skala={0.9 + (i % 3) * 0.12}
                            farge={
                                [
                                    '#b45309',
                                    '#0f766e',
                                    '#7c3aed',
                                    '#be123c',
                                    '#1d4ed8',
                                    '#4d7c0f',
                                    '#9a3412',
                                ][i]
                            }
                            hud={
                                [
                                    '#e0b98a',
                                    '#a87452',
                                    '#f0c9a0',
                                    '#c68e5f',
                                    '#e0b98a',
                                    '#8d5b3e',
                                    '#f0c9a0',
                                ][i]
                            }
                        />
                        <line
                            x1={260 + i * 180}
                            y1={280}
                            x2={260 + i * 180}
                            y2={540}
                            stroke={GULL}
                            strokeWidth={5}
                            strokeDasharray="10 12"
                        />
                    </g>
                ))}
                <Tekst x={800} y={810} str={36} farge="#78350f">
                    Gjelder for alle mennesker, til alle tider
                </Tekst>
            </Vis>

            <Vis vis={beat >= 3}>
                <Tekst x={800} y={365} str={38} farge="#0f172a" vekt={800}>
                    Positive lover: lovene vi mennesker lager
                </Tekst>
                <Lovark x={420} y={540} tekst={['Lov A', 'passer']} kant="#16a34a" />
                <Hake x={420} y={680} r={34} />
                <Lovark x={800} y={540} tekst={['Lov B', 'passer']} kant="#16a34a" />
                <Hake x={800} y={680} r={34} />
                <g transform="rotate(8 1180 560)">
                    <Lovark
                        x={1180}
                        y={560}
                        tekst={['Lov C', 'passer ikke']}
                        farge="#fee2e2"
                        kant="#dc2626"
                    />
                </g>
                <Kryss x={1180} y={710} r={30} />
                <Kort
                    x={800}
                    y={810}
                    tekst="Bare gyldige hvis de stemmer med den høyere loven"
                    str={32}
                    farge="#ffffff"
                    kant={GULL}
                    tekstFarge="#78350f"
                />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

const PORTER = ['Fornuftig?', 'Tjener fellesskapet?', 'Rettferdig?'];

function Test({ beat }: { beat: number }) {
    const overskrift = [
        'Aquinas: vi er skapt for å leve sammen',
        'Aquinas: tre krav til en lov',
        'Tenkt lov: Du kan drepe naboen din',
        'Aquinas: ingen ekte lov',
    ][Math.min(beat, 3)];
    const arkX = beat >= 3 ? 1400 : beat === 2 ? 210 : -300;
    return (
        <>
            <Vis vis={beat === 0}>
                <Figur x={520} y={640} farge="#0f766e" hud="#a87452" skala={1.4} />
                <Figur x={1080} y={640} farge="#b45309" skala={1.4} />
                <line
                    x1={590}
                    y1={480}
                    x2={1010}
                    y2={480}
                    stroke="#16a34a"
                    strokeWidth={14}
                    strokeLinecap="round"
                />
                <Kort
                    x={800}
                    y={420}
                    tekst="Ærlighet"
                    str={38}
                    farge="#dcfce7"
                    kant="#16a34a"
                    tekstFarge="#14532d"
                />
                <line
                    x1={590}
                    y1={600}
                    x2={760}
                    y2={600}
                    stroke="#dc2626"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                <line
                    x1={840}
                    y1={600}
                    x2={1010}
                    y2={600}
                    stroke="#dc2626"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
                <Kort
                    x={800}
                    y={690}
                    tekst="Løgn ødelegger fellesskapet"
                    str={32}
                    farge="#fee2e2"
                    kant="#dc2626"
                    tekstFarge="#7f1d1d"
                />
            </Vis>

            <Vis vis={beat >= 1}>
                {PORTER.map((p, i) => {
                    const x = 560 + i * 300;
                    const stopp = beat >= 3;
                    return (
                        <g key={p}>
                            <rect
                                x={x - 26}
                                y={340}
                                width={52}
                                height={330}
                                fill={stopp ? '#fecaca' : '#e2e8f0'}
                                stroke="#64748b"
                                strokeWidth={3}
                            />
                            <rect x={x + 26} y={340} width={22} height={330} fill="#cbd5e1" />
                            <Kort
                                x={x}
                                y={i % 2 ? 740 : 280}
                                tekst={p}
                                str={30}
                                farge="#ffffff"
                                kant="#64748b"
                            />
                            {stopp && <Kryss x={x} y={505} r={34} />}
                        </g>
                    );
                })}
            </Vis>

            <motion.g
                initial={false}
                animate={{ x: arkX }}
                transition={{ duration: 1.2, ease: 'easeInOut' }}
            >
                {beat >= 2 && (
                    <g opacity={beat >= 3 ? 0.55 : 1}>
                        <Lovark
                            x={0}
                            y={505}
                            tekst={['Du kan drepe', 'naboen din']}
                            b={270}
                            farge="#fff7ed"
                            kant="#ea580c"
                        />
                    </g>
                )}
            </motion.g>
            <Vis vis={beat >= 3}>
                <Kort
                    x={800}
                    y={840}
                    tekst="Aquinas: en forvrengning uten rett til å bestemme"
                    str={30}
                    farge="#7f1d1d"
                    kant="#7f1d1d"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

function King({ beat }: { beat: number }) {
    const overskrift = [
        'King: to typer lover',
        'King: urettferdig lov, med Aquinas’ ord',
        'King: segregeringslovene er urettferdige',
        'King: bryt en urettferdig lov åpent, ta straffen',
        'Lovlig, men likevel urett',
    ][Math.min(beat, 4)];
    return (
        <>
            {beat <= 2 && (
                <>
                    <rect
                        x={160}
                        y={150}
                        width={1280}
                        height={100}
                        rx={28}
                        fill={GULL_LYS}
                        stroke={GULL}
                        strokeWidth={5}
                    />
                    <Tekst x={800} y={214} str={36} farge={GULL}>
                        Den moralske loven, eller Guds lov
                    </Tekst>
                    {/* Rettferdig lov: står rett under og passer */}
                    <Pil x1={460} y1={270} x2={460} y2={380} farge="#16a34a" tykk={10} />
                    <Lovark
                        x={460}
                        y={500}
                        tekst={['Rettferdig lov', 'stemmer med den']}
                        kant="#16a34a"
                        b={360}
                    />
                    <Hake x={460} y={640} r={36} />
                    <Vis vis={beat >= 1}>
                        <g transform="rotate(-4 1140 520)">
                            <Lovark
                                x={1140}
                                y={520}
                                tekst={
                                    beat >= 2
                                        ? ['Segregeringslovene', 'svarte og hvite atskilt']
                                        : ['Urettferdig lov', 'passer ikke']
                                }
                                farge="#fee2e2"
                                kant="#dc2626"
                                b={400}
                            />
                        </g>
                        <Kryss x={1140} y={680} r={36} />
                        <Kort
                            x={1140}
                            y={780}
                            tekst={
                                beat >= 2
                                    ? 'King: gjør mennesker mindre verdt'
                                    : 'Ordene: Thomas Aquinas'
                            }
                            str={30}
                            farge="#ffffff"
                            kant="#dc2626"
                            tekstFarge="#7f1d1d"
                        />
                    </Vis>
                </>
            )}
            <Vis vis={beat === 3}>
                {/* Den som bryter loven åpent, og går i fengsel */}
                <g transform="rotate(-6 500 520)">
                    <Lovark
                        x={500}
                        y={520}
                        tekst={['Urettferdig lov']}
                        farge="#fee2e2"
                        kant="#dc2626"
                        b={340}
                    />
                </g>
                <Kryss x={500} y={410} r={30} />
                <Pil x1={690} y1={540} x2={880} y2={540} farge="#334155" tykk={10} />
                <rect
                    x={930}
                    y={320}
                    width={420}
                    height={420}
                    rx={16}
                    fill="#e2e8f0"
                    stroke="#475569"
                    strokeWidth={6}
                />
                <Figur x={1140} y={720} farge="#334155" hud="#8d5b3e" skala={1.6} />
                {[980, 1050, 1120, 1190, 1260, 1300].map((x) => (
                    <rect key={x} x={x} y={320} width={14} height={420} fill="#475569" />
                ))}
                <Kort x={500} y={720} tekst="Åpent" str={34} farge="#ffffff" kant="#475569" />
                <Kort
                    x={1140}
                    y={810}
                    tekst="Tar straffen"
                    str={34}
                    farge="#ffffff"
                    kant="#475569"
                />
            </Vis>
            <Vis vis={beat >= 4}>
                <rect
                    x={260}
                    y={260}
                    width={480}
                    height={420}
                    rx={30}
                    fill="#dcfce7"
                    stroke="#16a34a"
                    strokeWidth={6}
                />
                <Tekst x={500} y={430} str={80} farge="#14532d">
                    Lovlig
                </Tekst>
                <Tekst x={500} y={520} str={32} farge="#14532d" vekt={600}>
                    det loven sier
                </Tekst>
                <rect
                    x={860}
                    y={260}
                    width={480}
                    height={420}
                    rx={30}
                    fill="#fee2e2"
                    stroke="#dc2626"
                    strokeWidth={6}
                />
                <Tekst x={1100} y={430} str={80} farge="#7f1d1d">
                    Urett
                </Tekst>
                <Tekst x={1100} y={520} str={32} farge="#7f1d1d" vekt={600}>
                    det moralen sier
                </Tekst>
                <Kort
                    x={800}
                    y={770}
                    tekst="Slaveri var en gang lovlig"
                    str={36}
                    farge="#ffffff"
                    kant="#475569"
                />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

/** En boks på stylter som vakler, eller som står på et fundament. */
function Stylter({ beat }: { beat: number }) {
    const fundament = beat >= 4;
    return (
        <g>
            {!fundament && (
                <motion.g
                    animate={{ rotate: [-2, 2, -2] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '1060px 820px', transformBox: 'view-box' }}
                >
                    <line x1={980} y1={420} x2={960} y2={820} stroke="#78350f" strokeWidth={12} />
                    <line x1={1140} y1={420} x2={1160} y2={820} stroke="#78350f" strokeWidth={12} />
                    <rect
                        x={890}
                        y={290}
                        width={340}
                        height={130}
                        rx={18}
                        fill={GULL_LYS}
                        stroke={GULL}
                        strokeWidth={5}
                    />
                    <Tekst x={1060} y={345} str={32} farge="#78350f">
                        Naturlige
                    </Tekst>
                    <Tekst x={1060} y={392} str={32} farge="#78350f">
                        rettigheter
                    </Tekst>
                </motion.g>
            )}
            {fundament && (
                <g>
                    <rect
                        x={850}
                        y={690}
                        width={420}
                        height={130}
                        rx={10}
                        fill="#cbd5e1"
                        stroke="#475569"
                        strokeWidth={5}
                    />
                    <Tekst x={1060} y={745} str={30} farge="#1e293b">
                        Lover og staten
                    </Tekst>
                    <Tekst x={1060} y={790} str={26} farge="#334155" vekt={600}>
                        lager rettighetene
                    </Tekst>
                    <rect
                        x={890}
                        y={540}
                        width={340}
                        height={140}
                        rx={18}
                        fill="#e0e7ff"
                        stroke="#4338ca"
                        strokeWidth={5}
                    />
                    <Tekst x={1060} y={622} str={34} farge="#312e81">
                        Rettigheter
                    </Tekst>
                </g>
            )}
        </g>
    );
}

function Kritikk({ beat }: { beat: number }) {
    const overskrift = [
        'Kritikerne: hva er egentlig naturlig?',
        'Forskere om Aquinas: først godt, så naturlig',
        'Vi legger egne meninger i ordet',
        'Bentham: tullprat på stylter',
        'Bentham: rettigheter lages av lover',
    ][Math.min(beat, 4)];
    return (
        <>
            {beat <= 2 && (
                <>
                    <rect
                        x={560}
                        y={330}
                        width={480}
                        height={150}
                        rx={30}
                        fill="#ffffff"
                        stroke="#334155"
                        strokeWidth={5}
                    />
                    <Tekst x={800} y={430} str={72} farge="#0f172a">
                        NATURLIG?
                    </Tekst>
                </>
            )}
            <Vis vis={beat === 0}>
                <Figur x={300} y={800} farge="#be123c" />
                <Figur x={800} y={800} farge="#1d4ed8" />
                <Figur x={1300} y={800} farge="#4d7c0f" />
                <Pil x1={330} y1={640} x2={560} y2={470} farge="#be123c" tykk={8} />
                <Pil x1={800} y1={640} x2={800} y2={500} farge="#1d4ed8" tykk={8} />
                <Pil x1={1270} y1={640} x2={1040} y2={470} farge="#4d7c0f" tykk={8} />
                <Kort
                    x={800}
                    y={240}
                    tekst="Vanskelig å bli enige"
                    str={34}
                    farge="#ffffff"
                    kant="#94a3b8"
                />
            </Vis>
            <Vis vis={beat === 1}>
                <Kort
                    x={800}
                    y={230}
                    tekst="Aquinas: sex utenfor ekteskapet er galt"
                    str={32}
                    farge="#fff7ed"
                    kant="#ea580c"
                    tekstFarge="#7c2d12"
                />
                <Kort
                    x={460}
                    y={640}
                    tekst="1. Godt og fornuftig"
                    str={36}
                    farge="#dcfce7"
                    kant="#16a34a"
                    tekstFarge="#14532d"
                />
                <Pil x1={730} y1={640} x2={900} y2={640} farge="#334155" tykk={10} />
                <Kort
                    x={1150}
                    y={640}
                    tekst="2. Kalt naturlig"
                    str={36}
                    farge="#ffffff"
                    kant="#334155"
                />
                <Tekst x={800} y={785} str={34} farge="#1e293b" vekt={700}>
                    Forskere som har lest ham grundig
                </Tekst>
            </Vis>
            <Vis vis={beat === 2}>
                <Figur x={680} y={800} farge="#7c3aed" />
                <Figur x={920} y={800} farge="#0f766e" hud="#a87452" />
                <path
                    d="M 800 600 C 760 560 720 600 800 650 C 880 600 840 560 800 600 Z"
                    fill="#e11d48"
                />
                <Kort
                    x={800}
                    y={230}
                    tekst="I dag sier mange: naturlig for noen å elske en av samme kjønn"
                    str={28}
                    farge="#ffffff"
                    kant="#e11d48"
                    tekstFarge="#881337"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                <Figur x={420} y={800} farge="#1e293b" skala={1.5} />
                <Kort
                    x={420}
                    y={430}
                    tekst="Jeremy Bentham"
                    str={34}
                    farge="#ffffff"
                    kant="#334155"
                />
                <Tekst x={420} y={495} str={32} farge="#1e293b" vekt={700}>
                    filosof
                </Tekst>
                <Stylter beat={beat} />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

export function NaturrettLover({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'kilde';
    return (
        <Flate>
            {modus === 'kilde' && <Kilde beat={beat} />}
            {modus === 'test' && <Test beat={beat} />}
            {modus === 'king' && <King beat={beat} />}
            {modus === 'kritikk' && <Kritikk beat={beat} />}
        </Flate>
    );
}
