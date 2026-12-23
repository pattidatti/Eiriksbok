import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles3d';
import { rolig } from '../../stil/kamera';

/**
 * Vidda i Sápmi, i 3D, og fotballbanen som artikkelen bruker som bilde.
 *
 * «vidda»: reinflokken med snøscooteren, beitet som trenger store områder.
 * «grenser»: grensestolper reiser seg tvers over vidda, men folket og reinen er der fortsatt.
 * «fotball»: elleve mot tre på en bane, like regler, og vernet foran det lille laget.
 * «beite»: beitelandet som tilhører hele fellesskapet, og hvert enkelt menneske i gruppa.
 */

type Modus = 'vidda' | 'grenser' | 'fotball' | 'beite';
type Plasser = (id: string, x: number, y: number, synlig: boolean) => void;

const ORANSJE = '#c2410c';
const BLA = '#1d4ed8';
const ROD = '#b91c1c';
const GRONN = '#0f766e';

/** Fotballbanen ligger et stykke unna vidda. */
const F = v(400, 0, 0);
const f = (x: number, y: number, z: number) => v(F.x + x, F.y + y, F.z + z);

/** Midten av reinflokken. */
const FLOKK = v(0, 0, 0);
const ANTALL_REIN = 24;

/** Folket ved flokken. */
const FOLK: [number, number][] = [
    [-6.5, 12.5],
    [-5.2, 13.6],
    [-7.6, 14.0],
    [-4.4, 11.8],
    [-8.4, 12.2],
    [-6.0, 15.2],
    [-3.6, 14.4],
];

interface Merke {
    tekst: string;
    pos: THREE.Vector3;
    farge: string;
}

const MERKER: Record<string, Merke> = {
    flokk: { tekst: 'Reinflokken', pos: v(2, 3.4, -2), farge: ORANSJE },
    scooter: { tekst: 'Snøscooter', pos: v(-12, 3.2, 2), farge: '#475569' },
    beite: { tekst: 'Beite: store områder', pos: v(0, 6, -26), farge: GRONN },
    samene: { tekst: 'Samene', pos: v(-6, 4.4, 13.5), farge: ORANSJE },
    grense: { tekst: 'Grenser mellom landene', pos: v(0, 6, -8), farge: ROD },
    fortsatt: { tekst: 'Folket og reinen: fortsatt her', pos: v(-4, 4.6, 8), farge: ORANSJE },
    selv: { tekst: 'Rett til å si selv hvem de er', pos: v(-6, 4.4, 13.5), farge: ORANSJE },
    blaa: { tekst: '11 spillere', pos: f(-12, 3.5, 17), farge: BLA },
    oransje: { tekst: '3 spillere', pos: f(22, 3.5, 13), farge: ORANSJE },
    like: { tekst: 'Like mye verdt', pos: f(0, 3.5, 3), farge: GRONN },
    dommer: { tekst: 'Dommeren: samme regler', pos: f(0, 3.6, -14), farge: '#111827' },
    blaa2: { tekst: '11 spillere', pos: f(0, 3.5, 17), farge: BLA },
    flertall: { tekst: 'Flertallet', pos: f(0, 3.5, 17), farge: BLA },
    faa: { tekst: 'Kan bli overkjørt', pos: f(23, 3.5, 13), farge: ORANSJE },
    gruppe: { tekst: 'Hele gruppen', pos: v(-6, 4.4, 13.5), farge: ORANSJE },
    fellesskap: { tekst: 'Beitelandet: hele fellesskapet', pos: v(0, 6, -26), farge: GRONN },
    enkelt: { tekst: 'Hvert enkelt menneske', pos: v(-4.4, 3.0, 11.8), farge: BLA },
    nord: { tekst: 'Land og natur i nord', pos: v(0, 9, -40), farge: GRONN },
};

interface BeatSpek {
    tittel?: string;
    merker: string[];
    kort?: { tekst: string; farge: string };
}

const BEATS: Record<Modus, BeatSpek[]> = {
    vidda: [
        { tittel: 'Vidda, langt mot nord', merker: ['flokk', 'scooter'] },
        { tittel: 'Reindrift: en viktig del av samisk kultur', merker: ['beite'] },
        {
            tittel: 'Hvem bodde her først?',
            merker: [],
            kort: {
                tekst: 'Mange svarer: vikingene, eller bøndene i steinalderen',
                farge: '#475569',
            },
        },
        { tittel: 'Her lenge før det fantes et land som het Norge', merker: ['samene'] },
    ],
    grenser: [
        { tittel: 'Vidda før grensene', merker: [] },
        { tittel: 'Grenser blir trukket', merker: ['grense'] },
        {
            merker: ['fortsatt'],
            kort: {
                tekst: 'Der før grensene, og fortsatt egen kultur: begge kravene',
                farge: GRONN,
            },
        },
        {
            tittel: 'Selvidentifikasjon',
            merker: ['selv'],
        },
    ],
    fotball: [
        { tittel: 'Er ikke alle like mye verdt?', merker: [] },
        { tittel: 'Urfolk: de samme menneskerettighetene som alle andre', merker: ['like'] },
        { tittel: 'Elleve mot tre', merker: ['blaa', 'oransje'] },
        { tittel: 'Like regler for begge', merker: ['blaa2', 'oransje', 'dommer'] },
        { tittel: 'Urfolk: som regel ikke de med mest makt', merker: ['flertall', 'faa'] },
        {
            merker: [],
            kort: { tekst: 'Ekstra rettigheter: språket, landet og levemåten', farge: ORANSJE },
        },
    ],
    beite: [
        { tittel: 'Felles for hele gruppen', merker: ['gruppe'] },
        { tittel: 'Retten til beitelandet', merker: ['fellesskap'] },
        {
            tittel: 'Rettighetene har grenser',
            merker: ['enkelt'],
            kort: {
                tekst: 'Retten til egen kultur veies opp mot rettighetene til hvert enkelt menneske',
                farge: BLA,
            },
        },
        {
            tittel: 'Rettighetene har grenser',
            merker: ['enkelt'],
            kort: {
                tekst: 'Kultur er ingen unnskyldning for tvangsekteskap',
                farge: ROD,
            },
        },
        {
            merker: ['nord'],
            kort: {
                tekst: 'Klimaet endrer seg, og flere vil ha tak i ressursene i nord',
                farge: GRONN,
            },
        },
    ],
};

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'vidda') {
        switch (beat) {
            case 0:
                return { pos: v(15 - rolig(t) * 0.2, 3.4, 17), se: v(-1, 1.2, 0) };
            case 1:
                return { pos: v(26, 30, 54), se: v(0, 0, -8) };
            case 2:
                return { pos: v(-24, 7, 26), se: v(0, 1.5, -2) };
            default:
                return { pos: v(10, 6, 30), se: v(-4, 1.6, 8) };
        }
    }
    if (modus === 'grenser') {
        switch (beat) {
            case 0:
                return { pos: v(0, 34, 62), se: v(0, 0, -4) };
            case 1:
                return { pos: v(0, 48, 58), se: v(0, 0, -8) };
            case 2:
                return { pos: v(14, 9, 26), se: v(-2, 1, 0) };
            default:
                return { pos: v(4, 4.2, 25), se: v(-5, 1.6, 12) };
        }
    }
    if (modus === 'fotball') {
        switch (beat) {
            case 0:
                return { pos: f(0, 34, 40), se: f(0, 0, 0) };
            case 1:
                return { pos: f(-22, 24, 34), se: f(0, 0, 0) };
            case 2:
                return { pos: f(0, 42, 42), se: f(0, 0, -2) };
            case 3:
            case 4:
                return { pos: f(6, 40, 40), se: f(8, 0, -2) };
            default:
                return { pos: f(34, 18, 30), se: f(12, 1, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(8, 6, 28), se: v(-4, 1.4, 8) };
        case 1:
            return { pos: v(22, 30, 50), se: v(0, 0, -10) };
        case 2:
            return { pos: v(-2, 5, 27), se: v(-8, 1.6, 12) };
        case 3:
            return { pos: v(-16, 3.2, 20), se: v(-4, 1.8, 12.5) };
        default:
            return { pos: v(10, 40 + rolig(t) * 0.3, 70), se: v(0, 0, -30) };
    }
}

export function UrfolkVidda({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'vidda';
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

    const fotball = modus === 'fotball';
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: fotball ? '#9fc5e8' : '#bcd3ea' }}
        >
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [16, 5, 24], near: 0.1, far: 700 }}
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

    if (modus === 'fotball') {
        return <Fotball beat={beat} playing={playing} />;
    }

    const visScooter = modus === 'vidda' && beat <= 2;
    const visBeite = (modus === 'vidda' && beat === 1) || (modus === 'beite' && beat === 1);
    const visFolk = (modus === 'vidda' && beat === 3) || modus === 'grenser' || modus === 'beite';
    const fremhevet = modus === 'beite' && (beat === 2 || beat === 3) ? 3 : -1;
    return (
        <>
            <color attach="background" args={['#bcd3ea']} />
            <fog attach="fog" args={['#d3e1f0', 70, 260]} />
            <hemisphereLight args={['#e3eefb', '#8a9bb3', 1.25]} />
            <directionalLight position={[-40, 50, 30]} intensity={0.9} color="#fff4e0" />

            <Landskap />
            <Flokk beatTid={beatTid} beat={beat} modus={modus} />
            {visScooter && <Scooter beatTid={beatTid} />}
            {visFolk && <Folket fremhevet={fremhevet} />}
            {visBeite && <Beite />}
            {modus === 'grenser' && beat >= 1 && <Grenser beatTid={beatTid} beat={beat} />}
        </>
    );
}

/* ------------------------------- Landskapet ------------------------------ */

function Landskap() {
    const hauger = useMemo(
        () =>
            Array.from({ length: 10 }, (_, i) => ({
                x: (frø(i + 1) - 0.5) * 220,
                z: -40 - frø(i + 20) * 120,
                sx: 18 + frø(i + 40) * 22,
                sy: 3 + frø(i + 60) * 6,
            })),
        []
    );
    const fjell = [
        [-120, -190, 40, 34],
        [-50, -210, 46, 40],
        [30, -200, 38, 30],
        [110, -195, 44, 36],
    ];
    const steiner = useMemo(
        () =>
            Array.from({ length: 30 }, (_, i) => ({
                x: (frø(i + 300) - 0.5) * 120,
                z: (frø(i + 400) - 0.5) * 90,
                s: 0.3 + frø(i + 500) * 0.7,
            })).filter((s) => Math.hypot(s.x, s.z) > 14),
        []
    );
    const steinRef = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = steinRef.current;
        if (!m) return;
        const o = new THREE.Object3D();
        steiner.forEach((s, i) => {
            o.position.set(s.x, s.s * 0.3, s.z);
            o.scale.set(s.s * 1.4, s.s, s.s * 1.1);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
    }, [steiner]);
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]}>
                <planeGeometry args={[700, 500]} />
                <meshStandardMaterial color="#eef3f8" emissive="#9fb2c8" emissiveIntensity={0.3} />
            </mesh>
            {hauger.map((h, i) => (
                <mesh key={i} position={[h.x, 0, h.z]} scale={[h.sx, h.sy, h.sx * 0.7]}>
                    <sphereGeometry args={[1, 20, 12]} />
                    <meshStandardMaterial
                        color="#e9eff6"
                        emissive="#a9b9cc"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            ))}
            {fjell.map(([x, z, r, h], i) => (
                <mesh key={i} position={[x, h / 2 - 1, z]}>
                    <coneGeometry args={[r, h, 7]} />
                    <meshStandardMaterial
                        color="#dfe7f0"
                        flatShading
                        emissive="#8796ab"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            ))}
            <instancedMesh
                ref={steinRef}
                args={[undefined, undefined, steiner.length]}
                frustumCulled={false}
            >
                <dodecahedronGeometry args={[1, 0]} />
                <meshStandardMaterial color="#6b7280" flatShading />
            </instancedMesh>
        </>
    );
}

/* ------------------------------- Reinflokken ----------------------------- */

interface Rein {
    x: number;
    z: number;
    vinkel: number;
    s: number;
}

function Flokk({
    beatTid,
    beat,
    modus,
}: {
    beatTid: React.RefObject<number>;
    beat: number;
    modus: Modus;
}) {
    const rein = useMemo<Rein[]>(
        () =>
            Array.from({ length: ANTALL_REIN }, (_, i) => {
                const r = 2 + frø(i + 7) * 9;
                const a = frø(i + 70) * Math.PI * 2;
                return {
                    x: FLOKK.x + Math.cos(a) * r * 1.3,
                    z: FLOKK.z + Math.sin(a) * r * 0.8 - 2,
                    vinkel: (frø(i + 170) - 0.5) * 0.9,
                    s: 0.85 + frø(i + 270) * 0.3,
                };
            }),
        []
    );
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const bein = useRef<THREE.InstancedMesh>(null);
    const gevir = useRef<THREE.InstancedMesh>(null);
    const o = useMemo(() => new THREE.Object3D(), []);
    const del = useMemo(() => new THREE.Object3D(), []);

    // Flokken trekker sakte mot vest i åpningen, ellers står den og beiter.
    const trekker = modus === 'vidda' && beat === 0;

    useFrame(() => {
        const t = beatTid.current ?? 0;
        const drift = trekker ? Math.min(t, 10) * 0.35 : 0;
        rein.forEach((r, i) => {
            o.position.set(r.x - drift, 0, r.z);
            o.rotation.set(0, r.vinkel + Math.PI, 0);
            o.scale.setScalar(r.s);
            o.updateMatrix();
            const settDel = (
                ref: React.RefObject<THREE.InstancedMesh | null>,
                idx: number,
                x: number,
                y: number,
                z: number,
                sx: number,
                sy: number,
                sz: number,
                rz = 0
            ) => {
                del.position.set(x, y, z);
                del.rotation.set(0, 0, rz);
                del.scale.set(sx, sy, sz);
                del.updateMatrix();
                del.matrix.premultiply(o.matrix);
                ref.current?.setMatrixAt(idx, del.matrix);
            };
            settDel(kropp, i, 0, 1.15, 0, 1.7, 0.75, 0.7);
            // Halsen og hodet foran (lokal +x).
            settDel(hode, i * 2, 0.95, 1.55, 0, 0.55, 0.5, 0.35, 0.7);
            settDel(hode, i * 2 + 1, 1.25, 1.85, 0, 0.55, 0.32, 0.3);
            [
                [-0.6, -0.22],
                [-0.6, 0.22],
                [0.6, -0.22],
                [0.6, 0.22],
            ].forEach(([bx, bz], j) => settDel(bein, i * 4 + j, bx, 0.45, bz, 0.13, 0.9, 0.13));
            settDel(gevir, i * 2, 1.1, 2.35, -0.15, 0.08, 0.75, 0.08, -0.4);
            settDel(gevir, i * 2 + 1, 1.1, 2.35, 0.15, 0.08, 0.75, 0.08, -0.4);
        });
        for (const ref of [kropp, hode, bein, gevir]) {
            if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
        }
    });

    return (
        <>
            <instancedMesh
                ref={kropp}
                args={[undefined, undefined, ANTALL_REIN]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#6f5d4b" />
            </instancedMesh>
            <instancedMesh
                ref={hode}
                args={[undefined, undefined, ANTALL_REIN * 2]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#8a7763" />
            </instancedMesh>
            <instancedMesh
                ref={bein}
                args={[undefined, undefined, ANTALL_REIN * 4]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#4a3f35" />
            </instancedMesh>
            <instancedMesh
                ref={gevir}
                args={[undefined, undefined, ANTALL_REIN * 2]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#d9c9a6" />
            </instancedMesh>
        </>
    );
}

function Scooter({ beatTid }: { beatTid: React.RefObject<number> }) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(() => v(-12, 0, 1.5));
    useFrame(() => {
        const t = beatTid.current ?? 0;
        if (ref.current) ref.current.position.set(start.x - Math.min(t, 10) * 0.35, 0, start.z);
    });
    return (
        <group ref={ref} position={[start.x, start.y, start.z]} rotation={[0, Math.PI, 0]}>
            <mesh position={[0, 0.7, 0]}>
                <boxGeometry args={[2.4, 0.7, 1.0]} />
                <meshStandardMaterial color="#b91c1c" />
            </mesh>
            <mesh position={[-0.3, 1.15, 0]}>
                <boxGeometry args={[1.2, 0.25, 0.8]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[1.4, 0.15, -0.45]}>
                <boxGeometry args={[1.4, 0.1, 0.22]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            <mesh position={[1.4, 0.15, 0.45]}>
                <boxGeometry args={[1.4, 0.1, 0.22]} />
                <meshStandardMaterial color="#1f2937" />
            </mesh>
            <Person x={-0.3} z={0} y={1.1} farge="#1e3a8a" />
        </group>
    );
}

/** En person i kofte: blå kropp, rød kant, hode og lue. */
function Person({
    x,
    z,
    y = 0,
    farge = '#1e3a8a',
}: {
    x: number;
    z: number;
    y?: number;
    farge?: string;
}) {
    return (
        <group position={[x, y, z]}>
            <mesh position={[0, 0.8, 0]}>
                <cylinderGeometry args={[0.32, 0.48, 1.6, 16]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
                <cylinderGeometry args={[0.49, 0.5, 0.18, 16]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
            <mesh position={[0, 1.88, 0]}>
                <sphereGeometry args={[0.3, 32, 24]} />
                <meshStandardMaterial color="#e8c2a0" />
            </mesh>
            <mesh position={[0, 2.18, 0]}>
                <cylinderGeometry args={[0.26, 0.3, 0.22, 16]} />
                <meshStandardMaterial color="#dc2626" />
            </mesh>
        </group>
    );
}

function Folket({ fremhevet }: { fremhevet: number }) {
    return (
        <>
            {FOLK.map(([x, z], i) => (
                <Person key={i} x={x} z={z} farge={i % 3 === 1 ? '#0f766e' : '#1e3a8a'} />
            ))}
            {fremhevet >= 0 && (
                <mesh
                    position={[FOLK[fremhevet][0], 0.06, FOLK[fremhevet][1]]}
                    rotation={[-Math.PI / 2, 0, 0]}
                >
                    <ringGeometry args={[0.8, 1.1, 32]} />
                    <meshBasicMaterial color={BLA} />
                </mesh>
            )}
        </>
    );
}

function Beite() {
    return (
        <>
            <mesh position={[0, 0.05, -6]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4, 1, 1]}>
                <circleGeometry args={[30, 64]} />
                <meshBasicMaterial color={GRONN} transparent opacity={0.16} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0.08, -6]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4, 1, 1]}>
                <ringGeometry args={[29.2, 30, 96]} />
                <meshBasicMaterial color={GRONN} />
            </mesh>
        </>
    );
}

/* -------------------------------- Grensene ------------------------------- */

/** Tre grenselinjer som møtes i en røys nord for flokken. */
const ROYS = v(0, 0, -10);
const LINJER: THREE.Vector3[] = [v(-110, 0, 60), v(110, 0, 60), v(0, 0, -150)];

function Grenser({ beatTid, beat }: { beatTid: React.RefObject<number>; beat: number }) {
    const stolper = useMemo(() => {
        const ut: { pos: THREE.Vector3; avstand: number }[] = [];
        for (const ende of LINJER) {
            const lengde = ende.distanceTo(ROYS);
            for (let d = 4; d < lengde; d += 6) {
                ut.push({ pos: ROYS.clone().lerp(ende, d / lengde), avstand: d });
            }
        }
        return ut;
    }, []);
    const stolpeRef = useRef<THREE.InstancedMesh>(null);
    const o = useMemo(() => new THREE.Object3D(), []);
    const strekRef = useRef<(THREE.Group | null)[]>([]);
    useFrame(() => {
        const t = beatTid.current ?? 0;
        const vokst = (avstand: number) =>
            beat >= 2 ? 1 : THREE.MathUtils.clamp((t * 40 - avstand) / 8, 0, 1);
        stolper.forEach((s, i) => {
            o.position.set(s.pos.x, 0, s.pos.z);
            o.scale.set(1, Math.max(0.001, vokst(s.avstand)), 1);
            o.updateMatrix();
            stolpeRef.current?.setMatrixAt(i, o.matrix);
        });
        if (stolpeRef.current) stolpeRef.current.instanceMatrix.needsUpdate = true;
        LINJER.forEach((ende, i) => {
            const m = strekRef.current[i];
            if (!m) return;
            const lengde = ende.distanceTo(ROYS);
            const k = beat >= 2 ? 1 : THREE.MathUtils.clamp((t * 40) / lengde, 0, 1);
            m.scale.set(1, 1, Math.max(0.001, k));
        });
    });
    return (
        <>
            <instancedMesh
                ref={stolpeRef}
                args={[undefined, undefined, stolper.length]}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.18, 0.22, 2.6, 8]} />
                <meshStandardMaterial color="#facc15" emissive="#a16207" emissiveIntensity={0.3} />
            </instancedMesh>
            {LINJER.map((ende, i) => {
                const lengde = ende.distanceTo(ROYS);
                const vinkel = Math.atan2(ende.x - ROYS.x, ende.z - ROYS.z);
                return (
                    <group key={i} position={[ROYS.x, 0.06, ROYS.z]} rotation={[0, vinkel, 0]}>
                        {/* Streken vokser fra røysa: gruppa skaleres langs +z */}
                        <group
                            ref={(m) => {
                                strekRef.current[i] = m;
                            }}
                        >
                            <mesh position={[0, 0, lengde / 2]}>
                                <boxGeometry args={[0.5, 0.06, lengde]} />
                                <meshBasicMaterial color={ROD} />
                            </mesh>
                        </group>
                    </group>
                );
            })}
            <mesh position={[ROYS.x, 1.2, ROYS.z]}>
                <coneGeometry args={[1.6, 2.6, 7]} />
                <meshStandardMaterial color="#78716c" flatShading />
            </mesh>
        </>
    );
}

/* -------------------------------- Fotball -------------------------------- */

const BLA_LAG: [number, number][] = [
    [-29, 0],
    [-20, -12],
    [-20, -4],
    [-20, 4],
    [-20, 12],
    [-10, -14],
    [-10, -5],
    [-10, 5],
    [-10, 14],
    [-3, -6],
    [-3, 6],
];
const ORANSJE_LAG: [number, number][] = [
    [29, 0],
    [19, -7],
    [19, 7],
];

function blaMal(beat: number, i: number): [number, number] {
    const [x, z] = BLA_LAG[i];
    if (beat < 3) return [x, z];
    return [x + (i === 0 ? 6 : 12), z * 0.85];
}

function Fotball({ beat, playing }: { beat: number; playing: boolean }) {
    const visLag = beat >= 2;
    const ballMal = beat >= 3 ? v(11, 0.5, 2) : v(0, 0.5, 0);
    const ballRef = useRef<THREE.Mesh>(null);
    const [ballStart] = useState(() => ballMal.clone());
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const b = ballRef.current;
        if (!b) return;
        b.position.x = damp(b.position.x, F.x + ballMal.x, 1.6, dt);
        b.position.z = damp(b.position.z, F.z + ballMal.z, 1.6, dt);
    });
    return (
        <>
            <color attach="background" args={['#9fc5e8']} />
            <fog attach="fog" args={['#b9d3ea', 90, 260]} />
            <hemisphereLight args={['#eef6ff', '#5b7a4a', 1.2]} />
            <directionalLight position={[F.x - 30, 50, 30]} intensity={0.9} color="#fff4e0" />

            {/* Gress rundt og selve banen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[F.x, -0.02, F.z]}>
                <planeGeometry args={[260, 200]} />
                <meshStandardMaterial color="#5f8f4e" />
            </mesh>
            {Array.from({ length: 8 }, (_, i) => (
                <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[F.x - 28 + i * 8, 0, F.z]}>
                    <planeGeometry args={[8, 40]} />
                    <meshStandardMaterial color={i % 2 ? '#3f8f3a' : '#47a042'} />
                </mesh>
            ))}
            <Linjer />
            <Mal x={-32} />
            <Mal x={32} />

            <mesh ref={ballRef} position={[F.x + ballStart.x, 0.5, F.z + ballStart.z]}>
                <sphereGeometry args={[0.5, 24, 16]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>

            {beat === 1 && (
                <>
                    <Spiller mal={[-2.5, 0]} farge="#1d4ed8" playing={playing} />
                    <Spiller mal={[2.5, 0]} farge="#ea580c" playing={playing} />
                </>
            )}
            {beat >= 3 && (
                <group position={[F.x, 0, F.z - 14]}>
                    <mesh position={[0, 1.0, 0]}>
                        <capsuleGeometry args={[0.55, 1.1, 6, 12]} />
                        <meshStandardMaterial color="#111827" />
                    </mesh>
                    <mesh position={[0, 2.35, 0]}>
                        <sphereGeometry args={[0.42, 32, 24]} />
                        <meshStandardMaterial color="#e8c2a0" />
                    </mesh>
                    <mesh position={[0.7, 1.6, 0]}>
                        <boxGeometry args={[0.1, 0.55, 0.4]} />
                        <meshStandardMaterial color="#facc15" />
                    </mesh>
                </group>
            )}
            {visLag &&
                BLA_LAG.map((_, i) => (
                    <Spiller
                        key={`b${i}`}
                        mal={blaMal(beat, i)}
                        farge="#1d4ed8"
                        playing={playing}
                    />
                ))}
            {visLag &&
                ORANSJE_LAG.map((p, i) => (
                    <Spiller key={`o${i}`} mal={p} farge="#ea580c" playing={playing} />
                ))}

            {beat >= 5 && (
                <mesh position={[F.x + 14.5, 2.4, F.z]}>
                    <boxGeometry args={[0.6, 4.8, 22]} />
                    <meshStandardMaterial
                        color="#fb923c"
                        transparent
                        opacity={0.45}
                        emissive="#c2410c"
                        emissiveIntensity={0.4}
                        depthWrite={false}
                    />
                </mesh>
            )}
        </>
    );
}

function Linjer() {
    const hvit = <meshBasicMaterial color="#ffffff" />;
    const strek = (x: number, z: number, bx: number, bz: number, k: string) => (
        <mesh key={k} position={[F.x + x, 0.03, F.z + z]}>
            <boxGeometry args={[bx, 0.04, bz]} />
            {hvit}
        </mesh>
    );
    return (
        <>
            {strek(0, -20, 64, 0.3, 'a')}
            {strek(0, 20, 64, 0.3, 'b')}
            {strek(-32, 0, 0.3, 40, 'c')}
            {strek(32, 0, 0.3, 40, 'd')}
            {strek(0, 0, 0.3, 40, 'e')}
            <mesh position={[F.x, 0.03, F.z]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[5, 5.3, 48]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>
        </>
    );
}

function Mal({ x }: { x: number }) {
    const s = Math.sign(x);
    return (
        <group position={[F.x + x + s * 0.6, 0, F.z]}>
            <mesh position={[0, 1.2, -3.6]}>
                <boxGeometry args={[0.25, 2.4, 0.25]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 1.2, 3.6]}>
                <boxGeometry args={[0.25, 2.4, 0.25]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 2.4, 0]}>
                <boxGeometry args={[0.25, 0.25, 7.45]} />
                <meshStandardMaterial color="#ffffff" />
            </mesh>
        </group>
    );
}

function Spiller({
    mal,
    farge,
    playing,
}: {
    mal: [number, number];
    farge: string;
    playing: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(() => mal);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const g = ref.current;
        if (!g) return;
        g.position.x = damp(g.position.x, F.x + mal[0], 2.2, dt);
        g.position.z = damp(g.position.z, F.z + mal[1], 2.2, dt);
    });
    return (
        <group ref={ref} position={[F.x + start[0], 0, F.z + start[1]]}>
            <mesh position={[0, 1.0, 0]}>
                <capsuleGeometry args={[0.55, 1.1, 6, 12]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 2.35, 0]}>
                <sphereGeometry args={[0.42, 32, 24]} />
                <meshStandardMaterial color="#e8c2a0" />
            </mesh>
        </group>
    );
}
