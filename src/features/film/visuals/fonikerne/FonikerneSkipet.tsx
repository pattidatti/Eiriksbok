import { useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Hav, Himmel, Skyer } from '../../stil/Natur';
import { boks, sylinder, useSamlet, type Del } from '../../stil/former';
import { rolig, useBeatKamera } from '../../stil/kamera';
import { Maker, Skum } from '../../stil/Liv';
import { Figur, Handelsskip, Merke } from './deler';
import { husDeler, lagSkrog, useKrukke, v } from './felles';

/** Skipet på åpent hav: buet skrog mot flat elvebåt, langt fra land, i havn og med last om bord. */

function kameraFor(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(6, 3.6, 24 - rolig(t) * 0.3), se: v(0.5, 4.3, 0) };
        case 1:
            return { pos: v(18.5, 5, 15), se: v(-1, 3.4, 3.8) };
        case 2:
            return { pos: v(-14, 17, 38), se: v(4, 0, -14) };
        case 3:
            return { pos: v(-14, 9, 17), se: v(0, 1.8, -5) };
        default:
            return { pos: v(-0.5 + rolig(t) * 0.1, 7.6, 9.6), se: v(-0.3, 1.1, 0) };
    }
}

const bolge = (x: number, z: number, t: number) =>
    Math.sin(x * 0.42 - t * 1.1) * 0.34 + Math.sin(z * 0.5 + x * 0.15 - t * 0.8) * 0.2;

/** Bølger rundt skipet. Toner ut mot kanten, så de glir over i det flate havet. */
function Bolger({ playing }: { playing: boolean }) {
    const geo = useMemo(() => {
        const g = new THREE.PlaneGeometry(56, 44, 46, 36);
        g.rotateX(-Math.PI / 2);
        g.setAttribute(
            'color',
            new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)
        );
        return g;
    }, []);
    const ref = useRef<THREE.Mesh>(null);
    const t = useRef(0);
    useFrame((_, dt) => {
        const g = ref.current?.geometry;
        if (!g) return;
        if (playing) t.current += Math.min(dt, 0.05);
        const p = g.attributes.position;
        const c = g.attributes.color;
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i);
            const z = p.getZ(i);
            const kant = Math.max(0, 1 - Math.max(Math.abs(x) / 28, Math.abs(z) / 22) ** 3);
            const h = bolge(x, z, t.current);
            p.setY(i, 0.1 + (0.62 + h) * kant);
            const l = THREE.MathUtils.clamp(0.42 + h * 0.75, 0, 1);
            c.setXYZW(i, 0.07 + l * 0.24, 0.3 + l * 0.33, 0.42 + l * 0.29, kant * 0.85);
        }
        p.needsUpdate = true;
        c.needsUpdate = true;
    });
    return (
        <mesh ref={ref} geometry={geo}>
            <meshBasicMaterial vertexColors transparent depthWrite={false} />
        </mesh>
    );
}

/** Noe som følger bølgene. `uro` sier hvor mye det kastes rundt. */
function Rir({
    playing,
    pos,
    uro,
    children,
}: {
    playing: boolean;
    pos: [number, number, number];
    uro: number;
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, dt) => {
        const g = ref.current;
        if (!g) return;
        if (playing) t.current += Math.min(dt, 0.05);
        const h = (dx: number, dz: number) => bolge(pos[0] + dx, pos[2] + dz, t.current);
        g.position.set(pos[0], pos[1] + h(0, 0) * 0.7, pos[2]);
        g.rotation.z = (h(3, 0) - h(-3, 0)) * 0.12 * uro;
        g.rotation.x = (h(0, -1) - h(0, 1)) * 0.2 * uro;
    });
    return <group ref={ref}>{children}</group>;
}

function Elvebat() {
    const skrog = useMemo(() => lagSkrog(6.5, 2.4, true), []);
    return (
        <>
            <mesh geometry={skrog}>
                <meshLambertMaterial color="#c2a24e" side={THREE.DoubleSide} />
            </mesh>
            <Figur pos={[-1.6, 0.05, 0]} rot={1.57} s={0.95} kjortel="#efe6d0" />
        </>
    );
}

/** Kysten langt bak, med små båter som holder seg tett ved land. */
function Kyst() {
    const land = useSamlet(() => {
        const kule = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
        return [
            [-46, -58, 30, 13, '#8a9a66'],
            [-12, -64, 34, 18, '#7b8f62'],
            [26, -60, 30, 14, '#93a06d'],
            [58, -62, 32, 17, '#7b8f62'],
        ]
            .map(([x, z, r, h, f]): Del => ({
                g: kule,
                farge: f as string,
                p: [x as number, -0.5, z as number],
                s: [r as number, h as number, (r as number) * 0.6],
            }))
            .concat({ g: boks(170, 0.7, 22), farge: '#d9c492', p: [6, 0.1, -52] });
    });
    const skrog = useMemo(() => lagSkrog(5, 1.9, true), []);
    return (
        <>
            <mesh geometry={land}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {[-16, 2, 19].map((x, i) => (
                <group
                    key={x}
                    position={[x, 0.2, -36 + (i % 2) * 2]}
                    rotation={[0, 0.2 * i, 0]}
                    scale={1.3}
                >
                    <mesh geometry={skrog}>
                        <meshLambertMaterial color="#c2a24e" side={THREE.DoubleSide} />
                    </mesh>
                    <mesh position={[0, 1.9, 0]}>
                        <boxGeometry args={[0.08, 2.4, 1.9]} />
                        <meshLambertMaterial color="#f3e7c8" />
                    </mesh>
                </group>
            ))}
        </>
    );
}

/** En fremmed havn der skipet bytter last. */
function Havn() {
    const krukke = useKrukke();
    const g = useSamlet(() => {
        const d: Del[] = [
            { g: boks(46, 1.8, 14), farge: '#a08b6c', p: [0, 0.2, -11] },
            ...husDeler(
                [
                    [-15, -13, 6, 4, 5, 0],
                    [-7, -14, 6, 5.5, 5, 0],
                    [2, -13.5, 7, 4, 5, 0],
                    [11, -14, 6, 6, 5, 0],
                    [18, -13, 5, 4, 5, 0],
                ],
                1.1
            ),
            { g: boks(1.3, 0.12, 3.4), farge: '#9a7044', p: [0, 1.15, -3] },
        ];
        for (let i = 0; i < 6; i++)
            d.push({
                g: krukke,
                farge: '#c66a3d',
                p: [-5.5 + (i % 3) * 0.75, 1.1, -5.4 - (i > 2 ? 0.8 : 0)],
                s: [1.2, 1.2, 1.2],
            });
        for (let i = 0; i < 4; i++)
            d.push({
                g: sylinder(0.26, 0.26, 3.2, 12),
                farge: '#8f4526',
                p: [5, 1.36 + (i > 2 ? 0.48 : 0), -5 - (i % 3) * 0.54 - (i > 2 ? 0.27 : 0)],
                r: [0, 0, Math.PI / 2],
            });
        return d;
    });
    return (
        <>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors />
            </mesh>
            <Figur pos={[-1.6, 1.1, -5]} rot={0.8} kjortel="#d9c9a2" baerer />
            <Figur pos={[1.4, 1.1, -5.4]} rot={-0.4} kjortel="#b98a5a" kappe="#46608a" />
            <Figur pos={[2.7, 1.1, -5.7]} rot={-0.9} kjortel="#efe6d0" kappe="#3f7a5c" />
        </>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor);
    return (
        <>
            <Himmel />
            <Skyer />
            <Hav playing={playing} />
            {beat <= 2 && <Bolger playing={playing} />}
            {beat === 2 && <Kyst />}
            {beat === 3 && <Havn />}
            {beat <= 2 && <Maker playing={playing} midt={[-3, 9, -4]} />}
            <Rir
                playing={playing}
                pos={[0, beat <= 2 ? 0.75 : 0.1, 0]}
                uro={beat <= 2 ? 0.8 : 0.15}
            >
                <Skum playing={playing} pos={[0, 0.1, 0]} bredde={17} dybde={7} />
                <Handelsskip key={beat >= 3 ? 'havn' : 'sjo'} seil={beat <= 2} last={beat >= 3} />
            </Rir>
            {beat === 1 && (
                <Rir playing={playing} pos={[6, 1.4, 8.2]} uro={2.6}>
                    <group scale={1.35}>
                        <Elvebat />
                    </group>
                </Rir>
            )}
            {beat === 0 && <Merke pos={[0, -1.2, 5]} tekst="Buet skrog" />}
            {beat === 1 && <Merke pos={[7, 2.2, -2.6]} tekst="Buet skrog" />}
            {beat === 1 && <Merke pos={[3, 4.4, 11]} tekst="Flat elvebåt" />}
            {beat === 2 && <Merke pos={[12, 1.6, 7]} tekst="Fønikisk skip" />}
            {beat === 2 && <Merke pos={[-17, 8.4, -36]} tekst="Andre båter: tett ved land" />}
            {beat >= 4 && (
                <>
                    <Merke pos={[-4.4, 2.6, -0.6]} tekst="Vin i krukker" />
                    <Merke pos={[3.8, 2.7, -0.5]} tekst="Sedertre og furu" />
                    <Merke pos={[0.6, 0.55, 2.4]} tekst="Fint lin" />
                    <Merke pos={[4.3, 0.55, 2.2]} tekst="Salt" />
                </>
            )}
        </>
    );
}

const OVERSKRIFT = [
    'Skip fra Byblos',
    'Buet mot flatt',
    'Lenger ut fra land',
    'Fra havn til havn i måneder',
    'Lasten om bord',
];

export function FonikerneSkipet({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, position: [5, 2.6, 17] }}
            >
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[Math.min(beat, 4)]} />
        </div>
    );
}
