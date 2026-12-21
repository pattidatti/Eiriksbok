import { memo, useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { OST_TYSKLAND, VEST_BERLIN, rammePunkter } from '../../kart/grenser';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';
import { FARGE } from './felles';
import { ElektroniskKort, ElektroniskOverskrift } from './ElektroniskOverskrift';

/**
 * Kartene i filmen om elektronisk musikk.
 *
 * «europa»: studioet i Köln (lyd laget av strøm) mot fransk radio (ekte lyder), og Else Marie
 * Pade i Danmark.
 * «kraftwerk»: Düsseldorf 1970, albumene og påvirkningen.
 * «atlanter»: musikken reiser over Atlanterhavet til Detroit, og techno blir til.
 * «norge»: Kygo fra Fana i Bergen, strømmetjenestene og Ullevaal Stadion i Oslo.
 *
 * Kartene fra 1949 til 1990 tegner Øst-Tyskland (guiden §2), uten navn.
 */

type Modus = 'europa' | 'kraftwerk' | 'atlanter' | 'norge';
type LngLat = [number, number];

const B = 1600;
const H = 900;
const FRANKRIKE = '250';
const DANMARK = '208';
const NORGE = '578';
const TYSKLAND = '276';

const KOLN: LngLat = [6.96, 50.94];
const DUSSELDORF: LngLat = [6.78, 51.23];
const DETROIT: LngLat = [-83.05, 42.33];
const BERGEN: LngLat = [5.33, 60.3];
const OSLO: LngLat = [10.75, 59.92];

const UTSNITT: Record<Modus, Utsnitt | undefined> = {
    europa: [
        [-8, 40],
        [22, 59],
    ],
    kraftwerk: [
        [-2, 46],
        [20, 57],
    ],
    atlanter: undefined,
    norge: [
        [1, 57],
        [15, 63],
    ],
};

const RAMME: Record<Modus, [LngLat, LngLat]> = {
    europa: [
        [-4, 43],
        [18, 57.5],
    ],
    kraftwerk: [
        [-1, 46.5],
        [17, 55],
    ],
    atlanter: [
        [-96, 30],
        [22, 60],
    ],
    norge: [
        [3.2, 57.8],
        [13.2, 61.6],
    ],
};

const OVERSKRIFTER: Record<Modus, string[]> = {
    europa: ['Köln: et nytt studio', 'Lyd laget av elektronikk', 'Karlheinz Stockhausen', 'To veier', 'Danmark: Else Marie Pade'],
    kraftwerk: ['Düsseldorf, 1970', 'Albumene', 'Synther, ikke gitarer', 'Påvirket mange'],
    atlanter: ['Over Atlanterhavet', 'Detroit', 'Techno, midt på 1980-tallet'],
    norge: ['EDM: elektronisk dansemusikk', 'Kygo, fra Fana i Bergen', 'Spredt på nettet', 'Spellemann og OL', 'Ullevaal Stadion, 2022'],
};

const Land = memo(function Land({
    geographies,
    sti,
    farge,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    farge: (id: string) => string | undefined;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const f = farge(String(g.id));
                return (
                    <path
                        key={i}
                        d={sti(g as never) ?? ''}
                        fill={f ?? '#ece6d6'}
                        stroke={f ? '#57534e' : '#a8a08a'}
                        strokeWidth={f ? 2.5 : 1.5}
                    />
                );
            })}
        </>
    );
});

function Merke({
    x,
    y,
    tekst,
    dx = 0,
    dy = -30,
    anker = 'middle',
    farge = '#0f172a',
    storrelse = 42,
}: {
    x: number;
    y: number;
    tekst: string;
    dx?: number;
    dy?: number;
    anker?: 'start' | 'middle' | 'end';
    farge?: string;
    storrelse?: number;
}) {
    return (
        <text
            x={x + dx}
            y={y + dy}
            textAnchor={anker}
            fontSize={storrelse}
            fontWeight={900}
            fill={farge}
            stroke="#fff"
            strokeWidth={9}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

function Punkt({ x, y, farge = '#0f172a' }: { x: number; y: number; farge?: string }) {
    return <circle cx={x} cy={y} r={14} fill={farge} stroke="#fff" strokeWidth={5} />;
}

/** Et DOM-kort på en fast plass i bildet (prosent av 16:9-flaten). */
function Plass({ left, top, children, k }: { left: string; top: string; children: ReactNode; k: string }) {
    return (
        <motion.div
            key={k}
            className="absolute"
            style={{ left, top }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
        >
            {children}
        </motion.div>
    );
}

function Brikker({ ord, farge }: { ord: string[]; farge: string }) {
    return (
        <div className="flex gap-3">
            {ord.map((o, i) => (
                <motion.div
                    key={o}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.35 }}
                    className="px-4 py-2 rounded-xl shadow-lg font-display font-black text-2xl"
                    style={{ background: farge, color: '#ffffff' }}
                >
                    {o}
                </motion.div>
            ))}
        </div>
    );
}

function Album({ navn, ar, uthevet, forsinkelse }: { navn: string; ar: string; uthevet?: boolean; forsinkelse: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse }}
            className="rounded-xl shadow-xl flex flex-col items-center justify-center text-center px-3"
            style={{
                width: 200,
                height: 150,
                background: uthevet ? FARGE.strom : '#1e293b',
                color: '#ffffff',
                border: uthevet ? '4px solid #facc15' : '4px solid #1e293b',
            }}
        >
            <div className="font-display font-black text-2xl leading-tight">{navn}</div>
            <div className="text-2xl font-bold mt-1" style={{ color: '#fde68a' }}>
                {ar}
            </div>
        </motion.div>
    );
}

function Kort({ modus, beat }: { modus: Modus; beat: number }) {
    if (modus === 'europa') {
        if (beat === 0)
            return (
                <Plass k="eimert" left="3%" top="74%">
                    <ElektroniskKort tittel="Herbert Eimert og Werner Meyer-Eppler" tekst="bygde et studio i Köln" farge={FARGE.strom} />
                </Plass>
            );
        if (beat === 1)
            return (
                <Plass k="bunn" left="3%" top="74%">
                    <ElektroniskKort tittel="Lyden laget fra bunnen av" tekst="med elektronikk, ikke tatt opp" farge={FARGE.strom} />
                </Plass>
            );
        if (beat === 2)
            return (
                <Plass k="stock" left="3%" top="70%">
                    <ElektroniskKort
                        tittel="Karlheinz Stockhausen"
                        tekst="styrte hvor lys tonen var, hvordan den låt og hvor lenge den varte"
                        farge={FARGE.strom}
                    />
                </Plass>
            );
        if (beat === 4)
            return (
                <Plass k="pade" left="56%" top="72%">
                    <ElektroniskKort
                        tittel="Else Marie Pade"
                        tekst="«Symphonie magnétophonique», 1957 til 1958"
                        farge="#b91c1c"
                    />
                </Plass>
            );
        return null;
    }
    if (modus === 'kraftwerk') {
        if (beat === 0)
            return (
                <Plass k="kw" left="3%" top="72%">
                    <ElektroniskKort tittel="Kraftwerk" tekst="Ralf Hütter og Florian Schneider" farge={FARGE.strom} stor />
                </Plass>
            );
        if (beat === 1)
            return (
                <Plass k="album" left="3%" top="60%">
                    <div className="flex gap-4 items-end">
                        <div className="flex flex-col items-center gap-1">
                            <div className="px-3 py-1 rounded-lg font-black text-xl" style={{ background: '#facc15', color: '#0f172a' }}>
                                gjennombruddet
                            </div>
                            <Album navn="«Autobahn»" ar="1974" uthevet forsinkelse={0.3} />
                        </div>
                        <Album navn="«The Man-Machine»" ar="1978" forsinkelse={0.9} />
                        <Album navn="«Computer World»" ar="1981" forsinkelse={1.4} />
                    </div>
                </Plass>
            );
        if (beat === 2)
            return (
                <Plass k="synth" left="3%" top="66%">
                    <div className="px-5 py-3 rounded-2xl shadow-xl" style={{ background: '#fff', border: `4px solid ${FARGE.strom}` }}>
                        <div className="flex items-center gap-3">
                            <span className="font-display font-black text-3xl" style={{ color: '#334155' }}>
                                Gitarer
                            </span>
                            <svg width={40} height={40} viewBox="0 0 50 50">
                                <path d="M 8 8 L 42 42 M 42 8 L 8 42" stroke={FARGE.fare} strokeWidth={9} strokeLinecap="round" />
                            </svg>
                        </div>
                        <div className="font-display font-black text-3xl mt-1" style={{ color: FARGE.strom }}>
                            Blant annet Moog-synther
                        </div>
                    </div>
                </Plass>
            );
        return (
            <Plass k="pavirket" left="3%" top="66%">
                <div className="px-5 py-3 rounded-2xl shadow-xl" style={{ background: '#fff', border: `4px solid ${FARGE.dans}` }}>
                    <div className="font-display font-black text-2xl mb-2" style={{ color: FARGE.dans }}>
                        Viktige for pop og dansemusikk. Påvirket:
                    </div>
                    <Brikker ord={['Depeche Mode', 'mange hiphopartister']} farge={FARGE.dans} />
                </div>
            </Plass>
        );
    }
    if (modus === 'atlanter') {
        if (beat === 1)
            return (
                <Plass k="unge" left="46%" top="72%">
                    <ElektroniskKort tittel="Unge produsenter i Detroit" tekst="lytter til Kraftwerk og annen elektronisk musikk fra Europa" farge={FARGE.dans} />
                </Plass>
            );
        if (beat === 2)
            return (
                <Plass k="navn" left="40%" top="68%">
                    <div className="px-5 py-3 rounded-2xl shadow-xl" style={{ background: '#fff', border: `4px solid ${FARGE.dans}` }}>
                        <div className="font-display font-black text-3xl mb-2" style={{ color: FARGE.dans }}>
                            En ny sjanger: techno
                        </div>
                        <Brikker ord={['Juan Atkins', 'Derrick May', 'Kevin Saunderson']} farge={FARGE.dans} />
                    </div>
                </Plass>
            );
        return null;
    }
    if (beat === 0)
        return (
            <Plass k="edm" left="3%" top="72%">
                <ElektroniskKort tittel="EDM" tekst="electronic dance music: elektronisk dansemusikk" farge={FARGE.dans} />
            </Plass>
        );
    if (beat === 1)
        return (
            <Plass k="kygo" left="3%" top="72%">
                <ElektroniskKort tittel="Kygo" tekst="Kyrre Gørvell-Dahll · tropisk house" farge={FARGE.dans} stor />
            </Plass>
        );
    if (beat === 2)
        return (
            <Plass k="nett" left="3%" top="76%">
                <Brikker ord={['Spotify', 'SoundCloud', 'YouTube']} farge={FARGE.dans} />
            </Plass>
        );
    if (beat === 3)
        return (
            <Plass k="pris" left="3%" top="64%">
                <div className="flex flex-col gap-3">
                    <ElektroniskKort tittel="2015: Spellemannprisen" tekst="årets låt, «Stole the Show»" farge={FARGE.dans} />
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
                        <ElektroniskKort tittel="Året etter: OL i Rio" tekst="spilte på avslutningen" farge="#ca8a04" />
                    </motion.div>
                </div>
            </Plass>
        );
    return (
        <Plass k="ullevaal" left="3%" top="68%">
            <div className="px-6 py-3 rounded-2xl shadow-xl text-center" style={{ background: '#fff', border: `4px solid ${FARGE.dans}` }}>
                <div className="font-display font-black tabular-nums" style={{ fontSize: 64, color: FARGE.dans, lineHeight: 1.05 }}>
                    <TelleTall verdi={31000} forsinkelse={0.4} />
                </div>
                <div className="text-2xl font-bold" style={{ color: '#334155' }}>
                    mennesker på Ullevaal Stadion, 2022
                </div>
            </div>
        </Plass>
    );
}

export function ElektroniskKart({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'europa';
    const { geographies } = useFilmVerden(UTSNITT[modus]);
    const proj = useMemo(() => {
        const [sv, no] = RAMME[modus];
        return geoMercator().fitExtent(
            [
                [60, 130],
                [1540, 880],
            ],
            rammePunkter(sv, no) as never
        );
    }, [modus]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];
    const dur = (s: number) => (playing ? s : 0);

    const tyskland = useMemo(() => geographies.find((g) => String(g.id) === TYSKLAND), [geographies]);
    const tysklandSti = tyskland ? (sti(tyskland as never) ?? '') : '';
    const ostTyskland = modus !== 'norge';

    const farge = useMemo(() => {
        return (id: string) => {
            if (modus === 'europa') {
                if (id === FRANKRIKE && beat >= 3) return '#fdba74';
                if (id === DANMARK && beat >= 4) return '#fca5a5';
            }
            if (modus === 'norge' && id === NORGE) return '#ddd6fe';
            return undefined;
        };
    }, [modus, beat]);

    const liste = OVERSKRIFTER[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];

    const koln = p(KOLN);
    const dus = p(DUSSELDORF);
    const det = p(DETROIT);
    const ber = p(BERGEN);
    const osl = p(OSLO);

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bcd4e4' }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
                <defs>
                    <marker id="el-kart-pil" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto">
                        <path d="M 0 0 L 10 5 L 0 10 Z" fill={FARGE.dans} />
                    </marker>
                    <clipPath id="el-tyskland">
                        <path d={tysklandSti} />
                    </clipPath>
                </defs>
                <Land geographies={geographies} sti={sti} farge={farge} />
                {ostTyskland && tysklandSti && (
                    <>
                        <path d={sti(OST_TYSKLAND as never) ?? ''} fill="#d6cfbd" clipPath="url(#el-tyskland)" />
                        <path d={sti(VEST_BERLIN as never) ?? ''} fill="#ece6d6" />
                    </>
                )}

                {modus === 'europa' && (
                    <>
                        <Punkt x={koln[0]} y={koln[1]} farge={FARGE.strom} />
                        <Merke x={koln[0]} y={koln[1]} tekst="Köln" dx={24} dy={14} anker="start" farge={FARGE.strom} storrelse={46} />
                        {beat >= 1 &&
                            [50, 85, 120].map((r, i) => (
                                <motion.circle
                                    key={r}
                                    cx={koln[0]}
                                    cy={koln[1]}
                                    r={r}
                                    fill="none"
                                    stroke={FARGE.strom}
                                    strokeWidth={6}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 0.8 - i * 0.2 }}
                                    transition={{ delay: dur(0.4 + i * 0.3) }}
                                />
                            ))}
                        {beat >= 3 && (
                            <>
                                <Merke x={p([2.2, 46.6])[0]} y={p([2.2, 46.6])[1]} tekst="Fransk radio:" dy={-10} farge={FARGE.ekte} />
                                <Merke x={p([2.2, 46.6])[0]} y={p([2.2, 46.6])[1]} tekst="ekte lyder" dy={36} farge={FARGE.ekte} />
                                <Merke x={koln[0]} y={koln[1]} tekst="lyd av strøm" dx={24} dy={60} anker="start" farge={FARGE.strom} storrelse={40} />
                            </>
                        )}
                        {beat >= 4 && <Merke x={p([9.3, 56.1])[0]} y={p([9.3, 56.1])[1]} tekst="Danmark" dy={10} farge="#b91c1c" />}
                    </>
                )}

                {modus === 'kraftwerk' && (
                    <>
                        <Punkt x={dus[0]} y={dus[1]} farge={FARGE.strom} />
                        <Merke x={dus[0]} y={dus[1]} tekst="Düsseldorf" dx={26} dy={14} anker="start" farge={FARGE.strom} storrelse={48} />
                    </>
                )}

                {modus === 'atlanter' && (
                    <>
                        <Punkt x={dus[0]} y={dus[1]} farge={FARGE.strom} />
                        <Merke x={dus[0]} y={dus[1]} tekst="Düsseldorf" dx={0} dy={58} farge={FARGE.strom} />
                        <motion.path
                            d={`M ${dus[0]} ${dus[1]} Q ${p([-40, 64])[0]} ${p([-40, 64])[1]} ${det[0] + 34} ${det[1] - 30}`}
                            fill="none"
                            stroke={FARGE.dans}
                            strokeWidth={12}
                            strokeLinecap="round"
                            markerEnd="url(#el-kart-pil)"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: dur(2), delay: dur(0.4) }}
                        />
                        <Merke x={p([-38, 47])[0]} y={p([-38, 47])[1]} tekst="Atlanterhavet" dy={0} farge="#1e3a8a" storrelse={40} />
                        {beat >= 1 && (
                            <>
                                <Punkt x={det[0]} y={det[1]} farge={FARGE.dans} />
                                <Merke x={det[0]} y={det[1]} tekst="Detroit" dx={0} dy={62} farge={FARGE.dans} storrelse={46} />
                            </>
                        )}
                        {beat >= 2 &&
                            [40, 70, 100].map((r, i) => (
                                <motion.circle
                                    key={r}
                                    cx={det[0]}
                                    cy={det[1]}
                                    r={r}
                                    fill="none"
                                    stroke={FARGE.dans}
                                    strokeWidth={6}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 0.8 - i * 0.2 }}
                                    transition={{ delay: dur(0.5 + i * 0.3) }}
                                />
                            ))}
                    </>
                )}

                {modus === 'norge' && (
                    <>
                        {beat >= 1 && (
                            <>
                                <Punkt x={ber[0]} y={ber[1]} farge={FARGE.dans} />
                                <Merke x={ber[0]} y={ber[1]} tekst="Bergen" dx={28} dy={14} anker="start" storrelse={46} farge={FARGE.dans} />
                            </>
                        )}
                        {beat === 2 &&
                            [70, 130, 190].map((r, i) => (
                                <motion.circle
                                    key={r}
                                    cx={ber[0]}
                                    cy={ber[1]}
                                    r={r}
                                    fill="none"
                                    stroke={FARGE.dans}
                                    strokeWidth={6}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 0.8 - i * 0.2 }}
                                    transition={{ delay: dur(0.4 + i * 0.3) }}
                                />
                            ))}
                        {beat >= 4 && (
                            <>
                                <Punkt x={osl[0]} y={osl[1]} farge={FARGE.dans} />
                                <Merke x={osl[0]} y={osl[1]} tekst="Ullevaal Stadion" dx={-28} dy={14} anker="end" storrelse={46} farge={FARGE.dans} />
                            </>
                        )}
                    </>
                )}
            </svg>

            <AnimatePresence>
                <Kort key={`${modus}-${beat}`} modus={modus} beat={beat} />
            </AnimatePresence>
            {(modus === 'kraftwerk' || modus === 'norge') && (
                <Oversiktskart
                    utsnitt={modus === 'kraftwerk' ? RAMME.kraftwerk : RAMME.norge}
                    omrade={[
                        [-12, 36],
                        [34, 68],
                    ]}
                    plassering={modus === 'kraftwerk' ? 'oppe-hoyre' : 'nede-hoyre'}
                    etikett="Europa"
                />
            )}
            <ElektroniskOverskrift tekst={overskrift} />
        </div>
    );
}
