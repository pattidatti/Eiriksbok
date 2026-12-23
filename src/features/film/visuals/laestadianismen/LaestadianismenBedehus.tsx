import { useCallback, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Bygda i Nord-Troms en vintermørk ettermiddag, i 3D: bedehuset med lys i vinduene, kirka,
 * skolen et stykke unna og husene rundt. Inne i bedehuset (vist som et snitt uten tak) sitter
 * tretti mennesker på benker, med vedovn og predikant.
 *
 * Moduser: «vinter» (åpningen), «kirka» (bedehuset bygges ved kirka, de tre retningene),
 * «skole» (fornorskingen: skolen og kirka mot bedehuset) og «samling» (et møte inne).
 */

type Modus = 'vinter' | 'kirka' | 'skole' | 'samling';
type Plasser = (id: string, x: number, y: number, synlig: boolean) => void;

/** Inne i bedehuset: et eget snitt et stykke unna bygda. */
const INN = v(200, 0, 0);
const inn = (x: number, y: number, z: number) => v(INN.x + x, INN.y + y, INN.z + z);

const KIRKE = v(13, 0, -7);
const SKOLE = v(-26, 0, -18);
const HJEMMET = v(-15, 0, 9);
const RETNING_V = v(-36, 0, -40);
const RETNING_H = v(36, 0, -40);

const HUS: [number, number][] = [
    [-15, 9],
    [17, 13],
    [-15, -3],
    [22, 6],
    [-6, -24],
    [27, -20],
    [-34, 3],
    [14, -28],
    [-19, 15],
];

const GULT = '#f59e0b';
const BLA = '#1d4ed8';
const ROD = '#b91c1c';
const LILLA = '#7c3aed';

interface Merke {
    tekst: string;
    pos: THREE.Vector3;
    farge: string;
}

const MERKER: Record<string, Merke> = {
    bedehus: { tekst: 'Bedehuset', pos: v(4.2, 4.6, 0), farge: GULT },
    fritt: { tekst: 'Bedehuset: samisk er fritt', pos: v(4.2, 4.6, 0), farge: GULT },
    skoleForbud: { tekst: 'Skolen: samisk forbudt', pos: v(-26, 7, -18), farge: ROD },
    tretti: { tekst: 'Tretti mennesker, tett i tett', pos: inn(-2.2, 2.6, 2.6), farge: GULT },
    ovn: { tekst: 'Vedovn', pos: inn(3.9, 1.3, -3.6), farge: '#ea580c' },
    predikant: {
        tekst: 'Fisker eller reineier, taler på samisk',
        pos: inn(0, 2.5, -4.8),
        farge: GULT,
    },
    kirke: { tekst: 'Statskirken', pos: v(19, 5.5, -7), farge: BLA },
    eget: { tekst: 'Eget bedehus ved kirka', pos: v(-4, 4.5, 0), farge: GULT },
    leder: { tekst: 'Møteleder: en fra bygda', pos: v(-4, 3.2, 6), farge: GULT },
    r1: { tekst: 'De førstefødte', pos: v(-36, 6.5, -40), farge: LILLA },
    r2: { tekst: 'De småførstefødte (Alta-retningen)', pos: v(0, 6.5, 0), farge: LILLA },
    r3: { tekst: 'Lyngen-retningen', pos: v(36, 6.5, -40), farge: LILLA },
    skoleNorsk: { tekst: 'Skolen: norsk', pos: v(-26, 7, -18), farge: ROD },
    kirkeNorsk: { tekst: 'Kirken: norsk', pos: v(19, 5.5, -7), farge: ROD },
    samisk: { tekst: 'Bedehuset: samisk og kvensk', pos: v(4.2, 4.6, 0), farge: GULT },
    hjemmet: { tekst: 'Hjemmet', pos: v(-15, 4.6, 9), farge: GULT },
    bedehus2: { tekst: 'Bedehuset', pos: v(4.2, 4.6, 0), farge: GULT },
    vegg: { tekst: 'Ingen bilder, ingen pynt', pos: inn(-2.6, 3.3, -6), farge: '#57534e' },
    salmer: { tekst: 'Salmesang', pos: inn(-2.2, 3.4, 1), farge: GULT },
    predikant2: { tekst: 'Predikanten taler', pos: inn(1.8, 2.4, -4.8), farge: GULT },
    predikant3: { tekst: 'Predikanten', pos: inn(0, 2.2, -5.1), farge: GULT },
    bekjenn: {
        tekst: 'Hendene på hodet: syndene er tilgitt',
        pos: inn(-1.8, 2.5, -4.3),
        farge: GULT,
    },
    nattverd: { tekst: 'Nattverd: brød og vin', pos: inn(0, 1.7, -3.3), farge: GULT },
};

interface BeatSpek {
    tittel?: string;
    merker: string[];
    kort?: { tekst: string; farge: string };
}

const BEATS: Record<Modus, BeatSpek[]> = {
    vinter: [
        { tittel: 'Nord-Troms, klokka to på dagen', merker: [] },
        { tittel: 'Inne i bedehuset', merker: ['tretti', 'ovn'] },
        { tittel: 'Ikke presten foran', merker: ['predikant'] },
        { merker: ['skoleForbud', 'bedehus'] },
        { merker: ['fritt'] },
    ],
    kirka: [
        { tittel: 'En vekkelse: troen blir brennende', merker: [] },
        { tittel: 'De blir i statskirken', merker: ['kirke'] },
        { merker: ['kirke', 'eget'] },
        { merker: ['leder'] },
        { tittel: 'Tre hovedretninger i Norge', merker: ['r1', 'r2', 'r3'] },
        {
            tittel: 'Tre hovedretninger i Norge',
            merker: ['r1', 'r2', 'r3'],
            kort: {
                tekst: 'Ulike samlingssteder, litt ulikt syn på hvordan troen leves',
                farge: LILLA,
            },
        },
    ],
    skole: [
        { tittel: 'Fornorsking: samer og kvener skal bli norske', merker: [] },
        {
            tittel: 'Fornorsking: samer og kvener skal bli norske',
            merker: ['skoleNorsk', 'kirkeNorsk'],
            kort: { tekst: 'Papirene: norsk', farge: ROD },
        },
        { merker: ['samisk'] },
        { merker: ['samisk'], kort: { tekst: 'Sagt på norsk? Oversatt med en gang', farge: GULT } },
        {
            merker: ['bedehus2'],
            kort: {
                tekst: 'Den norske kirke skriver: hos læstadianerne fortsatte kvensk eller finsk å være et hellig språk',
                farge: BLA,
            },
        },
        { tittel: 'Der morsmålet hadde verdi', merker: ['hjemmet', 'bedehus2'] },
    ],
    samling: [
        { tittel: 'Et læstadiansk møte', merker: ['vegg'] },
        { merker: ['salmer', 'predikant2'] },
        { merker: ['bekjenn'] },
        { merker: ['nattverd'], kort: { tekst: 'Barna døpes som spedbarn', farge: BLA } },
        {
            merker: ['predikant3'],
            kort: { tekst: 'Kvinner kan ikke lede møter eller holde preken', farge: ROD },
        },
    ],
};

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'vinter') {
        switch (beat) {
            case 0:
                return { pos: v(5 - rolig(t) * 0.15, 4.5, 21), se: v(0, 2.2, 0) };
            case 1:
                return { pos: inn(0, 9, 9.5), se: inn(0, 0, -2.6) };
            case 2:
                return { pos: inn(0.6, 3.6, 2.4), se: inn(0, 1.4, -4.6) };
            case 3:
                return { pos: v(10, 8, 26), se: v(-12, 2, -9) };
            default:
                return { pos: v(6, 3.5, 14), se: v(0, 2.2, 0) };
        }
    }
    if (modus === 'kirka') {
        switch (beat) {
            case 0:
                return { pos: v(0, 24, 46), se: v(0, 0, -4) };
            case 1:
                return { pos: v(26, 7, 16), se: v(13, 3, -7) };
            case 2:
                return { pos: v(8, 8, 24), se: v(5, 2, -3) };
            case 3:
                return { pos: v(8, 4.5, 18), se: v(-1, 1.5, 3) };
            default:
                return { pos: v(0, 40, 50), se: v(0, 0, -20) };
        }
    }
    if (modus === 'skole') {
        switch (beat) {
            case 0:
            case 1:
                return { pos: v(-4, 20, 38), se: v(-6, 0, -8) };
            case 2:
                return { pos: v(10, 4, 15), se: v(0, 2, 0) };
            case 3:
                return { pos: v(7, 3, 11), se: v(0, 2, 0) };
            case 4:
                return { pos: v(12, 6, 18), se: v(0, 2, -1) };
            default:
                return { pos: v(6, 12, 30), se: v(-4, 1, 3) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: inn(0, 6, 9), se: inn(0, 1.4, -4) };
        case 1:
            return { pos: inn(0, 8.5, 9.5), se: inn(0, 0.5, 0) };
        case 2:
            return { pos: inn(0.4, 3.4, 0.6), se: inn(-1.6, 1.3, -4.3) };
        case 3:
            return { pos: inn(1.4, 3.4, 0), se: inn(0, 0.9, -3.4) };
        default:
            return { pos: inn(0.8, 3.2, 0.8), se: inn(0, 1.5, -4.8) };
    }
}

/** Hvor sterkt vinduene lyser, per bygg. */
function lysFor(modus: Modus, beat: number, bygg: string, t: number, avstand: number) {
    if (modus === 'kirka' && beat === 0) {
        return THREE.MathUtils.clamp((t * 9 - avstand) / 6, 0, 1) * 2;
    }
    if (modus === 'skole' && beat >= 2) {
        if (bygg === 'skole' || bygg === 'kirke') return 0.08;
        if (beat === 5) return bygg === 'bedehus' || bygg === 'hjemmet' ? 2.4 : 0.25;
        return bygg === 'bedehus' ? 2.4 : 0.7;
    }
    if (modus === 'vinter' && beat === 3 && bygg === 'skole') return 2.2;
    return bygg === 'skole' || bygg === 'kirke' ? 0.9 : 1.8;
}

export function LaestadianismenBedehus({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'vinter';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const spek = BEATS[modus][Math.min(beat, BEATS[modus].length - 1)];
    const merkeRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const plasser = useCallback<Plasser>((id, x, y, synlig) => {
        const el = merkeRefs.current[id];
        if (!el) return;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.opacity = synlig ? '1' : '0';
    }, []);

    return (
        <div className="absolute inset-0 overflow-hidden bg-[#1c2742]">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [16, 5, 24], near: 0.1, far: 600 }}
            >
                <Scene
                    modus={modus}
                    beat={beat}
                    playing={playing}
                    merker={spek.merker}
                    plasser={plasser}
                />
            </Canvas>

            {spek.merker.map((id) => (
                <div
                    key={`${modus}-${beat}-${id}`}
                    ref={(el) => {
                        merkeRefs.current[id] = el;
                    }}
                    className="absolute pointer-events-none"
                    style={{ left: 0, top: 0, opacity: 0, transition: 'opacity 0.4s' }}
                >
                    <div
                        className="px-4 py-2 rounded-xl bg-white/95 text-slate-900 font-bold text-2xl shadow-xl whitespace-nowrap border-l-[8px]"
                        style={{
                            transform: 'translate(-50%, -100%)',
                            borderColor: MERKER[id].farge,
                        }}
                    >
                        {MERKER[id].tekst}
                    </div>
                </div>
            ))}

            <AnimatePresence mode="wait">
                {spek.tittel && (
                    <div className="absolute top-[5%] inset-x-0 flex justify-center pointer-events-none">
                        <motion.div
                            key={spek.tittel}
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="px-5 py-2 rounded-2xl bg-white/95 text-slate-900 font-display font-bold text-3xl shadow-xl"
                        >
                            {spek.tittel}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            <AnimatePresence mode="wait">
                {spek.kort && (
                    <div
                        className="absolute left-[4%] bottom-[7%] pointer-events-none"
                        style={{ maxWidth: '46%' }}
                    >
                        <motion.div
                            key={spek.kort.tekst}
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.4 }}
                            className="px-5 py-3 rounded-2xl bg-white/95 text-slate-900 font-bold text-2xl shadow-xl border-l-[10px]"
                            style={{ borderColor: spek.kort.farge }}
                        >
                            {spek.kort.tekst}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function Scene({
    modus,
    beat,
    playing,
    merker,
    plasser,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    merker: string[];
    plasser: Plasser;
}) {
    const beatTid = useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const { camera, size } = useThree();
    const tmp = useMemo(() => new THREE.Vector3(), []);

    useFrame(() => {
        for (const id of merker) {
            const m = MERKER[id];
            tmp.copy(m.pos).project(camera);
            const x = ((tmp.x + 1) / 2) * size.width;
            const y = ((1 - tmp.y) / 2) * size.height;
            plasser(id, x, y, tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1);
        }
    });

    const visBedehus = !(modus === 'kirka' && beat <= 1);
    return (
        <>
            <color attach="background" args={['#22304f']} />
            <fog attach="fog" args={['#33446a', 70, 230]} />
            <hemisphereLight args={['#a9bde0', '#3b4a66', 1.1]} />
            <directionalLight position={[-30, 40, 20]} intensity={0.6} color="#c7d6f2" />

            {/* Snø og fjell */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[100, 0, 0]}>
                <planeGeometry args={[900, 600]} />
                <meshStandardMaterial color="#dfe7f2" emissive="#8193b3" emissiveIntensity={0.35} />
            </mesh>
            {[
                [-90, -120, 34, 40],
                [-30, -140, 40, 52],
                [40, -125, 30, 38],
                [100, -135, 38, 46],
            ].map(([x, z, r, h], i) => (
                <mesh key={i} position={[x, h / 2 - 1, z]}>
                    <coneGeometry args={[r, h, 7]} />
                    <meshStandardMaterial
                        color="#e7edf6"
                        emissive="#7d8fb0"
                        emissiveIntensity={0.3}
                        flatShading
                    />
                </mesh>
            ))}
            <Skog />

            {/* Bygda */}
            <Bygg
                id="bedehus"
                pos={v(0, 0, 0)}
                b={6}
                h={3.2}
                d={8}
                farge="#6b4a32"
                modus={modus}
                beat={beat}
                beatTid={beatTid}
                playing={playing}
                synlig={visBedehus}
                kors
            />
            <Kirke modus={modus} beat={beat} beatTid={beatTid} playing={playing} />
            <Bygg
                id="skole"
                pos={SKOLE}
                b={14}
                h={4.2}
                d={6}
                farge="#c9a85a"
                modus={modus}
                beat={beat}
                beatTid={beatTid}
                playing={playing}
                synlig
            />
            {HUS.map(([x, z], i) => (
                <Bygg
                    key={i}
                    id={x === HJEMMET.x && z === HJEMMET.z ? 'hjemmet' : `hus${i}`}
                    pos={v(x, 0, z)}
                    b={3.4}
                    h={2.4}
                    d={3.6}
                    farge={i % 3 === 0 ? '#7f2d22' : i % 3 === 1 ? '#5b4636' : '#8a6d3b'}
                    modus={modus}
                    beat={beat}
                    beatTid={beatTid}
                    playing={playing}
                    synlig
                />
            ))}
            {modus === 'kirka' && beat >= 4 && (
                <>
                    {[RETNING_V, RETNING_H].map((p, i) => (
                        <Bygg
                            key={i}
                            id={`retning${i}`}
                            pos={p}
                            b={6}
                            h={3.2}
                            d={8}
                            farge="#6b4a32"
                            modus={modus}
                            beat={beat}
                            beatTid={beatTid}
                            playing={playing}
                            synlig
                            kors
                        />
                    ))}
                </>
            )}
            {modus === 'kirka' && beat === 3 && <Vandrer beatTid={beatTid} />}

            <Inne modus={modus} beat={beat} beatTid={beatTid} />
        </>
    );
}

/** Et trehus med snø på taket og lys i vinduene. */
function Bygg({
    id,
    pos,
    b,
    h,
    d,
    farge,
    modus,
    beat,
    beatTid,
    playing,
    synlig,
    kors,
}: {
    id: string;
    pos: THREE.Vector3;
    b: number;
    h: number;
    d: number;
    farge: string;
    modus: Modus;
    beat: number;
    beatTid: React.MutableRefObject<number>;
    playing: boolean;
    synlig: boolean;
    kors?: boolean;
}) {
    const gruppe = useRef<THREE.Group>(null);
    const lys = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const forste = useRef(true);
    const tak = useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-b / 2 - 0.35, 0);
        s.lineTo(b / 2 + 0.35, 0);
        s.lineTo(0, b * 0.42);
        s.closePath();
        return new THREE.ExtrudeGeometry(s, { depth: d + 0.6, bevelEnabled: false });
    }, [b, d]);
    const avstand = pos.length();
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const g = gruppe.current;
        if (g) {
            const mal = synlig ? 1 : 0.001;
            g.scale.y = forste.current ? mal : damp(g.scale.y, mal, 2.2, dt);
            g.visible = g.scale.y > 0.01;
        }
        const mal = lysFor(modus, beat, id, beatTid.current, avstand);
        for (const m of lys.current) {
            if (m)
                m.emissiveIntensity = forste.current ? mal : damp(m.emissiveIntensity, mal, 3, dt);
        }
        forste.current = false;
    });
    const vinduer: [number, number, number][] = [];
    const nFront = b > 8 ? 4 : 2;
    for (let i = 0; i < nFront; i++) {
        const x = -b / 2 + (b / (nFront + 1)) * (i + 1);
        if (nFront === 2 || i !== 1) vinduer.push([x, h * 0.55, d / 2 + 0.03]);
    }
    const nSide = d > 6 ? 3 : 1;
    for (let i = 0; i < nSide; i++) {
        vinduer.push([b / 2 + 0.03, h * 0.55, -d / 2 + (d / (nSide + 1)) * (i + 1)]);
    }
    return (
        <group ref={gruppe} position={pos}>
            <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[b, h, d]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh geometry={tak} position={[0, h, -d / 2 - 0.3]}>
                <meshStandardMaterial color="#eef2f8" emissive="#8a9cbc" emissiveIntensity={0.3} />
            </mesh>
            {vinduer.map((p, i) => (
                <mesh key={i} position={p} rotation={[0, p[0] > b / 2 ? Math.PI / 2 : 0, 0]}>
                    <planeGeometry args={[0.8, 0.9]} />
                    <meshStandardMaterial
                        ref={(m) => {
                            lys.current[i] = m;
                        }}
                        color="#4a3a20"
                        emissive="#ffc861"
                        emissiveIntensity={1.8}
                    />
                </mesh>
            ))}
            {/* Dør */}
            <mesh position={[0, 0.9, d / 2 + 0.02]}>
                <planeGeometry args={[1, 1.8]} />
                <meshStandardMaterial color="#3a2a1c" />
            </mesh>
            {kors && (
                <group position={[0, h + b * 0.42 + 0.7, d / 2 - 0.4]}>
                    <mesh>
                        <boxGeometry args={[0.16, 1.2, 0.16]} />
                        <meshStandardMaterial color="#2a1d12" />
                    </mesh>
                    <mesh position={[0, 0.2, 0]}>
                        <boxGeometry args={[0.6, 0.14, 0.14]} />
                        <meshStandardMaterial color="#2a1d12" />
                    </mesh>
                </group>
            )}
        </group>
    );
}

/** Kirka: hvit, med tårn og spir. */
function Kirke({
    modus,
    beat,
    beatTid,
    playing,
}: {
    modus: Modus;
    beat: number;
    beatTid: React.MutableRefObject<number>;
    playing: boolean;
}) {
    const lys = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = lysFor(modus, beat, 'kirke', beatTid.current, KIRKE.length());
        for (const m of lys.current) {
            if (m)
                m.emissiveIntensity = forste.current ? mal : damp(m.emissiveIntensity, mal, 3, dt);
        }
        forste.current = false;
    });
    return (
        <group position={KIRKE}>
            <mesh position={[0, 2.4, 0]}>
                <boxGeometry args={[7, 4.8, 12]} />
                <meshStandardMaterial color="#f1f3f6" emissive="#8a9cbc" emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[0, 4.8, -6.3]} rotation={[0, 0, 0]}>
                <extrudeGeometry
                    args={[
                        (() => {
                            const s = new THREE.Shape();
                            s.moveTo(-3.85, 0);
                            s.lineTo(3.85, 0);
                            s.lineTo(0, 3);
                            s.closePath();
                            return s;
                        })(),
                        { depth: 12.6, bevelEnabled: false },
                    ]}
                />
                <meshStandardMaterial color="#eef2f8" emissive="#8a9cbc" emissiveIntensity={0.3} />
            </mesh>
            <mesh position={[0, 4.2, 7.2]}>
                <boxGeometry args={[2.6, 8.4, 2.6]} />
                <meshStandardMaterial color="#f1f3f6" emissive="#8a9cbc" emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[0, 10.2, 7.2]}>
                <coneGeometry args={[1.9, 3.6, 4]} />
                <meshStandardMaterial color="#7f1d1d" flatShading />
            </mesh>
            {[-3, 0, 3].map((z, i) => (
                <mesh key={z} position={[3.53, 2.6, z]} rotation={[0, Math.PI / 2, 0]}>
                    <planeGeometry args={[1, 1.8]} />
                    <meshStandardMaterial
                        ref={(m) => {
                            lys.current[i] = m;
                        }}
                        color="#4a3a20"
                        emissive="#ffd88a"
                        emissiveIntensity={0.9}
                    />
                </mesh>
            ))}
        </group>
    );
}

/** Trær rundt bygda, frøet så de står likt hver gang og ikke inni husene. */
function Skog() {
    const ref = useRef<THREE.InstancedMesh>(null);
    const [punkter] = useState(() => {
        const ut: [number, number, number][] = [];
        for (let i = 0; ut.length < 46 && i < 400; i++) {
            const x = (frø(i) - 0.5) * 140;
            const z = -70 + frø(i + 500) * 110;
            const nær = (px: number, pz: number, r: number) => Math.hypot(x - px, z - pz) < r;
            if (nær(0, 0, 12) || nær(KIRKE.x, KIRKE.z, 12) || nær(SKOLE.x, SKOLE.z, 13)) continue;
            if (nær(RETNING_V.x, RETNING_V.z, 9) || nær(RETNING_H.x, RETNING_H.z, 9)) continue;
            if (HUS.some(([hx, hz]) => nær(hx, hz, 5))) continue;
            if (z > 16) continue;
            ut.push([x, z, 0.7 + frø(i + 900) * 0.6]);
        }
        return ut;
    });
    useFrame(() => {
        const m = ref.current;
        if (!m || m.userData.satt) return;
        const o = new THREE.Object3D();
        punkter.forEach(([x, z, s], i) => {
            o.position.set(x, 2.6 * s, z);
            o.scale.set(s, s, s);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
        m.userData.satt = true;
    });
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, punkter.length]}
            frustumCulled={false}
        >
            <coneGeometry args={[1.7, 5.2, 7]} />
            <meshStandardMaterial
                color="#2f4a3a"
                emissive="#1c2d24"
                emissiveIntensity={0.4}
                flatShading
            />
        </instancedMesh>
    );
}

/** En person: kropp og hode. */
function Person({
    pos,
    farge,
    hoyde = 1.1,
}: {
    pos: [number, number, number];
    farge: string;
    hoyde?: number;
}) {
    return (
        <group position={pos}>
            <mesh position={[0, hoyde / 2, 0]}>
                <cylinderGeometry args={[0.24, 0.3, hoyde, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, hoyde + 0.22, 0]}>
                <sphereGeometry args={[0.2, 32, 24]} />
                <meshStandardMaterial color="#e2bf9c" />
            </mesh>
        </group>
    );
}

/** Møtelederen går fra bygda inn til bedehuset. */
function Vandrer({ beatTid }: { beatTid: React.MutableRefObject<number> }) {
    const ref = useRef<THREE.Group>(null);
    useFrame(() => {
        const g = ref.current;
        if (!g) return;
        const k = THREE.MathUtils.smoothstep(beatTid.current, 0.3, 4);
        g.position.set(THREE.MathUtils.lerp(-6, 0, k), 0, THREE.MathUtils.lerp(11, 5.2, k));
    });
    return (
        <group ref={ref} position={[-6, 0, 11]}>
            <Person pos={[0, 0, 0]} farge="#1e3a5f" hoyde={1.3} />
        </group>
    );
}

/** Snitt av bedehuset inne: benker, tretti mennesker, vedovn og predikant. */
function Inne({
    modus,
    beat,
    beatTid,
}: {
    modus: Modus;
    beat: number;
    beatTid: React.MutableRefObject<number>;
}) {
    const kropper = useRef<THREE.InstancedMesh>(null);
    const hoder = useRef<THREE.InstancedMesh>(null);
    const noter = useRef<THREE.Group>(null);
    const [seter] = useState(() => {
        const ut: [number, number][] = [];
        for (const z of [-2.4, -0.8, 0.8, 2.4, 4.0]) {
            for (const x of [-2.9, -2.1, -1.3, 1.3, 2.1, 2.9]) ut.push([x, z]);
        }
        return ut;
    });
    useFrame(() => {
        const k = kropper.current;
        const h = hoder.current;
        if (k && h && !k.userData.satt) {
            const o = new THREE.Object3D();
            const farger = ['#1e3a5f', '#7f1d1d', '#374151', '#14532d', '#78350f', '#1f2937'];
            const c = new THREE.Color();
            seter.forEach(([x, z], i) => {
                o.position.set(INN.x + x, 0.9, INN.z + z + 0.1);
                o.updateMatrix();
                k.setMatrixAt(i, o.matrix);
                c.set(farger[Math.floor(frø(i + 40) * farger.length)]);
                k.setColorAt(i, c);
                o.position.set(INN.x + x, 1.42, INN.z + z + 0.1);
                o.updateMatrix();
                h.setMatrixAt(i, o.matrix);
            });
            k.instanceMatrix.needsUpdate = true;
            if (k.instanceColor) k.instanceColor.needsUpdate = true;
            h.instanceMatrix.needsUpdate = true;
            k.userData.satt = true;
        }
        const n = noter.current;
        if (n) {
            n.visible = modus === 'samling' && beat === 1;
            n.position.y = Math.min(beatTid.current * 0.5, 1.2);
        }
    });
    const visBekjenn = modus === 'samling' && beat === 2;
    const visBord = modus === 'samling' && beat === 3;
    return (
        <group>
            {/* Gulv og vegger: et snitt uten tak og forvegg */}
            <mesh position={inn(0, 0.05, -0.5)}>
                <boxGeometry args={[8.4, 0.1, 12]} />
                <meshStandardMaterial color="#a77b4f" />
            </mesh>
            <mesh position={inn(0, 1.6, -6.5)}>
                <boxGeometry args={[8.4, 3.2, 0.2]} />
                <meshStandardMaterial color="#c49a6c" />
            </mesh>
            {[-4.2, 4.2].map((x) => (
                <group key={x}>
                    <mesh position={inn(x, 1.6, -0.5)}>
                        <boxGeometry args={[0.2, 3.2, 12]} />
                        <meshStandardMaterial color="#b88d5f" />
                    </mesh>
                </group>
            ))}
            {/* Benker */}
            {[-2.4, -0.8, 0.8, 2.4, 4.0].map((z) =>
                [-2.1, 2.1].map((x) => (
                    <group key={`${x}${z}`}>
                        <mesh position={inn(x, 0.45, z + 0.15)}>
                            <boxGeometry args={[2.6, 0.12, 0.55]} />
                            <meshStandardMaterial color="#7a5232" />
                        </mesh>
                        <mesh position={inn(x, 0.75, z + 0.48)}>
                            <boxGeometry args={[2.6, 0.6, 0.1]} />
                            <meshStandardMaterial color="#7a5232" />
                        </mesh>
                    </group>
                ))
            )}
            <instancedMesh
                ref={kropper}
                args={[undefined, undefined, seter.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.22, 0.27, 0.8, 14]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh
                ref={hoder}
                args={[undefined, undefined, seter.length]}
                frustumCulled={false}
            >
                <sphereGeometry args={[0.19, 32, 24]} />
                <meshStandardMaterial color="#e2bf9c" />
            </instancedMesh>
            {/* Predikanten og en enkel talerstol */}
            <Person pos={[INN.x, 0.1, INN.z - 5.1]} farge="#111827" hoyde={1.3} />
            <mesh position={inn(0, 0.6, -4.5)}>
                <boxGeometry args={[0.9, 1.1, 0.5]} />
                <meshStandardMaterial color="#6b4a2c" />
            </mesh>
            {/* Vedovnen */}
            <group position={inn(3.3, 0, -5.3)}>
                <mesh position={[0, 0.6, 0]}>
                    <boxGeometry args={[0.9, 1.2, 0.8]} />
                    <meshStandardMaterial color="#1f1f1f" />
                </mesh>
                <mesh position={[0, 0.55, 0.41]}>
                    <planeGeometry args={[0.5, 0.35]} />
                    <meshStandardMaterial
                        color="#7c2d12"
                        emissive="#ff7a1a"
                        emissiveIntensity={2.4}
                    />
                </mesh>
                <mesh position={[0, 2.2, 0]}>
                    <cylinderGeometry args={[0.12, 0.12, 2, 10]} />
                    <meshStandardMaterial color="#1f1f1f" />
                </mesh>
                <pointLight position={[0, 1, 1]} color="#ff9a4a" intensity={6} distance={9} />
            </group>
            <pointLight position={[INN.x, 4, INN.z]} color="#ffd9a0" intensity={10} distance={18} />

            {/* Salmesang: noter som stiger */}
            <group ref={noter} visible={false}>
                {[
                    [-2.4, 2.2, 1.5],
                    [-1.4, 2.6, -0.6],
                    [1.6, 2.3, 0.9],
                    [2.6, 2.7, -1.5],
                    [0, 2.9, 2.6],
                    [-2.9, 2.8, -2.2],
                ].map(([x, y, z], i) => (
                    <group key={i} position={inn(x, y, z)}>
                        <mesh>
                            <sphereGeometry args={[0.14, 16, 12]} />
                            <meshStandardMaterial
                                color="#1e3a8a"
                                emissive="#3b82f6"
                                emissiveIntensity={0.8}
                            />
                        </mesh>
                        <mesh position={[0.12, 0.3, 0]}>
                            <boxGeometry args={[0.04, 0.6, 0.04]} />
                            <meshStandardMaterial
                                color="#1e3a8a"
                                emissive="#3b82f6"
                                emissiveIntensity={0.8}
                            />
                        </mesh>
                    </group>
                ))}
            </group>

            {/* Syndsbekjennelsen: lederen legger hendene på hodet */}
            {visBekjenn && (
                <group>
                    <Person pos={[INN.x - 2.2, 0.1, INN.z - 4.3]} farge="#7f1d1d" hoyde={1.15} />
                    <Person pos={[INN.x - 1.3, 0.1, INN.z - 4.5]} farge="#1e3a5f" hoyde={1.35} />
                    <mesh position={inn(-1.75, 1.55, -4.4)} rotation={[0, 0, 0.5]}>
                        <boxGeometry args={[0.85, 0.12, 0.14]} />
                        <meshStandardMaterial color="#1e3a5f" />
                    </mesh>
                    <mesh position={inn(-2.15, 1.55, -4.32)}>
                        <sphereGeometry args={[0.1, 16, 12]} />
                        <meshStandardMaterial color="#e2bf9c" />
                    </mesh>
                </group>
            )}

            {/* Nattverden: brød og vin på et bord */}
            {visBord && (
                <group position={inn(0, 0, -3.4)}>
                    <mesh position={[0, 0.7, 0]}>
                        <boxGeometry args={[1.8, 0.08, 0.8]} />
                        <meshStandardMaterial color="#f8fafc" />
                    </mesh>
                    {[-0.75, 0.75].map((x) => (
                        <mesh key={x} position={[x, 0.35, 0]}>
                            <boxGeometry args={[0.08, 0.7, 0.6]} />
                            <meshStandardMaterial color="#6b4a2c" />
                        </mesh>
                    ))}
                    <mesh position={[-0.35, 0.82, 0]}>
                        <boxGeometry args={[0.5, 0.16, 0.3]} />
                        <meshStandardMaterial color="#d6a25c" />
                    </mesh>
                    <mesh position={[0.4, 0.9, 0]}>
                        <cylinderGeometry args={[0.11, 0.07, 0.3, 16]} />
                        <meshStandardMaterial color="#a16207" metalness={0.4} roughness={0.4} />
                    </mesh>
                </group>
            )}
        </group>
    );
}
