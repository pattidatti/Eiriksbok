import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, frø, useKamera, v } from './felles3d';
import { BLA, GRONN, GUL, KOFTE, ROD } from './farger';

/**
 * Vinterbeitet på Fosen i 3D: to snødekte fjell, en reinflokk og 151 turbiner.
 *
 * «bygging»: beitet uten turbiner, fjellene merkes i 2010, Roan reiser seg (71 turbiner) og så
 * Storheia (80).
 * «kultur»: reineierne ved flokken (artikkel 27), og til slutt fjellene i rødt: grensen passert.
 * «avtale»: turbinene blir stående, en sti til et nytt vinterbeite som ikke er klart ennå, og
 * Roan med pengene og vetoretten.
 */

type Modus = 'bygging' | 'kultur' | 'avtale';
type Plasser = (id: string, x: number, y: number, synlig: boolean) => void;

/** Fjellene: senter, radius på tvers og på langs, høyde. */
const ROAN = { x: -30, z: -22, rx: 24, rz: 13, h: 6 };
const STORHEIA = { x: 30, z: -26, rx: 26, rz: 14, h: 7 };
const ANTALL_ROAN = 71;
const ANTALL_STORHEIA = 80;
const ANTALL = ANTALL_ROAN + ANTALL_STORHEIA;
const TAARN = 6.5;
const BLAD = 2.8;

const FLOKK = v(0, 0, 10);
const ANTALL_REIN = 26;
const NYTT_BEITE = v(78, 0, 22);

type Fjell = typeof ROAN;
function hoydePaa(f: Fjell, x: number, z: number) {
    const dx = (x - f.x) / f.rx;
    const dz = (z - f.z) / f.rz;
    return f.h * Math.sqrt(Math.max(0, 1 - dx * dx - dz * dz));
}

/** Turbinene i rader oppå hvert fjell. */
function plasserTurbiner(f: Fjell, antall: number, frøStart: number) {
    const ut: { x: number; y: number; z: number }[] = [];
    let i = 0;
    while (ut.length < antall && i < 2000) {
        const a = frø(frøStart + i) * Math.PI * 2;
        const r = Math.sqrt(frø(frøStart + i + 500)) * 0.86;
        const x = f.x + Math.cos(a) * r * f.rx;
        const z = f.z + Math.sin(a) * r * f.rz;
        i++;
        if (ut.some((p) => Math.hypot(p.x - x, p.z - z) < 2.6)) continue;
        ut.push({ x, y: hoydePaa(f, x, z) - 0.2, z });
    }
    return ut;
}

interface Merke {
    tekst: string;
    pos: THREE.Vector3;
    farge: string;
}

const MERKER: Record<string, Merke> = {
    flokk: { tekst: 'Reinflokken', pos: v(2, 3.6, 8), farge: GUL },
    roan: { tekst: 'Roan', pos: v(ROAN.x, ROAN.h + 2, ROAN.z), farge: ROD },
    storheia: { tekst: 'Storheia', pos: v(STORHEIA.x, STORHEIA.h + 2, STORHEIA.z), farge: ROD },
    roan71: { tekst: 'Roan, 2019: 71 turbiner', pos: v(ROAN.x, ROAN.h + 9, ROAN.z), farge: BLA },
    storheia80: {
        tekst: 'Storheia, 2020: 80 turbiner',
        pos: v(STORHEIA.x, STORHEIA.h + 9, STORHEIA.z),
        farge: BLA,
    },
    folk: { tekst: 'Reineierne', pos: v(-13, 3.4, 17), farge: KOFTE },
    gruppe: { tekst: 'Kultur: sammen med gruppen', pos: v(-13, 3.4, 17), farge: KOFTE },
    reindrift: { tekst: 'Reindrift: vernet', pos: v(2, 3.6, 8), farge: GRONN },
    grense: { tekst: 'Retten: grensen er passert', pos: v(0, 16, -24), farge: ROD },
    rives: { tekst: 'Ingen turbiner skal rives', pos: v(0, 16, -24), farge: GRONN },
    nytt: {
        tekst: 'Nytt vinterbeite utenfor Fosen',
        pos: v(NYTT_BEITE.x - 12, 7.5, NYTT_BEITE.z),
        farge: GRONN,
    },
    penger: { tekst: 'Roan Vind betaler', pos: v(ROAN.x, ROAN.h + 13, ROAN.z), farge: GUL },
    veto: { tekst: '2043: siidaen kan si nei', pos: v(ROAN.x, ROAN.h + 13, ROAN.z), farge: ROD },
};

interface BeatSpek {
    tittel?: string;
    merker: string[];
    kort?: { tekst: string; farge: string };
}

const BEATS: Record<Modus, BeatSpek[]> = {
    bygging: [
        { tittel: 'Vinterbeitet: her finner reinen mat om vinteren', merker: ['flokk'] },
        {
            tittel: '2010: tillatelse til to vindkraftverk',
            merker: ['roan', 'storheia'],
            kort: { tekst: 'NVE: Norges vassdrags- og energidirektorat', farge: ROD },
        },
        {
            tittel: 'Konsesjon',
            merker: ['roan', 'storheia'],
            kort: { tekst: 'Konsesjon: en tillatelse fra staten til å bygge', farge: ROD },
        },
        { tittel: 'Landets største vindkraftverk i 2019', merker: ['roan71'] },
        { tittel: 'Begge på reinens vinterbeite', merker: ['roan71', 'storheia80', 'flokk'] },
    ],
    kultur: [
        {
            tittel: 'Artikkel 27',
            merker: ['folk'],
            kort: { tekst: 'I FN-konvensjonen om sivile og politiske rettigheter', farge: BLA },
        },
        { tittel: 'Minoriteter: rett til egen kultur', merker: ['gruppe'] },
        { tittel: 'Reindrift er en del av samisk kultur', merker: ['reindrift'] },
        {
            merker: ['grense'],
            kort: {
                tekst: 'Høyesterett: brudd når et inngrep får vesentlige negative konsekvenser for muligheten til å utøve kulturen',
                farge: ROD,
            },
        },
    ],
    avtale: [
        {
            tittel: 'Mekling, våren 2023',
            merker: [],
            kort: {
                tekst: 'Mekler: en nøytral person som hjelper partene med å bli enige',
                farge: GRONN,
            },
        },
        {
            tittel: 'To avtaler',
            merker: [],
            kort: {
                tekst: 'Desember 2023: Sør-Fosen sijte og Fosen Vind. Mars 2024: Nord-Fosen siida og Roan Vind',
                farge: GRONN,
            },
        },
        {
            tittel: 'Turbinene blir stående',
            merker: ['rives', 'nytt'],
            kort: { tekst: 'Det nye beitet skal staten skaffe', farge: GRONN },
        },
        {
            tittel: 'Til Nord-Fosen siida',
            merker: ['penger'],
            kort: { tekst: 'Minst 175 millioner kroner over 25 år', farge: GUL },
        },
        {
            tittel: 'Vetorett',
            merker: ['veto'],
            kort: {
                tekst: 'Når konsesjonen går ut i 2043, kan siidaen si nei til at vindkraftverket fortsetter',
                farge: ROD,
            },
        },
    ],
};

function kameraFor(modus: Modus, beat: number, t: number) {
    const vid = { pos: v(0, 34, 78), se: v(0, 2, -12) };
    if (modus === 'bygging') {
        switch (beat) {
            case 0:
                return { pos: v(18 - Math.min(t, 8) * 0.4, 7, 38), se: v(0, 1.4, 6) };
            case 1:
            case 2:
                return vid;
            case 3:
                return { pos: v(-14, 22, 38), se: v(-28, 6, -20) };
            default:
                return { pos: v(4, 30, 72), se: v(0, 4, -14) };
        }
    }
    if (modus === 'kultur') {
        switch (beat) {
            case 0:
                return { pos: v(10, 7, 42), se: v(-3, 2.5, 8) };
            case 1:
                return { pos: v(-6, 8, 46), se: v(-6, 2, 10) };
            case 2:
                return { pos: v(18, 9, 40), se: v(0, 2.5, 4) };
            default:
                return vid;
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(-10, 18, 52), se: v(0, 6, -16) };
        case 1:
            return { pos: v(12, 16, 50), se: v(4, 6, -16) };
        case 2:
            return { pos: v(36, 42, 92), se: v(36, 0, -4) };
        default:
            return { pos: v(-12, 20, 34), se: v(-30, 8, -22) };
    }
}

export function FosenFjellet({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'bygging';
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
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#c7d8ea' }}>
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [16, 5, 30], near: 0.1, far: 800 }}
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
                        className="absolute left-[4%] bottom-[6%] pointer-events-none"
                        style={{ maxWidth: '50%' }}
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
    useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const { camera, size } = useThree();
    const tmp = useMemo(() => new THREE.Vector3(), []);

    useFrame(() => {
        for (const id of merker) {
            const m = MERKER[id];
            tmp.copy(m.pos).project(camera);
            const x = ((tmp.x + 1) / 2) * size.width;
            const y = ((1 - tmp.y) / 2) * size.height;
            plasser(id, x, y, tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05);
        }
    });

    const roanOppe = modus !== 'bygging' || beat >= 3;
    const storheiaOppe = modus !== 'bygging' || beat >= 4;
    const tone: 'snø' | 'merket' | 'rod' =
        modus === 'bygging' && (beat === 1 || beat === 2)
            ? 'merket'
            : modus === 'kultur' && beat === 3
              ? 'rod'
              : 'snø';
    const visFolk = modus === 'kultur' || modus === 'avtale';

    return (
        <>
            <color attach="background" args={['#c7d8ea']} />
            <fog attach="fog" args={['#d6e2ef', 90, 300]} />
            <hemisphereLight args={['#e6effa', '#8a9bb3', 1.2]} />
            <directionalLight position={[-40, 60, 40]} intensity={1} color="#fff4e0" />

            <Landskap tone={tone} playing={playing} />
            <Turbiner roanOppe={roanOppe} storheiaOppe={storheiaOppe} playing={playing} />
            <Flokk />
            {visFolk && <Folk />}
            {modus === 'avtale' && beat >= 2 && <NyttBeite />}
        </>
    );
}

/* ------------------------------- Landskapet ------------------------------ */

const FARGE_SNO = new THREE.Color('#eef3f8');
const FARGE_MERKET = new THREE.Color('#f6c48b');
const FARGE_ROD = new THREE.Color('#f19a9a');

function Landskap({ tone, playing }: { tone: 'snø' | 'merket' | 'rod'; playing: boolean }) {
    const mat = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = tone === 'merket' ? FARGE_MERKET : tone === 'rod' ? FARGE_ROD : FARGE_SNO;
        const k = forste.current ? 1 : 1 - Math.exp(-2.5 * dt);
        forste.current = false;
        for (const m of mat.current) m?.color.lerp(mal, k);
    });
    const fjell = [
        [-130, -200, 46, 38],
        [-50, -220, 50, 44],
        [40, -210, 40, 34],
        [130, -200, 48, 40],
    ];
    const steiner = useMemo(
        () =>
            Array.from({ length: 28 }, (_, i) => ({
                x: (frø(i + 300) - 0.5) * 120,
                z: 4 + frø(i + 400) * 40,
                s: 0.3 + frø(i + 500) * 0.6,
            })).filter((s) => Math.hypot(s.x - FLOKK.x, s.z - FLOKK.z) > 10),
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
                <planeGeometry args={[800, 600]} />
                <meshStandardMaterial color="#eef3f8" emissive="#9fb2c8" emissiveIntensity={0.3} />
            </mesh>
            {[ROAN, STORHEIA].map((f, i) => (
                <mesh key={i} position={[f.x, 0, f.z]} scale={[f.rx, f.h, f.rz]}>
                    <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial
                        ref={(m) => {
                            mat.current[i] = m;
                        }}
                        color="#eef3f8"
                        emissive="#8796ab"
                        emissiveIntensity={0.22}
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

/* -------------------------------- Turbinene ------------------------------ */

function Turbiner({
    roanOppe,
    storheiaOppe,
    playing,
}: {
    roanOppe: boolean;
    storheiaOppe: boolean;
    playing: boolean;
}) {
    const plass = useMemo(
        () => [
            ...plasserTurbiner(ROAN, ANTALL_ROAN, 11),
            ...plasserTurbiner(STORHEIA, ANTALL_STORHEIA, 3011),
        ],
        []
    );
    const taarn = useRef<THREE.InstancedMesh>(null);
    const hus = useRef<THREE.InstancedMesh>(null);
    const blad = useRef<THREE.InstancedMesh>(null);
    const o = useMemo(() => new THREE.Object3D(), []);
    const hoyde = useRef<[number, number] | null>(null);
    const vinkel = useRef(0);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal: [number, number] = [roanOppe ? 1 : 0, storheiaOppe ? 1 : 0];
        if (!hoyde.current) hoyde.current = [...mal];
        hoyde.current[0] = damp(hoyde.current[0], mal[0], 1.6, dt);
        hoyde.current[1] = damp(hoyde.current[1], mal[1], 1.6, dt);
        vinkel.current += dt * 1.4;
        plass.forEach((p, i) => {
            const s = hoyde.current![i < ANTALL_ROAN ? 0 : 1];
            const synlig = s > 0.02 ? 1 : 0.0001;
            o.position.set(p.x, p.y + (TAARN * s) / 2, p.z);
            o.rotation.set(0, 0, 0);
            o.scale.set(synlig, Math.max(s, 0.0001), synlig);
            o.updateMatrix();
            taarn.current?.setMatrixAt(i, o.matrix);

            const topp = p.y + TAARN * s;
            o.position.set(p.x, topp, p.z + 0.2);
            o.scale.setScalar(s > 0.9 ? 1 : 0.0001);
            o.updateMatrix();
            hus.current?.setMatrixAt(i, o.matrix);

            for (let b = 0; b < 3; b++) {
                const a = vinkel.current + i * 0.7 + (b * Math.PI * 2) / 3;
                o.position.set(
                    p.x + Math.cos(a + Math.PI / 2) * (BLAD / 2),
                    topp + Math.sin(a + Math.PI / 2) * (BLAD / 2),
                    p.z + 0.75
                );
                o.rotation.set(0, 0, a);
                o.scale.setScalar(s > 0.9 ? 1 : 0.0001);
                o.updateMatrix();
                blad.current?.setMatrixAt(i * 3 + b, o.matrix);
            }
        });
        for (const r of [taarn, hus, blad]) {
            if (r.current) r.current.instanceMatrix.needsUpdate = true;
        }
    });

    return (
        <>
            <instancedMesh ref={taarn} args={[undefined, undefined, ANTALL]} frustumCulled={false}>
                <cylinderGeometry args={[0.16, 0.3, TAARN, 8]} />
                <meshStandardMaterial color="#f8fafc" emissive="#94a3b8" emissiveIntensity={0.25} />
            </instancedMesh>
            <instancedMesh ref={hus} args={[undefined, undefined, ANTALL]} frustumCulled={false}>
                <boxGeometry args={[0.5, 0.5, 1.3]} />
                <meshStandardMaterial color="#e2e8f0" />
            </instancedMesh>
            <instancedMesh
                ref={blad}
                args={[undefined, undefined, ANTALL * 3]}
                frustumCulled={false}
            >
                <boxGeometry args={[0.18, BLAD, 0.08]} />
                <meshStandardMaterial color="#ffffff" emissive="#cbd5e1" emissiveIntensity={0.3} />
            </instancedMesh>
        </>
    );
}

/* ------------------------------- Reinflokken ----------------------------- */

function Flokk() {
    const rein = useMemo(
        () =>
            Array.from({ length: ANTALL_REIN }, (_, i) => {
                const r = 3 + frø(i + 7) * 11;
                const a = frø(i + 70) * Math.PI * 2;
                return {
                    x: FLOKK.x + Math.cos(a) * r * 1.3,
                    z: FLOKK.z + Math.sin(a) * r * 0.55,
                    vinkel: (frø(i + 170) - 0.5) * 1.2,
                    s: 0.85 + frø(i + 270) * 0.3,
                };
            }),
        []
    );
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const bein = useRef<THREE.InstancedMesh>(null);
    const gevir = useRef<THREE.InstancedMesh>(null);
    const mage = useRef<THREE.InstancedMesh>(null);

    useLayoutEffect(() => {
        const o = new THREE.Object3D();
        const del = new THREE.Object3D();
        rein.forEach((r, i) => {
            o.position.set(r.x, 0, r.z);
            o.rotation.set(0, r.vinkel + Math.PI, 0);
            o.scale.setScalar(r.s);
            o.updateMatrix();
            const sett = (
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
            sett(kropp, i, 0, 1.2, 0, 1.9, 0.95, 0.85);
            sett(mage, i, 0, 0.98, 0, 1.3, 0.4, 0.66);
            sett(hode, i * 2, 0.95, 1.55, 0, 0.55, 0.5, 0.35, 0.7);
            sett(hode, i * 2 + 1, 1.25, 1.85, 0, 0.55, 0.32, 0.3);
            [
                [-0.6, -0.22],
                [-0.6, 0.22],
                [0.6, -0.22],
                [0.6, 0.22],
            ].forEach(([bx, bz], j) => sett(bein, i * 4 + j, bx, 0.45, bz, 0.13, 0.9, 0.13));
            sett(gevir, i * 2, 1.1, 2.35, -0.15, 0.08, 0.75, 0.08, -0.4);
            sett(gevir, i * 2 + 1, 1.1, 2.35, 0.15, 0.08, 0.75, 0.08, -0.4);
        });
        for (const ref of [kropp, hode, bein, gevir, mage]) {
            if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
        }
    }, [rein]);

    return (
        <>
            <instancedMesh
                ref={kropp}
                args={[undefined, undefined, ANTALL_REIN]}
                frustumCulled={false}
            >
                <sphereGeometry args={[0.5, 16, 12]} />
                <meshStandardMaterial color="#7c5a3a" />
            </instancedMesh>
            <instancedMesh
                ref={mage}
                args={[undefined, undefined, ANTALL_REIN]}
                frustumCulled={false}
            >
                <sphereGeometry args={[0.5, 16, 12]} />
                <meshStandardMaterial color="#e7dccb" />
            </instancedMesh>
            <instancedMesh
                ref={hode}
                args={[undefined, undefined, ANTALL_REIN * 2]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#6b4a2e" />
            </instancedMesh>
            <instancedMesh
                ref={bein}
                args={[undefined, undefined, ANTALL_REIN * 4]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#4a3420" />
            </instancedMesh>
            <instancedMesh
                ref={gevir}
                args={[undefined, undefined, ANTALL_REIN * 2]}
                frustumCulled={false}
            >
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#5b4026" />
            </instancedMesh>
        </>
    );
}

/* -------------------------------- Reineierne ----------------------------- */

const FOLK: [number, number][] = [
    [-13.5, 16.5],
    [-11.6, 17.6],
    [-15.2, 18.0],
    [-12.6, 19.2],
];

function Folk() {
    return (
        <>
            {FOLK.map(([x, z], i) => (
                <group key={i} position={[x, 0, z]}>
                    <mesh position={[0, 0.8, 0]}>
                        <cylinderGeometry args={[0.32, 0.45, 1.6, 16]} />
                        <meshStandardMaterial color={KOFTE} />
                    </mesh>
                    <mesh position={[0, 0.25, 0]}>
                        <cylinderGeometry args={[0.46, 0.47, 0.16, 16]} />
                        <meshStandardMaterial color="#dc2626" />
                    </mesh>
                    <mesh position={[0, 1.95, 0]}>
                        <sphereGeometry args={[0.3, 32, 24]} />
                        <meshStandardMaterial color="#e8c4a0" />
                    </mesh>
                </group>
            ))}
        </>
    );
}

/* -------------------------------- Nytt beite ----------------------------- */

function NyttBeite() {
    const prikker = useMemo(() => {
        const ut: [number, number][] = [];
        for (let i = 1; i < 22; i++) {
            const t = i / 22;
            ut.push([
                THREE.MathUtils.lerp(FLOKK.x + 8, NYTT_BEITE.x - 4, t),
                THREE.MathUtils.lerp(FLOKK.z + 2, NYTT_BEITE.z, t) + Math.sin(t * Math.PI) * 6,
            ]);
        }
        return ut;
    }, []);
    return (
        <>
            {prikker.map(([x, z], i) => (
                <mesh key={i} position={[x, 0.06, z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.45, 12]} />
                    <meshBasicMaterial color={GRONN} />
                </mesh>
            ))}
            <mesh position={[NYTT_BEITE.x, 0.05, NYTT_BEITE.z]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[9, 40]} />
                <meshBasicMaterial color="#99f6e4" transparent opacity={0.55} />
            </mesh>
            <mesh position={[NYTT_BEITE.x, 2.5, NYTT_BEITE.z]}>
                <cylinderGeometry args={[0.12, 0.12, 5, 8]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[NYTT_BEITE.x + 1.1, 4.4, NYTT_BEITE.z]}>
                <boxGeometry args={[2.2, 1.2, 0.08]} />
                <meshStandardMaterial color={GRONN} />
            </mesh>
        </>
    );
}
