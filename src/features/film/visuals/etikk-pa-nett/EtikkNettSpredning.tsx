import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { Figur, Flate, Hake, Kort, Kryss, Mobil, Overskrift, Pil, Vis } from './felles';
import { FONT, MOTTAKER } from './verktoy';

/**
 * Ord som sprer seg. «plakat»: journalistenes Vær varsom-plakaten og den siste setningen, så
 * mobilen som når hundrevis. «kjede»: hvordan tenåringene reagerte, og én frekk melding som blir
 * til mange. «redaktor»: avisen har regler og en klagenemnd, gruppechatten har ingen.
 */

type Modus = 'plakat' | 'kjede' | 'redaktor';

/** Frøet tilfeldighet, så prikkene ligger likt hver gang. */
function frø(i: number) {
    const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

/** Hundrevis av mottakere: en tett, utellbar sky av prikker i en ellipse. */
const MOTTAKERE = Array.from({ length: 320 }, (_, i) => {
    const r = Math.sqrt(frø(i)) * 0.95;
    const v = frø(i + 999) * Math.PI * 2;
    return { x: Math.cos(v) * r, y: Math.sin(v) * r, d: frø(i + 77) * 1.2 };
});

function Sky({
    cx,
    cy,
    rx,
    ry,
    farge = '#0d9488',
    dempet = false,
}: {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    farge?: string;
    dempet?: boolean;
}) {
    return (
        <g opacity={dempet ? 0.35 : 1}>
            {MOTTAKERE.map((m, i) => (
                <motion.circle
                    key={i}
                    cx={cx + m.x * rx}
                    cy={cy + m.y * ry}
                    r={7}
                    fill={farge}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.85 }}
                    transition={{ delay: 0.3 + m.d, duration: 0.3 }}
                />
            ))}
        </g>
    );
}

/** En avis, sentrert i (x, y). */
function Avis({ x, y, skala = 1 }: { x: number; y: number; skala?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <rect
                x={-150}
                y={-190}
                width={300}
                height={380}
                rx={8}
                fill="#f8fafc"
                stroke="#94a3b8"
                strokeWidth={4}
            />
            <rect x={-120} y={-160} width={240} height={36} rx={4} fill="#0f172a" />
            <rect x={-120} y={-104} width={110} height={90} fill="#cbd5e1" />
            {[0, 1, 2, 3].map((i) => (
                <rect
                    key={i}
                    x={4}
                    y={-104 + i * 24}
                    width={116}
                    height={10}
                    rx={4}
                    fill="#94a3b8"
                />
            ))}
            {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect
                    key={i}
                    x={-120}
                    y={10 + i * 26}
                    width={i % 3 === 2 ? 160 : 240}
                    height={10}
                    rx={4}
                    fill="#94a3b8"
                />
            ))}
        </g>
    );
}

/** Plakaten med regler, sentrert i (x, y). Den siste linja kan lyse gult. */
function Plakat({
    x,
    y,
    skala = 1,
    uthev = false,
    punkter = false,
}: {
    x: number;
    y: number;
    skala?: number;
    uthev?: boolean;
    punkter?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <rect
                x={-190}
                y={-280}
                width={380}
                height={560}
                rx={14}
                fill="#fffbeb"
                stroke="#b45309"
                strokeWidth={5}
            />
            <text
                x={0}
                y={-222}
                textAnchor="middle"
                fontSize={34}
                fontWeight={800}
                fill="#78350f"
                style={FONT}
            >
                Vær varsom
            </text>
            {punkter
                ? Array.from({ length: 42 }, (_, i) => (
                      <motion.rect
                          key={i}
                          x={-150 + (i % 6) * 52}
                          y={-180 + Math.floor(i / 6) * 58}
                          width={40}
                          height={40}
                          rx={8}
                          fill="#d97706"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 + i * 0.04 }}
                      />
                  ))
                : Array.from({ length: 11 }, (_, i) => (
                      <rect
                          key={i}
                          x={-150}
                          y={-180 + i * 34}
                          width={i % 4 === 3 ? 200 : 300}
                          height={12}
                          rx={5}
                          fill="#d6c7a1"
                      />
                  ))}
            {!punkter && (
                <rect
                    x={-160}
                    y={210}
                    width={320}
                    height={34}
                    rx={8}
                    fill={uthev ? '#facc15' : '#d6c7a1'}
                />
            )}
        </g>
    );
}

function Plakatscene({ beat }: { beat: number }) {
    const titler = [
        'Journalistenes egen regel',
        'Vær varsom-plakaten',
        'Den siste setningen',
        'Nå har nesten alle en mobil',
        'Gjelder setningen oss alle?',
    ];
    return (
        <>
            <Vis vis={beat === 0}>
                <Avis x={480} y={500} />
                <Kort x={480} y={770} tekst="Norske journalister" str={38} />
                <text
                    x={1080}
                    y={500}
                    textAnchor="middle"
                    fontSize={170}
                    fontWeight={900}
                    fill="#b45309"
                    style={FONT}
                >
                    90 år
                </text>
                <text
                    x={1080}
                    y={580}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={700}
                    fill="#475569"
                    style={FONT}
                >
                    med en egen regel
                </text>
            </Vis>
            <Vis vis={beat === 1}>
                <Plakat x={800} y={500} />
                <Kort x={330} y={480} tekst="Journalistenes regler" str={36} />
                <Pil x1={1220} y1={660} x2={980} y2={710} farge="#b45309" />
                <Kort
                    x={1310}
                    y={600}
                    tekst="Siste setning:"
                    str={34}
                    farge="#fef3c7"
                    kant="#d97706"
                    tekstFarge="#78350f"
                />
                <Kort
                    x={1310}
                    y={780}
                    tekst="uendret siden 1936"
                    str={34}
                    farge="#fef3c7"
                    kant="#d97706"
                    tekstFarge="#78350f"
                />
            </Vis>
            <Vis vis={beat === 2}>
                <Plakat x={280} y={520} skala={0.62} uthev />
                <Pil x1={420} y1={660} x2={560} y2={560} farge="#b45309" />
                {['«Ord og bilder', 'er mektige våpen.', 'Misbruk dem ikke!»'].map((l, i) => (
                    <motion.text
                        key={l}
                        x={1040}
                        y={380 + i * 130}
                        textAnchor="middle"
                        fontSize={82}
                        fontWeight={900}
                        fill={i === 2 ? '#b91c1c' : '#0f172a'}
                        style={FONT}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.5, duration: 0.5 }}
                    >
                        {l}
                    </motion.text>
                ))}
            </Vis>
            <Vis vis={beat >= 3}>
                <Sky cx={1120} cy={500} rx={380} ry={250} dempet={beat >= 4} />
                {[-0.6, -0.2, 0.2, 0.6].map((v) => (
                    <motion.line
                        key={v}
                        x1={470}
                        y1={500}
                        x2={470 + Math.cos(v) * 330}
                        y2={500 + Math.sin(v) * 330}
                        stroke="#0d9488"
                        strokeWidth={6}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8 }}
                        opacity={beat >= 4 ? 0.35 : 0.7}
                    />
                ))}
                <Mobil x={350} y={500} skala={1.25}>
                    <rect x={-66} y={-120} width={132} height={110} rx={8} fill="#cbd5e1" />
                    <rect x={-66} y={6} width={132} height={12} rx={5} fill="#94a3b8" />
                    <rect x={-66} y={30} width={96} height={12} rx={5} fill="#94a3b8" />
                    <rect x={-66} y={80} width={132} height={40} rx={20} fill="#0d9488" />
                    <text
                        x={0}
                        y={108}
                        textAnchor="middle"
                        fontSize={24}
                        fontWeight={800}
                        fill="#ffffff"
                        style={FONT}
                    >
                        Del
                    </text>
                </Mobil>
                {beat === 3 && <Kort x={1120} y={830} tekst="Hundrevis på et øyeblikk" str={38} />}
            </Vis>
            <Vis vis={beat >= 4}>
                <Kort
                    x={1120}
                    y={430}
                    tekst="«Ord og bilder er mektige våpen.»"
                    str={44}
                    farge="#fffbeb"
                    kant="#d97706"
                />
                <Kort
                    x={1120}
                    y={570}
                    tekst="Kanskje for oss alle?"
                    str={44}
                    farge="#0f172a"
                    kant="#0f172a"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
        </>
    );
}

/** En snakkeboble, sentrert i (x, y). Rød boble er en frekk melding. */
function Boble({
    x,
    y,
    farge = '#dc2626',
    skala = 1,
    retning = 1,
}: {
    x: number;
    y: number;
    farge?: string;
    skala?: number;
    retning?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala * retning} ${skala})`}>
            <rect x={-60} y={-38} width={120} height={70} rx={22} fill={farge} />
            <path d="M -30 30 L -44 54 L -10 30 Z" fill={farge} />
            {[-28, 0, 28].map((d) => (
                <circle key={d} cx={d} cy={-3} r={8} fill="#ffffff" />
            ))}
        </g>
    );
}

/** Kjeden: én rød boble til venstre, så stadig flere mot høyre. Ikke tellbar. */
const KJEDE = Array.from({ length: 34 }, (_, i) => {
    const rad = i === 0 ? 0 : i < 4 ? 1 : i < 12 ? 2 : 3;
    const iRad = i === 0 ? 0 : i < 4 ? i - 1 : i < 12 ? i - 4 : i - 12;
    const antall = [1, 3, 8, 22][rad];
    const x = 330 + rad * 340 + (frø(i + 5) - 0.5) * 70;
    const y = antall === 1 ? 520 : 240 + (iRad + 0.5) * (560 / antall) + (frø(i + 9) - 0.5) * 20;
    return { x, y, rad, skala: [1, 0.85, 0.6, 0.4][rad] };
});

function Kjedescene({ beat }: { beat: number }) {
    const titler = [
        'Hvordan reagerte de?',
        'Hvordan reagerte de?',
        'Hva gjorde de?',
        'Noen svarte stygt tilbake',
        'Én frekk melding blir til mange',
    ];
    const x0 = 560;
    const skala = 9;
    return (
        <>
            <Vis vis={beat === 0}>
                <Figur x={460} y={760} farge="#64748b" skala={2.4} />
                <text x={340} y={360} fontSize={90} fontWeight={900} fill="#94a3b8" style={FONT}>
                    ?
                </text>
                <Kort x={1100} y={420} tekst="Over halvparten:" str={46} />
                <Kort
                    x={1100}
                    y={560}
                    tekst="brydde seg ikke"
                    str={46}
                    farge="#e2e8f0"
                    kant="#94a3b8"
                />
            </Vis>
            <Vis vis={beat === 1}>
                {[
                    { etikett: 'Ble lei seg', verdi: 21, y: 300, farge: '#2563eb' },
                    { etikett: 'Ble sinte', verdi: 16, y: 450, farge: '#dc2626' },
                ].map((r) => (
                    <g key={r.etikett}>
                        <text
                            x={x0 - 30}
                            y={r.y + 16}
                            textAnchor="end"
                            fontSize={44}
                            fontWeight={800}
                            fill="#0f172a"
                            style={FONT}
                        >
                            {r.etikett}
                        </text>
                        <rect
                            x={x0}
                            y={r.y - 40}
                            width={100 * skala}
                            height={80}
                            rx={12}
                            fill="#e2e8f0"
                        />
                        <motion.rect
                            x={x0}
                            y={r.y - 40}
                            height={80}
                            rx={12}
                            fill={r.farge}
                            initial={{ width: 0 }}
                            animate={{ width: r.verdi * skala }}
                            transition={{ duration: 1 }}
                        />
                        <text
                            x={x0 + r.verdi * skala + 24}
                            y={r.y + 16}
                            fontSize={48}
                            fontWeight={900}
                            fill={r.farge}
                            style={FONT}
                        >
                            {r.verdi} %
                        </text>
                    </g>
                ))}
                <text x={x0} y={560} fontSize={30} fontWeight={700} fill="#475569" style={FONT}>
                    0 %
                </text>
                <text
                    x={x0 + 100 * skala}
                    y={560}
                    textAnchor="end"
                    fontSize={30}
                    fontWeight={700}
                    fill="#475569"
                    style={FONT}
                >
                    100 %
                </text>
                <Kort
                    x={800}
                    y={720}
                    tekst="Dobbelt så mange jenter som gutter ble lei seg"
                    str={36}
                    farge="#dbeafe"
                    kant="#2563eb"
                    tekstFarge="#1e3a8a"
                />
            </Vis>
            <Vis vis={beat === 2}>
                <Figur x={520} y={760} farge="#64748b" skala={2.4} />
                <Mobil x={830} y={700} skala={0.55} skjerm="#1e293b" />
                <Kort x={1180} y={420} tekst="Flest:" str={46} />
                <Kort
                    x={1180}
                    y={560}
                    tekst="gjorde ingenting"
                    str={46}
                    farge="#e2e8f0"
                    kant="#94a3b8"
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Figur x={380} y={760} farge="#64748b" skala={2.2} />
                <Figur x={1220} y={760} farge={MOTTAKER} skala={2.2} humor="sint" />
                <motion.g initial={{ x: 0 }} animate={{ x: 340 }} transition={{ duration: 1.4 }}>
                    <Boble x={470} y={330} />
                </motion.g>
                <motion.g
                    initial={{ x: 0, opacity: 0 }}
                    animate={{ x: -340, opacity: 1 }}
                    transition={{ delay: 1.6, duration: 1.4 }}
                >
                    <Boble x={1130} y={480} retning={-1} />
                </motion.g>
                <Kort
                    x={1220}
                    y={840}
                    tekst="Svarer stygt tilbake"
                    str={34}
                    farge="#fee2e2"
                    kant="#dc2626"
                    tekstFarge="#7f1d1d"
                />
            </Vis>
            <Vis vis={beat >= 4}>
                {KJEDE.map((k, i) => {
                    const forelder =
                        k.rad === 0
                            ? null
                            : KJEDE.find(
                                  (p) =>
                                      p.rad === k.rad - 1 &&
                                      Math.abs(p.y - k.y) ===
                                          Math.min(
                                              ...KJEDE.filter((q) => q.rad === k.rad - 1).map((q) =>
                                                  Math.abs(q.y - k.y)
                                              )
                                          )
                              );
                    return (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: k.rad * 0.7 + frø(i) * 0.3 }}
                        >
                            {forelder && (
                                <line
                                    x1={forelder.x + 40}
                                    y1={forelder.y}
                                    x2={k.x - 30}
                                    y2={k.y}
                                    stroke="#fca5a5"
                                    strokeWidth={4}
                                />
                            )}
                            <Boble x={k.x} y={k.y} skala={k.skala} />
                        </motion.g>
                    );
                })}
                <Kort
                    x={330}
                    y={700}
                    tekst="Én melding"
                    str={36}
                    farge="#fee2e2"
                    kant="#dc2626"
                    tekstFarge="#7f1d1d"
                />
            </Vis>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
        </>
    );
}

function Redaktorscene({ beat }: { beat: number }) {
    const titler = [
        'Journalistenes regler',
        'Avisen kan få klage',
        'Gruppechatten: ingen slike regler',
        'Like mye makt som en liten avis',
        'Tenk som en redaktør',
    ];
    return (
        <>
            <Vis vis={beat === 0}>
                <Plakat x={560} y={510} skala={0.95} punkter />
                <text
                    x={1130}
                    y={500}
                    textAnchor="middle"
                    fontSize={170}
                    fontWeight={900}
                    fill="#b45309"
                    style={FONT}
                >
                    42
                </text>
                <text
                    x={1130}
                    y={580}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={700}
                    fill="#475569"
                    style={FONT}
                >
                    punkter i dag
                </text>
            </Vis>
            <Vis vis={beat === 1}>
                <Figur x={260} y={700} farge="#64748b" skala={1.6} humor="lei" />
                <Kort x={260} y={790} tekst="Den som blir rammet" str={30} />
                <Pil x1={380} y1={560} x2={560} y2={440} farge="#475569" />
                <g>
                    <rect x={570} y={330} width={460} height={150} rx={20} fill="#1e3a8a" />
                    <text
                        x={800}
                        y={395}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={800}
                        fill="#ffffff"
                        style={FONT}
                    >
                        Pressens Faglige
                    </text>
                    <text
                        x={800}
                        y={442}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={800}
                        fill="#ffffff"
                        style={FONT}
                    >
                        Utvalg
                    </text>
                </g>
                <Avis x={1320} y={470} skala={0.8} />
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.6 }}
                >
                    <Pil x1={1040} y1={405} x2={1180} y2={405} farge="#1e3a8a" />
                    <Kort
                        x={800}
                        y={620}
                        tekst="Brudd på god presseskikk?"
                        str={32}
                        farge="#dbeafe"
                        kant="#1e3a8a"
                        tekstFarge="#1e3a8a"
                    />
                    <Kort
                        x={800}
                        y={740}
                        tekst="Avisen må publisere kritikken"
                        str={32}
                        farge="#dbeafe"
                        kant="#1e3a8a"
                        tekstFarge="#1e3a8a"
                    />
                </motion.g>
            </Vis>
            <Vis vis={beat >= 2}>
                <Mobil x={beat >= 3 ? 480 : 1000} y={500} skala={1.3}>
                    <rect x={-80} y={-140} width={160} height={44} rx={10} fill="#0d9488" />
                    <text
                        x={0}
                        y={-110}
                        textAnchor="middle"
                        fontSize={22}
                        fontWeight={800}
                        fill="#ffffff"
                        style={FONT}
                    >
                        Gruppechat
                    </text>
                    <rect x={-66} y={-80} width={100} height={34} rx={14} fill="#e2e8f0" />
                    <rect x={-34} y={-34} width={100} height={34} rx={14} fill="#99f6e4" />
                    <rect x={-66} y={12} width={120} height={34} rx={14} fill="#e2e8f0" />
                    <rect x={-66} y={84} width={132} height={40} rx={20} fill="#0d9488" />
                    <text
                        x={0}
                        y={112}
                        textAnchor="middle"
                        fontSize={22}
                        fontWeight={800}
                        fill="#ffffff"
                        style={FONT}
                    >
                        Send
                    </text>
                </Mobil>
            </Vis>
            <Vis vis={beat === 2}>
                <Plakat x={420} y={510} skala={0.6} punkter />
                <Kryss x={600} y={300} r={34} />
                <Kort x={1000} y={790} tekst="Ingen plakat, ingen klagenemnd" str={34} />
            </Vis>
            <Vis vis={beat >= 3}>
                <Sky cx={1150} cy={470} rx={350} ry={230} dempet={beat >= 4} />
                {beat === 3 && (
                    <>
                        <Kort x={1150} y={800} tekst="Kan bli liggende for alltid" str={36} />
                        <Avis x={170} y={500} skala={0.6} />
                        <text
                            x={310}
                            y={525}
                            textAnchor="middle"
                            fontSize={80}
                            fontWeight={900}
                            fill="#475569"
                            style={FONT}
                        >
                            =
                        </text>
                    </>
                )}
            </Vis>
            <Vis vis={beat >= 4}>
                <g>
                    <rect
                        x={810}
                        y={360}
                        width={680}
                        height={240}
                        rx={26}
                        fill="#ffffff"
                        stroke="#0d9488"
                        strokeWidth={6}
                    />
                    <text
                        x={1150}
                        y={450}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill="#0f172a"
                        style={FONT}
                    >
                        Redaktøren bestemmer
                    </text>
                    <text
                        x={1150}
                        y={520}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill="#0f172a"
                        style={FONT}
                    >
                        hva som publiseres
                    </text>
                </g>
                <Hake x={700} y={330} r={40} />
            </Vis>
            <Overskrift tekst={titler[Math.min(beat, titler.length - 1)]} />
        </>
    );
}

export function EtikkNettSpredning({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus;
    return (
        <>
            <Flate bakgrunn={modus === 'kjede' ? '#f1f5f9' : '#eef2f7'}>
                {modus === 'plakat' && <Plakatscene beat={beat} />}
                {modus === 'kjede' && <Kjedescene beat={beat} />}
                {modus === 'redaktor' && <Redaktorscene beat={beat} />}
            </Flate>
            {modus === 'plakat' && (
                <Oversiktskart
                    utsnitt={[
                        [4, 57.8],
                        [31, 71.3],
                    ]}
                    omrade={[
                        [-12, 50],
                        [40, 72],
                    ]}
                    plassering="nede-hoyre"
                    synlig={beat === 0}
                    etikett="Norge"
                />
            )}
        </>
    );
}
