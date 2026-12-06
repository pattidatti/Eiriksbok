import { useCallback, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, fro, useKamera, v } from './felles3d';

/**
 * Selvstyre-trappa i 3D: fire store trinn i et arktisk landskap. Jo høyere opp, jo mer
 * bestemmer folket selv. Nuuk ligger på toppen. Trinnene er de samme som i artikkelens
 * SelvstyreTrappa.
 *
 * «nuuk»: tett på husene og parlamentet i Nuuk, så trekker kameraet seg ut og viser trappa.
 * «samer»: samene i fire land, først på bakken med grenser mellom, så på trappa.
 * «nunavut»: inuittene i Canada løftes opp til trinn 3, under Grønland.
 * «hele»: alle gruppene på hvert sitt trinn, og samene på to ulike trinn.
 */

type Modus = 'nuuk' | 'samer' | 'nunavut' | 'hele';
type Plasser = (id: string, x: number, y: number, synlig: boolean) => void;

const SAMEFARGE = '#1d4ed8';
const INUITTFARGE = '#0f766e';

/** Trinnene: bredde 16, dybde 14, høyde 4 per trinn. */
const BREDDE = 16;
const DYBDE = 14;
const HOYDE = 4;
const trinnX = (i: number) => (i - 2.5) * BREDDE;
const trinnY = (i: number) => i * HOYDE;

const TRINN = [
    { nr: 1, tittel: 'Ingen egen forsamling', farge: '#94a3b8' },
    { nr: 2, tittel: 'Eget folkevalgt organ', farge: '#7dd3fc' },
    { nr: 3, tittel: 'Eget område', farge: '#5eead4' },
    { nr: 4, tittel: 'Eget selvstyre', farge: '#86efac' },
];

type Figur = 'gronland' | 'nunavut' | 'norge' | 'sverige' | 'finland' | 'russland';

interface Plass {
    x: number;
    y: number;
    z: number;
}

/** Hvor hver figur står på hvert trinn (0 = bakken). */
function paTrinn(f: Figur, trinn: number): Plass {
    const forskyv: Record<Figur, [number, number]> = {
        gronland: [-4, 4],
        nunavut: [0, 3],
        norge: [-4.5, 3],
        sverige: [0, 3],
        finland: [4.5, 3],
        russland: [0, 3],
    };
    const [dx, dz] = forskyv[f];
    if (trinn === 0) return { x: trinnX(1) + dx, y: 0, z: 12 + dz };
    return { x: trinnX(trinn) + dx, y: trinnY(trinn), z: dz };
}

/** Samene på bakken før trappa: i en rad, med grenser mellom. */
const BAKKE: Record<string, Plass> = {
    norge: { x: -30, y: 0, z: 16 },
    sverige: { x: -21, y: 0, z: 16 },
    finland: { x: -12, y: 0, z: 16 },
    russland: { x: -3, y: 0, z: 16 },
};

interface BeatSpek {
    tittel?: string;
    figurer: Partial<Record<Figur, Plass>>;
    merker: string[];
    trinnMerke?: number;
    kort?: { tekst: string; tall?: number; farge: string };
    legende: boolean;
    ring?: Figur[];
}

const MERKER: Record<
    string,
    { tekst: string; farge: string; pos: () => THREE.Vector3; under?: boolean }
> = {
    nuuk: {
        tekst: 'Nuuk, hovedstaden på Grønland',
        farge: INUITTFARGE,
        pos: () => v(trinnX(4) + 3, trinnY(4) + 4.6, 3),
    },
    parlament: {
        tekst: 'Parlamentet',
        farge: '#b91c1c',
        pos: () => v(trinnX(4) + 3.5, trinnY(4) + 6.2, -3.5),
    },
    inuitter: {
        tekst: 'Inuittene: nesten alle som bor her',
        farge: INUITTFARGE,
        pos: () => v(trinnX(4) + 0.5, trinnY(4) + 3.4, 4.5),
    },
    norge: { tekst: 'Norge', farge: SAMEFARGE, pos: () => v(BAKKE.norge.x, 4.2, BAKKE.norge.z) },
    sverige: {
        tekst: 'Sverige',
        farge: SAMEFARGE,
        pos: () => v(BAKKE.sverige.x, 5.6, BAKKE.sverige.z),
    },
    finland: {
        tekst: 'Finland',
        farge: SAMEFARGE,
        pos: () => v(BAKKE.finland.x, 4.2, BAKKE.finland.z),
    },
    russland: {
        tekst: 'Russland',
        farge: SAMEFARGE,
        pos: () => v(BAKKE.russland.x, 5.6, BAKKE.russland.z),
    },
    t2norge: {
        tekst: 'Norge: Sametinget, 1989',
        farge: SAMEFARGE,
        pos: () => v(trinnX(2), trinnY(2) + 4.4, 3),
    },
    t2alle: {
        tekst: 'Norge 1989, Sverige 1992, Finland 1996',
        farge: SAMEFARGE,
        pos: () => v(trinnX(2), trinnY(2) + 4.4, 3),
    },
    t2sameting: {
        tekst: 'Samer i Norge, Sverige og Finland',
        farge: SAMEFARGE,
        pos: () => v(trinnX(2), trinnY(2) + 4.4, 3),
    },
    t1russland: {
        tekst: 'Russland: ikke noe sameting',
        farge: '#b91c1c',
        pos: () => v(trinnX(1), trinnY(1) + 4.4, 3),
    },
    t1russland2: {
        tekst: 'Samer i Russland',
        farge: SAMEFARGE,
        pos: () => v(trinnX(1), trinnY(1) - 0.6, DYBDE / 2),
        under: true,
    },
    canada: { tekst: 'Inuitter i Nunavut', farge: INUITTFARGE, pos: () => v(trinnX(3), 4.4, 15) },
    nunavut: {
        tekst: 'Nunavut: 1. april 1999, hovedstad Iqaluit',
        farge: INUITTFARGE,
        pos: () => v(trinnX(3), trinnY(3) + 4.4, 3),
    },
    nunavut2: {
        tekst: 'Nunavut: et territorium i Canada',
        farge: INUITTFARGE,
        pos: () => v(trinnX(3), trinnY(3) + 4.4, 3),
    },
    nunavut3: {
        tekst: 'Inuitter i Nunavut',
        farge: INUITTFARGE,
        pos: () => v(trinnX(3), trinnY(3) + 4.4, 3),
    },
    gronland: {
        tekst: 'Grønland: kan velge å bli et eget land',
        farge: INUITTFARGE,
        pos: () => v(trinnX(4) - 3, trinnY(4) + 4.6, 4),
    },
    gronland2: {
        tekst: 'Inuitter på Grønland',
        farge: INUITTFARGE,
        pos: () => v(trinnX(4) - 3, trinnY(4) + 4.6, 4),
    },
};

const ALLE: Partial<Record<Figur, Plass>> = {
    gronland: paTrinn('gronland', 4),
    nunavut: paTrinn('nunavut', 3),
    norge: paTrinn('norge', 2),
    sverige: paTrinn('sverige', 2),
    finland: paTrinn('finland', 2),
    russland: paTrinn('russland', 1),
};

const samerPaTrinn = (norge: number, sf: number, russland = 1) => ({
    norge: paTrinn('norge', norge),
    sverige: paTrinn('sverige', sf),
    finland: paTrinn('finland', sf),
    russland: paTrinn('russland', russland),
});

/** Samene står på trinn 1 i en rad før noen har fått sameting. */
function trinn1(f: Figur): Plass {
    const dx: Record<string, number> = { norge: -5.5, sverige: -2, finland: 1.5, russland: 5 };
    return { x: trinnX(1) + dx[f], y: trinnY(1), z: 3 };
}

const BEATS: Record<Modus, BeatSpek[]> = {
    nuuk: [
        { figurer: { gronland: paTrinn('gronland', 4) }, merker: ['nuuk'], legende: false },
        {
            figurer: { gronland: paTrinn('gronland', 4) },
            merker: ['parlament', 'inuitter'],
            legende: false,
        },
        {
            tittel: 'Egen regjering og eget parlament',
            figurer: { gronland: paTrinn('gronland', 4) },
            merker: [],
            legende: false,
            kort: { tekst: 'Folket kan selv velge å bli et eget land', farge: INUITTFARGE },
        },
        {
            tittel: 'Grønland: et ytterpunkt',
            figurer: { gronland: paTrinn('gronland', 4) },
            merker: [],
            legende: true,
            trinnMerke: 4,
            kort: {
                tekst: 'De fleste urfolk har mye mindre makt over sitt eget liv',
                farge: '#475569',
            },
        },
    ],
    samer: [
        {
            tittel: 'Samme folk, fire land',
            figurer: {
                norge: BAKKE.norge,
                sverige: BAKKE.sverige,
                finland: BAKKE.finland,
                russland: BAKKE.russland,
            },
            merker: ['norge', 'sverige', 'finland', 'russland'],
            legende: false,
            kort: { tekst: 'Hver del av folket får reglene i sitt land', farge: SAMEFARGE },
        },
        {
            tittel: 'Jo høyere opp, jo mer bestemmer folket selv',
            figurer: {
                norge: trinn1('norge'),
                sverige: trinn1('sverige'),
                finland: trinn1('finland'),
                russland: trinn1('russland'),
            },
            merker: [],
            legende: true,
        },
        {
            figurer: {
                norge: paTrinn('norge', 2),
                sverige: trinn1('sverige'),
                finland: trinn1('finland'),
                russland: trinn1('russland'),
            },
            merker: ['t2norge'],
            legende: true,
            trinnMerke: 2,
        },
        { figurer: samerPaTrinn(2, 2), merker: ['t2alle'], legende: true, trinnMerke: 2 },
        {
            tittel: 'Sameting: en forsamling samene selv velger',
            figurer: samerPaTrinn(2, 2),
            merker: [],
            legende: true,
            trinnMerke: 2,
            kort: {
                tekst: 'Mindre makt enn en regjering, men skal bli hørt i saker som angår samer',
                farge: SAMEFARGE,
            },
        },
        {
            figurer: samerPaTrinn(2, 2),
            merker: ['t1russland'],
            legende: true,
            trinnMerke: 1,
            kort: { tekst: 'Samme folk, men ingen egen folkevalgt stemme', farge: '#b91c1c' },
        },
    ],
    nunavut: [
        {
            figurer: { gronland: paTrinn('gronland', 4), nunavut: paTrinn('nunavut', 0) },
            merker: ['canada'],
            legende: true,
        },
        {
            tittel: '1982: folkeavstemning om å dele Northwest Territories',
            figurer: { gronland: paTrinn('gronland', 4), nunavut: paTrinn('nunavut', 0) },
            merker: ['canada'],
            legende: true,
            kort: { tekst: 'stemte for delingen', tall: 85, farge: INUITTFARGE },
        },
        {
            figurer: { gronland: paTrinn('gronland', 4), nunavut: paTrinn('nunavut', 3) },
            merker: ['nunavut'],
            legende: true,
            trinnMerke: 3,
        },
        {
            tittel: '2017: 37 280 mennesker bor i Nunavut',
            figurer: { gronland: paTrinn('gronland', 4), nunavut: paTrinn('nunavut', 3) },
            merker: [],
            legende: true,
            trinnMerke: 3,
            kort: { tekst: 'av befolkningen er inuitter', tall: 83.6, farge: INUITTFARGE },
        },
        {
            tittel: 'Canada bestemmer fortsatt over de store sakene',
            figurer: { gronland: paTrinn('gronland', 4), nunavut: paTrinn('nunavut', 3) },
            merker: ['nunavut2', 'gronland'],
            legende: true,
        },
    ],
    hele: [
        { tittel: 'Alle gruppene i trappa', figurer: ALLE, merker: [], legende: true },
        { figurer: ALLE, merker: ['gronland2'], legende: true, trinnMerke: 4 },
        { figurer: ALLE, merker: ['nunavut3'], legende: true, trinnMerke: 3 },
        { figurer: ALLE, merker: ['t2sameting', 't1russland2'], legende: true },
        {
            tittel: 'Samme folk, to ulike trinn',
            figurer: ALLE,
            merker: ['t2sameting', 't1russland2'],
            legende: true,
            ring: ['norge', 'sverige', 'finland', 'russland'],
            kort: { tekst: 'Landet avgjør hvor mye folket får bestemme', farge: SAMEFARGE },
        },
    ],
};

const VID = { pos: v(0, 24, 66), se: v(0, 3, -2) };

function kameraFor(modus: Modus, beat: number) {
    if (modus === 'nuuk') {
        if (beat === 0) return { pos: v(38, 21, 17), se: v(24, 17, 0) };
        if (beat === 1) return { pos: v(31, 22, 18), se: v(23, 18, -1) };
        if (beat === 2) return { pos: v(46, 28, 30), se: v(22, 15, 0) };
        return VID;
    }
    if (modus === 'samer') {
        if (beat === 0) return { pos: v(-14, 12, 46), se: v(-16, 2, 12) };
        if (beat === 4) return { pos: v(-4, 20, 40), se: v(-2, 7, 0) };
        if (beat === 5) return { pos: v(-14, 16, 38), se: v(-10, 4, 0) };
        return { pos: v(-2, 22, 56), se: v(2, 3, 0) };
    }
    if (modus === 'nunavut') {
        if (beat <= 1) return { pos: v(16, 16, 50), se: v(16, 6, 6) };
        if (beat === 4) return { pos: v(22, 26, 52), se: v(22, 12, 0) };
        return { pos: v(18, 22, 46), se: v(18, 10, 0) };
    }
    if (beat === 1) return { pos: v(34, 28, 40), se: v(26, 14, 0) };
    if (beat === 2) return { pos: v(18, 24, 44), se: v(16, 10, 0) };
    return VID;
}

export function ArktisTrappa({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'nuuk';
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
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#c7dcef' }}>
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [4, 26, 74], near: 0.1, far: 900 }}
            >
                <Scene modus={modus} beat={beat} playing={playing} spek={spek} plasser={plasser} />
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
                            transform: MERKER[id].under
                                ? 'translate(-50%, 0)'
                                : 'translate(-50%, -100%)',
                            borderColor: MERKER[id].farge,
                        }}
                    >
                        {MERKER[id].tekst}
                    </div>
                </div>
            ))}

            {spek.legende && <Legende aktiv={spek.trinnMerke} />}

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
                        className="absolute left-[3%] bottom-[6%] pointer-events-none"
                        style={{ width: '44%' }}
                    >
                        <motion.div
                            key={spek.kort.tekst}
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.3 }}
                            className="px-5 py-3 rounded-2xl bg-white text-slate-900 font-bold text-2xl shadow-xl border-l-[10px]"
                            style={{ borderColor: spek.kort.farge }}
                        >
                            {spek.kort.tall !== undefined && (
                                <Andel tall={spek.kort.tall} farge={spek.kort.farge} />
                            )}
                            <div>{spek.kort.tekst}</div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

/** En stolpe som fylles til prosenten. 85 er «nesten 85». */
function Andel({ tall, farge }: { tall: number; farge: string }) {
    const nesten = tall === 85;
    const fyll = nesten ? 84.6 : tall;
    return (
        <div className="mb-2">
            <div className="text-4xl font-black" style={{ color: farge }}>
                {nesten ? 'nesten 85 %' : `${String(tall).replace('.', ',')} %`}
            </div>
            <div
                className="relative rounded-full bg-slate-200 overflow-hidden mt-1"
                style={{ height: 18 }}
            >
                <motion.div
                    className="absolute left-0 top-0 bottom-0 rounded-full"
                    style={{ background: farge }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${fyll}%` }}
                    transition={{ duration: 1.4, delay: 0.5, ease: 'easeOut' }}
                />
            </div>
        </div>
    );
}

function Legende({ aktiv }: { aktiv?: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute pointer-events-none rounded-2xl bg-white/95 shadow-xl px-4 py-3"
            style={{ right: '2.5%', bottom: '6%', width: '27%' }}
        >
            <div className="text-xl font-black text-slate-800 mb-1">Selvstyre-trappa</div>
            {[...TRINN].reverse().map((t) => (
                <div
                    key={t.nr}
                    className="flex items-center gap-3 rounded-xl px-2 py-1"
                    style={{
                        background: aktiv === t.nr ? '#fef3c7' : 'transparent',
                        opacity: aktiv && aktiv !== t.nr ? 0.55 : 1,
                    }}
                >
                    <span
                        className="flex items-center justify-center rounded-lg font-black text-xl text-slate-900"
                        style={{ width: 36, height: 36, background: t.farge, flexShrink: 0 }}
                    >
                        {t.nr}
                    </span>
                    <span className="text-xl font-bold text-slate-800 leading-tight">
                        {t.tittel}
                    </span>
                </div>
            ))}
        </motion.div>
    );
}

function Scene({
    modus,
    beat,
    playing,
    spek,
    plasser,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    spek: BeatSpek;
    plasser: Plasser;
}) {
    useKamera((b) => kameraFor(modus, b), beat, playing);
    const { camera, size } = useThree();
    const tmp = useMemo(() => new THREE.Vector3(), []);
    useFrame(() => {
        for (const id of spek.merker) {
            tmp.copy(MERKER[id].pos()).project(camera);
            const x = ((tmp.x + 1) / 2) * size.width;
            const y = ((1 - tmp.y) / 2) * size.height;
            plasser(id, x, y, tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1);
        }
    });
    const grenser = modus === 'samer' && beat === 0;
    return (
        <>
            <color attach="background" args={['#c7dcef']} />
            <fog attach="fog" args={['#d6e4f2', 110, 320]} />
            <hemisphereLight args={['#eef5ff', '#8394aa', 1.25]} />
            <directionalLight position={[-30, 60, 40]} intensity={0.95} color="#fff3e0" />

            <Landskap />
            <Trappa aktiv={spek.trinnMerke} />
            <Nuuk />
            {grenser && <Grenser />}
            {(Object.keys(spek.figurer) as Figur[]).map((f) => (
                <Person
                    key={f}
                    mal={spek.figurer[f]!}
                    farge={f === 'gronland' || f === 'nunavut' ? INUITTFARGE : SAMEFARGE}
                    ring={spek.ring?.includes(f) ?? false}
                    playing={playing}
                />
            ))}
            {modus === 'nuuk' && beat >= 1 && <Folk />}
        </>
    );
}

function Landskap() {
    const fjell = useMemo(
        () =>
            Array.from({ length: 7 }, (_, i) => ({
                x: -110 + i * 36 + fro(i) * 10,
                z: -95 - fro(i + 9) * 40,
                r: 22 + fro(i + 3) * 14,
                h: 26 + fro(i + 5) * 22,
            })),
        []
    );
    const flak = useMemo(
        () =>
            Array.from({ length: 9 }, (_, i) => ({
                x: -60 + i * 15 + fro(i + 30) * 6,
                z: 30 + fro(i + 40) * 30,
                r: 2 + fro(i + 50) * 3,
            })),
        []
    );
    return (
        <>
            {/* Snø bak og rundt trappa */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]}>
                <planeGeometry args={[600, 150]} />
                <meshStandardMaterial color="#eef3f8" emissive="#9fb2c8" emissiveIntensity={0.3} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 10]}>
                <planeGeometry args={[110, 30]} />
                <meshStandardMaterial color="#eef3f8" emissive="#9fb2c8" emissiveIntensity={0.3} />
            </mesh>
            {/* Havet foran */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 120]}>
                <planeGeometry args={[700, 200]} />
                <meshStandardMaterial color="#3f7fa8" emissive="#1e4f73" emissiveIntensity={0.45} />
            </mesh>
            {flak.map((f, i) => (
                <mesh key={i} position={[f.x, -0.1, f.z]}>
                    <cylinderGeometry args={[f.r, f.r * 1.1, 0.5, 7]} />
                    <meshStandardMaterial
                        color="#f8fbff"
                        emissive="#aac2da"
                        emissiveIntensity={0.3}
                        flatShading
                    />
                </mesh>
            ))}
            {fjell.map((f, i) => (
                <mesh key={i} position={[f.x, f.h / 2 - 1, f.z]}>
                    <coneGeometry args={[f.r, f.h, 7]} />
                    <meshStandardMaterial
                        color="#dfe7f0"
                        flatShading
                        emissive="#8796ab"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            ))}
        </>
    );
}

function Trappa({ aktiv }: { aktiv?: number }) {
    return (
        <>
            {TRINN.map((t) => {
                const h = trinnY(t.nr);
                const lys = aktiv === t.nr;
                return (
                    <group key={t.nr}>
                        <mesh position={[trinnX(t.nr), h / 2, 0]}>
                            <boxGeometry args={[BREDDE, h, DYBDE]} />
                            <meshStandardMaterial
                                color={t.farge}
                                emissive={t.farge}
                                emissiveIntensity={lys ? 0.45 : 0.12}
                            />
                        </mesh>
                        {/* Snø på toppen */}
                        <mesh position={[trinnX(t.nr), h + 0.12, 0]}>
                            <boxGeometry args={[BREDDE - 0.2, 0.24, DYBDE - 0.2]} />
                            <meshStandardMaterial
                                color="#f8fbff"
                                emissive="#b8c9dc"
                                emissiveIntensity={0.25}
                            />
                        </mesh>
                        {/* Nummeret på framsida */}
                        <Nummer nr={t.nr} x={trinnX(t.nr)} y={Math.min(h - 1.8, 2.4)} />
                    </group>
                );
            })}
        </>
    );
}

/** Tallet på trinnet som en flat plate med prikker: én prikk per trinn. */
function Nummer({ nr, x, y }: { nr: number; x: number; y: number }) {
    return (
        <group position={[x, y, DYBDE / 2 + 0.06]}>
            <mesh>
                <boxGeometry args={[2.4 * nr + 0.8, 2.4, 0.1]} />
                <meshStandardMaterial color="#1e293b" />
            </mesh>
            {Array.from({ length: nr }, (_, i) => (
                <mesh key={i} position={[(i - (nr - 1) / 2) * 2.4, 0, 0.08]}>
                    <circleGeometry args={[0.75, 24]} />
                    <meshBasicMaterial color="#ffffff" />
                </mesh>
            ))}
        </group>
    );
}

const HUS: { x: number; z: number; farge: string; b: number; h: number }[] = [
    { x: -5.5, z: -4, farge: '#dc2626', b: 2.4, h: 2.2 },
    { x: -2.2, z: -5, farge: '#facc15', b: 2.2, h: 2.4 },
    { x: 0.6, z: -1, farge: '#2563eb', b: 2.4, h: 2 },
    { x: -5.8, z: 0.2, farge: '#16a34a', b: 2.2, h: 2.2 },
    { x: 6, z: 1, farge: '#f97316', b: 2.2, h: 2.2 },
    { x: 6.2, z: -5, farge: '#7c3aed', b: 2.2, h: 2.4 },
    { x: -1.5, z: 2.2, farge: '#e11d48', b: 2, h: 1.8 },
];

/** Nuuk på toppen: fargerike hus og parlamentet. */
function Nuuk() {
    const x0 = trinnX(4);
    const y0 = trinnY(4) + 0.24;
    return (
        <group position={[x0, y0, 0]}>
            {HUS.map((h, i) => (
                <group key={i} position={[h.x, 0, h.z]}>
                    <mesh position={[0, h.h / 2, 0]}>
                        <boxGeometry args={[h.b, h.h, h.b * 1.2]} />
                        <meshStandardMaterial color={h.farge} />
                    </mesh>
                    <mesh position={[0, h.h + 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[h.b * 0.85, 1.2, 4]} />
                        <meshStandardMaterial color="#334155" flatShading />
                    </mesh>
                </group>
            ))}
            {/* Parlamentet */}
            <group position={[3.5, 0, -3.5]}>
                <mesh position={[0, 1.6, 0]}>
                    <boxGeometry args={[5, 3.2, 3.4]} />
                    <meshStandardMaterial color="#f1f5f9" />
                </mesh>
                <mesh position={[0, 3.35, 0]}>
                    <boxGeometry args={[5.3, 0.3, 3.7]} />
                    <meshStandardMaterial color="#475569" />
                </mesh>
                <mesh position={[2.9, 3.2, 1.2]}>
                    <cylinderGeometry args={[0.07, 0.07, 6.4, 8]} />
                    <meshStandardMaterial color="#e2e8f0" />
                </mesh>
                {/* Flagg i rødt og hvitt */}
                <mesh position={[3.6, 5.8, 1.2]}>
                    <boxGeometry args={[1.4, 0.5, 0.05]} />
                    <meshStandardMaterial color="#ffffff" />
                </mesh>
                <mesh position={[3.6, 5.3, 1.2]}>
                    <boxGeometry args={[1.4, 0.5, 0.05]} />
                    <meshStandardMaterial color="#dc2626" />
                </mesh>
            </group>
        </group>
    );
}

/** Noen få mennesker mellom husene i Nuuk. */
function Folk() {
    const x0 = trinnX(4);
    const y0 = trinnY(4) + 0.24;
    const plasser: [number, number][] = [
        [-3.6, 3.8],
        [-2.4, 4.6],
        [2.6, 3.2],
    ];
    return (
        <>
            {plasser.map(([x, z], i) => (
                <group key={i} position={[x0 + x, y0, z]} scale={0.7}>
                    <mesh position={[0, 1, 0]}>
                        <capsuleGeometry args={[0.55, 1.1, 6, 12]} />
                        <meshStandardMaterial color={INUITTFARGE} />
                    </mesh>
                    <mesh position={[0, 2.35, 0]}>
                        <sphereGeometry args={[0.42, 32, 24]} />
                        <meshStandardMaterial color="#d8b090" />
                    </mesh>
                </group>
            ))}
        </>
    );
}

/** Grenser på bakken mellom samene i fire land. */
function Grenser() {
    return (
        <>
            {[-25.5, -16.5, -7.5].map((x) => (
                <mesh key={x} position={[x, 0.08, 16]}>
                    <boxGeometry args={[0.4, 0.12, 14]} />
                    <meshBasicMaterial color="#b91c1c" />
                </mesh>
            ))}
        </>
    );
}

function Person({
    mal,
    farge,
    ring,
    playing,
}: {
    mal: Plass;
    farge: string;
    ring: boolean;
    playing: boolean;
}) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(() => mal);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const g = ref.current;
        if (!g) return;
        // Først opp, så bort: y glir raskere enn x og z, så figuren ikke går gjennom trinnet.
        g.position.y = damp(g.position.y, mal.y + 0.24, 4, dt);
        const oppe = Math.abs(g.position.y - (mal.y + 0.24)) < 0.6;
        const k = oppe || g.position.y > mal.y ? 2.2 : 0.3;
        g.position.x = damp(g.position.x, mal.x, k, dt);
        g.position.z = damp(g.position.z, mal.z, k, dt);
    });
    return (
        <group ref={ref} position={[start.x, start.y + 0.24, start.z]} scale={1.8}>
            <mesh position={[0, 1, 0]}>
                <capsuleGeometry args={[0.55, 1.1, 6, 12]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.58, 0.6, 0.2, 16]} />
                <meshStandardMaterial color={farge === SAMEFARGE ? '#dc2626' : '#f8fafc'} />
            </mesh>
            <mesh position={[0, 2.35, 0]}>
                <sphereGeometry args={[0.42, 32, 24]} />
                <meshStandardMaterial color="#d8b090" />
            </mesh>
            <mesh position={[0, 2.68, 0]}>
                <cylinderGeometry args={[0.36, 0.42, 0.3, 16]} />
                <meshStandardMaterial color={farge === SAMEFARGE ? '#dc2626' : '#e2e8f0'} />
            </mesh>
            {ring && (
                <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[1.0, 1.4, 32]} />
                    <meshBasicMaterial color="#f97316" />
                </mesh>
            )}
        </group>
    );
}
