import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Skyer } from '../../stil/Natur';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, useSamlet, type Del } from '../../stil/former';
import {
    damp,
    glatt,
    husDeler,
    stang,
    tilfeldig,
    treDeler,
    useBeatTid,
    useFigur,
    v,
    type Figurmal,
} from './felles3d';
import { Brikke, Klump, Lys, Merke } from './felles';

/**
 * Vannmaskinen som en modell: barayen til venstre, en luke, en kanal og rismarkene.
 * - bygg: voller, regn, størrelse, fall og vanning
 * - brudd: flom, sand i kanalen, tørke
 * Kanalen er en modell av hvordan anlegget virket, ikke én bestemt kanal.
 */

type Modus = 'bygg' | 'brudd';

const OVERSKRIFT: Record<Modus, string[]> = {
    bygg: [
        'Barayen: en kunstig innsjø',
        'Regnet blir samlet opp',
        'Omtrent åtte kilometer lang',
        'Vannet ligger høyere enn markene',
        'Vann også i tørre måneder',
    ],
    brudd: [
        'Ekstremt mye regn',
        'Kanalen blir fylt med sand',
        'Så kommer tørken',
        'Ingen har full oversikt',
        'Fra styrke til svakhet',
    ],
};

/** Barayen går fra x = -24 til -11 og z = -23 til 23. Kanalen følger z = 0 mot øst. */
const VEST = -24;
const OST = -11;
const LANG = 46;
const BUNN = 0.35;
const FULL = 2.35;
const GRENER = [0, 12, 24];
const KANAL_SLUTT = 31;

function vollDeler(): Del[] {
    const profil = new THREE.Shape();
    profil.moveTo(-1.9, 0);
    profil.lineTo(-0.7, 2.9);
    profil.lineTo(0.7, 2.9);
    profil.lineTo(1.9, 0);
    const voll = (l: number) => {
        const g = new THREE.ExtrudeGeometry(profil, { depth: l, bevelEnabled: false });
        g.translate(0, 0, -l / 2);
        return g;
    };
    const halv = LANG / 2 - 1.1;
    return [
        { g: voll(LANG + 2), farge: '#a5764a', p: [VEST, 0, 0] },
        { g: voll(halv), farge: '#a5764a', p: [OST, 0, 1.1 + halv / 2 + 0.5] },
        { g: voll(halv), farge: '#a5764a', p: [OST, 0, -1.1 - halv / 2 - 0.5] },
        ...[1, -1].map((s) => ({
            g: voll(OST - VEST + 2.8),
            farge: '#986b42',
            p: [(VEST + OST) / 2, 0, (s * LANG) / 2] as [number, number, number],
            r: [0, Math.PI / 2, 0] as [number, number, number],
        })),
        // Steinrammen rundt luka.
        { g: boks(4, 3.3, 0.6), farge: '#9c907a', p: [OST, 1.65, 1.25] },
        { g: boks(4, 3.3, 0.6), farge: '#9c907a', p: [OST, 1.65, -1.25] },
        { g: boks(1.2, 0.5, 3.4), farge: '#877b67', p: [OST, 3.35, 0] },
    ];
}

/** Kantene på kanalene, og folk sine hus og trær rundt markene. */
function omradet(): Del[] {
    const deler: Del[] = [];
    const lengde = KANAL_SLUTT - OST;
    for (const s of [1, -1])
        deler.push({
            g: boks(lengde - 2, 0.55, 0.5),
            farge: '#b98a58',
            p: [(OST + KANAL_SLUTT) / 2 + 1, 0.27, s * 1.35],
        });
    for (let i = 0; i < 16; i++) {
        const x = 3 + tilfeldig(i) * 30;
        const z = (i % 2 ? 1 : -1) * (22 + tilfeldig(i + 20) * 6);
        deler.push(...husDeler(x, 0, z, 1, tilfeldig(i + 5) * 3));
    }
    for (let i = 0; i < 34; i++) {
        const x = -34 + tilfeldig(i + 60) * 78;
        const z = (i % 3 ? -1 : 1) * (32 + tilfeldig(i + 90) * 26);
        if (z > 0 && z < 46) continue;
        deler.push(...treDeler(x, 0, z, 0.6 + tilfeldig(i + 11) * 0.3, i * 3));
    }
    return deler;
}

/** Rismarkene: rutene mellom grenkanalene. Midtpunkt, bredde og dybde. */
const MARKER: [number, number, number, number][] = [];
for (const x of [-5, 6, 18, 28.5])
    for (const z of [-15, -8.6, 8.6, 15].map((q) => q * 1))
        MARKER.push([x, z, x === 28.5 ? 6 : 9, 5.6]);

const BRUN = new THREE.Color('#b99a5c');
const GRONN = new THREE.Color('#6fae3d');
const TORR = new THREE.Color('#cbb078');
const DRUKNET = new THREE.Color('#8d8a5e');

/** Strå i ett instansert nett. */
function Ris({ hoyde, torr }: { hoyde: React.RefObject<number>; torr: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const pkt = useMemo(() => {
        const ut: [number, number, number][] = [];
        MARKER.forEach(([x, z, b, d], m) => {
            for (let i = 0; i < 9; i++)
                for (let j = 0; j < 6; j++)
                    ut.push([
                        x - b / 2 + 0.6 + (i / 8) * (b - 1.2),
                        z - d / 2 + 0.6 + (j / 5) * (d - 1.2),
                        0.8 + tilfeldig(m * 100 + i * 9 + j) * 0.4,
                    ]);
        });
        return ut;
    }, []);
    const geo = useMemo(() => {
        const g = new THREE.ConeGeometry(0.2, 1, 5);
        g.translate(0, 0.5, 0);
        return g;
    }, []);
    const forrige = useRef(-1);
    useBeatTid(0, true, () => {
        const mesh = ref.current;
        const h = hoyde.current ?? 0;
        if (!mesh || Math.abs(h - forrige.current) < 0.004) return;
        forrige.current = h;
        const m = new THREE.Matrix4();
        pkt.forEach(([x, z, s], i) => {
            m.makeScale(0.6 + h * 0.6, Math.max(0.02, h * s * 1.3), 0.6 + h * 0.6);
            m.setPosition(x, 0.12, z);
            mesh.setMatrixAt(i, m);
        });
        mesh.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[geo, undefined, pkt.length]} frustumCulled={false}>
            <meshLambertMaterial color={torr ? '#b7924c' : '#7fbf45'} />
        </instancedMesh>
    );
}

/** Regn som korte streker. Faller hele tiden mens beaten varer, uten nøkkelstilling. */
function Regn({ playing, tetthet }: { playing: boolean; tetthet: number }) {
    const ref = useRef<THREE.LineSegments>(null);
    const geo = useMemo(() => {
        const pos = new Float32Array(tetthet * 6);
        for (let i = 0; i < tetthet; i++) {
            const x = -34 + tilfeldig(i) * 72;
            const y = tilfeldig(i + 3000) * 26;
            const z = -26 + tilfeldig(i + 6000) * 60;
            pos.set([x, y, z, x - 0.25, y + 1.5, z], i * 6);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        return g;
    }, [tetthet]);
    useBeatTid(0, playing, (_, dt) => {
        const a = ref.current?.geometry.attributes.position;
        if (!a || !dt) return;
        for (let i = 0; i < a.count; i += 2) {
            let y = a.getY(i) - dt * 17;
            if (y < 0) y += 26;
            a.setY(i, y);
            a.setY(i + 1, y + 1.5);
        }
        a.needsUpdate = true;
    });
    return (
        <lineSegments ref={ref} geometry={geo} frustumCulled={false}>
            <lineBasicMaterial color="#e6f3fb" transparent opacity={0.75} />
        </lineSegments>
    );
}

const kamBygg = (beat: number, t: number) => {
    switch (beat) {
        case 0:
            return { pos: v(14, 21, 43), se: v(-13, 0, 0) };
        case 1:
            return { pos: v(2, 17, 36 - rolig(t) * 0.4), se: v(-15, 0.5, 2) };
        case 2:
            return { pos: v(27, 27, 27), se: v(-15, 0, 0) };
        case 3:
            return { pos: v(-1, 5.4, 15), se: v(-9.5, 1.3, 0) };
        default:
            return { pos: v(25, 22, 41), se: v(7, 0, -1) };
    }
};
const kamBrudd = (beat: number, t: number) => {
    switch (beat) {
        case 0:
            return { pos: v(18, 15, 33 - rolig(t) * 0.4), se: v(-1, 0, 0) };
        case 1:
            return { pos: v(14, 7, 13), se: v(4, 0.2, -1) };
        case 2:
            return { pos: v(25, 22, 41), se: v(4, 0, -1) };
        case 3:
            return { pos: v(20, 8, 15), se: v(9, 0.3, 0) };
        default:
            return { pos: v(24, 27, 45), se: v(-3, 0, 0) };
    }
};

function Scene({ beat, playing, modus }: { beat: number; playing: boolean; modus: Modus }) {
    useBeatKamera(beat, playing, modus === 'bygg' ? kamBygg : kamBrudd);
    const voller = useSamlet(vollDeler);
    const rundt = useSamlet(omradet);
    const sand = useSamlet(() => {
        const deler: Del[] = [];
        for (let i = 0; i < 40; i++) {
            const x = -3 + tilfeldig(i) * 17;
            deler.push({
                g: new THREE.SphereGeometry(1, 14, 10),
                farge: i % 2 ? '#e0c078' : '#cfa862',
                p: [x, 0.1, (tilfeldig(i + 50) - 0.5) * 1.6],
                s: [1.5, 0.45 + tilfeldig(i + 9) * 0.55, 0.85],
            });
        }
        for (let i = 0; i < 60; i++)
            deler.push({
                g: new THREE.SphereGeometry(0.13 + tilfeldig(i + 70) * 0.14, 8, 6),
                farge: '#8d8474',
                p: [-3 + tilfeldig(i + 200) * 17, 0.62, (tilfeldig(i + 260) - 0.5) * 2],
            });
        return deler;
    });
    const vollRef = useRef<THREE.Group>(null);
    const vann = useRef<THREE.Mesh>(null);
    const luke = useRef<THREE.Mesh>(null);
    const kanal = useRef<THREE.Mesh>(null);
    const grener = useRef<(THREE.Mesh | null)[]>([]);
    const marker = useRef<(THREE.MeshLambertMaterial | null)[]>([]);
    const sandRef = useRef<THREE.Group>(null);
    const flomRef = useRef<THREE.Mesh>(null);
    const ris = useRef(0);
    const forsteGang = useRef(true);
    const farge = useRef(new THREE.Color());

    const bygg = modus === 'bygg';
    useBeatTid(beat, playing, (t, dt) => {
        if (vollRef.current)
            vollRef.current.scale.y = bygg && beat === 0 ? Math.max(0.02, glatt(t, 0.3, 3)) : 1;
        // Vannstand i barayen.
        let niva = FULL;
        if (bygg) niva = beat === 0 ? 0 : beat === 1 ? BUNN + glatt(t, 0.2, 4) * 2 : FULL;
        else if (beat === 0) niva = FULL + 0.35;
        else if (beat >= 2) niva = beat === 2 ? FULL - glatt(t, 0.2, 3) * 1.9 : BUNN + 0.1;
        if (vann.current) {
            vann.current.visible = niva > 0.05;
            vann.current.position.y = Math.max(0.06, niva);
            // I tørken trekker vannet seg sammen til en liten dam.
            const igjen = bygg || beat < 2 ? 1 : beat === 2 ? 1 - glatt(t, 0.8, 3.4) * 0.68 : 0.32;
            vann.current.scale.set(igjen, igjen, 1);
        }
        // Luka går opp på beat 3 når anlegget bygges, og står åpen etterpå.
        const apen = bygg ? (beat === 3 ? glatt(t, 0.8, 2) : beat === 4 ? 1 : 0) : 1;
        if (luke.current) luke.current.position.y = 1.35 + apen * 2;
        // Hvor langt vannet har rent.
        let rent = 0;
        if (bygg) rent = beat === 3 ? glatt(t, 1.6, 4.5) * 0.5 : beat === 4 ? 1 : 0;
        else if (beat === 0) rent = 1;
        // Sanden stopper vannet kort etter luka når kanalen er tett.
        else rent = beat === 1 ? 0.18 : 0.1;
        const lengde = KANAL_SLUTT - OST - 1;
        if (kanal.current) {
            kanal.current.visible = rent > 0.01;
            kanal.current.scale.x = Math.max(0.01, rent);
            kanal.current.position.x = OST + 1 + (lengde * rent) / 2;
        }
        grener.current.forEach((g, i) => {
            if (!g) return;
            const full = bygg
                ? beat === 4
                    ? glatt(t, 0.2 + i * 0.7, 1.6 + i * 0.7)
                    : 0
                : beat === 0
                  ? 1
                  : 0;
            g.visible = full > 0.01;
            g.scale.y = Math.max(0.01, full);
        });
        // Markene.
        const mal = bygg
            ? beat === 4
                ? glatt(t, 1.2, 4)
                : 0
            : beat === 0
              ? 0.9
              : beat === 1
                ? 0.5
                : 0.08;
        ris.current = forsteGang.current ? mal : damp(ris.current, mal, 1.8, dt);
        forsteGang.current = false;
        const til = bygg ? GRONN : beat === 0 ? DRUKNET : TORR;
        const fra = bygg ? BRUN : TORR;
        farge.current.copy(fra).lerp(til, bygg ? mal : 1);
        marker.current.forEach((m) => m?.color.copy(farge.current));
        if (sandRef.current) {
            const k = bygg || beat === 0 ? 0 : beat === 1 ? glatt(t, 0.3, 3) : 1;
            sandRef.current.visible = k > 0.01;
            sandRef.current.scale.y = Math.max(0.01, k);
        }
        if (flomRef.current) {
            const k = !bygg && beat === 0 ? glatt(t, 0.8, 3.4) : 0;
            flomRef.current.visible = k > 0.01;
            flomRef.current.position.y = 0.08 + k * 0.62;
            (flomRef.current.material as THREE.MeshBasicMaterial).opacity = k * 0.9;
        }
    });

    const torr = !bygg && beat >= 2;
    return (
        <>
            <Himmel />
            <Skyer />
            <Lys />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
                <planeGeometry args={[400, 400]} />
                <meshLambertMaterial color={torr ? '#cdb27a' : '#a9ab63'} />
            </mesh>
            <Klump g={rundt} />
            <group ref={vollRef}>
                <Klump g={voller} />
                <mesh ref={luke} position={[OST, 1.35, 0]}>
                    <boxGeometry args={[0.4, 2.7, 1.9]} />
                    <meshLambertMaterial color="#6b4423" />
                </mesh>
            </group>
            {/* Bunnen av barayen */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(VEST + OST) / 2, 0.03, 0]}>
                <planeGeometry args={[OST - VEST, LANG]} />
                <meshLambertMaterial color="#b08a58" />
            </mesh>
            <mesh ref={vann} rotation={[-Math.PI / 2, 0, 0]} position={[(VEST + OST) / 2, 0.1, 0]}>
                <planeGeometry args={[OST - VEST - 0.4, LANG - 0.4]} />
                <meshBasicMaterial color="#4b9cc0" />
            </mesh>
            {/* Tørr kanalbunn, og vannet over */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(OST + KANAL_SLUTT) / 2, 0.02, 0]}>
                <planeGeometry args={[KANAL_SLUTT - OST, 2.4]} />
                <meshLambertMaterial color="#8a6a42" />
            </mesh>
            <mesh ref={kanal} position={[10, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[KANAL_SLUTT - OST - 1, 2.2]} />
                <meshBasicMaterial color="#3f94bd" />
            </mesh>
            {GRENER.map((x, i) => (
                <group key={x}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.04, 0]}>
                        <planeGeometry args={[1.5, 37]} />
                        <meshLambertMaterial color="#8a6a42" />
                    </mesh>
                    <mesh
                        ref={(m) => {
                            grener.current[i] = m;
                        }}
                        rotation={[-Math.PI / 2, 0, 0]}
                        position={[x, 0.2, 0]}
                    >
                        <planeGeometry args={[1.25, 36.6]} />
                        <meshBasicMaterial color="#3f94bd" />
                    </mesh>
                </group>
            ))}
            {MARKER.map(([x, z, b, d], i) => (
                <mesh key={i} position={[x, 0.06, z]}>
                    <boxGeometry args={[b, 0.14, d]} />
                    <meshLambertMaterial
                        ref={(m) => {
                            marker.current[i] = m;
                        }}
                        color="#b99a5c"
                    />
                </mesh>
            ))}
            <Ris hoyde={ris} torr={torr} />
            <group ref={sandRef}>
                <Klump g={sand} />
            </group>
            <mesh ref={flomRef} rotation={[-Math.PI / 2, 0, 0]} position={[13, 0.1, 0]}>
                <planeGeometry args={[46, 42]} />
                <meshBasicMaterial color="#6f8f94" transparent opacity={0} depthWrite={false} />
            </mesh>

            {bygg && beat === 1 && <Regn playing={playing} tetthet={900} />}
            {!bygg && beat === 0 && <Regn playing={playing} tetthet={2600} />}

            {bygg && beat === 0 && (
                <Merke pos={[OST + 3, 3.4, 15]} farge="#7c4a1e">
                    Voll av jord
                </Merke>
            )}
            {bygg && beat === 2 && (
                <>
                    <Line
                        points={[
                            [OST + 3.2, 0.3, -LANG / 2],
                            [OST + 3.2, 0.3, LANG / 2],
                        ]}
                        color="#b91c1c"
                        lineWidth={7}
                    />
                    <Merke pos={[OST + 8, 1, 6]} farge="#b91c1c">
                        ca. 8 kilometer
                    </Merke>
                </>
            )}
            {bygg && beat === 3 && (
                <>
                    <Merke pos={[-14.5, 3.6, -7]} farge="#155e75">
                        Høyt vann
                    </Merke>
                    <Merke pos={[-1.5, 1.4, 5.5]} farge="#4d7c0f">
                        Lave marker
                    </Merke>
                </>
            )}
            {!bygg && beat === 0 && <Brudd />}
            {!bygg && beat === 1 && (
                <Merke pos={[5, 2.7, 0]} farge="#92400e">
                    Sand og grus
                </Merke>
            )}
            {!bygg && beat === 2 && (
                <Merke pos={[12, 3, 10]} farge="#92400e">
                    Markene får ikke vann
                </Merke>
            )}
            {!bygg && beat === 3 && <Arbeidere />}
            {!bygg && beat === 4 && (
                <>
                    <Merke pos={[(VEST + OST) / 2, 1.5, 9]} farge="#92400e">
                        Nesten tomt
                    </Merke>
                    <Merke pos={[4, 1.8, 0]} farge="#92400e">
                        Tett
                    </Merke>
                    <Merke pos={[18, 1, 11]} farge="#92400e">
                        Tørre marker
                    </Merke>
                </>
            )}
        </>
    );
}

/** Kanalvollen ryker: løse vollbiter og hvitt skum der vannet bryter ut. */
function Brudd() {
    const g = useSamlet(() => {
        const deler: Del[] = [];
        for (let i = 0; i < 8; i++)
            deler.push({
                g: boks(1.3 + tilfeldig(i) * 0.6, 0.9, 0.7),
                farge: i % 2 ? '#a5764a' : '#8a5f38',
                p: [2.6 + i * 0.95, 0.75, 1.9 + tilfeldig(i + 8) * 2.6],
                r: [tilfeldig(i + 1) * 0.9, tilfeldig(i + 2) * 2.5, tilfeldig(i + 3) * 0.9],
            });
        for (let i = 0; i < 26; i++)
            deler.push({
                g: new THREE.SphereGeometry(1, 12, 8),
                farge: i % 3 ? '#dfecee' : '#b9d3d8',
                p: [
                    6 + (tilfeldig(i + 30) - 0.5) * (3 + i * 0.28),
                    0.72,
                    1.2 + i * 0.3 + tilfeldig(i + 60) * 0.6,
                ],
                s: [0.7 + tilfeldig(i + 90) * 0.6, 0.12, 0.35],
            });
        return deler;
    });
    return (
        <>
            <Klump g={g} />
            <Merke pos={[6, 3.6, 0]} farge="#155e75">
                Kanalen brister
            </Merke>
        </>
    );
}

const ARBEIDER: Figurmal = {
    drakt: '#6b7f4a',
    bar: true,
    har: '#1f1510',
    hender: [
        [0.22, 1.0, 0.36],
        [-0.16, 0.8, 0.4],
    ],
    ekstra: [stang([0.3, 1.25, 0.28], [-0.36, 0.1, 0.62], 0.03, '#5d4026')],
};

/** Reparasjon: planker og hauger ved kanalen, uten at vannet kommer fram. */
function Arbeidere() {
    const g = useSamlet(() => {
        const deler: Del[] = [];
        for (let i = 0; i < 9; i++)
            deler.push({
                g: boks(0.22, 1.7, 0.22),
                farge: '#6b4423',
                p: [7 + i * 0.75, 0.8, 1.9],
                r: [0, 0, (tilfeldig(i) - 0.5) * 0.3],
            });
        for (let i = 0; i < 3; i++)
            deler.push({
                g: boks(6.6, 0.24, 0.12),
                farge: '#8a5a30',
                p: [10, 0.45 + i * 0.45, 1.9],
                r: [0, 0, (i - 1) * 0.04],
            });
        for (let i = 0; i < 5; i++)
            deler.push({
                g: new THREE.ConeGeometry(0.9, 1, 14),
                farge: '#d8b672',
                p: [4 + i * 2.7, 0.5, -3.1 - (i % 2) * 0.5],
            });
        return deler;
    });
    const mann = useFigur(ARBEIDER);
    return (
        <>
            <Klump g={g} />
            {(
                [
                    [6.2, 3.1, 2.6],
                    [9.4, 3.3, 3.4],
                    [12.6, 3, 2.9],
                ] as const
            ).map(([x, z, yaw]) => (
                <Klump key={x} g={mann} pos={[x, 0.1, z]} yaw={yaw} s={1.1} />
            ))}
            <Merke pos={[9.4, 3.6, -1]} farge="#6b4423">
                Hastig reparasjon
            </Merke>
        </>
    );
}

export function AngkorBaray({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const { modus } = props;
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, near: 0.2, far: 400 }}
            >
                <Scene beat={beat} playing={playing} modus={modus} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[modus][beat]} />
            {modus === 'bygg' && beat === 4 && <Brikke>Ingen pumper. Ingen maskiner.</Brikke>}
            {modus === 'brudd' && beat === 1 && <Brikke>En modell: slik ble kanalen tett</Brikke>}
            {modus === 'brudd' && beat === 4 && (
                <Brikke farge="#991b1b">Uten kanalene når ikke vannet fram</Brikke>
            )}
        </div>
    );
}
