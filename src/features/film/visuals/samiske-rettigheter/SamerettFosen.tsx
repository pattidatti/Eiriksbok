import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { animate } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Himmel, Skyer } from '../../stil/Natur';
import { boks, slaSammen, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera } from '../../stil/kamera';
import { Oversiktskart } from '../../kart/Oversiktskart';
import { damp, flytt, fro, kul, lagTerreng, person, rein, v } from './felles3d';
import { Kort } from './Kort';

/**
 * Vinterfjellet på Fosen i 3D.
 * - beite: fjellet uten turbiner, turbinene kommer, reinflokken må flytte seg
 * - dagene: turbinene går videre etter dommen, og dagene telles
 */

type Modus = 'beite' | 'dagene';

const TOPPER = [
    { x: -26, z: -26, h: 13, r: 22 },
    { x: 26, z: -30, h: 14, r: 24 },
];

function hoyde(x: number, z: number) {
    let y = kul(x, z) * 0.55;
    for (const t of TOPPER) {
        const d = Math.hypot((x - t.x) / 1.35, z - t.z) / t.r;
        if (d < 1) y += t.h * Math.pow(Math.cos((d * Math.PI) / 2), 1.5);
    }
    const bak = Math.max(0, -z - 62) * 0.22;
    return y + bak * (1 + kul(x * 0.5, z * 0.5) * 0.4);
}
const sno = (_x: number, y: number, _z: number, flat: number) =>
    flat < 0.7 ? '#8b95a1' : flat < 0.84 ? '#d3dfea' : y < 0.6 ? '#e7eff6' : '#f5f9fc';

function kameraFor(modus: Modus, beat: number, t: number) {
    const s = Math.min(t, 9);
    if (modus === 'dagene') {
        if (beat === 0) return { pos: v(-8 + s * 0.5, 9, 24), se: v(4, 13, -28) };
        return { pos: v(14, 7, 30), se: v(3, 12, -26) };
    }
    if (beat === 0) return { pos: v(-10 + s * 0.5, 13, 50), se: v(0, 6, -12) };
    if (beat === 1) return { pos: v(4, 15, 46), se: v(0, 11, -24) };
    if (beat === 2) return { pos: v(10, 6.5, 27), se: v(-2, 4.2, -4) };
    return { pos: v(16, 11, 34), se: v(-4, 5, -6) };
}

/** Turbinene, noen på hvert fjell. Antallet er ikke et tall fra virkeligheten. */
const TURBINER = TOPPER.flatMap((t, k) =>
    [
        [-13, 4],
        [-7, -2],
        [-1, 3],
        [5, -3],
        [11, 2],
        [-4, 9],
        [7, 9],
    ].map(([dx, dz], i) => {
        const x = t.x + dx * 1.25;
        const z = t.z + dz;
        return { x, y: hoyde(x, z), z, fase: fro(i + k * 31) * 6 };
    })
);

function Turbiner({ oppe, playing }: { oppe: boolean; playing: boolean }) {
    const gruppe = useRef<THREE.Group>(null);
    const rotorer = useRef<(THREE.Mesh | null)[]>([]);
    const forste = useRef(true);
    const [start] = useState(oppe);
    const taarn = useSamlet(() =>
        TURBINER.flatMap(({ x, y, z }): Del[] => [
            { g: sylinder(0.16, 0.34, 9, 10), farge: '#f7f9fb', p: [x, y + 4.2, z] },
            { g: boks(0.5, 0.5, 1.2), farge: '#e3e8ed', p: [x, y + 8.8, z + 0.1] },
        ])
    );
    const rotor = useMemo(
        () =>
            slaSammen(
                [0, 1, 2].map((i): Del => {
                    const g = new THREE.BoxGeometry(0.28, 3.9, 0.08);
                    g.translate(0, 1.95, 0);
                    return { g, farge: '#ffffff', r: [0, 0, (i * Math.PI * 2) / 3] };
                })
            ),
        []
    );
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        const g = gruppe.current;
        if (!g) return;
        if (forste.current) {
            g.position.y = start ? 0 : -14;
            forste.current = false;
        }
        g.position.y = damp(g.position.y, oppe ? 0 : -14, 1.5, dt);
        g.visible = g.position.y > -13.5;
        rotorer.current.forEach((r) => r && (r.rotation.z -= dt * 1.5));
    });
    return (
        <group ref={gruppe}>
            <mesh geometry={taarn}>
                <meshLambertMaterial vertexColors emissive="#8b98a6" emissiveIntensity={0.25} />
            </mesh>
            {TURBINER.map(({ x, y, z, fase }, i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        rotorer.current[i] = m;
                    }}
                    geometry={rotor}
                    position={[x, y + 8.8, z + 0.8]}
                    rotation={[0, 0, fase]}
                >
                    <meshLambertMaterial vertexColors emissive="#aab4bf" emissiveIntensity={0.35} />
                </mesh>
            ))}
        </group>
    );
}

function Flokk({ borte, playing }: { borte: boolean; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState(borte);
    const forste = useRef(true);
    const g = useSamlet(() =>
        Array.from({ length: 17 }, (_, i) => {
            const x = -2 + (fro(i + 21) - 0.5) * 24;
            const z = 4 + (fro(i + 121) - 0.5) * 14;
            return flytt(rein(i % 3 !== 0), [x, hoyde(x, z) - 0.05, z], fro(i + 3) * 6, 1.05);
        }).flat()
    );
    useFrame((_, raw) => {
        const o = ref.current;
        if (!o) return;
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (forste.current) {
            o.position.set(start ? -11 : 0, 0, start ? 10 : 0);
            forste.current = false;
        }
        o.position.x = damp(o.position.x, borte ? -11 : 0, 0.7, dt);
        o.position.z = damp(o.position.z, borte ? 10 : 0, 0.7, dt);
    });
    return (
        <group ref={ref}>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors emissive="#5c4a3a" emissiveIntensity={0.35} />
            </mesh>
        </group>
    );
}

/** To reineiere foran flokken, med papirene til saken. */
function Reineiere() {
    const g = useSamlet(() => [
        ...flytt(person({ kofte: true }), [0.6, hoyde(0.6, 14), 14], 0.5, 1.5),
        ...flytt(person({ kofte: true, lue: '#23407c' }), [3, hoyde(3, 13), 13], 0.2, 1.5),
        { g: boks(0.75, 1, 0.06), farge: '#ffffff', p: [0.95, 2, 14.75], r: [-0.3, 0.5, 0] },
    ]);
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors emissive="#4a4a4a" emissiveIntensity={0.4} />
        </mesh>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, (b, t) => kameraFor(modus, b, t));
    const terreng = useMemo(() => {
        const g = lagTerreng(
            210,
            170,
            120,
            (x, z) => hoyde(x, z - 25),
            (x, y, z, f) => sno(x, y, z, f)
        );
        return g;
    }, []);
    return (
        <>
            <Himmel type={modus === 'dagene' ? 'kveld' : 'ettermiddag'} />
            <Skyer />
            <mesh geometry={terreng} position={[0, 0, -25]}>
                <meshLambertMaterial vertexColors emissive="#7f98b5" emissiveIntensity={0.45} />
            </mesh>
            <Turbiner oppe={modus === 'dagene' || beat >= 1} playing={playing} />
            {modus === 'beite' && beat === 3 && <Reineiere />}
            {modus === 'beite' && beat >= 2 && <Flokk borte={beat >= 3} playing={playing} />}
            {modus === 'beite' &&
                beat === 1 &&
                (['Storheia', 'Roan'] as const).map((navn, i) => (
                    <Html
                        key={navn}
                        position={[TOPPER[1 - i].x, 3.2, TOPPER[1 - i].z + 24]}
                        center
                        zIndexRange={[5, 0]}
                    >
                        <div
                            className="rounded-xl text-3xl font-black text-slate-900 shadow-xl whitespace-nowrap"
                            style={{ background: '#ffffff', padding: '6px 18px' }}
                        >
                            {navn}
                        </div>
                    </Html>
                ))}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    beite: ['Fosen i Trøndelag', 'To vindkraftverk', 'Vinterbeite', 'Reineierne går til sak'],
    dagene: ['Etter dommen: turbinene går', 'Dagene går'],
};

const FOSEN: [[number, number], [number, number]] = [
    [9.3, 63.5],
    [11.4, 64.5],
];
const NORGE: [[number, number], [number, number]] = [
    [3, 57],
    [32, 72],
];

export function SamerettFosen({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'beite';
    const start = useMemo(
        () => kameraFor(modus, beat, 0).pos.toArray(),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        []
    );
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, position: start }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[modus][Math.min(beat, OVERSKRIFT[modus].length - 1)]} />
            {modus === 'beite' && beat === 0 && (
                <Oversiktskart
                    utsnitt={FOSEN}
                    omrade={NORGE}
                    plassering="nede-hoyre"
                    etikett="Fosen"
                    stor
                />
            )}
            {modus === 'beite' && beat === 2 && (
                <Kort key="b2" side="hoyre" under="Nord-Fosen siida og Sør-Fosen sijte">
                    To reinbeitedistrikter
                </Kort>
            )}
            {modus === 'beite' && beat === 3 && (
                <Kort key="b3" side="hoyre" kant="#c62828" under="Turbinene tok beitet vi trenger">
                    Reineierne mente:
                </Kort>
            )}
            {modus === 'dagene' && beat === 0 && (
                <Kort key="g0" kant="#c62828" under="Likevel går turbinene">
                    Konsesjonene er ugyldige
                </Kort>
            )}
            {modus === 'dagene' && beat >= 1 && <Dagteller />}
        </div>
    );
}

/** Teller dagene etter dommen, fra null. */
function Dagteller() {
    const [n, setN] = useState(0);
    useEffect(() => {
        const a = animate(0, 500, {
            duration: 3,
            ease: 'easeOut',
            onUpdate: (x) => setN(Math.round(x)),
        });
        return () => a.stop();
    }, []);
    return (
        <div
            className="absolute rounded-2xl shadow-2xl text-center"
            style={{
                left: '4%',
                bottom: '7%',
                background: '#ffffff',
                borderTop: '10px solid #c62828',
                padding: '10px 28px 14px',
                minWidth: 310,
            }}
        >
            <div className="text-6xl font-black tabular-nums text-slate-900">ca. {n}</div>
            <div className="text-2xl font-bold text-slate-700">dager etter dommen</div>
        </div>
    );
}
