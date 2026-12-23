import { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { geoEquirectangular, geoPath } from 'd3-geo';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { Overskrift } from '../../stil/Plakat';
import { boks, slaSammen, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera } from '../../stil/kamera';
import { useFilmVerden } from '../../kart/useFilmVerden';
import { Kort, Merke } from './FeilDeler';
import { damp, figurDeler, flyttDeler, useBeatTid, v, type V3 } from './felles3d';

/**
 * Teaterscenen med bondestua fra Holbergs komedie, i 3D. Fire moduser:
 * - stein: Erasmus «beviser» at moren er en stein, og kjolen blir grå nedenfra
 * - stykket: kameraet trekker seg ut, og vi ser at det hele er teater
 * - flat: folkemengden og den flate jorda, så de som undersøker, så jordkloden
 * - svar: moren svarer, og det er Erasmus som blir grå
 */

type Modus = 'stein' | 'stykket' | 'flat' | 'svar';

const TITLER: Record<Modus, string[]> = {
    stein: [
        'Studenten kommer hjem',
        'Han vil vise seg fram',
        'Så begynner han ...',
        '«Altså er du en stein!»',
        'Beina kjennes kalde',
    ],
    stykket: ['Et teaterstykke av Holberg', 'En komedie fra 1731', 'Hun finner ikke feilen', ''],
    flat: [
        'Å vise til flertallet',
        'Mange kan ta feil',
        'Når mange har undersøkt saken',
        'Svak grunn, men sant likevel',
    ],
    svar: ['Hva kunne moren ha svart?', 'Et mulig svar', '«Er du også en stein?»'],
};

const kameraFor = (modus: Modus) => (beat: number, t: number) => {
    const glid = Math.min(t, 8) * 0.05;
    if (modus === 'stein') {
        if (beat === 0) return { pos: v(-1.5 + glid, 2.4, 9.6), se: v(-0.3, 1.5, 0) };
        if (beat === 1) return { pos: v(1.2, 2.1, 7.6), se: v(0, 1.45, 0) };
        if (beat === 2) return { pos: v(0, 2.2, 8.2), se: v(0, 0.95, 0) };
        if (beat === 3) return { pos: v(-0.4, 2, 7.6), se: v(0.4, 0.85, 0) };
        return { pos: v(0.4, 1.7, 5.4), se: v(1.4, 1.15, 0.6) };
    }
    if (modus === 'stykket') {
        if (beat === 0) return { pos: v(0, 3 + glid, 17.5), se: v(0, 2.3, 0) };
        if (beat === 1) return { pos: v(0, 3.2, 18), se: v(0, 2.3, 0) };
        if (beat === 2) return { pos: v(0.4, 1.95, 5.6), se: v(1.2, 1.55, 0.6) };
        return { pos: v(0, 3, 16.5), se: v(0, 2.4, 0) };
    }
    if (modus === 'flat') {
        if (beat === 0) return { pos: v(-0.6 + glid, 2.6, 9.4), se: v(0, 1.7, 0) };
        if (beat === 1) return { pos: v(0, 3.4, 9), se: v(0, 1.9, 0) };
        if (beat === 2) return { pos: v(0.6, 2.4, 8.8), se: v(0, 1.1, 0) };
        return { pos: v(0, 2.3, 8.8), se: v(0, 1.5, 0) };
    }
    if (beat === 0) return { pos: v(-0.6, 1.95, 7), se: v(0.5, 1.45, 0.4) };
    if (beat === 1) return { pos: v(-0.3, 2.1, 7.4), se: v(0, 1.75, 0.4) };
    return { pos: v(-0.1, 2.1, 7), se: v(-0.6, 1.35, 0.4) };
};

function sceneDeler(): Del[] {
    const d: Del[] = [];
    for (let i = 0; i < 16; i++)
        d.push({
            g: boks(1, 0.2, 9),
            farge: i % 2 ? '#c79a63' : '#bb8d57',
            p: [-7.5 + i, -0.1, 0.2],
        });
    for (let i = 0; i < 12; i++)
        d.push({
            g: sylinder(0.23, 0.23, 15, 12),
            farge: i % 2 ? '#b07a45' : '#a5703d',
            p: [0, 0.22 + i * 0.43, -4],
            r: [0, 0, Math.PI / 2],
        });
    // Vindu og dør
    d.push({ g: boks(2.1, 1.7, 0.2), farge: '#e9dcc0', p: [3.7, 2.4, -3.75] });
    d.push({ g: boks(1.8, 1.4, 0.2), farge: '#bfe3f2', p: [3.7, 2.4, -3.7] });
    d.push({ g: boks(0.1, 1.4, 0.24), farge: '#e9dcc0', p: [3.7, 2.4, -3.68] });
    d.push({ g: boks(1.8, 0.1, 0.24), farge: '#e9dcc0', p: [3.7, 2.4, -3.68] });
    d.push({ g: boks(1.7, 3.1, 0.2), farge: '#5b7f8c', p: [-4.2, 1.55, -3.75] });
    d.push({ g: boks(0.12, 0.12, 0.3), farge: '#e8b54a', p: [-3.6, 1.5, -3.65] });
    // Hylle med fat
    d.push({ g: boks(2.4, 0.1, 0.4), farge: '#7a4e28', p: [-0.6, 3.1, -3.6] });
    for (let i = 0; i < 4; i++)
        d.push({
            g: sylinder(0.24, 0.24, 0.05, 20),
            farge: i % 2 ? '#5d8fb0' : '#f4eddc',
            p: [-1.4 + i * 0.55, 3.4, -3.65],
            r: [Math.PI / 2, 0, 0],
        });
    // Scenekant og ramme
    d.push({ g: boks(20, 1.8, 0.3), farge: '#6b3f22', p: [0, -1.05, 4.75] });
    d.push({ g: boks(20, 0.14, 0.4), farge: '#e0ad48', p: [0, -0.1, 4.8] });
    for (const s of [-1, 1]) {
        d.push({ g: boks(1.1, 9, 0.7), farge: '#d9b46a', p: [s * 8.6, 2.6, 4.8] });
        d.push({ g: boks(6, 12, 0.3), farge: '#7d3b3f', p: [s * 12, 3, 4.7] });
    }
    d.push({ g: boks(18.4, 0.9, 0.8), farge: '#d9b46a', p: [0, 7.1, 4.8] });
    d.push({ g: boks(30, 5, 0.3), farge: '#7d3b3f', p: [0, 10, 4.7] });
    for (let i = 0; i < 22; i++)
        d.push({
            g: sylinder(0.4, 0.4, 1.2, 12),
            farge: i % 2 ? '#a3202c' : '#8f1a26',
            p: [-8 + i * 0.762, 6.2, 4.4],
        });
    return d;
}

function salDeler(): Del[] {
    const d: Del[] = [];
    const farger = ['#4a3a4f', '#5a4436', '#3f4a5c', '#59394a'];
    for (let rad = 0; rad < 3; rad++)
        for (let i = 0; i < 15; i++) {
            const x = -8.4 + i * 1.2 + (rad % 2) * 0.6;
            const z = 7.6 + rad * 1.7;
            const f = farger[(i * 3 + rad) % 4];
            d.push({ g: new THREE.SphereGeometry(0.3, 16, 12), farge: f, p: [x, -0.75, z] });
            d.push({
                g: new THREE.SphereGeometry(0.52, 16, 12),
                farge: f,
                p: [x, -1.45, z],
                s: [1, 0.8, 0.7],
            });
        }
    return d;
}

function bordDeler(): Del[] {
    return [
        { g: boks(1.5, 0.1, 0.9), farge: '#8a5a30', p: [0, 1, 0] },
        ...[-0.6, 0.6].flatMap((x) =>
            [-0.32, 0.32].map(
                (z): Del => ({ g: boks(0.1, 1, 0.1), farge: '#744a26', p: [x, 0.5, z] })
            )
        ),
    ];
}

const FOLK = ['#7c6a4d', '#8c4a3c', '#4f6f5c', '#6a5a7c', '#9a7b3e', '#4e6a86'];

/** Tett flokk: ment som «mange», ikke som et antall eleven skal telle. */
function flokkDeler(): Del[] {
    const d: Del[] = [];
    for (let rad = 0; rad < 3; rad++)
        for (let i = 0; i < 7; i++) {
            const k = rad * 7 + i;
            const kvinne = k % 2 === 0;
            d.push(
                ...flyttDeler(
                    figurDeler({
                        kvinne,
                        drakt: FOLK[(k * 5) % 6],
                        har: k % 3 ? '#5b3d25' : '#a9865a',
                        lue: kvinne ? '#f4eddc' : k % 4 === 1 ? '#3b3330' : undefined,
                        detalj: kvinne ? '#efe6d2' : '#d9c9a3',
                        armer: true,
                    }),
                    [-4.4 + i * 1.45 + (rad % 2) * 0.6, 0, -0.9 - rad * 0.95],
                    (3 - i) * 0.08,
                    1 - rad * 0.02
                )
            );
        }
    return d;
}

/** Noen få som undersøker: kikkert på stativ, bøker og papir på et bord. */
function undersokDeler(): Del[] {
    const d: Del[] = [];
    const plass: [number, number, number][] = [
        [-3.1, -0.5, 0.9],
        [-1.9, -1.5, 0.5],
        [1.7, -1.5, -0.4],
        [3.1, -0.5, -0.9],
    ];
    plass.forEach(([x, z, r], i) =>
        d.push(
            ...flyttDeler(
                figurDeler({
                    kvinne: i % 2 === 1,
                    drakt: ['#33608c', '#7a4a78', '#3c7468', '#8c5a34'][i],
                    har: ['#4a3323', '#8a5f35', '#2e2622', '#b08a55'][i],
                    detalj: '#efe6d2',
                    armer: true,
                }),
                [x, 0, z],
                r
            )
        )
    );
    d.push({ g: boks(2.8, 0.12, 1.1), farge: '#8a5a30', p: [0, 0.95, 0.2] });
    for (const x of [-1.2, 1.2])
        d.push({ g: boks(0.14, 0.95, 0.9), farge: '#744a26', p: [x, 0.47, 0.2] });
    const boker = ['#b0413e', '#2f6f6b', '#d19a3a', '#3b5b8c'];
    boker.forEach((f, i) =>
        d.push({
            g: boks(0.72 - i * 0.05, 0.13, 0.5),
            farge: f,
            p: [-0.85, 1.08 + i * 0.13, 0.2],
            r: [0, i * 0.2, 0],
        })
    );
    d.push({ g: boks(0.7, 0.02, 0.5), farge: '#fffaf0', p: [0.95, 1.03, 0.35], r: [0, -0.2, 0] });
    d.push({
        g: sylinder(0.09, 0.15, 1.3, 18),
        farge: '#d9a441',
        p: [0.15, 1.75, 0.1],
        r: [0, 0, -0.95],
    });
    d.push({ g: sylinder(0.05, 0.05, 0.65, 10), farge: '#5b4632', p: [0.12, 1.33, 0.1] });
    return d;
}

function useTeppe() {
    return useMemo(() => {
        const g = new THREE.PlaneGeometry(8.4, 7, 120, 1);
        g.translate(4.2, 3.1, 0);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.2);
        g.computeVertexNormals();
        return g;
    }, []);
}

/** Sceneteppet: to halvdeler som er samlet ved kantene, eller dratt helt igjen. */
function Teppe({ lukket, playing, beat }: { lukket: boolean; playing: boolean; beat: number }) {
    const geo = useTeppe();
    const deler = useRef<(THREE.Group | null)[]>([]);
    useBeatTid(beat, playing, (_, dt) => {
        deler.current.forEach((g, i) => {
            if (!g) return;
            const mal = (lukket ? 1 : 0.13) * (i ? -1 : 1);
            g.scale.x = damp(g.scale.x, mal, 1.8, dt);
        });
    });
    return (
        <>
            {[-8.1, 8.1].map((x, i) => (
                <group
                    key={x}
                    position={[x, 0, 4.1]}
                    ref={(g) => {
                        if (g && !deler.current[i]) g.scale.x = 0.13 * (i ? -1 : 1);
                        deler.current[i] = g;
                    }}
                >
                    <mesh geometry={geo}>
                        <meshLambertMaterial color="#b3232f" side={THREE.DoubleSide} />
                    </mesh>
                </group>
            ))}
        </>
    );
}

interface Holdning {
    /** Høyre arm (fra figurens side) og venstre arm: løft framover og ut til siden. */
    a: [number, number];
    b: [number, number];
}

/** En av hovedpersonene, med armer som beveger seg og stein som kryper oppover kroppen. */
function Person({
    kvinne,
    pos,
    rotY,
    holdning,
    stein,
    trist = false,
    playing,
    beat,
}: {
    kvinne: boolean;
    pos: V3;
    rotY: number;
    holdning: Holdning;
    /** Hvor høyt opp på kroppen steinen har kommet (0 = ikke, 2.5 = hele). */
    stein: number;
    trist?: boolean;
    playing: boolean;
    beat: number;
}) {
    const drakt = kvinne ? '#b4532f' : '#27518c';
    const deler = useMemo(
        () =>
            figurDeler({
                kvinne,
                drakt: kvinne ? '#b4532f' : '#27518c',
                har: kvinne ? '#8d7f73' : '#5a3a20',
                detalj: kvinne ? '#f6eedb' : '#e0b04a',
                lue: kvinne ? '#fbf6ea' : undefined,
                trist,
            }),
        [kvinne, trist]
    );
    const geo = useMemo(() => slaSammen(deler), [deler]);
    const plan = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)], []);
    const [start] = useState(stein);
    const gra = useRef<THREE.MeshLambertMaterial>(null);
    const hoyde = useRef(start);
    const armer = useRef<(THREE.Group | null)[]>([]);
    const armMat = useRef<(THREE.MeshLambertMaterial | null)[]>([]);
    const handMat = useRef<(THREE.MeshLambertMaterial | null)[]>([]);
    const farge = useMemo(() => new THREE.Color(drakt), [drakt]);
    const hud = useMemo(() => new THREE.Color('#efc6a4'), []);
    const steinfarge = useMemo(() => new THREE.Color('#8d949c'), []);
    useBeatTid(beat, playing, (t, dt) => {
        if (t > 0.5) hoyde.current = damp(hoyde.current, stein, 0.9, dt);
        const m = gra.current;
        if (m?.clippingPlanes) m.clippingPlanes[0].constant = hoyde.current;
        const andel = Math.min(1, Math.max(0, (hoyde.current - 1) / 0.6));
        armMat.current.forEach((am) => am?.color.lerpColors(farge, steinfarge, andel));
        handMat.current.forEach((hm) => hm?.color.lerpColors(hud, steinfarge, andel));
        armer.current.forEach((g, i) => {
            if (!g) return;
            const [fram, ut] = i ? holdning.b : holdning.a;
            g.rotation.x = damp(g.rotation.x, -fram, 4, dt);
            g.rotation.z = damp(g.rotation.z, (i ? 1 : -1) * ut, 4, dt);
        });
    });
    return (
        <group position={pos} rotation={[0, rotY, 0]}>
            <mesh geometry={geo}>
                <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={geo} renderOrder={1}>
                <meshLambertMaterial
                    ref={gra}
                    color="#8d949c"
                    clippingPlanes={plan}
                    polygonOffset
                    polygonOffsetFactor={-2}
                    polygonOffsetUnits={-2}
                    side={THREE.DoubleSide}
                />
            </mesh>
            {[-1, 1].map((s, i) => (
                <group
                    key={s}
                    position={[s * 0.33, 1.5, 0]}
                    ref={(g) => {
                        armer.current[i] = g;
                    }}
                >
                    <mesh position={[0, -0.27, 0]}>
                        <capsuleGeometry args={[0.085, 0.46, 6, 14]} />
                        <meshLambertMaterial
                            ref={(m) => {
                                armMat.current[i] = m;
                            }}
                            color={drakt}
                        />
                    </mesh>
                    <mesh position={[0, -0.62, 0]}>
                        <sphereGeometry args={[0.085, 20, 16]} />
                        <meshLambertMaterial
                            ref={(m) => {
                                handMat.current[i] = m;
                            }}
                            color="#efc6a4"
                        />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

/** Kloden, med ekte land tegnet på en tekstur. */
function Klode({ beat, playing }: { beat: number; playing: boolean }) {
    const { geographies } = useFilmVerden();
    const kart = useMemo(() => {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 512;
        const g = c.getContext('2d')!;
        g.fillStyle = '#3f8fc0';
        g.fillRect(0, 0, 1024, 512);
        const proj = geoEquirectangular()
            .translate([512, 256])
            .scale(1024 / (2 * Math.PI));
        const sti = geoPath(proj, g);
        g.fillStyle = '#5f9f58';
        for (const l of geographies) {
            g.beginPath();
            sti(l as never);
            g.fill();
        }
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    }, [geographies]);
    const ref = useRef<THREE.Mesh>(null);
    useBeatTid(beat, playing, (t) => {
        if (ref.current) ref.current.rotation.y = -2.1 + Math.min(t, 7) * 0.12;
    });
    return (
        <mesh ref={ref} position={[0, 2.6, 1]}>
            <sphereGeometry args={[1.05, 48, 32]} />
            <meshLambertMaterial map={kart} />
        </mesh>
    );
}

function flatJordDeler(): Del[] {
    const d: Del[] = [
        { g: sylinder(1.7, 1.7, 0.16, 48), farge: '#3f8fc0' },
        { g: sylinder(1.25, 1.25, 0.1, 9), farge: '#6fa85c', p: [0.1, 0.1, 0] },
        { g: sylinder(1.7, 1.3, 0.3, 48), farge: '#8a6a45', p: [0, -0.22, 0] },
    ];
    for (const [x, z] of [
        [-0.5, 0.2],
        [0.4, -0.3],
        [0.55, 0.5],
    ]) {
        d.push({ g: boks(0.26, 0.2, 0.22), farge: '#f4eddc', p: [x, 0.25, z] });
        d.push({
            g: new THREE.ConeGeometry(0.24, 0.18, 4),
            farge: '#b0413e',
            p: [x, 0.44, z],
            r: [0, Math.PI / 4, 0],
        });
    }
    return d;
}

function Samlet({ lag, pos, rot }: { lag: () => Del[]; pos?: V3; rot?: V3 }) {
    const g = useSamlet(lag);
    return (
        <mesh geometry={g} position={pos} rotation={rot}>
            <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
        </mesh>
    );
}

const RO: Holdning = { a: [0.1, 0.12], b: [0.1, 0.12] };
const LOFTET: Holdning = { a: [0.5, 0.5], b: [2.5, 0.25] };
const PEKER: Holdning = { a: [0.3, 0.5], b: [1.55, 0.05] };
const GRATER: Holdning = { a: [2.25, -0.4], b: [2.25, -0.4] };
const HOFTE: Holdning = { a: [1.5, 0.1], b: [0.25, 0.55] };

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor(modus));
    const totalbilde = modus === 'stykket' && beat !== 2;
    const hovedpersoner = modus !== 'flat';
    const steinMor =
        modus === 'stein' ? (beat === 3 ? 0.55 : beat === 4 ? 1.05 : 0) : modus === 'stykket' ? 1.05 : 0;
    const erasmus =
        modus === 'stein'
            ? [RO, LOFTET, LOFTET, PEKER, LOFTET][beat]
            : modus === 'svar'
              ? beat === 2
                  ? RO
                  : LOFTET
              : PEKER;
    const mor =
        modus === 'svar'
            ? beat === 0
                ? RO
                : HOFTE
            : modus === 'stein' && beat < 4
              ? RO
              : modus === 'stykket' && beat === 2
                ? RO
                : GRATER;
    const grater = (modus === 'stein' && beat >= 3) || modus === 'stykket';
    return (
        <>
            <color attach="background" args={['#4a2c33']} />
            <hemisphereLight args={['#fff4e0', '#8a6a55', 2.1]} />
            <directionalLight color="#ffe2b0" position={[-6, 9, 12]} intensity={1.6} />
            <Samlet lag={sceneDeler} />
            <Teppe lukket={modus === 'stykket' && beat === 3} playing={playing} beat={beat} />
            {totalbilde && <Samlet lag={salDeler} />}
            {hovedpersoner && (
                <>
                    <Samlet lag={bordDeler} pos={[0, 0, -1.3]} />
                    <mesh position={[0, 1.3, -1.3]} rotation={[0.3, 0.5, 0.1]} scale={[1.25, 0.85, 1]}>
                        <dodecahedronGeometry args={[0.32, 0]} />
                        <meshLambertMaterial color="#8d949c" flatShading />
                    </mesh>
                    <Person
                        kvinne={false}
                        pos={[-1.5, 0, 0.6]}
                        rotY={0.75}
                        holdning={erasmus}
                        stein={modus === 'svar' && beat === 2 ? 2.6 : 0}
                        playing={playing}
                        beat={beat}
                    />
                    <Person
                        kvinne
                        pos={[1.5, 0, 0.6]}
                        rotY={-0.6}
                        holdning={mor}
                        stein={steinMor}
                        trist={grater}
                        playing={playing}
                        beat={beat}
                    />
                </>
            )}
            {modus === 'stein' && beat <= 1 && (
                <>
                    <Merke pos={[-1.5, 2.65, 0.6]} farge="#27518c">
                        Studenten
                    </Merke>
                    <Merke pos={[1.5, 2.65, 0.6]} farge="#b4532f">
                        Moren
                    </Merke>
                </>
            )}
            {modus === 'flat' && (
                <>
                    <group visible={beat !== 2}>
                        <Samlet lag={flokkDeler} />
                    </group>
                    {beat === 1 && (
                        <Samlet lag={flatJordDeler} pos={[0, 3.05, 1]} rot={[0.22, 0.3, 0]} />
                    )}
                    {beat === 2 && <Samlet lag={undersokDeler} />}
                    {beat === 3 && <Klode beat={beat} playing={playing} />}
                </>
            )}
        </>
    );
}

export function FeilTeater({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus;
    const tittel = TITLER[modus][beat] ?? '';
    return (
        <div className="absolute inset-0" style={{ background: '#4a2c33' }}>
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42 }}
                onCreated={({ gl }) => {
                    gl.localClippingEnabled = true;
                }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            {tittel && <Overskrift tekst={tittel} />}
            <Flate>
                {modus === 'stein' && (beat === 2 || beat === 3) && (
                    <>
                        <Kort x={40} y={455} b={300} hvem="Grunn 1" farge="#27518c">
                            En stein kan ikke fly
                        </Kort>
                        <Kort x={360} y={455} b={280} hvem="Grunn 2" farge="#27518c" forsinkelse={1.2}>
                            Du kan ikke fly
                        </Kort>
                        {beat === 3 && (
                            <Kort x={660} y={455} b={300} hvem="Altså" farge="#b4232f">
                                Du er en stein
                            </Kort>
                        )}
                    </>
                )}
                {modus === 'stykket' && beat === 1 && (
                    <Kort x={320} y={400} b={360} hvem="Ludvig Holberg, 1731" farge="#b4232f" str={32}>
                        Erasmus Montanus
                    </Kort>
                )}
                {modus === 'stykket' && beat === 2 && (
                    <Kort x={50} y={400} b={330} hvem="Moren tenker" farge="#b4532f">
                        Noe er galt. Men hva?
                    </Kort>
                )}
                {modus === 'stykket' && beat === 3 && (
                    <div
                        className="absolute inset-x-0 text-center"
                        style={{
                            top: 190,
                            color: '#fdf0cf',
                            fontFamily: 'Georgia, "Times New Roman", serif',
                            textShadow: '0 3px 16px rgba(40,0,5,0.9)',
                        }}
                    >
                        <div style={{ fontSize: 78, fontWeight: 700 }}>Argumentasjonsfeil</div>
                        <div style={{ fontSize: 34, fontWeight: 700, marginTop: 10 }}>
                            Slik avslører du dårlige argumenter
                        </div>
                    </div>
                )}
                {modus === 'flat' && beat === 0 && (
                    <Kort x={215} y={450} b={570} farge="#b4232f" str={30}>
                        «Mange mener det, så det er sant.»
                    </Kort>
                )}
                {modus === 'flat' && beat === 1 && (
                    <Kort x={250} y={440} b={500} hvem="Folk på hjemstedet i stykket" farge="#b4232f" str={30}>
                        «Jorda er flat.»
                    </Kort>
                )}
                {modus === 'flat' && beat === 2 && (
                    <>
                        <Kort x={40} y={425} b={400} hvem="Svak grunn" farge="#b4232f">
                            «Alle i klassen tror det»
                        </Kort>
                        <Kort x={470} y={425} b={490} hvem="Bedre grunn" farge="#0f766e" forsinkelse={0.8}>
                            «De fleste som forsker på dette, har kommet fram til det»
                        </Kort>
                    </>
                )}
                {modus === 'flat' && beat === 3 && (
                    <>
                        <Kort x={70} y={440} b={400} hvem="Svak grunn" farge="#b4232f" forsinkelse={0.8}>
                            «Fordi alle sier det»
                        </Kort>
                        <Kort x={530} y={440} b={400} hvem="Sant likevel" farge="#0f766e" forsinkelse={1.6}>
                            Jorda er rund
                        </Kort>
                    </>
                )}
                {modus === 'svar' && beat === 1 && (
                    <Kort x={95} y={455} b={810} hvem="Moren" farge="#b4532f" str={26}>
                        «En stein kan ikke fly. Det kan ikke du heller, Rasmus.»
                    </Kort>
                )}
            </Flate>
        </div>
    );
}
