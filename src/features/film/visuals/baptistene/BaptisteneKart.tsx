import { useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Kartene i baptistfilmen.
 * «zurich»: reformasjonen og gjendøperne, Zürich 1525-1527. Bare kart og årstall, ingen
 * henrettelse i bildet (guiden §4).
 * «amsterdam»: engelskmennene som flyktet til Amsterdam, Smyth 1609 og Helwys tilbake til
 * England i 1612.
 * «norge»: dissenterloven, Skien 1856 og Porsgrunn 1860 med ni medlemmer.
 * «verden»: innvandrere fra Asia og Afrika, misjon i Kongo og Myanmar, og baptistene i USA.
 */

type Modus = 'zurich' | 'amsterdam' | 'norge' | 'verden';
type LL = [number, number];

const B = 1600;
const H = 900;

/** Det fine kartet bare der kartet zoomer inn. */
const RAMME: Record<Modus, Utsnitt | undefined> = {
    zurich: undefined,
    amsterdam: [
        [-7, 49.5],
        [10, 56],
    ],
    norge: [
        [6.4, 58.3],
        [12.8, 60.5],
    ],
    verden: undefined,
};

const UTSNITT: Record<Exclude<Modus, 'verden'>, Utsnitt> = {
    zurich: [
        [-3, 42.5],
        [22, 55.5],
    ],
    amsterdam: [
        [-5.5, 50.2],
        [9.5, 55.6],
    ],
    norge: [
        [6.8, 58.55],
        [12.4, 60.25],
    ],
};

const ZURICH: LL = [8.54, 47.37];
const ENGLAND: LL = [-1.4, 52.6];
const AMSTERDAM: LL = [4.9, 52.37];
const SKIEN: LL = [9.61, 59.21];
const PORSGRUNN: LL = [9.66, 59.14];
const NORGE_V: LL = [10, 61];
const ASIA: LL = [80, 32];
const AFRIKA: LL = [18, 8];
const KONGO: LL = [23.5, -3];
const MYANMAR: LL = [96, 21];
const USA: LL = [-98, 39];

const TEKST: Record<Modus, string[]> = {
    zurich: ['Reformasjonen, 1500-tallet', 'Gjendøperne', 'Zürich, 1525', '1526 og 1527'],
    amsterdam: [
        'Baptistene selv: starten var 1609',
        'Engelskmenn flykter',
        'Amsterdam',
        'Amsterdam, 1609',
        '1612: tilbake til England',
        'Thomas Helwys',
    ],
    norge: [
        'Norge: lenge én kirke for alle',
        '1845: dissenterloven',
        'Skien, 1856',
        '1857: Rymker ansatt som evangelist',
        'Porsgrunn, 22. april 1860',
        '1879: Det norske Baptistsamfunn',
    ],
    verden: [
        'Innvandrere fra Asia og Afrika',
        'Norske baptister: misjon',
        'Over 60 millioner baptister i verden',
        'Baptister i USA',
        'Baptister i USA',
        'Baptist World Alliance',
    ],
};

function Navn({
    x,
    y,
    tekst,
    farge = FARGE.tekst,
    anker = 'middle',
    str = 34,
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    str?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={900}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={7}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/** Et sted: prikk som pulserer, og navnet ved siden av. */
function Sted({
    p,
    navn,
    farge,
    anker,
    dy = 12,
}: {
    p: [number, number];
    navn: string;
    farge: string;
    anker: 'start' | 'end';
    dy?: number;
}) {
    const dx = anker === 'start' ? 28 : -28;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <circle cx={p[0]} cy={p[1]} r={30} fill={farge} opacity={0.2}>
                <animate attributeName="r" values="16;36;16" dur="2.4s" repeatCount="indefinite" />
            </circle>
            <circle cx={p[0]} cy={p[1]} r={13} fill={farge} stroke="#ffffff" strokeWidth={4} />
            <Navn x={p[0] + dx} y={p[1] + dy} tekst={navn} anker={anker} farge={farge} str={40} />
        </motion.g>
    );
}

/** Hvitt kort med tekst, som DOM over kartet (teksten brytes selv). */
function Kort({
    children,
    stil,
    forsinkelse = 0.4,
}: {
    children: ReactNode;
    stil: React.CSSProperties;
    forsinkelse?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
            className="absolute rounded-2xl bg-white/95 shadow-xl text-slate-900"
            style={{ padding: '14px 22px', ...stil }}
        >
            {children}
        </motion.div>
    );
}

function Linje({
    a,
    b,
    farge,
    bue = 90,
}: {
    a: [number, number];
    b: [number, number];
    farge: string;
    bue?: number;
}) {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2 - bue;
    return (
        <motion.path
            d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`}
            fill="none"
            stroke={farge}
            strokeWidth={8}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, delay: 0.3 }}
        />
    );
}

/** Pilspiss ved slutten av en linje, rettet langs siste stykke av buen. */
function Spiss({
    a,
    b,
    farge,
    bue = 90,
}: {
    a: [number, number];
    b: [number, number];
    farge: string;
    bue?: number;
}) {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2 - bue;
    const vinkel = Math.atan2(b[1] - my, b[0] - mx);
    const s = 26;
    const p1 = [b[0] - Math.cos(vinkel - 0.45) * s, b[1] - Math.sin(vinkel - 0.45) * s];
    const p2 = [b[0] - Math.cos(vinkel + 0.45) * s, b[1] - Math.sin(vinkel + 0.45) * s];
    return (
        <motion.polygon
            points={`${b[0]},${b[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`}
            fill={farge}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6 }}
        />
    );
}

function lagProjeksjon(modus: Modus): GeoProjection {
    if (modus === 'verden') {
        return geoNaturalEarth1().fitExtent(
            [
                [20, 60],
                [B - 20, H - 10],
            ],
            { type: 'Sphere' } as never
        );
    }
    const u = UTSNITT[modus];
    return geoMercator().fitExtent(
        [
            [40, 110],
            [B - 40, H - 20],
        ],
        { type: 'MultiPoint', coordinates: [u[0], u[1]] } as never
    );
}

const MARKERT: Record<Modus, (id: string, beat: number) => string | null> = {
    zurich: () => null,
    amsterdam: (id, beat) => {
        if (id === '826' && beat <= 1) return '#fecaca';
        if (id === '826' && beat >= 4) return '#fecaca';
        return null;
    },
    norge: (id) => (id === '578' ? '#fde68a' : null),
    verden: (id, beat) => {
        if (id === '578' && beat === 0) return '#fbbf24';
        if ((id === '180' || id === '104') && beat === 1) return '#5eead4';
        if (id === '840' && beat >= 2) return '#0d9488';
        return null;
    },
};

/** 100 små figurer i et rutenett, 15 farget: «omkring 15 av 100». */
function HundreRuter() {
    return (
        <svg viewBox="0 0 250 250" width={250} height={250} className="block">
            {Array.from({ length: 100 }, (_, i) => {
                const x = (i % 10) * 25 + 12.5;
                const y = Math.floor(i / 10) * 25 + 12.5;
                return (
                    <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={10}
                        fill={i < 15 ? FARGE.baptist : '#cbd5e1'}
                    />
                );
            })}
        </svg>
    );
}

export function BaptisteneKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'zurich';
    const { geographies } = useFilmVerden(RAMME[modus]);
    const projeksjon = useMemo(() => lagProjeksjon(modus), [modus]);
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LL) => projeksjon(ll) as [number, number];
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    const hav = modus === 'verden' ? '#cfe3f1' : '#bfdbfe';

    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: modus === 'verden' ? '#f8fafc' : hav }}
        >
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'verden' && (
                    <path d={sti({ type: 'Sphere' } as never) ?? undefined} fill={hav} />
                )}
                {geographies.map((g, i) => {
                    const id = String(g.id ?? '');
                    const markert = MARKERT[modus](id, beat);
                    return (
                        <path
                            key={`${id}-${i}`}
                            d={sti(g as never) ?? undefined}
                            fill={markert ?? '#f5f0e6'}
                            stroke="#a8a29e"
                            strokeWidth={modus === 'verden' ? 0.6 : 1.2}
                        />
                    );
                })}

                {modus === 'zurich' && beat >= 2 && (
                    <Sted p={p(ZURICH)} navn="Zürich" farge={FARGE.rod} anker="end" />
                )}

                {modus === 'amsterdam' && (
                    <>
                        <Navn
                            x={p(ENGLAND)[0]}
                            y={p(ENGLAND)[1]}
                            tekst="England"
                            farge="#991b1b"
                            str={44}
                        />
                        {beat === 1 && (
                            <>
                                <Linje
                                    a={off(p(ENGLAND), 70, -10)}
                                    b={off(p(AMSTERDAM), -30, -6)}
                                    farge={FARGE.rod}
                                />
                                <Spiss
                                    a={off(p(ENGLAND), 70, -10)}
                                    b={off(p(AMSTERDAM), -30, -6)}
                                    farge={FARGE.rod}
                                />
                            </>
                        )}
                        {beat >= 1 && (
                            <Sted
                                p={p(AMSTERDAM)}
                                navn="Amsterdam"
                                farge={FARGE.baptist}
                                anker="start"
                            />
                        )}
                        {beat >= 4 && (
                            <>
                                <Linje
                                    a={off(p(AMSTERDAM), -30, 20)}
                                    b={off(p(ENGLAND), 80, 30)}
                                    farge={FARGE.baptist}
                                    bue={-90}
                                />
                                <Spiss
                                    a={off(p(AMSTERDAM), -30, 20)}
                                    b={off(p(ENGLAND), 80, 30)}
                                    farge={FARGE.baptist}
                                    bue={-90}
                                />
                            </>
                        )}
                    </>
                )}

                {modus === 'norge' && (
                    <>
                        {beat === 0 && (
                            <Navn
                                x={p([9.2, 59.85])[0]}
                                y={p([9.2, 59.85])[1]}
                                tekst="Norge"
                                str={60}
                                farge="#92400e"
                            />
                        )}
                        {beat >= 2 && (
                            <Sted p={p(SKIEN)} navn="Skien" farge="#7c3aed" anker="end" dy={-4} />
                        )}
                        {beat >= 4 && (
                            <>
                                <Sted
                                    p={p(PORSGRUNN)}
                                    navn="Porsgrunn"
                                    farge={FARGE.baptist}
                                    anker="start"
                                    dy={30}
                                />
                                {Array.from({ length: 9 }, (_, i) => {
                                    const [x, y] = p(PORSGRUNN);
                                    return (
                                        <motion.circle
                                            key={i}
                                            cx={x + 40 + i * 34}
                                            cy={y + 90}
                                            r={13}
                                            fill={FARGE.baptist}
                                            stroke="#ffffff"
                                            strokeWidth={3}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 0.6 + i * 0.12 }}
                                        />
                                    );
                                })}
                                <motion.g
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 1.8 }}
                                >
                                    <Navn
                                        x={p(PORSGRUNN)[0] + 40}
                                        y={p(PORSGRUNN)[1] + 150}
                                        tekst="ni medlemmer"
                                        anker="start"
                                        str={34}
                                        farge={FARGE.baptist}
                                    />
                                </motion.g>
                            </>
                        )}
                    </>
                )}

                {modus === 'verden' && (
                    <>
                        {beat === 0 && (
                            <>
                                <Navn
                                    x={p(ASIA)[0]}
                                    y={p(ASIA)[1]}
                                    tekst="Asia"
                                    str={48}
                                    farge="#b45309"
                                />
                                <Navn
                                    x={p(AFRIKA)[0]}
                                    y={p(AFRIKA)[1]}
                                    tekst="Afrika"
                                    str={48}
                                    farge="#b45309"
                                />
                                <Linje
                                    a={off(p(ASIA), -40, -30)}
                                    b={off(p(NORGE_V), 14, 4)}
                                    farge="#b45309"
                                    bue={60}
                                />
                                <Spiss
                                    a={off(p(ASIA), -40, -30)}
                                    b={off(p(NORGE_V), 14, 4)}
                                    farge="#b45309"
                                    bue={60}
                                />
                                <Linje
                                    a={off(p(AFRIKA), 0, -40)}
                                    b={off(p(NORGE_V), -4, 16)}
                                    farge="#b45309"
                                    bue={20}
                                />
                                <Spiss
                                    a={off(p(AFRIKA), 0, -40)}
                                    b={off(p(NORGE_V), -4, 16)}
                                    farge="#b45309"
                                    bue={20}
                                />
                                <Navn
                                    x={p(NORGE_V)[0] - 34}
                                    y={p(NORGE_V)[1] + 50}
                                    tekst="Norge"
                                    anker="end"
                                />
                            </>
                        )}
                        {beat === 1 && (
                            <>
                                <Sted p={p(KONGO)} navn="Kongo" farge={FARGE.baptist} anker="end" />
                                <Sted
                                    p={p(MYANMAR)}
                                    navn="Myanmar"
                                    farge={FARGE.baptist}
                                    anker="start"
                                />
                            </>
                        )}
                        {beat >= 2 && (
                            <Navn
                                x={p(USA)[0]}
                                y={p(USA)[1] + 10}
                                tekst="USA"
                                str={46}
                                farge="#ffffff"
                            />
                        )}
                    </>
                )}
            </svg>

            {modus === 'zurich' && beat <= 1 && (
                <Kort key={`z${beat}`} stil={{ right: '5%', bottom: '8%', width: 470 }}>
                    {beat === 0 ? (
                        <>
                            <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                                Reformasjonen lærte:
                            </div>
                            <div style={{ fontSize: 30, fontWeight: 900 }}>
                                Hver enkelt skal stå inne for sin egen tro.
                            </div>
                        </>
                    ) : (
                        <>
                            <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                                Gjendøperne mente:
                            </div>
                            <div style={{ fontSize: 30, fontWeight: 900 }}>
                                Den som ble døpt som barn, trenger en ny dåp.
                            </div>
                        </>
                    )}
                </Kort>
            )}
            {modus === 'zurich' && beat === 2 && (
                <Kort key="z2" stil={{ right: '5%', bottom: '8%', width: 470 }}>
                    <div style={{ fontSize: 30, fontWeight: 900 }}>1525: første nye dåp</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#991b1b', marginTop: 4 }}>
                        Byrådet i Zürich: feil lære
                    </div>
                </Kort>
            )}
            {modus === 'zurich' && beat >= 3 && (
                <Kort key="z3" stil={{ right: '4%', bottom: '8%', width: 430 }}>
                    <div style={{ fontSize: 26, fontWeight: 900 }}>
                        1526: byrådet innfører dødsstraff for voksendåp
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 900, marginTop: 8, color: '#991b1b' }}>
                        1527: den første gjendøperen, Felix Manz, henrettes ved drukning
                    </div>
                </Kort>
            )}

            {modus === 'amsterdam' && beat === 1 && (
                <Kort key="a1" stil={{ right: '4%', top: '17%', width: 430 }}>
                    <div style={{ fontSize: 26, fontWeight: 900 }}>
                        Brøt med den engelske statskirken
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: '#991b1b', marginTop: 4 }}>
                        Forfulgt hjemme
                    </div>
                </Kort>
            )}
            {modus === 'amsterdam' && beat === 2 && (
                <Kort key="a2" stil={{ right: '4%', top: '17%', width: 430 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                        Det de kom fram til:
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 900 }}>1. Si høyt at du tror</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: FARGE.baptist }}>
                        2. Så kan du bli døpt
                    </div>
                </Kort>
            )}
            {modus === 'amsterdam' && beat === 3 && (
                <Kort key="a3" stil={{ right: '4%', top: '17%', width: 430 }}>
                    <div style={{ fontSize: 28, fontWeight: 900 }}>
                        John Smyth døper seg selv og menigheten
                    </div>
                    <div
                        style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet, marginTop: 6 }}
                    >
                        Senere angrer han at han døpte seg selv
                    </div>
                </Kort>
            )}
            {modus === 'amsterdam' && beat === 4 && (
                <Kort key="a4" stil={{ right: '4%', top: '17%', width: 430 }}>
                    <div style={{ fontSize: 28, fontWeight: 900 }}>Thomas Helwys tar over</div>
                    <div
                        style={{
                            fontSize: 24,
                            fontWeight: 700,
                            color: FARGE.baptist,
                            marginTop: 4,
                        }}
                    >
                        Fører gruppen tilbake til England
                    </div>
                </Kort>
            )}
            {modus === 'amsterdam' && beat >= 5 && (
                <Kort key="a5" stil={{ right: '4%', top: '17%', width: 470 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                        Helwys krever i et skrift:
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 900 }}>
                        Religionsfrihet. Staten skal holde seg unna troen.
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#991b1b', marginTop: 6 }}>
                        Fengslet. Død i fengselet i 1616.
                    </div>
                </Kort>
            )}

            {modus === 'norge' && beat === 0 && (
                <Kort key="n0" stil={{ right: '3%', top: '16%', width: 400 }}>
                    <div style={{ fontSize: 28, fontWeight: 900 }}>
                        Lenge måtte alle høre til den lutherske statskirken
                    </div>
                </Kort>
            )}
            {modus === 'norge' && beat === 1 && (
                <Kort key="n1" stil={{ right: '3%', top: '16%', width: 420 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                        Dissenterloven, 1845
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 900 }}>
                        Andre kristne trossamfunn kan starte opp
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                        Blant dem: kvekere, katolikker, metodister
                    </div>
                </Kort>
            )}
            {modus === 'norge' && beat === 2 && (
                <Kort key="n2" stil={{ right: '3%', top: '16%', width: 420 }}>
                    <div style={{ fontSize: 26, fontWeight: 900, color: '#6d28d9' }}>
                        Den første egne lutherske frikirken
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>
                        Baptistene var ikke først ute
                    </div>
                </Kort>
            )}
            {modus === 'norge' && beat === 3 && (
                <Kort key="n3" stil={{ right: '3%', top: '16%', width: 420 }}>
                    <div style={{ fontSize: 26, fontWeight: 900 }}>
                        Rymker blir ansatt som evangelist i Norge
                    </div>
                    <div
                        style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet, marginTop: 4 }}
                    >
                        evangelist = omreisende forkynner
                    </div>
                </Kort>
            )}
            {modus === 'norge' && beat === 4 && (
                <Kort key="n4" stil={{ right: '3%', top: '16%', width: 420 }}>
                    <div style={{ fontSize: 26, fontWeight: 900, color: FARGE.baptist }}>
                        Den første norske baptistmenigheten
                    </div>
                </Kort>
            )}
            {modus === 'norge' && beat >= 5 && (
                <Kort key="n5" stil={{ right: '3%', top: '16%', width: 420 }}>
                    <div style={{ fontSize: 26, fontWeight: 900 }}>Menighetene går sammen</div>
                    <div
                        style={{
                            fontSize: 24,
                            fontWeight: 800,
                            color: FARGE.baptist,
                            marginTop: 4,
                        }}
                    >
                        Det norske Baptistsamfunn
                    </div>
                </Kort>
            )}
            {modus === 'norge' && (
                <Oversiktskart
                    utsnitt={UTSNITT.norge}
                    omrade={[
                        [3, 55],
                        [32, 71.5],
                    ]}
                    plassering="nede-venstre"
                    etikett="Norge"
                />
            )}

            {modus === 'verden' && beat === 2 && (
                <Kort key="v2" stil={{ left: '3%', bottom: '6%', width: 380 }}>
                    <div style={{ fontSize: 36, fontWeight: 900, color: FARGE.baptist }}>
                        over 60 millioner
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800 }}>
                        baptister i verden. Flertallet bor i USA.
                    </div>
                </Kort>
            )}
            {modus === 'verden' && beat === 3 && (
                <Kort key="v3" stil={{ right: '3%', bottom: '6%', width: 330 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                        Omkring 15 av 100 amerikanere
                    </div>
                    <div style={{ marginTop: 6 }}>
                        <HundreRuter />
                    </div>
                    <div
                        style={{
                            fontSize: 22,
                            fontWeight: 800,
                            color: FARGE.baptist,
                            marginTop: 4,
                        }}
                    >
                        hører til en baptistkirke
                    </div>
                </Kort>
            )}
            {modus === 'verden' && beat === 4 && (
                <Kort key="v4" stil={{ left: '3%', bottom: '6%', width: 330 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: FARGE.dempet }}>
                        Største trosretninger i USA
                    </div>
                    <div
                        style={{ fontSize: 28, fontWeight: 900, marginTop: 6, color: FARGE.dempet }}
                    >
                        1. Katolikker
                    </div>
                    <div style={{ fontSize: 34, fontWeight: 900, color: FARGE.baptist }}>
                        2. Baptister
                    </div>
                </Kort>
            )}
            {modus === 'verden' && beat >= 5 && (
                <Kort key="v5" stil={{ left: '3%', bottom: '6%', width: 330 }}>
                    <div style={{ fontSize: 24, fontWeight: 900 }}>Baptist World Alliance</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: FARGE.dempet }}>
                        opprettet i 1905
                    </div>
                    <div
                        style={{
                            fontSize: 30,
                            fontWeight: 900,
                            color: FARGE.baptist,
                            marginTop: 6,
                        }}
                    >
                        over 50 millioner
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800 }}>registrert</div>
                </Kort>
            )}

            <div className="absolute inset-x-0 flex justify-center" style={{ top: '4%' }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2.5 rounded-2xl bg-white/95 text-slate-900 font-black text-2xl md:text-4xl shadow-xl whitespace-nowrap"
                    >
                        {tekst}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

function off([x, y]: [number, number], dx: number, dy: number): [number, number] {
    return [x + dx, y + dy];
}
