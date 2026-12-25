import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { Kontaktskygge } from '../../stil/Natur';
import { damp, lagSkrog, useKrukke, PURPUR, type V3 } from './felles';

/** Gruppe som glir mot plassen sin. Startplassen settes én gang. */
export function Gli({
    pos,
    rot = 0,
    fart = 1,
    children,
}: {
    pos: V3;
    rot?: number;
    fart?: number;
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const [start] = useState({ pos, rot });
    useFrame((_, raa) => {
        const g = ref.current;
        if (!g) return;
        const dt = Math.min(raa, 0.05);
        g.position.set(
            damp(g.position.x, pos[0], fart, dt),
            damp(g.position.y, pos[1], fart, dt),
            damp(g.position.z, pos[2], fart, dt)
        );
        g.rotation.y = damp(g.rotation.y, rot, fart, dt);
    });
    return (
        <group ref={ref} position={start.pos} rotation={[0, start.rot, 0]}>
            {children}
        </group>
    );
}

/** Merkelapp over 3D-scenen. */
export function Merke({ pos, tekst }: { pos: V3; tekst: string }) {
    return (
        <Html position={pos} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <div
                className="rounded-xl font-bold"
                style={{
                    whiteSpace: 'nowrap',
                    fontSize: 25,
                    padding: '5px 14px',
                    background: 'rgba(255,253,246,0.96)',
                    color: '#1e293b',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.3)',
                }}
            >
                {tekst}
            </div>
        </Html>
    );
}

/** Fønikisk handelsskip: buet skrog, høye stevner, én mast. Baugen peker mot +x. */
export function Handelsskip({ seil = true, last = false }: { seil?: boolean; last?: boolean }) {
    const skrog = useMemo(() => lagSkrog(13, 4.4), []);
    const krukke = useKrukke();
    const faste = useSamlet(() => {
        const d: Del[] = [
            { g: boks(7.2, 0.12, 3.3), farge: '#c39a63', p: [0, 0.62, 0] },
            { g: boks(9, 0.12, 2.7), farge: '#c39a63', p: [0, 0.615, 0] },
            { g: sylinder(0.14, 0.2, 8.4, 10), farge: '#5b3d25', p: [0.4, 4.6, 0] },
            // Akterstevn som bøyer seg innover, og baug med hestehode
            {
                g: sylinder(0.16, 0.3, 2.2, 10),
                farge: '#5b3520',
                p: [-6.35, 3.7, 0],
                r: [0, 0, -0.18],
            },
            {
                g: sylinder(0.1, 0.17, 1.1, 10),
                farge: '#5b3520',
                p: [-5.9, 5.15, 0],
                r: [0, 0, -0.8],
            },
            { g: sylinder(0.2, 0.34, 2, 10), farge: '#5b3520', p: [6.5, 3.8, 0], r: [0, 0, -0.12] },
            { g: boks(1.15, 0.45, 0.4), farge: '#6d4126', p: [7.05, 4.75, 0], r: [0, 0, -0.35] },
            { g: kjegle(0.1, 0.35, 6), farge: '#5b3520', p: [6.6, 5.2, 0.12] },
            { g: kjegle(0.1, 0.35, 6), farge: '#5b3520', p: [6.6, 5.2, -0.12] },
            // Styreårer
            {
                g: sylinder(0.07, 0.07, 4.2, 6),
                farge: '#5b3d25',
                p: [-5.2, 1.2, 2],
                r: [0.15, 0, -0.45],
            },
            {
                g: boks(0.5, 1.4, 0.08),
                farge: '#5b3d25',
                p: [-6, -0.45, 1.74],
                r: [0.15, 0, -0.45],
            },
            {
                g: sylinder(0.09, 0.09, 6.6, 8),
                farge: '#5b3d25',
                p: [0.55, 8.1, 0],
                r: [Math.PI / 2, 0, 0],
            },
        ];
        if (!seil)
            d.push({
                g: sylinder(0.28, 0.28, 6, 10),
                farge: '#efe3c6',
                p: [0.6, 7.8, 0],
                r: [Math.PI / 2, 0, 0],
            });
        if (last) {
            for (let i = 0; i < 8; i++)
                d.push({
                    g: krukke,
                    farge: i % 2 ? '#c66a3d' : '#b4572f',
                    p: [-3.8 + (i % 4) * 0.72, 0.68, i < 4 ? -0.75 : 0.75],
                    s: [1.15, 1.15, 1.15],
                });
            for (const [y, z] of [
                [0.95, -0.9],
                [0.95, -0.35],
                [0.95, 0.2],
                [1.42, -0.62],
                [1.42, -0.08],
            ])
                d.push({
                    g: sylinder(0.26, 0.26, 3.2, 12),
                    farge: y > 1 ? '#a5532f' : '#8f4526',
                    p: [2.6, y, z],
                    r: [0, 0, Math.PI / 2],
                });
            d.push({ g: kjegle(0.62, 0.7, 20), farge: '#ffffff', p: [3.7, 1, 0.95] });
            d.push({ g: boks(0.9, 0.35, 0.9), farge: PURPUR, p: [1.6, 0.86, 1.15] });
            d.push({ g: boks(0.9, 0.35, 0.9), farge: '#efe3c6', p: [1.6, 1.21, 1.15] });
        }
        return d;
    });
    const seilgeo = useMemo(() => {
        const g = new THREE.PlaneGeometry(5.9, 4.7, 10, 8);
        const p = g.attributes.position;
        const farger: number[] = [];
        const lys = new THREE.Color('#fbf1da');
        const lilla = new THREE.Color(PURPUR);
        for (let i = 0; i < p.count; i++) {
            const x = p.getX(i) / 5.9;
            const y = p.getY(i) / 4.7;
            p.setZ(i, 1.3 * (1 - 4 * x * x) * (1 - 3 * (y - 0.05) ** 2));
            const c = Math.abs(Math.abs(x) - 0.3) < 0.06 ? lilla : lys;
            farger.push(c.r, c.g, c.b);
        }
        g.setAttribute('color', new THREE.Float32BufferAttribute(farger, 3));
        g.computeVertexNormals();
        return g;
    }, []);
    return (
        <>
            <Kontaktskygge pos={[0, 0.04, 0]} bredde={17} dybde={7} styrke={0.55} />
            <mesh geometry={skrog}>
                <meshLambertMaterial color="#8a5230" side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={faste}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {seil && (
                <mesh geometry={seilgeo} position={[0.65, 5.7, 0]} rotation={[0, Math.PI / 2, 0]}>
                    <meshLambertMaterial
                        vertexColors
                        side={THREE.DoubleSide}
                        emissive="#5a4a30"
                        emissiveIntensity={0.25}
                    />
                </mesh>
            )}
        </>
    );
}

/** Menneske i kjortel, 1,8 høy. `hender` farger armene, `baerer` gir en krukke på skulderen. */
export function Figur({
    pos = [0, 0, 0],
    rot = 0,
    s = 1,
    kjortel = '#cbb48b',
    kappe,
    har = '#2d211a',
    hender = '#a8714a',
    baerer = false,
    arbeid = false,
    krone = false,
    skjegg = false,
}: {
    pos?: V3;
    rot?: number;
    s?: number;
    kjortel?: string;
    kappe?: string;
    har?: string;
    hender?: string;
    baerer?: boolean;
    arbeid?: boolean;
    krone?: boolean;
    skjegg?: boolean;
}) {
    const krukke = useKrukke();
    const geo = useMemo(() => new THREE.SphereGeometry(1, 28, 20), []);
    const kropp = useSamlet(() => {
        const hud = '#a8714a';
        const d: Del[] = [
            { g: sylinder(0.2, 0.36, 1.05, 18), farge: kjortel, p: [0, 0.82, 0] },
            { g: geo, farge: kjortel, p: [0, 1.32, 0], s: [0.25, 0.14, 0.18] },
            { g: sylinder(0.29, 0.305, 0.07, 18), farge: '#6b4326', p: [0, 0.92, 0] },
            { g: sylinder(0.07, 0.07, 0.36, 10), farge: hud, p: [0.13, 0.17, 0] },
            { g: sylinder(0.07, 0.07, 0.36, 10), farge: hud, p: [-0.13, 0.17, 0] },
            { g: geo, farge: hud, p: [0, 1.62, 0], s: [0.17, 0.2, 0.18] },
            { g: geo, farge: har, p: [0, 1.68, -0.04], s: [0.19, 0.18, 0.19] },
            { g: geo, farge: '#1c1512', p: [0.065, 1.64, 0.17], s: [0.022, 0.026, 0.02] },
            { g: geo, farge: '#1c1512', p: [-0.065, 1.64, 0.17], s: [0.022, 0.026, 0.02] },
        ];
        if (kappe) {
            d.push({ g: sylinder(0.27, 0.5, 1.25, 18), farge: kappe, p: [0, 0.78, -0.09] });
            d.push({ g: geo, farge: kappe, p: [0, 1.34, -0.03], s: [0.32, 0.15, 0.24] });
        }
        if (krone)
            d.push({ g: sylinder(0.21, 0.18, 0.13, 18), farge: '#e3b23c', p: [0, 1.82, -0.02] });
        if (skjegg) d.push({ g: geo, farge: har, p: [0, 1.5, 0.06], s: [0.15, 0.14, 0.15] });
        const arm = (x: number, loft: boolean) => {
            // Armen går fra skulderen og fram, eller opp til krukka.
            if (loft)
                d.push({
                    g: sylinder(0.055, 0.06, 0.62, 10),
                    farge: hender,
                    p: [x * 1.05, 1.52, 0.08],
                    r: [0.2, 0, -x * 0.5],
                });
            else if (arbeid)
                d.push({
                    g: sylinder(0.06, 0.055, 0.7, 10),
                    farge: hender,
                    p: [x * 0.95, 1.14, 0.29],
                    r: [-1.02, 0, 0],
                });
            else
                d.push({
                    g: sylinder(0.055, 0.06, 0.62, 10),
                    farge: hender,
                    p: [x * 1.12, 1.02, 0.03],
                    r: [0, 0, x * 0.35],
                });
            if (arbeid)
                d.push({
                    g: geo,
                    farge: hender,
                    p: [x * 0.95, 0.96, 0.58],
                    s: [0.085, 0.085, 0.1],
                });
        };
        arm(0.28, baerer);
        arm(-0.28, false);
        if (baerer) d.push({ g: krukke, farge: '#c66a3d', p: [0.42, 1.42, 0], s: [0.8, 0.8, 0.8] });
        return d;
    });
    return (
        <group position={pos} rotation={[0, rot, 0]} scale={s}>
            <Kontaktskygge pos={[0, 0.03, 0]} bredde={1.3} dybde={1.1} styrke={0.5} />
            <mesh geometry={kropp}>
                <meshLambertMaterial vertexColors />
            </mesh>
        </group>
    );
}
