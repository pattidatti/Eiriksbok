import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Teller } from '../shared';
import { rolig } from '../../stil/kamera';

/**
 * Dynekilen i juli 1716, i 3D: en trang fjord med 29 svenske skip og sju dansk-norske
 * krigsskip som kommer inn fra havet.
 * «morgen»: flåten ligger stille med last, og de sju kommer ut av disen.
 * «slaget»: 7 mot 29 sett ovenfra, lasteskipene, angrepet og de fem timene.
 * «etter»: skipene som ble tatt, en galei, de tre som sank eller brant, og tapene.
 * Ingen mennesker vises, bare skip, røyk og ild.
 */

type Modus = 'morgen' | 'slaget' | 'etter';
type Type = 'krig' | 'galei' | 'laste';
type Nasjon = 'sv' | 'dn';
type Utfall = 'tatt' | 'senket' | 'ingen';

interface Skip {
    type: Type;
    nasjon: Nasjon;
    utfall: Utfall;
}

/** 29 svenske: 0 Stenbocken, 1-5 galeier og 6-10 lasteskip som ble tatt, 11-13 sank eller brant. */
const SKIP: Skip[] = [
    ...Array.from({ length: 29 }, (_, i): Skip => {
        if (i === 0) return { type: 'krig', nasjon: 'sv', utfall: 'tatt' };
        if (i <= 5) return { type: 'galei', nasjon: 'sv', utfall: 'tatt' };
        if (i <= 10) return { type: 'laste', nasjon: 'sv', utfall: 'tatt' };
        if (i <= 13) return { type: 'laste', nasjon: 'sv', utfall: 'senket' };
        if (i <= 16) return { type: 'galei', nasjon: 'sv', utfall: 'ingen' };
        return { type: 'laste', nasjon: 'sv', utfall: 'ingen' };
    }),
    ...Array.from({ length: 7 }, (): Skip => ({ type: 'krig', nasjon: 'dn', utfall: 'ingen' })),
];
const N = SKIP.length;
const LASTE = SKIP.map((s, i) => (s.type === 'laste' ? i : -1)).filter((i) => i >= 0);
const GALEI = SKIP.map((s, i) => (s.type === 'galei' ? i : -1)).filter((i) => i >= 0);
const SENKET = SKIP.map((s, i) => (s.utfall === 'senket' ? i : -1)).filter((i) => i >= 0);
const LAST_SKIP = 10;

const DIM: Record<Type, { l: number; h: number; b: number; mast: number; seilH: number; seilB: number }> = {
    krig: { l: 4.2, h: 1.0, b: 1.4, mast: 4.4, seilH: 2.3, seilB: 2.1 },
    galei: { l: 4.6, h: 0.5, b: 0.9, mast: 2.6, seilH: 1.4, seilB: 1.3 },
    laste: { l: 3.0, h: 0.9, b: 1.3, mast: 3.2, seilH: 1.8, seilB: 1.6 },
};

/** Ankerplassen til de svenske skipene: tre rader innerst i fjorden. */
function svenskPlass(i: number): [number, number] {
    const kol = i % 10;
    const rad = Math.floor(i / 10);
    return [-9 - kol * 3.9 - (rad % 2) * 1.5, (rad - 1) * 3.8];
}

function danskX(modus: Modus, beat: number, j: number) {
    let base = 22;
    if (modus === 'morgen' && beat <= 2) base = 95;
    if ((modus === 'slaget' && beat >= 3) || modus === 'etter') base = -1;
    return base + j * 4.6;
}

interface Mal {
    x: number;
    y: number;
    z: number;
    krenging: number;
}

function malFor(modus: Modus, beat: number, i: number): Mal {
    const s = SKIP[i];
    if (s.nasjon === 'dn') {
        const j = i - 29;
        return { x: danskX(modus, beat, j), y: 0, z: j % 2 === 0 ? 2.2 : -2.2, krenging: 0 };
    }
    const [x, z] = svenskPlass(i);
    if (modus === 'etter' && beat >= 2 && s.utfall === 'senket') {
        return { x, y: -0.55, z, krenging: 0.5 };
    }
    return { x, y: 0, z, krenging: 0 };
}

function damp(a: number, b: number, lambda: number, dt: number) {
    return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function kameraFor(modus: Modus, beat: number, t: number): { pos: THREE.Vector3; se: THREE.Vector3 } {
    if (modus === 'morgen') {
        switch (beat) {
            case 0:
                return { pos: v(42 - rolig(t) * 0.8, 20, 32), se: v(-18, 0, 0) };
            case 1:
                return { pos: v(-6.2 - rolig(t) * 0.05, 4.0, 1.4), se: v(-10.8, 1.0, 0) };
            case 2:
                return { pos: v(-52, 13, 20), se: v(-14, 0, 0) };
            case 3:
                return { pos: v(-5, 6, 13), se: v(30, 2.5, 0) };
            default:
                return { pos: v(13.5, 4.2, 10), se: v(22, 2.6, 2) };
        }
    }
    if (modus === 'slaget') {
        switch (beat) {
            case 0:
                return { pos: v(58, 40, 44), se: v(-4, 0, 0) };
            case 1:
                return { pos: v(2, 84, 0.01), se: v(2, 0, 0) };
            case 2:
                return { pos: v(-14, 46, 24), se: v(-22, 0, 0) };
            case 3:
                // Fra siden og litt over, så krutrøyken ikke står mellom kameraet og skipene.
                return { pos: v(16, 20, 30), se: v(-6, 0, 0) };
            default:
                return { pos: v(12, 26, 36), se: v(-10, 0, 0) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(6, 24, 28), se: v(-16, 0, 0) };
        case 1:
            // Over vannet i fjorden, med galeiene i den ytre raden.
            return { pos: v(-3, 10, 7), se: v(-17, 0.4, -3.8) };
        case 2:
            // Halvtotalt over de tre som sank eller brant.
            return { pos: v(-6, 13, 13), se: v(-19, 0, 0) };
        default:
            return { pos: v(30, 16, 28), se: v(-8, 0, 0) };
    }
}

const FARGE = {
    skrogSv: new THREE.Color('#5b3a1e'),
    skrogDn: new THREE.Color('#3a2a1f'),
    seil: new THREE.Color('#f1ece0'),
    flaggSv: new THREE.Color('#1d4ed8'),
    korsSv: new THREE.Color('#facc15'),
    flaggDn: new THREE.Color('#c8102e'),
    korsDn: new THREE.Color('#ffffff'),
};

function Land() {
    const biter = useMemo(() => {
        const ut: { p: [number, number, number]; s: [number, number, number]; farge: string }[] = [];
        for (let k = 0; k < 11; k++) {
            const x = -72 + k * 13;
            [-1, 1].forEach((side) => {
                const hoy = 4 + ((k * 7 + (side > 0 ? 3 : 0)) % 5);
                ut.push({
                    p: [x, -0.5, side * (16 + (k % 3) * 1.5)],
                    s: [9, hoy, 8.5],
                    farge: (k + (side > 0 ? 1 : 0)) % 2 === 0 ? '#b3a497' : '#9c8f82',
                });
            });
        }
        // Innerst: fjorden er lukket.
        ut.push({ p: [-74, -0.5, 0], s: [9, 5, 12], farge: '#a89a8c' });
        return ut;
    }, []);
    return (
        <group>
            {biter.map((b, i) => (
                <mesh key={i} position={b.p} scale={b.s}>
                    <dodecahedronGeometry args={[1.4, 1]} />
                    <meshStandardMaterial color={b.farge} flatShading roughness={0.9} />
                </mesh>
            ))}
            {biter.map((b, i) => (
                <mesh key={`g${i}`} position={[b.p[0], b.p[1] + b.s[1] * 0.9, b.p[2]]} scale={[b.s[0] * 0.8, b.s[1] * 0.45, b.s[2] * 0.8]}>
                    <dodecahedronGeometry args={[1.4, 1]} />
                    <meshStandardMaterial color="#6f8a52" flatShading roughness={0.9} />
                </mesh>
            ))}
        </group>
    );
}

/** Lasten på ett av lasteskipene: kasser, kruttønner og kanonløp. */
function Last() {
    const [x, z] = svenskPlass(LAST_SKIP);
    const topp = DIM.laste.h;
    return (
        <group position={[x, topp, z]}>
            {[
                [-0.9, 0.25, 0.3],
                [-0.9, 0.25, -0.3],
                [-0.9, 0.75, 0],
            ].map((p, i) => (
                <mesh key={`k${i}`} position={p as [number, number, number]}>
                    <boxGeometry args={[0.5, 0.5, 0.5]} />
                    <meshStandardMaterial color="#a16207" />
                </mesh>
            ))}
            {[
                [0.75, 0.25, 0.35],
                [0.75, 0.25, -0.35],
            ].map((p, i) => (
                <mesh key={`t${i}`} position={p as [number, number, number]}>
                    <cylinderGeometry args={[0.22, 0.22, 0.5, 14]} />
                    <meshStandardMaterial color="#44403c" />
                </mesh>
            ))}
            {[-0.25, 0.25].map((zz, i) => (
                <mesh key={`c${i}`} position={[0.1, 0.62, zz]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.1, 0.13, 1.3, 12]} />
                    <meshStandardMaterial color="#1f2937" metalness={0.4} roughness={0.5} />
                </mesh>
            ))}
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { camera } = useThree();
    const skrog = useRef<THREE.InstancedMesh>(null);
    const master = useRef<THREE.InstancedMesh>(null);
    const seil = useRef<THREE.InstancedMesh>(null);
    const flagg = useRef<THREE.InstancedMesh>(null);
    const korsA = useRef<THREE.InstancedMesh>(null);
    const korsB = useRef<THREE.InstancedMesh>(null);
    const arer = useRef<THREE.InstancedMesh>(null);
    const ringer = useRef<THREE.InstancedMesh>(null);
    const ild = useRef<THREE.InstancedMesh>(null);
    const royk = useRef<THREE.InstancedMesh>(null);

    const beatTid = useRef(0);
    const totalTid = useRef(0);
    const forrigeBeat = useRef(-1);
    const forrigeModus = useRef<Modus | null>(null);
    const kamSe = useRef(new THREE.Vector3());
    const forste = useRef(true);
    const naa = useRef<Mal[]>(SKIP.map((_, i) => malFor(modus, beat, i)));

    const o = useMemo(() => new THREE.Object3D(), []);
    const skipM = useMemo(() => new THREE.Matrix4(), []);
    const lokal = useMemo(() => new THREE.Matrix4(), []);
    const ut = useMemo(() => new THREE.Matrix4(), []);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const nyBeat = beat !== forrigeBeat.current || modus !== forrigeModus.current;
        if (nyBeat) {
            forrigeBeat.current = beat;
            forrigeModus.current = modus;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        totalTid.current += dt;
        const t = beatTid.current;

        // Skipene glir mot målet. Dansk-norske skip som skal inn i fjorden, seiler sakte.
        const tatt = modus === 'etter';
        for (let i = 0; i < N; i++) {
            const m = malFor(modus, beat, i);
            const c = naa.current[i];
            const hopp = forste.current || (nyBeat && !playing);
            const fart = SKIP[i].nasjon === 'dn' ? 0.7 : 0.9;
            c.x = hopp ? m.x : damp(c.x, m.x, fart, dt);
            c.y = hopp ? m.y : damp(c.y, m.y, 0.8, dt);
            c.z = hopp ? m.z : damp(c.z, m.z, fart, dt);
            c.krenging = hopp ? m.krenging : damp(c.krenging, m.krenging, 0.8, dt);
        }

        const settDel = (
            mesh: THREE.InstancedMesh | null,
            i: number,
            idx: number,
            px: number,
            py: number,
            pz: number,
            sx: number,
            sy: number,
            sz: number,
            ry = 0
        ) => {
            if (!mesh) return;
            const c = naa.current[i];
            const gyng = Math.sin(totalTid.current * 1.1 + i) * 0.015;
            o.position.set(c.x, c.y + gyng, c.z);
            o.rotation.set(c.krenging, 0, c.krenging * 0.4);
            o.scale.set(1, 1, 1);
            o.updateMatrix();
            skipM.copy(o.matrix);
            o.position.set(px, py, pz);
            o.rotation.set(0, ry, 0);
            o.scale.set(sx, sy, sz);
            o.updateMatrix();
            lokal.copy(o.matrix);
            ut.multiplyMatrices(skipM, lokal);
            mesh.setMatrixAt(idx, ut);
        };

        let ar = 0;
        for (let i = 0; i < N; i++) {
            const s = SKIP[i];
            const d = DIM[s.type];
            settDel(skrog.current, i, i, 0, d.h / 2, 0, d.l, d.h, d.b);
            settDel(master.current, i, i, 0.1, d.h + d.mast / 2, 0, 1, d.mast, 1);
            settDel(seil.current, i, i, 0.25, d.h + d.mast * 0.52, 0, 1, d.seilH, d.seilB);
            const fy = d.h + d.mast - 0.4;
            settDel(flagg.current, i, i, -0.55, fy, 0, 1, 1, 1);
            settDel(korsA.current, i, i, -0.75, fy, 0, 1, 1, 1);
            settDel(korsB.current, i, i, -0.55, fy, 0, 1, 1, 1);
            const dansk = s.nasjon === 'dn' || (tatt && s.utfall === 'tatt');
            flagg.current?.setColorAt(i, dansk ? FARGE.flaggDn : FARGE.flaggSv);
            korsA.current?.setColorAt(i, dansk ? FARGE.korsDn : FARGE.korsSv);
            korsB.current?.setColorAt(i, dansk ? FARGE.korsDn : FARGE.korsSv);
            skrog.current?.setColorAt(i, s.nasjon === 'dn' ? FARGE.skrogDn : FARGE.skrogSv);
            if (s.type === 'galei') {
                for (let k = 0; k < 8; k++) {
                    const side = k < 4 ? 1 : -1;
                    const px = -1.5 + (k % 4) * 1.0;
                    const svei = Math.sin(totalTid.current * 2 + k) * 0.15;
                    settDel(arer.current, i, ar, px, d.h * 0.6, side * (d.b / 2 + 0.55), 1, 1, 1, svei);
                    ar++;
                }
            }
        }

        // Ringer rundt lasteskipene (slaget, beat 2), og rundt de fem galeiene som ble tatt (etter, beat 1).
        // Det er færre galeier enn ringer: de ringene som ikke brukes, krympes bort.
        const visRinger = (modus === 'slaget' && beat === 2) || (modus === 'etter' && beat === 1);
        const ringSkip = modus === 'etter' ? GALEI.slice(0, 5) : LASTE;
        LASTE.forEach((_, k) => {
            if (!ringer.current) return;
            const i = ringSkip[k];
            const c = naa.current[i ?? 0];
            o.position.set(c.x, 0.06, c.z);
            o.rotation.set(-Math.PI / 2, 0, 0);
            const sk = visRinger && i !== undefined ? Math.min(1, t * 2) : 0.0001;
            o.scale.set(sk, sk, sk);
            o.updateMatrix();
            ringer.current.setMatrixAt(k, o.matrix);
        });

        // Ild på de tre som sank eller brant.
        const visIld = modus === 'etter' && beat >= 2;
        SENKET.forEach((i, k) => {
            for (let f = 0; f < 3; f++) {
                if (!ild.current) return;
                const c = naa.current[i];
                const flakk = 0.8 + Math.sin(totalTid.current * 9 + f * 2 + k) * 0.2;
                o.position.set(c.x - 1 + f, c.y + 1.3, c.z + (f - 1) * 0.2);
                o.rotation.set(0, 0, 0);
                const sk = visIld ? flakk : 0.0001;
                o.scale.set(sk, sk * 1.6, sk);
                o.updateMatrix();
                ild.current.setMatrixAt(k * 3 + f, o.matrix);
            }
        });

        // Krutrøyk fra de dansk-norske skipene når de angriper.
        const visRoyk = modus === 'slaget' && beat >= 3;
        for (let j = 0; j < 7; j++) {
            for (let k = 0; k < 2; k++) {
                if (!royk.current) return;
                const i = 29 + j;
                const c = naa.current[i];
                const fase = ((totalTid.current * 0.35 + j * 0.37 + k * 0.5) % 1 + 1) % 1;
                o.position.set(c.x - 2 + fase * 1.5, 1.0 + fase * 1.4, c.z + (k === 0 ? 1.6 : -1.6) * (1 + fase));
                o.rotation.set(0, 0, 0);
                const sk = visRoyk ? 0.4 + fase * 0.8 : 0.0001;
                o.scale.set(sk, sk, sk);
                o.updateMatrix();
                royk.current.setMatrixAt(j * 2 + k, o.matrix);
            }
        }

        [skrog, master, seil, flagg, korsA, korsB, arer, ringer, ild, royk].forEach((r) => {
            const m = r.current;
            if (!m) return;
            m.instanceMatrix.needsUpdate = true;
            if (m.instanceColor) m.instanceColor.needsUpdate = true;
        });

        const k = kameraFor(modus, beat, t);
        const l = forste.current ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(k.pos, l);
        kamSe.current.lerp(k.se, l);
        camera.lookAt(kamSe.current);
    });

    const dis = modus === 'morgen' && beat === 3;
    return (
        <>
            <color attach="background" args={['#d6e2ea']} />
            <fog attach="fog" args={['#dbe5ec', dis ? 14 : 70, dis ? 75 : 240]} />
            <hemisphereLight args={['#f1f5f9', '#64748b', 1.3]} />
            <directionalLight position={[30, 50, 20]} intensity={1.4} color="#fff4e0" />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[400, 400]} />
                <meshStandardMaterial color="#3f7aa3" emissive="#163a55" emissiveIntensity={0.35} roughness={0.4} />
            </mesh>
            <Land />
            <Last />
            <instancedMesh ref={skrog} args={[undefined, undefined, N]} frustumCulled={false}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#ffffff" roughness={0.8} />
            </instancedMesh>
            <instancedMesh ref={master} args={[undefined, undefined, N]} frustumCulled={false}>
                <cylinderGeometry args={[0.07, 0.1, 1, 8]} />
                <meshStandardMaterial color="#3f2d1a" />
            </instancedMesh>
            <instancedMesh ref={seil} args={[undefined, undefined, N]} frustumCulled={false}>
                <boxGeometry args={[0.06, 1, 1]} />
                <meshStandardMaterial color={FARGE.seil} roughness={0.9} />
            </instancedMesh>
            <instancedMesh ref={flagg} args={[undefined, undefined, N]} frustumCulled={false}>
                <boxGeometry args={[1.3, 0.8, 0.5]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh ref={korsA} args={[undefined, undefined, N]} frustumCulled={false}>
                <boxGeometry args={[0.16, 0.82, 0.52]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh ref={korsB} args={[undefined, undefined, N]} frustumCulled={false}>
                <boxGeometry args={[1.32, 0.16, 0.52]} />
                <meshStandardMaterial color="#ffffff" />
            </instancedMesh>
            <instancedMesh ref={arer} args={[undefined, undefined, GALEI.length * 8]} frustumCulled={false}>
                <boxGeometry args={[0.08, 0.08, 1.3]} />
                <meshStandardMaterial color="#7c5a36" />
            </instancedMesh>
            <instancedMesh ref={ringer} args={[undefined, undefined, LASTE.length]} frustumCulled={false}>
                <ringGeometry args={[2.1, 2.6, 32]} />
                <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
            </instancedMesh>
            <instancedMesh ref={ild} args={[undefined, undefined, SENKET.length * 3]} frustumCulled={false}>
                <coneGeometry args={[0.45, 1.4, 8]} />
                <meshStandardMaterial color="#f97316" emissive="#ea580c" emissiveIntensity={0.9} />
            </instancedMesh>
            <instancedMesh ref={royk} args={[undefined, undefined, 14]} frustumCulled={false}>
                <icosahedronGeometry args={[1, 1]} />
                <meshStandardMaterial color="#e5e7eb" transparent opacity={0.75} depthWrite={false} />
            </instancedMesh>
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    morgen: [
        'Juli 1716: 29 svenske skip',
        'Kanoner, krutt og utstyr',
        'Neste stopp: hæren ved Svinesund',
        'Ut av morgendisen',
        'Sjefen: Tordenskiold, 25 år',
    ],
    slaget: [
        '8. juli 1716: Dynekilen',
        'Sju mot 29',
        'Mange lasteskip, ikke krigsskip',
        'Angrep inne i den trange fjorden',
        'Rundt fem timer',
    ],
    etter: [
        'Tatt av Tordenskiold',
        'En galei',
        'Tre skip sank eller brant',
        'Tapene på dansk-norsk side',
    ],
};

export function NordiskKrigFjord({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'morgen';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const liste = OVERSKRIFT[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];

    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.3, far: 600, position: [42, 20, 32] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-x-0 flex justify-center" style={{ top: '5%' }}>
                <motion.div
                    key={overskrift}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="px-5 py-2 rounded-2xl text-slate-900 font-display font-bold text-4xl shadow-xl whitespace-nowrap"
                    style={{ background: 'rgba(255,255,255,0.92)' }}
                >
                    {overskrift}
                </motion.div>
            </div>
            <AnimatePresence>
                {((modus === 'morgen' && (beat === 0 || beat === 3)) || (modus === 'slaget' && beat === 1)) && (
                    <motion.div
                        key={`tall-${modus}`}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute flex gap-4"
                        style={{ left: '3%', bottom: '6%' }}
                    >
                        {!(modus === 'morgen' && beat === 0) && (
                            <Teller verdi={7} etikett="dansk-norske skip" tone="rod" />
                        )}
                        {!(modus === 'morgen' && beat === 3) && (
                            <Teller verdi={29} etikett="svenske skip" forsinkelse={modus === 'slaget' ? 0.8 : 0} />
                        )}
                    </motion.div>
                )}
                {modus === 'morgen' && beat === 4 && (
                    <Kort key="torden" linjer={['Tordenskiold', '25 år, fra Trondheim']} farge="#c8102e" />
                )}
                {modus === 'slaget' && beat === 2 && (
                    <Kort key="laste" linjer={['Gul ring: lasteskip, ikke krigsskip', 'antallet er en skisse']} farge="#a16207" />
                )}
                {modus === 'etter' && beat === 0 && (
                    <Kort
                        key="tatt"
                        linjer={['Rødt flagg: tatt', 'krigsskipet Stenbocken', '5 galeier', '5 lasteskip med krigsutstyr']}
                        farge="#c8102e"
                    />
                )}
                {modus === 'etter' && beat === 1 && (
                    <Kort key="galei" linjer={['Gul ring: galei', 'lavt krigsskip', 'kan ros med årer', 'når vinden er dårlig']} farge="#334155" />
                )}
                {modus === 'etter' && beat === 2 && (
                    <Kort key="senket" linjer={['3 skip', 'sank eller brant']} farge="#ea580c" />
                )}
                {modus === 'etter' && beat === 3 && (
                    <motion.div
                        key="tap"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute flex gap-4"
                        style={{ left: '3%', bottom: '6%' }}
                    >
                        <Teller verdi={19} etikett="døde" tone="rod" />
                        <Teller verdi={57} etikett="ble såret" forsinkelse={0.8} />
                    </motion.div>
                )}
            </AnimatePresence>
            {((modus === 'slaget' && beat === 0) || (modus === 'morgen' && beat === 2)) && (
                <Oversiktskart
                    utsnitt={[
                        [10.9, 58.8],
                        [11.5, 59.15],
                    ]}
                    omrade={[
                        [3, 54.5],
                        [21, 64.5],
                    ]}
                    etikett={modus === 'morgen' ? 'Dynekilen og Svinesund' : 'Dynekilen'}
                    plassering={modus === 'morgen' ? 'nede-hoyre' : 'nede-venstre'}
                />
            )}
        </div>
    );
}

function Kort({ linjer, farge }: { linjer: string[]; farge: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute px-6 py-4 rounded-2xl shadow-xl"
            style={{ left: '3%', bottom: '6%', background: 'rgba(255,255,255,0.95)', borderLeft: `8px solid ${farge}` }}
        >
            {linjer.map((l, i) => (
                <div
                    key={i}
                    className={i === 0 ? 'text-3xl font-black' : 'text-2xl font-semibold'}
                    style={{ color: i === 0 ? farge : '#334155' }}
                >
                    {l}
                </div>
            ))}
        </motion.div>
    );
}
