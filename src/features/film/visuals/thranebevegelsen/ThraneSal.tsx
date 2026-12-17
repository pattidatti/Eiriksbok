import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Overskrift } from './figurer';
import { damp, useKamera, v } from './felles3d';

/**
 * 3D-signaturen til Thrane-filmen. «brev»: petisjonen fra mai 1850 som en lang rull med navn,
 * fra bordet og langt bortover gulvet. «nei»: rullen er rullet sammen, og kongen og
 * Stortinget setter hvert sitt segl: nei. «lilletinget»: de 79 utsendingene i en sal, gata
 * bort til Stortinget, og døra som forblir stengt.
 */

type Modus = 'brev' | 'nei' | 'lilletinget';

const OVERSKRIFTER: Record<Modus, string[]> = {
    brev: [
        'Mai 1850: et brev til kongen',
        'En bønn om forandring',
        'Navn etter navn',
        'Hvem skrev under?',
        'Stemmerett? Nesten ingen',
    ],
    nei: [
        'Høsten 1850: kongen svarer',
        'Stortinget svarer',
        'Komiteen på Stortinget',
        'Med vanlige ord',
    ],
    lilletinget: ['1851: 79 utsendinger', 'Lilletinget', 'Til representantene', 'Stengt dør'],
};

const mat = {
    gulv: new THREE.MeshStandardMaterial({ color: '#d2c2a6', roughness: 1 }),
    vegg: new THREE.MeshStandardMaterial({ color: '#efe4cc', roughness: 1 }),
    bord: new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.8 }),
    papir: new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.9 }),
    lys: new THREE.MeshStandardMaterial({
        color: '#fff7e0',
        emissive: '#fff1c4',
        emissiveIntensity: 1,
    }),
    segl: new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.5 }),
    segl2: new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.5 }),
    urne: new THREE.MeshStandardMaterial({ color: '#5b3a1e', roughness: 0.8 }),
    gate: new THREE.MeshStandardMaterial({ color: '#cbbf9f', roughness: 1 }),
    gress: new THREE.MeshStandardMaterial({ color: '#9db57a', roughness: 1 }),
    salgulv: new THREE.MeshStandardMaterial({ color: '#b08a5a', roughness: 1 }),
    salvegg: new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 1 }),
    benk: new THREE.MeshStandardMaterial({ color: '#5b3a1e', roughness: 0.9 }),
    ting: new THREE.MeshStandardMaterial({ color: '#e9dcb6', roughness: 0.9 }),
    tingtak: new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.8 }),
    dor: new THREE.MeshStandardMaterial({ color: '#3f2a1a', roughness: 0.8 }),
    hud: new THREE.MeshStandardMaterial({ color: '#e5b996', roughness: 0.8 }),
    utsending: new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.9 }),
};

/** Papir med rader av håndskrevne navn, tegnet på et lerret. */
function lagNavnLerret() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d');
    if (!g) return c;
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#3f3a33';
    g.lineWidth = 3;
    let fro = 7;
    const r = () => {
        fro = (fro * 9301 + 49297) % 233280;
        return fro / 233280;
    };
    for (let rad = 0; rad < 7; rad++) {
        let x = 10;
        const y = 26 + rad * 34;
        while (x < 500) {
            const lengde = 40 + r() * 50;
            g.beginPath();
            g.moveTo(x, y);
            for (let k = 0; k < lengde; k += 8) {
                g.quadraticCurveTo(x + k + 4, y - 8 - r() * 6, x + k + 8, y);
            }
            g.stroke();
            x += lengde + 18;
        }
    }
    return c;
}

/** Ett stykke av rullen: en flat strimmel med navn. Lengden glir mot målet. */
function Strimmel({
    mål,
    playing,
    lerret,
    plassering,
}: {
    mål: number;
    playing: boolean;
    lerret: HTMLCanvasElement;
    plassering: (lengde: number, m: THREE.Mesh) => void;
}) {
    const ref = useRef<THREE.Mesh>(null);
    const stoff = useRef<THREE.MeshStandardMaterial>(null);
    const lengde = useRef(mål);
    const tex = useMemo(() => {
        const t = new THREE.CanvasTexture(lerret);
        t.wrapS = THREE.RepeatWrapping;
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    }, [lerret]);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        lengde.current = damp(lengde.current, mål, 2.2, dt);
        const L = Math.max(0.001, lengde.current);
        if (stoff.current?.map) stoff.current.map.repeat.x = L / 3.2;
        if (ref.current) plassering(L, ref.current);
    });
    return (
        <mesh ref={ref}>
            <planeGeometry args={[1, 1.6]} />
            <meshStandardMaterial ref={stoff} map={tex} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
    );
}

const BORD_START = -6.5;
const BORD_SLUTT = 7;
const BORD_Y = 2.37;

function Rommet() {
    return (
        <>
            <mesh material={mat.gulv} rotation={[-Math.PI / 2, 0, 0]} position={[8, 0, 0]}>
                <planeGeometry args={[70, 40]} />
            </mesh>
            <mesh material={mat.vegg} position={[8, 6, -6]}>
                <boxGeometry args={[70, 12, 0.3]} />
            </mesh>
            {[-4, 8, 20].map((x) => (
                <mesh key={x} material={mat.lys} position={[x, 6.5, -5.8]}>
                    <boxGeometry args={[3, 4, 0.1]} />
                </mesh>
            ))}
            {/* Bordet. */}
            <mesh material={mat.bord} position={[0.25, 2.2, 0]}>
                <boxGeometry args={[14, 0.3, 3]} />
            </mesh>
            {[
                [-6.3, -1.2],
                [-6.3, 1.2],
                [6.8, -1.2],
                [6.8, 1.2],
            ].map(([x, z]) => (
                <mesh key={`${x}${z}`} material={mat.bord} position={[x, 1.03, z]}>
                    <boxGeometry args={[0.3, 2.05, 0.3]} />
                </mesh>
            ))}
        </>
    );
}

/** Rullen: på bordet, ned over kanten og bortover gulvet. */
function Rullen({ beat, playing }: { beat: number; playing: boolean }) {
    const lerret = useMemo(() => lagNavnLerret(), []);
    const paBord = beat === 0 ? 1.4 : beat === 1 ? 5 : BORD_SLUTT - BORD_START;
    const fall = beat >= 2 ? BORD_Y - 0.03 : 0;
    const paGulv = beat >= 2 ? 19 : 0;
    const rull = useRef<THREE.Mesh>(null);
    const rullX = useRef(BORD_START + paBord);
    const rullY = useRef(BORD_Y + 0.4);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const tilGulv = beat >= 2;
        const malX = tilGulv ? BORD_SLUTT + 0.3 + paGulv : BORD_START + paBord;
        const malY = tilGulv ? 0.4 : BORD_Y + 0.4;
        rullX.current = damp(rullX.current, malX, 2.2, dt);
        rullY.current = damp(rullY.current, malY, 3, dt);
        if (rull.current) rull.current.position.set(rullX.current, rullY.current, 0);
    });
    return (
        <>
            <Strimmel
                mål={paBord}
                playing={playing}
                lerret={lerret}
                plassering={(L, m) => {
                    m.rotation.set(-Math.PI / 2, 0, 0);
                    m.scale.set(L, 1, 1);
                    m.position.set(BORD_START + L / 2, BORD_Y, 0);
                }}
            />
            <Strimmel
                mål={fall}
                playing={playing}
                lerret={lerret}
                plassering={(L, m) => {
                    m.rotation.set(0, Math.PI / 2, Math.PI / 2);
                    m.scale.set(L, 1, 1);
                    m.position.set(BORD_SLUTT + 0.02, BORD_Y - L / 2, 0);
                    m.visible = L > 0.05;
                }}
            />
            <Strimmel
                mål={paGulv}
                playing={playing}
                lerret={lerret}
                plassering={(L, m) => {
                    m.rotation.set(-Math.PI / 2, 0, 0);
                    m.scale.set(L, 1, 1);
                    m.position.set(BORD_SLUTT + 0.3 + L / 2, 0.03, 0);
                    m.visible = L > 0.05;
                }}
            />
            <mesh ref={rull} material={mat.papir} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.4, 0.4, 1.7, 24]} />
            </mesh>
        </>
    );
}

/** Valgurna: en kasse med spalte, med en lås foran. */
function Urne() {
    return (
        <group position={[-10.5, 0, 0.5]}>
            <mesh material={mat.bord} position={[0, 0.9, 0]}>
                <boxGeometry args={[1.6, 1.8, 1.6]} />
            </mesh>
            <mesh material={mat.urne} position={[0, 2.5, 0]}>
                <boxGeometry args={[2, 1.4, 1.6]} />
            </mesh>
            <mesh position={[0, 3.21, 0]}>
                <boxGeometry args={[1, 0.04, 0.15]} />
                <meshStandardMaterial color="#111" />
            </mesh>
        </group>
    );
}

/** Rullen rullet sammen, og seglene som faller ned på den. */
function Seglene({ beat, playing }: { beat: number; playing: boolean }) {
    const a = useRef<THREE.Mesh>(null);
    const b = useRef<THREE.Mesh>(null);
    const ya = useRef(beat === 0 ? 8 : BORD_Y + 1.25);
    const yb = useRef(beat >= 2 ? BORD_Y + 1.25 : 9);
    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        ya.current = damp(ya.current, BORD_Y + 1.25, 4, dt);
        yb.current = damp(yb.current, beat >= 1 ? BORD_Y + 1.25 : 9, 4, dt);
        if (a.current) a.current.position.set(0, ya.current, -0.5);
        if (b.current) b.current.position.set(0, yb.current, 0.5);
    });
    return (
        <>
            <mesh
                material={mat.papir}
                rotation={[Math.PI / 2, 0, 0]}
                position={[0, BORD_Y + 0.6, 0]}
            >
                <cylinderGeometry args={[0.6, 0.6, 2.2, 32]} />
            </mesh>
            <mesh ref={a} material={mat.segl}>
                <cylinderGeometry args={[0.38, 0.38, 0.14, 32]} />
            </mesh>
            <mesh ref={b} material={mat.segl2}>
                <cylinderGeometry args={[0.38, 0.38, 0.14, 32]} />
            </mesh>
        </>
    );
}

/* ---------------- Lilletinget ---------------- */

const SAL_PLASSER: [number, number][] = [];
for (let i = 0; i < 79; i++) {
    SAL_PLASSER.push([-5.85 + (i % 10) * 1.3, -2.8 + Math.floor(i / 10) * 1.15]);
}
const STORTINGET = v(42, 0, -2);
/** Hvor de fem utsendingene står i beat 2 og 3. */
const GRUPPE_X = [22, 36];

function Utsendinger({ plasser }: { plasser: [number, number][] }) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    useLayoutEffect(() => {
        const o = new THREE.Object3D();
        plasser.forEach(([x, z], i) => {
            o.position.set(x, 0.7, z);
            o.updateMatrix();
            kropp.current?.setMatrixAt(i, o.matrix);
            o.position.set(x, 1.62, z);
            o.updateMatrix();
            hode.current?.setMatrixAt(i, o.matrix);
        });
        if (kropp.current) kropp.current.instanceMatrix.needsUpdate = true;
        if (hode.current) hode.current.instanceMatrix.needsUpdate = true;
    }, [plasser]);
    return (
        <>
            <instancedMesh
                ref={kropp}
                args={[undefined, undefined, plasser.length]}
                material={mat.utsending}
                frustumCulled={false}
            >
                <cylinderGeometry args={[0.3, 0.4, 1.4, 12]} />
            </instancedMesh>
            <instancedMesh
                ref={hode}
                args={[undefined, undefined, plasser.length]}
                material={mat.hud}
                frustumCulled={false}
            >
                <sphereGeometry args={[0.26, 32, 24]} />
            </instancedMesh>
        </>
    );
}

const HUS: { x: number; z: number; b: number; h: number; farge: string }[] = [];
for (let i = 0; i < 5; i++) {
    const x = 13 + i * 4.2;
    HUS.push({
        x,
        z: -7,
        b: 3.4,
        h: 3 + (i % 3) * 0.8,
        farge: ['#e7c9a1', '#d6b38a', '#efe0c4'][i % 3],
    });
    HUS.push({
        x: x + 1,
        z: 7,
        b: 3.4,
        h: 3.4 + (i % 2) * 0.8,
        farge: ['#d9bf98', '#efe0c4', '#caa57d'][i % 3],
    });
}

function Byen() {
    return (
        <>
            <mesh material={mat.gress} rotation={[-Math.PI / 2, 0, 0]} position={[20, -0.01, 0]}>
                <planeGeometry args={[120, 80]} />
            </mesh>
            <mesh material={mat.gate} rotation={[-Math.PI / 2, 0, 0]} position={[25, 0, 0]}>
                <planeGeometry args={[42, 7]} />
            </mesh>
            {/* Salen: gulv, lave vegger, talerstol og benker. */}
            <mesh material={mat.salgulv} position={[0, 0.05, 0]}>
                <boxGeometry args={[15, 0.1, 13]} />
            </mesh>
            {[
                [0, -6.5, 15, 0.3],
                [-7.5, 0, 0.3, 13],
                [7.5, -3.8, 0.3, 5.4],
                [7.5, 3.8, 0.3, 5.4],
            ].map(([x, z, b, d]) => (
                <mesh key={`${x}${z}`} material={mat.salvegg} position={[x, 0.75, z]}>
                    <boxGeometry args={[b, 1.5, d]} />
                </mesh>
            ))}
            <mesh material={mat.benk} position={[0, 0.8, -5]}>
                <boxGeometry args={[1.6, 1.6, 0.8]} />
            </mesh>
            {Array.from({ length: 8 }, (_, r) => (
                <mesh key={r} material={mat.benk} position={[0, 0.3, -2.4 + r * 1.15]}>
                    <boxGeometry args={[13.4, 0.15, 0.3]} />
                </mesh>
            ))}
            {/* Husene langs gata. */}
            {HUS.map((h, i) => (
                <group key={i} position={[h.x, 0, h.z]}>
                    <mesh position={[0, h.h / 2, 0]}>
                        <boxGeometry args={[h.b, h.h, 3]} />
                        <meshStandardMaterial color={h.farge} roughness={1} />
                    </mesh>
                    <mesh position={[0, h.h + 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[2.6, 1.2, 4]} />
                        <meshStandardMaterial color="#8a3b2a" roughness={1} flatShading />
                    </mesh>
                </group>
            ))}
            {/* Stortinget: en lys bygning med et rundt midtparti. */}
            <group position={STORTINGET.toArray()}>
                <mesh material={mat.ting} position={[0, 3, 0]}>
                    <boxGeometry args={[16, 6, 8]} />
                </mesh>
                <mesh material={mat.ting} position={[-6, 4, 4.5]}>
                    <cylinderGeometry args={[3.4, 3.4, 8, 32]} />
                </mesh>
                <mesh material={mat.tingtak} position={[-6, 8.6, 4.5]}>
                    <cylinderGeometry args={[2.6, 3.6, 1.2, 32]} />
                </mesh>
                <mesh material={mat.dor} position={[-6, 1.4, 7.95]}>
                    <boxGeometry args={[1.8, 2.8, 0.2]} />
                </mesh>
            </group>
        </>
    );
}

/* ---------------- Kamera og scene ---------------- */

function kameraFor(modus: Modus, beat: number) {
    if (modus === 'brev') {
        switch (beat) {
            case 0:
                return { pos: v(-3.5, 5, 6.5), se: v(-5.2, 2.4, 0) };
            case 1:
                return { pos: v(0, 6, 8.5), se: v(-2.5, 2.4, 0) };
            case 2:
                return { pos: v(9, 9, 17), se: v(10, 0.8, 0) };
            case 3:
                return { pos: v(12, 19, 21), se: v(12, 0, 0) };
            default:
                return { pos: v(-1, 9, 17), se: v(-3, 1.8, 0) };
        }
    }
    if (modus === 'nei') {
        switch (beat) {
            case 0:
                return { pos: v(-3, 7.5, 7), se: v(0, 2.8, 0) };
            case 1:
                return { pos: v(3, 7.5, 7), se: v(0, 2.8, 0) };
            case 2:
                return { pos: v(-2, 8.5, 10), se: v(0, 2.2, 0) };
            default:
                return { pos: v(2, 8.5, 10), se: v(0, 2.2, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 13, 15), se: v(0, 0, 0.5) };
        case 1:
            return { pos: v(20, 30, 42), se: v(22, 0, -2) };
        case 2:
            return { pos: v(18, 22, 22), se: v(23, 0, 0) };
        default:
            return { pos: v(27, 15, 27), se: v(37, 2, 3) };
    }
}

function Lapp({
    pos,
    children,
    tone = 'lys',
}: {
    pos: [number, number, number];
    children: ReactNode;
    tone?: 'lys' | 'rod' | 'mork';
}) {
    const stil =
        tone === 'rod'
            ? { background: '#b91c1c', color: '#ffffff' }
            : tone === 'mork'
              ? { background: '#1e293b', color: '#ffffff' }
              : { background: 'rgba(255,255,255,0.96)', color: '#0f172a' };
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div
                className="px-4 py-2 rounded-xl text-2xl font-bold shadow-lg whitespace-nowrap"
                style={stil}
            >
                {children}
            </div>
        </Html>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b) => kameraFor(modus, b), beat, playing);
    const ute = modus === 'lilletinget';
    return (
        <>
            <color attach="background" args={[ute ? '#cfe1ec' : '#e9dfcc']} />
            <fog attach="fog" args={[ute ? '#cfe1ec' : '#e9dfcc', 60, 160]} />
            <hemisphereLight args={['#fffaf0', '#8a7a60', 1.5]} />
            <directionalLight position={[10, 20, 12]} intensity={1.2} />
            {modus === 'brev' && (
                <>
                    <Rommet />
                    <Rullen beat={beat} playing={playing} />
                    {beat === 4 && <Urne />}
                    {beat === 0 && <Lapp pos={[-5.2, 3.6, 0]}>Til kong Oscar 1</Lapp>}
                    {beat === 1 && <Lapp pos={[-3, 3.4, 0]}>En bønn om forandring</Lapp>}
                    {beat === 2 && <Lapp pos={[19, 1.5, 0]}>nesten 13 000 navn</Lapp>}
                    {beat === 3 && (
                        <>
                            <Lapp pos={[2, 4, 2.6]}>husmenn</Lapp>
                            <Lapp pos={[12, 0.6, 3.6]}>jordarbeidere</Lapp>
                            <Lapp pos={[22, 0.6, 1.8]}>arbeidere i byene</Lapp>
                        </>
                    )}
                    {beat === 4 && (
                        <>
                            <Lapp pos={[-10.5, 4.6, 0.5]} tone="mork">
                                Valg
                            </Lapp>
                            <Lapp pos={[-6.5, -0.2, 3.2]} tone="rod">
                                Nesten ingen av dem fikk stemme
                            </Lapp>
                        </>
                    )}
                </>
            )}
            {modus === 'nei' && (
                <>
                    <Rommet />
                    <Seglene beat={beat} playing={playing} />
                </>
            )}
            {modus === 'lilletinget' && (
                <>
                    <Byen />
                    <Utsendinger plasser={SAL_PLASSER} />
                    {beat >= 2 && (
                        <Utsendinger
                            plasser={[0, 1, 2, 3, 4].map((i) => [
                                GRUPPE_X[beat >= 3 ? 1 : 0] + (i % 3) * 1.1 - 1.1,
                                (i < 3 ? -0.7 : 0.6) + (beat >= 3 ? 7.8 : 0),
                            ])}
                        />
                    )}
                    {beat >= 1 && <Lapp pos={[0, 3.4, 7.2]}>Lilletinget</Lapp>}
                    {beat === 1 && (
                        <Lapp pos={[STORTINGET.x + 2, 9.5, STORTINGET.z]}>Stortinget</Lapp>
                    )}
                    {beat === 1 && <Lapp pos={[25, 0.5, 4.5]}>noen kvartaler</Lapp>}
                    {beat === 2 && <Lapp pos={[22, 0.3, 3]}>Utsendinger</Lapp>}
                    {beat === 3 && (
                        <Lapp pos={[36, 0.2, 10.5]} tone="rod">
                            Stortinget: tok ikke imot dem
                        </Lapp>
                    )}
                </>
            )}
        </>
    );
}

export function ThraneSal({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'brev';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = OVERSKRIFTER[modus];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, position: [0, 8, 14], far: 400 }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            {modus === 'nei' && <Stempler beat={beat} />}
            {modus === 'lilletinget' && beat === 0 && (
                <div
                    className="absolute left-[3%] bottom-[6%] px-5 py-3 rounded-2xl shadow-xl text-center"
                    style={{ background: 'rgba(255,255,255,0.96)' }}
                >
                    <div className="text-5xl font-black text-red-800">79</div>
                    <div className="text-2xl font-semibold text-slate-600">utsendinger</div>
                </div>
            )}
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}

/** Stemplene og sitatet over seglene. */
function Stempler({ beat }: { beat: number }) {
    return (
        <>
            <div
                className="absolute left-[6%] top-[24%] pointer-events-none"
                style={{ transform: 'rotate(-8deg)' }}
            >
                <div
                    className="px-6 py-3 rounded-xl text-4xl font-black"
                    style={{
                        border: '6px solid #b91c1c',
                        color: '#b91c1c',
                        background: 'rgba(255,255,255,0.9)',
                    }}
                >
                    Kongen: NEI til alle ti
                </div>
            </div>
            {beat >= 1 && (
                <div
                    className="absolute right-[6%] top-[30%] pointer-events-none"
                    style={{ transform: 'rotate(6deg)' }}
                >
                    <div
                        className="px-6 py-3 rounded-xl text-4xl font-black"
                        style={{
                            border: '6px solid #7f1d1d',
                            color: '#7f1d1d',
                            background: 'rgba(255,255,255,0.9)',
                        }}
                    >
                        Stortinget: også NEI
                    </div>
                </div>
            )}
            {beat === 2 && (
                <div className="absolute inset-x-0 bottom-[5%] flex justify-center pointer-events-none">
                    <div
                        className="px-6 py-4 rounded-2xl shadow-xl text-center"
                        style={{ background: '#1e293b', maxWidth: 820 }}
                    >
                        <div
                            className="text-3xl font-bold text-white"
                            style={{ fontFamily: 'Georgia, serif' }}
                        >
                            «det Tomme og Uholdbare i de umodne Friheds- og Lighedsbegreber»
                        </div>
                        <div className="text-xl text-slate-300 mt-1">Komiteen på Stortinget</div>
                    </div>
                </div>
            )}
            {beat === 3 && (
                <div className="absolute inset-x-0 bottom-[5%] flex justify-center pointer-events-none">
                    <div
                        className="px-6 py-4 rounded-2xl shadow-xl text-center"
                        style={{
                            background: 'rgba(255,255,255,0.97)',
                            maxWidth: 820,
                            border: '4px solid #1e3a8a',
                        }}
                    >
                        <div className="text-3xl font-bold text-slate-900">
                            Politikerne mente: tankene om frihet og likhet
                        </div>
                        <div className="text-3xl font-bold text-slate-900">
                            var barnslige og ikke til å stole på
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
