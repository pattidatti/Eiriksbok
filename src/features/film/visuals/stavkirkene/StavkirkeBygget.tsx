import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import {
    boksGeo,
    damp,
    frø,
    plankeTekstur,
    saltakGeo,
    skjortGeo,
    sponTekstur,
    useKamera,
    v,
} from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Stavkirken i 3D, bygd av enkle former.
 * «regn»: Borgund i regnet i Lærdal. «stavverk»: skjelettet bygges del for del (svill, stav,
 * bjelke, planker, spon). «fundament»: hjørnet på nært hold, stein under svillene på våt jord.
 * «storst»: Heddal med mål, stavene inne i midtrommet, og Borgund med sju takløp.
 */

type Modus = 'regn' | 'stavverk' | 'fundament' | 'storst';

const GULL = '#f59e0b';
const TRE = '#7a4f2e';
const SVILL = '#5c3b22';
const STEIN = '#8d8f8c';

/* ------------------------------------------------------------------ hele kirken */

interface KirkeType {
    L: number;
    W: number;
    taarn: { s: number; h: number }[];
    spir: number;
    /** Små takryttere langs mønet (x-posisjoner), som på Heddal. */
    ekstra?: number[];
}
const BORGUND: KirkeType = {
    L: 9,
    W: 6.6,
    taarn: [
        { s: 2.4, h: 1.3 },
        { s: 2.0, h: 1.1 },
        { s: 1.6, h: 1.0 },
    ],
    spir: 3.2,
};
const HEDDAL: KirkeType = {
    L: 20,
    W: 8,
    taarn: [
        { s: 3, h: 2 },
        { s: 2.4, h: 1.6 },
    ],
    spir: 5.5,
    ekstra: [-6.2, 6.2],
};
const Y0 = 0.4;
const HA = 2.2;
const HB = 4.6;
const HC = 7.6;

interface Bit {
    geo: THREE.BufferGeometry;
    y: number;
    x?: number;
    tak?: boolean;
    stein?: boolean;
}

function byggKirke(k: KirkeType) {
    const { L, W } = k;
    const deler: Bit[] = [];
    const nummer: [number, number, number][] = [];
    deler.push({ geo: boksGeo(L + 3.4, Y0, W + 3.4), y: Y0 / 2, stein: true });
    deler.push({ geo: boksGeo(L + 3, HA, W + 3), y: Y0 + HA / 2 });
    deler.push({
        geo: skjortGeo((L + 3) / 2 + 0.35, (W + 3) / 2 + 0.35, L / 2, W / 2, 1.3),
        y: Y0 + HA,
        tak: true,
    });
    nummer.push([(L + 3) / 2 + 0.6, Y0 + HA + 0.5, (W + 3) / 2 + 0.6]);
    deler.push({ geo: boksGeo(L, HB, W), y: Y0 + HB / 2 });
    deler.push({
        geo: skjortGeo(L / 2 + 0.35, W / 2 + 0.35, L / 2 - 1.2, W / 2 - 1.2, 1.2),
        y: Y0 + HB,
        tak: true,
    });
    nummer.push([-(L / 2 + 0.6), Y0 + HB + 0.5, W / 2 + 0.6]);
    const lc = L - 2.4;
    const wc = W - 2.4;
    deler.push({ geo: boksGeo(lc, HC, wc), y: Y0 + HC / 2 });
    deler.push({ geo: saltakGeo(lc + 0.8, wc + 0.7, wc), y: Y0 + HC, tak: true });
    const mone = Y0 + HC + wc;
    nummer.push([lc / 2 + 0.9, Y0 + HC + wc * 0.45, wc / 4 + 0.6]);
    let y = mone - 0.8;
    k.taarn.forEach((t, i) => {
        const h = t.h + (i === 0 ? 0.8 : 0);
        deler.push({ geo: boksGeo(t.s, h, t.s), y: y + h / 2 });
        y += h;
        const neste = k.taarn[i + 1]?.s ?? t.s - 0.3;
        deler.push({
            geo: skjortGeo(t.s / 2 + 0.45, t.s / 2 + 0.45, neste / 2, neste / 2, 0.7),
            y,
            tak: true,
        });
        nummer.push([(i % 2 === 0 ? 1 : -1) * (t.s / 2 + 2.0), y + 0.3, t.s / 2 + 0.3]);
        y += 0.7;
    });
    const sist = k.taarn[k.taarn.length - 1].s - 0.3;
    deler.push({ geo: skjortGeo(sist / 2 + 0.25, sist / 2 + 0.25, 0, 0, k.spir), y, tak: true });
    nummer.push([-1.9, y + k.spir * 0.4, 0.5]);
    const topp = y + k.spir;
    (k.ekstra ?? []).forEach((ex) => {
        deler.push({ geo: boksGeo(1.8, 2.6, 1.8), y: mone + 0.5, x: ex });
        deler.push({ geo: skjortGeo(1.15, 1.15, 0, 0, 3.4), y: mone + 1.8, x: ex, tak: true });
    });
    const drager: [number, number, number, number][] = [
        [(lc + 0.8) / 2, mone, 0, 0],
        [-(lc + 0.8) / 2, mone, 0, Math.PI],
    ];
    return { deler, nummer, topp, mone, drager };
}

function Drage({ pos, rot, farge }: { pos: [number, number, number]; rot: number; farge: string }) {
    return (
        <group position={pos} rotation={[0, rot, 0]}>
            <mesh position={[0.35, 0.45, 0]} rotation={[0, 0, -0.75]}>
                <cylinderGeometry args={[0.09, 0.15, 1.2, 8]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0.95, 0.95, 0]} rotation={[0, 0, -Math.PI / 2 + 0.25]}>
                <coneGeometry args={[0.2, 0.7, 10]} />
                <meshStandardMaterial color={farge} />
            </mesh>
        </group>
    );
}

function Kirke({
    type,
    visNummer,
    visDrager,
}: {
    type: KirkeType;
    visNummer: boolean;
    visDrager: boolean;
}) {
    const k = useMemo(() => byggKirke(type), [type]);
    const spon = useMemo(() => sponTekstur(), []);
    const planke = useMemo(() => plankeTekstur(), []);
    return (
        <group>
            {k.deler.map((d, i) => (
                <mesh key={i} geometry={d.geo} position={[d.x ?? 0, d.y, 0]}>
                    {d.stein ? (
                        <meshStandardMaterial color={STEIN} flatShading />
                    ) : d.tak ? (
                        <meshStandardMaterial map={spon} color="#ffffff" side={THREE.DoubleSide} />
                    ) : (
                        <meshStandardMaterial map={planke} color="#ffffff" />
                    )}
                </mesh>
            ))}
            {k.drager.map(([x, y, z, r], i) => (
                <Drage key={i} pos={[x, y, z]} rot={r} farge="#2a1d14" />
            ))}
            {visNummer &&
                k.nummer.map((p, i) => (
                    <Html key={i} position={p} center zIndexRange={[20, 0]}>
                        <div
                            className="rounded-full font-black text-2xl flex items-center justify-center shadow-lg"
                            style={{
                                width: 42,
                                height: 42,
                                background: '#ffffff',
                                color: '#7c2d12',
                                border: '3px solid #7c2d12',
                            }}
                        >
                            {i + 1}
                        </div>
                    </Html>
                ))}
            {visDrager && (
                <Html
                    position={[k.drager[1][0] - 1.6, k.drager[1][1] - 1.8, 0]}
                    center
                    zIndexRange={[20, 0]}
                >
                    <Merke tekst="Dragehode" />
                </Html>
            )}
        </group>
    );
}

function Merke({ tekst, farge = '#0f172a' }: { tekst: string; farge?: string }) {
    return (
        <div
            className="px-3 py-1 rounded-xl font-black text-2xl shadow-lg whitespace-nowrap"
            style={{ background: '#ffffff', color: farge }}
        >
            {tekst}
        </div>
    );
}

/* ------------------------------------------------------------------ skjelettet */

const SL = 10;
const SW = 6;
const SH = 5;
const SY0 = 0.45;
const YS = SY0 + 0.45;
const STAVER: [number, number][] = [
    ...[-5, -2.5, 0, 2.5, 5].flatMap((x) => [
        [x, 3] as [number, number],
        [x, -3] as [number, number],
    ]),
    [5, 0],
    [-5, 0],
];
const STEINER: [number, number][] = [
    ...Array.from({ length: 9 }, (_, i) => -5 + i * 1.25).flatMap((x) => [
        [x, 3] as [number, number],
        [x, -3] as [number, number],
    ]),
    ...[-1.5, 0, 1.5].flatMap((z) => [[5, z] as [number, number], [-5, z] as [number, number]]),
];

/** Plankene mellom stavene langs alle fire vegger. */
const PLANKER: { x: number; z: number; langsX: boolean }[] = (() => {
    const ut: { x: number; z: number; langsX: boolean }[] = [];
    const xs = [-5, -2.5, 0, 2.5, 5];
    for (const z of [3, -3])
        for (let i = 0; i < xs.length - 1; i++)
            for (let x = xs[i] + 0.45; x < xs[i + 1] - 0.3; x += 0.34)
                ut.push({ x, z, langsX: true });
    const zs = [-3, 0, 3];
    for (const x of [5, -5])
        for (let i = 0; i < zs.length - 1; i++)
            for (let z = zs[i] + 0.45; z < zs[i + 1] - 0.3; z += 0.34)
                ut.push({ x, z, langsX: false });
    return ut;
})();

/** En del som glir inn fra `fra` (eller vokser opp) når den blir synlig. */
function Del({
    vis,
    fra = [0, 5, 0],
    vokser = false,
    playing,
    children,
}: {
    vis: boolean;
    fra?: [number, number, number];
    vokser?: boolean;
    playing: boolean;
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState<[number, number, number]>(vokser ? [0, 0, 0] : fra);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        // På pause hopper delen rett på plass, så et hopp i filmen aldri viser et halvt bygg.
        const dt = playing ? Math.min(rawDt, 0.05) : 10;
        if (!vis) {
            g.visible = false;
            if (vokser) g.scale.y = 0.01;
            else g.position.set(fra[0], fra[1], fra[2]);
            return;
        }
        g.visible = true;
        if (vokser) g.scale.y = damp(g.scale.y, 1, 2.4, dt);
        else {
            g.position.x = damp(g.position.x, 0, 2.4, dt);
            g.position.y = damp(g.position.y, 0, 2.4, dt);
            g.position.z = damp(g.position.z, 0, 2.4, dt);
        }
    });
    return (
        <group ref={ref} position={start} scale={vokser ? [1, 0.01, 1] : [1, 1, 1]}>
            {children}
        </group>
    );
}

function Steiner({ farge }: { farge: string }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        STEINER.forEach(([x, z], i) => {
            o.position.set(x, SY0 / 2, z);
            o.rotation.set(0, frø(i) * 0.6, 0);
            o.scale.set(0.9 + frø(i + 5) * 0.3, 1, 0.9 + frø(i + 9) * 0.3);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, STEINER.length]}
            frustumCulled={false}
        >
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color={farge} flatShading />
        </instancedMesh>
    );
}

function Planker({ farge }: { farge: string }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const m = ref.current;
        if (!m) return;
        const o = new THREE.Object3D();
        PLANKER.forEach((p, i) => {
            o.position.set(p.x, YS + SH / 2, p.z);
            o.rotation.set(0, p.langsX ? 0 : Math.PI / 2, 0);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
    }, []);
    return (
        <instancedMesh
            ref={ref}
            args={[undefined, undefined, PLANKER.length]}
            frustumCulled={false}
        >
            <boxGeometry args={[0.32, SH - 0.1, 0.12]} />
            <meshStandardMaterial color={farge} />
        </instancedMesh>
    );
}

function Rammebjelker({ y, farge }: { y: number; farge: string }) {
    return (
        <>
            {[3, -3].map((z) => (
                <mesh key={`l${z}`} position={[0, y, z]}>
                    <boxGeometry args={[SL + 0.7, 0.45, 0.45]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
            ))}
            {[5, -5].map((x) => (
                <mesh key={`k${x}`} position={[x, y + 0.02, 0]}>
                    <boxGeometry args={[0.45, 0.45, SW + 0.7]} />
                    <meshStandardMaterial color={farge} />
                </mesh>
            ))}
        </>
    );
}

function Skjelett({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const spon = useMemo(() => sponTekstur(), []);
    const tak = useMemo(() => saltakGeo(SL + 1.2, SW + 1.4, SW * 0.95), []);
    const s = modus === 'stavverk';
    const visSvill = s ? true : beat >= 1;
    const visStav = s ? beat === 0 || beat >= 2 : beat >= 2;
    const visBjelke = s ? beat === 0 || beat >= 3 : beat >= 4;
    const visPlanke = s ? beat === 0 || beat >= 4 : beat >= 4;
    const visTak = s ? beat >= 5 : beat >= 4;
    const gullStav = (s && (beat === 0 || beat === 2)) || (!s && beat === 2);
    const gullSvill = beat === 1;
    const gullBjelke = s && beat === 3;
    const gullPlanke = s && beat === 4;
    const gullStein = !s && beat === 0;
    return (
        <group>
            <Del vis={s || beat >= 0} vokser playing={playing}>
                <Steiner farge={gullStein ? GULL : STEIN} />
            </Del>
            <Del vis={visSvill} fra={[0, 3, 0]} playing={playing}>
                <Rammebjelker y={SY0 + 0.22} farge={gullSvill ? GULL : SVILL} />
            </Del>
            <Del vis={visStav} vokser playing={playing}>
                {STAVER.map(([x, z]) => (
                    <mesh key={`${x},${z}`} position={[x, YS + SH / 2, z]}>
                        <cylinderGeometry args={[0.26, 0.3, SH, 12]} />
                        <meshStandardMaterial color={gullStav ? GULL : TRE} />
                    </mesh>
                ))}
            </Del>
            <Del vis={visBjelke} fra={[0, 4, 0]} playing={playing}>
                <Rammebjelker y={YS + SH + 0.22} farge={gullBjelke ? GULL : SVILL} />
            </Del>
            <Del vis={visPlanke} fra={[0, 7, 0]} playing={playing}>
                <Planker farge={gullPlanke ? '#d9a441' : '#9a6a40'} />
            </Del>
            <Del vis={visTak} fra={[0, 6, 0]} playing={playing}>
                <mesh geometry={tak} position={[0, YS + SH + 0.45, 0]}>
                    <meshStandardMaterial map={spon} color="#ffffff" side={THREE.DoubleSide} />
                </mesh>
            </Del>
        </group>
    );
}

/* ------------------------------------------------------------------ inne i Heddal */

const INNESTAVER: [number, number][] = [
    ...[-6, -4, -2, 0, 2, 4, 6].flatMap((x) => [
        [x, 2.4] as [number, number],
        [x, -2.4] as [number, number],
    ]),
    ...[-1.2, 0, 1.2].flatMap((z) => [[7.6, z] as [number, number], [-7.6, z] as [number, number]]),
];

function Inne() {
    const planke = useMemo(() => plankeTekstur(), []);
    const rom = useMemo(() => boksGeo(26, 16, 13), []);
    return (
        <group>
            <mesh geometry={rom} position={[0, 8, 0]}>
                <meshStandardMaterial map={planke} color="#f3dcc0" side={THREE.BackSide} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                <planeGeometry args={[26, 13]} />
                <meshStandardMaterial color="#d2c2a6" />
            </mesh>
            {INNESTAVER.map(([x, z]) => (
                <mesh key={`${x},${z}`} position={[x, 5, z]}>
                    <cylinderGeometry args={[0.28, 0.32, 10, 14]} />
                    <meshStandardMaterial color="#8a5a32" />
                </mesh>
            ))}
            {[2.4, -2.4].map((z) => (
                <mesh key={z} position={[0, 10.1, z]}>
                    <boxGeometry args={[15.8, 0.4, 0.4]} />
                    <meshStandardMaterial color="#6b4423" />
                </mesh>
            ))}
            {[7.6, -7.6].map((x) => (
                <mesh key={x} position={[x, 10.1, 0]}>
                    <boxGeometry args={[0.4, 0.4, 5.2]} />
                    <meshStandardMaterial color="#6b4423" />
                </mesh>
            ))}
        </group>
    );
}

/* ------------------------------------------------------------------ landskap og regn */

const FJELL: [number, number, number, number][] = [
    [-60, -70, 42, 0.75],
    [15, -95, 52, 0.7],
    [70, -45, 36, 0.8],
    [-85, 5, 36, 0.7],
    [65, 55, 30, 0.6],
    [-40, 75, 34, 0.6],
];

function Landskap({ bakke }: { bakke: string }) {
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <planeGeometry args={[500, 500]} />
                <meshStandardMaterial color={bakke} />
            </mesh>
            {FJELL.map(([x, z, r, h], i) => (
                <mesh key={i} position={[x, 0, z]} scale={[1, h, 1]}>
                    <sphereGeometry args={[r, 32, 20]} />
                    <meshStandardMaterial color={i % 2 ? '#4d6a47' : '#56724c'} />
                </mesh>
            ))}
        </>
    );
}

function Pytter() {
    const pytter: [number, number, number][] = [
        [6.4, 4.2, 0.9],
        [3.2, 5.1, 0.7],
        [7.6, 1.2, 0.6],
        [1.0, 4.6, 0.5],
        [8.4, 5.6, 0.8],
    ];
    return (
        <>
            {pytter.map(([x, z, r], i) => (
                <mesh
                    key={i}
                    rotation={[-Math.PI / 2, 0, 0]}
                    position={[x, 0.02, z]}
                    scale={[1.4, 1, 1]}
                >
                    <circleGeometry args={[r, 24]} />
                    <meshStandardMaterial
                        color="#6c8aa0"
                        emissive="#2d4a5e"
                        emissiveIntensity={0.4}
                    />
                </mesh>
            ))}
        </>
    );
}

function Regn({
    omr,
    antall,
    playing,
}: {
    omr: [number, number, number, number];
    antall: number;
    playing: boolean;
}) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const tid = useRef(0);
    const o = useMemo(() => new THREE.Object3D(), []);
    const [x0, x1, z0, z1] = omr;
    useFrame((_, rawDt) => {
        const m = ref.current;
        if (!m) return;
        tid.current += playing ? Math.min(rawDt, 0.05) : 0;
        for (let i = 0; i < antall; i++) {
            const y = (((frø(i + 3) * 22 - tid.current * 14) % 22) + 22) % 22;
            o.position.set(x0 + frø(i) * (x1 - x0), y, z0 + frø(i + 1000) * (z1 - z0));
            o.rotation.set(0, 0, 0.12);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, antall]} frustumCulled={false}>
            <boxGeometry args={[0.03, 0.7, 0.03]} />
            <meshBasicMaterial color="#dbe6ee" transparent opacity={0.55} />
        </instancedMesh>
    );
}

/* ------------------------------------------------------------------ kamera */

function kameraFor(modus: Modus, beat: number, t: number) {
    const s = rolig(t) * 0.3;
    if (modus === 'regn') {
        switch (beat) {
            case 0:
                return { pos: v(24 - s, 6, 28), se: v(0, 6.5, 0) };
            case 1:
                return { pos: v(9 - s * 0.3, 9.5, 10), se: v(0, 8.5, 0) };
            case 2:
                return { pos: v(-16 + s * 0.4, 5, 16), se: v(0, 6, 0) };
            case 3:
                return { pos: v(20 - s, 4, -22), se: v(0, 7, 0) };
            default:
                return { pos: v(50 - s, 15, 52), se: v(0, 7, 0) };
        }
    }
    if (modus === 'stavverk') {
        switch (beat) {
            case 0:
                return { pos: v(13 - s * 0.3, 8, 15), se: v(0, 3, 0) };
            case 1:
                return { pos: v(10, 7, 11), se: v(0, 0.6, 0) };
            case 2:
                return { pos: v(12 - s * 0.2, 6.5, 13), se: v(0, 2.8, 0) };
            case 3:
                return { pos: v(10, 9, 12), se: v(0, 4.5, 0) };
            case 4:
                return { pos: v(4 + s * 0.2, 4.5, 11), se: v(0, 3.2, 0) };
            default:
                return { pos: v(15 - s * 0.3, 9, 17), se: v(0, 4.2, 0) };
        }
    }
    if (modus === 'fundament') {
        switch (beat) {
            case 0:
                return { pos: v(8.6, 2.6, 7.6), se: v(4.6, 0.3, 2.6) };
            case 1:
                return { pos: v(9, 3, 8), se: v(4.4, 0.6, 2.6) };
            case 2:
                return { pos: v(10, 4, 9.5), se: v(4.2, 1.8, 2.4) };
            case 3:
                return { pos: v(7.6, 1.2, 6.6), se: v(4.8, 0.5, 3) };
            default:
                return { pos: v(26 - s * 0.3, 9, 30), se: v(0, 8, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(26 - s * 0.3, 12, 31), se: v(0, 8, 0) };
        case 1:
            return { pos: v(32 - s * 0.2, 12, 38), se: v(0, 11, 0) };
        case 2:
            return { pos: v(-12.2, 12.5, 6), se: v(1.5, 2, -0.8) };
        case 3:
            return { pos: v(26, 9, 33), se: v(0, 11.5, 0) };
        default:
            return { pos: v(-22 + s * 0.3, 8, 26), se: v(0, 8, 0) };
    }
}

const HIMMEL: Record<Modus, string> = {
    regn: '#9aa6ae',
    stavverk: '#cfe0ee',
    fundament: '#a3adb5',
    storst: '#cfe0ee',
};

/* ------------------------------------------------------------------ Heddal-mål */

function Maalstrek({ fra, til }: { fra: [number, number, number]; til: [number, number, number] }) {
    const a = new THREE.Vector3(...fra);
    const b = new THREE.Vector3(...til);
    const midt = a.clone().add(b).multiplyScalar(0.5);
    const lengde = a.distanceTo(b);
    const retning = b.clone().sub(a).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), retning);
    return (
        <mesh position={midt} quaternion={q}>
            <cylinderGeometry args={[0.12, 0.12, lengde, 8]} />
            <meshBasicMaterial color="#dc2626" />
        </mesh>
    );
}

function Heddalmaal({ beat }: { beat: number }) {
    const { L, W } = HEDDAL;
    const topp = useMemo(() => byggKirke(HEDDAL).topp, []);
    const zf = (W + 3) / 2 + 1.8;
    const xf = (L + 3) / 2 + 1.8;
    return (
        <>
            {beat === 0 && (
                <>
                    <Maalstrek fra={[-L / 2, 0.15, zf]} til={[L / 2, 0.15, zf]} />
                    <Maalstrek fra={[xf, 0.15, -W / 2]} til={[xf, 0.15, W / 2]} />
                    <Html position={[0, 0.2, zf + 1.6]} center zIndexRange={[20, 0]}>
                        <Merke tekst="Kirkerommet: ca. 20 m langt" farge="#b91c1c" />
                    </Html>
                    <Html position={[xf + 2.2, 0.2, W / 2 + 1]} center zIndexRange={[20, 0]}>
                        <Merke tekst="ca. 8 m bredt" farge="#b91c1c" />
                    </Html>
                </>
            )}
            {beat === 1 && (
                <>
                    <Maalstrek fra={[0, 0.1, xf - 4]} til={[0, topp, xf - 4]} />
                    <Html position={[0, topp * 0.45, xf - 4]} center zIndexRange={[20, 0]}>
                        <Merke tekst="nesten 25 m" farge="#b91c1c" />
                    </Html>
                </>
            )}
        </>
    );
}

/* ------------------------------------------------------------------ scenen */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera(
        (b, t) => kameraFor(modus, b, t),
        beat,
        playing,
        (b) => modus === 'storst' && (b === 2 || b === 3)
    );
    const inne = modus === 'storst' && beat === 2;
    const regn = modus === 'regn' || modus === 'fundament';
    const himmel = HIMMEL[modus];
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog
                attach="fog"
                args={[himmel, modus === 'regn' ? 35 : 60, modus === 'regn' ? 150 : 220]}
            />
            <ambientLight intensity={inne ? 1.1 : 0.85} />
            <hemisphereLight args={['#eef4fa', '#6b5f45', inne ? 1.5 : 1]} />
            <directionalLight
                position={[30, 40, 25]}
                intensity={regn ? 0.7 : 1.2}
                color="#fff4e0"
            />
            {inne ? (
                <Inne />
            ) : (
                <>
                    <Landskap
                        bakke={
                            modus === 'fundament'
                                ? '#5b4a36'
                                : modus === 'regn'
                                  ? '#58744a'
                                  : '#7d9a5b'
                        }
                    />
                    {modus === 'fundament' && <Pytter />}
                    {modus === 'regn' && (
                        <Kirke type={BORGUND} visNummer={false} visDrager={false} />
                    )}
                    {modus === 'storst' && beat <= 1 && (
                        <>
                            <Kirke type={HEDDAL} visNummer={false} visDrager={false} />
                            <Heddalmaal beat={beat} />
                        </>
                    )}
                    {modus === 'storst' && beat >= 3 && (
                        <Kirke type={BORGUND} visNummer={beat === 3} visDrager={beat === 3} />
                    )}
                    {modus === 'fundament' && beat >= 4 && (
                        <Kirke type={BORGUND} visNummer={false} visDrager={false} />
                    )}
                    {(modus === 'stavverk' || (modus === 'fundament' && beat <= 3)) && (
                        <Skjelett modus={modus} beat={beat} playing={playing} />
                    )}
                    {modus === 'fundament' && beat === 3 && (
                        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
                            <planeGeometry args={[40, 40]} />
                            <meshBasicMaterial color="#38bdf8" transparent opacity={0.35} />
                        </mesh>
                    )}
                    {regn && (
                        <Regn
                            omr={modus === 'regn' ? [-26, 26, -22, 30] : [-2, 14, -4, 12]}
                            antall={modus === 'regn' ? 700 : 260}
                            playing={playing}
                        />
                    )}
                </>
            )}
        </>
    );
}

const LAPPER: Record<Modus, string[]> = {
    regn: [
        'Borgund stavkirke i Lærdal',
        'Spon og tjære på tak og vegger',
        'Tømmeret felt vinteren 1180-1181',
        'Den har stått gjennom',
        'Over 800 år med regn: står ennå',
    ],
    stavverk: [
        'Stav: stolpen som bærer bygget',
        'Svill: bjelken nederst',
        'Stavene står på svillene',
        'En bjelke binder toppen',
        'Veggplanker skyves ned i spor',
        'Spon: en regnfrakk av tre',
    ],
    fundament: [
        'Først: et fundament av stein',
        'En ramme av sviller på steinene',
        'Stavene står på rammen',
        'Jorda er våt, men treverket rører den ikke',
        'Høye og varige kirker',
    ],
    storst: [
        'Heddal: den største',
        'Tårnet i Heddal',
        'Inne i midtrommet',
        'Borgund: tak over tak i sju nivåer',
        'Borgund: modell for andre stavkirker',
    ],
};

const GJENNOM = ['Svartedauden', 'Reformasjonen', 'To verdenskriger'];

export function StavkirkeBygget({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'regn';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = LAPPER[modus];
    const lapp = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.2, far: 600, position: [24, 6, 28] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <AnimatePresence mode="wait">
                <motion.div
                    key={lapp}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ top: '6%' }}
                >
                    <div
                        className="px-6 py-2.5 rounded-2xl text-slate-900 font-black text-3xl shadow-xl text-center"
                        style={{ maxWidth: '86%', background: '#ffffff' }}
                    >
                        {lapp}
                    </div>
                </motion.div>
            </AnimatePresence>

            {modus === 'regn' && beat === 3 && (
                <div
                    className="absolute left-0 right-0 flex justify-center gap-4"
                    style={{ bottom: '7%' }}
                >
                    {GJENNOM.map((t, i) => (
                        <motion.div
                            key={t}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.4 }}
                            className="rounded-2xl px-5 py-2.5 text-2xl font-black shadow-xl"
                            style={{ background: '#ffffff', color: '#0f172a' }}
                        >
                            <span style={{ color: '#15803d' }}>✓ </span>
                            {t}
                        </motion.div>
                    ))}
                </div>
            )}
            {modus === 'storst' && beat === 2 && (
                <div
                    className="absolute left-0 right-0 flex justify-center"
                    style={{ bottom: '7%' }}
                >
                    <div
                        className="rounded-2xl px-6 py-3 shadow-xl text-center"
                        style={{ background: '#ffffff' }}
                    >
                        <div className="text-5xl font-black" style={{ color: '#7c2d12' }}>
                            20 staver
                        </div>
                        <div className="text-xl font-bold" style={{ color: '#475569' }}>
                            bærer taket
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
