import { useEffect, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel } from '../../stil/Natur';
import { rolig, useBeatKamera } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { useSamlet } from '../../stil/former';
import { glatt, tilfeldig, treDeler, useBeatTid, v } from './felles3d';
import { Klump, Merke } from './felles';

/**
 * Storeggaskredet som en utskåret blokk av havet: dyphavet til venstre, Sunnmøre til høyre.
 * Skråningen løsner og glir ut i dypet, og bølgen brer seg fra stedet der massene forsvant.
 */

const X0 = -30;
const X1 = 40;
const Z0 = -22;
const Z1 = 10;
const BUNN = -40;
const NX = 105;
const NZ = 44;
/** Midten av området som løsner. */
const RAS = { x: 0, z: 1 };

const OVERSKRIFT = ['Utenfor Sunnmøre', 'En bratt bakke under havet', 'Raset', 'En kjempebølge'];

function kamera(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(-5 + rolig(t) * 0.3, 16, 38), se: v(1, -4, 0) };
        case 1:
            return { pos: v(-8, 11, 34), se: v(0, -6.5, 0) };
        case 2:
            return { pos: v(-13, 9, 27), se: v(-5, -7, 0) };
        default:
            return { pos: v(-12, 17, 37), se: v(0, -3, -2) };
    }
}

/** Havbunnen før raset. */
function grunn(x: number, z: number) {
    const ujevn = Math.sin(x * 0.7 + z * 0.4) * 0.16 + Math.sin(z * 0.9 - x * 0.3) * 0.14;
    const dyp = -12.6 + glatt(x, -13, 5) * 9.6;
    const sokkel = dyp + glatt(x, 5, 17) * 1.2;
    const kyst = 18.5 + Math.sin(z * 0.45) * 1.4 + Math.sin(z * 1.1 + 1) * 0.6;
    const land = glatt(x, kyst - 3, kyst + 1.5) * 3;
    const topp = glatt(x, kyst, kyst + 8) * (3.6 + Math.sin(z * 0.55 + 0.8) * 1.6);
    return sokkel + land + topp + ujevn;
}

/** Hvor mye som er borte (arret) og hvor mye som ligger igjen (tunga), når raset er k ferdig. */
function ras(x: number, z: number, k: number) {
    const bredde = Math.exp(-(((z - RAS.z) / 8.5) ** 10));
    const arr = Math.exp(-(((x - RAS.x) / 5.2) ** 10)) * bredde * 3.4 * glatt(k, 0, 0.55);
    const front = -8 - 13 * k;
    const tunge = glatt(x, front - 3, front + 3) * (1 - glatt(x, -9, -4));
    return { arr, tunge: tunge * bredde * 2.1 * glatt(k, 0.15, 0.8) };
}

const FARGE = {
    dyp: new THREE.Color('#7d6c55'),
    sokkel: new THREE.Color('#b59b6c'),
    land: new THREE.Color('#7fa650'),
    fjell: new THREE.Color('#9a958a'),
    arr: new THREE.Color('#e0632f'),
    masse: new THREE.Color('#e9b566'),
};

function lagRutenett() {
    const g = new THREE.PlaneGeometry(1, 1, NX, NZ);
    const p = g.attributes.position;
    for (let j = 0; j <= NZ; j++)
        for (let i = 0; i <= NX; i++)
            p.setXYZ(j * (NX + 1) + i, X0 + ((X1 - X0) * i) / NX, 0, Z0 + ((Z1 - Z0) * j) / NZ);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
    return g;
}

/** Den utskårne siden mot kameraet: en stripe fra `topp(x)` ned til `bunn(x)`. */
function lagSide() {
    const g = new THREE.PlaneGeometry(1, 1, NX, 1);
    const p = g.attributes.position;
    for (let i = 0; i <= NX; i++) {
        const x = X0 + ((X1 - X0) * i) / NX;
        p.setXYZ(i, x, 0, Z1);
        p.setXYZ(NX + 1 + i, x, BUNN, Z1);
    }
    return g;
}

function settBunn(g: THREE.BufferGeometry, side: THREE.BufferGeometry, k: number) {
    const p = g.attributes.position;
    const f = g.attributes.color;
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const z = p.getZ(i);
        const y0 = grunn(x, z);
        const { arr, tunge } = ras(x, z, k);
        p.setY(i, y0 - arr + tunge);
        c.copy(FARGE.dyp).lerp(FARGE.sokkel, glatt(y0, -12, -3));
        c.lerp(FARGE.land, glatt(y0, 0.1, 0.5)).lerp(FARGE.fjell, glatt(y0, 3.6, 5.2));
        c.lerp(FARGE.arr, Math.min(1, arr / 1.6)).lerp(FARGE.masse, Math.min(1, tunge / 0.7));
        f.setXYZ(i, c.r, c.g, c.b);
    }
    p.needsUpdate = true;
    f.needsUpdate = true;
    g.computeVertexNormals();
    const s = side.attributes.position;
    for (let i = 0; i <= NX; i++) s.setY(i, p.getY(NZ * (NX + 1) + i));
    s.needsUpdate = true;
}

/** Bølgehøyden: en ring som brer seg fra raset, lavere jo lenger ut den kommer. */
function bolge(x: number, z: number, r: number) {
    if (r <= 0) return 0;
    const d = Math.hypot(x - RAS.x, (z - RAS.z) * 1.05);
    const topp = (a: number, b: number) => Math.exp(-(((d - a) / b) ** 2));
    return 2.9 * topp(r, 2) - 0.5 * topp(r - 4.6, 3);
}

const HAV_LYS = new THREE.Color('#e4f6fb');
const HAV_BLA = new THREE.Color('#2f86a3');

function settHav(g: THREE.BufferGeometry, side: THREE.BufferGeometry, r: number, k: number) {
    const p = g.attributes.position;
    const f = g.attributes.color;
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
        const h = bolge(p.getX(i), p.getZ(i), r);
        p.setY(i, h);
        c.copy(HAV_BLA).lerp(HAV_LYS, glatt(h, 0.5, 2.6) * 0.85);
        f.setXYZ(i, c.r, c.g, c.b);
    }
    p.needsUpdate = true;
    f.needsUpdate = true;
    g.computeVertexNormals();
    const s = side.attributes.position;
    for (let i = 0; i <= NX; i++) {
        const x = s.getX(i);
        const y = p.getY(NZ * (NX + 1) + i);
        const { arr, tunge } = ras(x, Z1, k);
        // Stripa stopper ved havbunnen, og er flat der bunnen er over vannet.
        s.setY(i, y);
        s.setY(NX + 1 + i, Math.min(y, grunn(x, Z1) - arr + tunge));
    }
    s.needsUpdate = true;
}

const STEINER = 90;

/** Blokkene som glir ned skråningen sammen med massen. */
function Steiner({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    useBeatTid(beat, playing, (t) => {
        const m = ref.current;
        if (!m) return;
        const k = beat === 3 ? 1 : glatt(t, 0.6, 5);
        const o = new THREE.Object3D();
        for (let i = 0; i < STEINER; i++) {
            const z = RAS.z - 7 + tilfeldig(i) * 14.6;
            const x = 3.5 - tilfeldig(i + 100) * 8 - k * (11 + tilfeldig(i + 200) * 9);
            const { arr, tunge } = ras(x, z, k);
            const s = 0.3 + tilfeldig(i + 300) * 0.55;
            o.position.set(x, grunn(x, z) - arr + tunge + s * 0.3, z);
            o.rotation.set(i + k * 9, i * 2, k * 7 + i);
            o.scale.setScalar(s);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, STEINER]} frustumCulled={false}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshLambertMaterial color="#f0bd78" />
        </instancedMesh>
    );
}

/** Lys stripe langs skråningen, i den utskårne siden. */
function skraning() {
    const pkt = Array.from({ length: 24 }, (_, i) => {
        const x = -12.5 + i * 0.75;
        return v(x, grunn(x, Z1) + 0.12, Z1 + 0.1);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt), 60, 0.2, 8);
}

function skog() {
    return Array.from({ length: 46 }, (_, i) => {
        const x = 20 + tilfeldig(i + 11) * 6;
        const z = Z0 + 2 + tilfeldig(i + 71) * (Z1 - Z0 - 3);
        return { x, z, y: grunn(x, z), i };
    })
        .filter(({ y }) => y > 0.6 && y < 4.2)
        .flatMap(({ x, y, z, i }) => treDeler(i % 2 ? 'furu' : 'bjork', x, y - 0.1, z, 0.24));
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera);
    const bunnRef = useRef<THREE.Mesh>(null);
    const bunnSide = useRef<THREE.Mesh>(null);
    const havRef = useRef<THREE.Mesh>(null);
    const havSide = useRef<THREE.Mesh>(null);
    const bunn = useMemo(() => {
        const g = lagRutenett();
        const side = lagSide();
        settBunn(g, side, 0);
        return { g, side };
    }, []);
    const hav = useMemo(() => {
        const g = lagRutenett();
        const side = lagSide();
        settHav(g, side, 0, 0);
        return { g, side };
    }, []);
    const stripe = useMemo(() => skraning(), []);
    const trar = useSamlet(skog);
    const sist = useRef({ k: 0, r: 0 });
    useEffect(
        () => () => {
            for (const g of [bunn.g, bunn.side, hav.g, hav.side, stripe]) g.dispose();
        },
        [bunn, hav, stripe]
    );
    useBeatTid(beat, playing, (t) => {
        const k = beat < 2 ? 0 : beat === 2 ? glatt(t, 0.6, 5) : 1;
        // Ringen bremser og blir stående, så bildet viser bølgen på vei mot land.
        const r = beat === 3 ? 13.5 * (1 - Math.exp(-t / 2.4)) : 0;
        if (k !== sist.current.k && bunnRef.current && bunnSide.current)
            settBunn(bunnRef.current.geometry, bunnSide.current.geometry, k);
        const endret = k !== sist.current.k || Math.abs(r - sist.current.r) > 0.004;
        if (endret && havRef.current && havSide.current) {
            settHav(havRef.current.geometry, havSide.current.geometry, r, k);
            sist.current.r = r;
        }
        sist.current.k = k;
    });
    return (
        <>
            <Himmel />
            <mesh ref={bunnRef} geometry={bunn.g} frustumCulled={false}>
                <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
            </mesh>
            <mesh ref={bunnSide} geometry={bunn.side} frustumCulled={false}>
                <meshBasicMaterial color="#5d4c39" side={THREE.DoubleSide} />
            </mesh>
            <Klump g={trar} />
            {beat >= 2 && <Steiner beat={beat} playing={playing} />}
            {beat === 1 && (
                <mesh geometry={stripe}>
                    <meshBasicMaterial color="#ffd54a" />
                </mesh>
            )}
            <mesh ref={havSide} geometry={hav.side} frustumCulled={false} renderOrder={2}>
                <meshBasicMaterial
                    color="#1f6f8f"
                    transparent
                    opacity={beat === 2 ? 0.2 : 0.36}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                />
            </mesh>
            <mesh ref={havRef} geometry={hav.g} frustumCulled={false} renderOrder={3}>
                <meshLambertMaterial
                    vertexColors
                    transparent
                    opacity={beat === 3 ? 0.88 : beat === 2 ? 0.26 : 0.42}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                />
            </mesh>
            {beat <= 1 && (
                <Merke pos={[beat === 0 ? 18 : 12, beat === 0 ? -2.6 : -5, Z1]}>Sunnmøre</Merke>
            )}
            {beat <= 1 && <Merke pos={[-17, 1.2, -4]}>Dyphavet</Merke>}
            {beat === 1 && (
                <Merke pos={[4.5, -10.4, Z1]} farge="#7a4b0c">
                    Kontinentalskråningen
                </Merke>
            )}
            {beat === 3 && (
                <Merke pos={[-1, -7.5, 7]} farge="#9a3412">
                    Storeggaskredet
                </Merke>
            )}
            {beat === 3 && <Merke pos={[-14.5, 4.6, 2]}>Tsunami</Merke>}
        </>
    );
}

export function DoggerlandSkred({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[beat]} />
            {beat === 0 && <Tidslinje />}
            {beat === 2 && (
                <div
                    className="absolute rounded-2xl font-bold shadow-xl text-center"
                    style={{
                        right: '3%',
                        bottom: '7%',
                        padding: '12px 22px',
                        background: '#fffdf7',
                        color: '#9a3412',
                        fontSize: 28,
                    }}
                >
                    2 400 til 3 200
                    <br />
                    kubikkilometer raser ut
                </div>
            )}
            <div
                className="absolute font-semibold"
                style={{
                    left: 14,
                    bottom: 8,
                    fontSize: 17,
                    color: '#fffdf7',
                    textShadow: '0 1px 4px #000',
                }}
            >
                Skisse, ikke riktig målestokk
            </div>
        </div>
    );
}

/** To hendelser i rekkefølge, siden filmen nettopp var ved den siste av dem. */
function Tidslinje() {
    const punkter = [
        { navn: 'Raset', tid: 'rundt 8 150 år siden', farge: '#9a3412' },
        { navn: 'Doggerbanken under vann', tid: 'rundt 7 800 år siden', farge: '#155e75' },
    ];
    return (
        <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '7%' }}>
            <div
                className="relative flex rounded-2xl shadow-xl"
                style={{ background: '#fffdf7', padding: '16px 20px 12px', width: 760 }}
            >
                <div
                    className="absolute"
                    style={{ left: 40, right: 40, top: 27, height: 6, background: '#94a3b8' }}
                />
                {punkter.map((p) => (
                    <div key={p.navn} className="relative text-center" style={{ width: '50%' }}>
                        <div
                            className="mx-auto rounded-full"
                            style={{ width: 28, height: 28, background: p.farge }}
                        />
                        <div className="font-bold" style={{ fontSize: 26, color: p.farge }}>
                            {p.navn}
                        </div>
                        <div className="font-semibold" style={{ fontSize: 24, color: '#1e293b' }}>
                            {p.tid}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
