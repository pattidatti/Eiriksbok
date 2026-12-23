import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Brikke, Kort, Merke } from './Brikke';
import { damp, FARGE, steg, useBeatTid, v } from './felles';
import { rolig } from '../../stil/kamera';

/**
 * Et vanlig ungdomsrom en kveld, der religionen gjemmer seg i tingene.
 *
 * «kveld»: superheltfilmen på TV-en (helten faller og reiser seg igjen), julelåten på
 * telefonen og lillebroren med spillet. Til slutt lyser alle tre.
 * «flom»: TV-en viser en flomfilm, og så er vi i flommen: vannet stiger og arken flyter.
 * «hylla»: Buddha-statuen, om-plakaten og albumcoveret med halvmånen lyser ett for ett.
 * «lete»: de fire spørsmålene, mens tingene i rommet lyser.
 */

type Modus = 'kveld' | 'flom' | 'hylla' | 'lete';

interface Mal {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

/** Flommen ligger langt unna rommet, så kameraet hopper dit. */
const F = v(500, 0, 0);

const TV = v(1, 2.8, -5.85);
const TELEFON = v(1.7, 0.86, 1.2);
const BROR = v(-2.8, 0, 1.4);
const BUDDHA = v(-7.55, 2.26, -2.4);
const OM = v(-7.94, 4.3, -1.3);
const ALBUM = v(-7.5, 2.72, -0.55);

const VIDT: Mal = { pos: v(6.5, 5.2, 9.5), se: v(-1.2, 2, -2) };

function kamera(modus: Modus, beat: number, t: number): Mal {
    if (modus === 'kveld') {
        switch (beat) {
            case 0:
                return { pos: v(6.2 - rolig(t) * 0.08, 4.6, 9.2), se: v(0, 2, -3) };
            case 1:
                return { pos: v(1, 2.7, 1.2 - rolig(t) * 0.04), se: v(1, 2.5, -5.8) };
            case 2:
                return { pos: v(4.2, 3.4, 3.6), se: TELEFON };
            case 3:
                return { pos: v(-0.4, 2.1, -2.2), se: v(-2.8, 1.0, 1.4) };
            default:
                return VIDT;
        }
    }
    if (modus === 'flom') {
        switch (beat) {
            case 0:
                return { pos: v(2.6, 3.0, 2.2 - rolig(t) * 0.05), se: v(1, 2.6, -5.8) };
            case 1:
                return {
                    pos: F.clone().add(v(10 - rolig(t) * 0.1, 5.5, 12)),
                    se: F.clone().add(v(0, 2, 0)),
                };
            case 2:
                return { pos: F.clone().add(v(10, 5, 11)), se: F.clone().add(v(0, 2.4, 0)) };
            default:
                return { pos: F.clone().add(v(7, 6, 10)), se: F.clone().add(v(0, 2.2, 0)) };
        }
    }
    if (modus === 'hylla') {
        switch (beat) {
            case 0:
                return { pos: v(-1.6, 3.6, 2.6), se: v(-7.8, 3.1, -1.5) };
            case 1:
                return { pos: v(-3.9, 3.6, -1.2), se: BUDDHA.clone().add(v(0, 0.75, 0)) };
            case 2:
            case 3:
                return { pos: v(-4.2, 4.1, -0.9), se: OM };
            case 4:
                return { pos: v(-4.8, 3.0, 0.4), se: ALBUM };
            default:
                return { pos: v(-1.4, 3.6, 2.8), se: v(-7.8, 3.1, -1.5) };
        }
    }
    switch (beat) {
        case 0:
            return VIDT;
        case 1:
            return { pos: v(2.8, 3.2, 3.6), se: v(1, 2.5, -5.8) };
        case 2:
            return { pos: v(-2.4, 3.5, 1.8), se: v(-7.8, 3.0, -1.5) };
        case 3:
            return { pos: v(-4.2, 2.6, 1.4), se: ALBUM.clone().add(v(0, -0.2, -0.6)) };
        default:
            return { pos: v(7, 5.6, 10.4), se: v(-1, 2.2, -2) };
    }
}

/** Hvilke ting som lyser i hver beat. */
function lyser(modus: Modus, beat: number) {
    const s = new Set<string>();
    if (modus === 'kveld') {
        if (beat === 1 || beat === 4) s.add('tv');
        if (beat === 2 || beat === 4) s.add('telefon');
        if (beat === 3 || beat === 4) s.add('spill');
    }
    if (modus === 'hylla') {
        if (beat === 1 || beat === 5) s.add('buddha');
        if (beat === 2 || beat === 3 || beat === 5) s.add('om');
        if (beat === 4 || beat === 5) s.add('album');
    }
    if (modus === 'lete') {
        if (beat === 1 || beat === 4) s.add('tv');
        if (beat === 2 || beat === 4) {
            s.add('buddha');
            s.add('om');
        }
        if (beat === 3 || beat === 4) s.add('album');
        if (beat === 4) {
            s.add('telefon');
            s.add('spill');
        }
    }
    return s;
}

/** Emissive-glød som glir mot målet. */
function useGlod(lys: boolean, hopp: MutableRefObject<boolean>, styrke = 0.9) {
    const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const verdi = useRef(0);
    useFrame((_, rawDt) => {
        const mal = lys ? 1 : 0;
        verdi.current = hopp.current
            ? mal
            : verdi.current + (mal - verdi.current) * damp(3, Math.min(rawDt, 0.05));
        for (const m of mats.current) if (m) m.emissiveIntensity = verdi.current * styrke;
    });
    return (i: number) => (m: THREE.MeshStandardMaterial | null) => {
        mats.current[i] = m;
    };
}

/* ------------------------------------ TEKSTURER ----------------------------------- */

/** Plakaten med tegnet om (emoji-fonten har tegnet, også der Devanagari mangler). */
function useOmTekstur() {
    return useMemo(() => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 320;
        const g = c.getContext('2d');
        if (g) {
            const grad = g.createLinearGradient(0, 0, 0, 320);
            grad.addColorStop(0, '#fb923c');
            grad.addColorStop(1, '#be185d');
            g.fillStyle = grad;
            g.fillRect(0, 0, 256, 320);
            g.fillStyle = '#fff7ed';
            g.beginPath();
            g.arc(128, 150, 92, 0, Math.PI * 2);
            g.fill();
            g.font = '120px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText('\u{1F549}', 128, 156);
        }
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    }, []);
}

/** Albumcoveret: mørk himmel med en gyllen halvmåne. */
function useAlbumTekstur() {
    return useMemo(() => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const g = c.getContext('2d');
        if (g) {
            g.fillStyle = '#0f172a';
            g.fillRect(0, 0, 256, 256);
            g.fillStyle = '#fbbf24';
            g.beginPath();
            g.arc(118, 120, 70, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = '#0f172a';
            g.beginPath();
            g.arc(146, 106, 62, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = '#e2e8f0';
            g.fillRect(40, 214, 176, 12);
        }
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    }, []);
}

/* -------------------------------------- ROMMET ------------------------------------- */

/** Superhelten på TV-skjermen: står, faller, og reiser seg med glød. */
function Helten({
    modus,
    beat,
    tid,
}: {
    modus: Modus;
    beat: number;
    tid: MutableRefObject<number>;
}) {
    const ref = useRef<THREE.Group>(null);
    const ring = useRef<THREE.Mesh>(null);
    useFrame(() => {
        const g = ref.current;
        if (!g) return;
        const t = tid.current;
        // 0 = står, 1 = ligger. Bare i beat 1 faller han og reiser seg.
        let fall = 0;
        let reist = beat >= 2 || modus === 'lete' ? 1 : 0;
        if (modus === 'kveld' && beat === 1) {
            fall = steg(t, 0.3, 0.9) * (1 - steg(t, 1.2, 1.9));
            reist = steg(t, 1.2, 1.9);
        }
        g.rotation.z = -fall * 1.45;
        g.position.y = -fall * 0.35 + reist * 0.12;
        g.scale.setScalar(1 + reist * 0.25);
        if (ring.current) {
            ring.current.scale.setScalar(0.2 + reist * 0.8);
            (ring.current.material as THREE.MeshBasicMaterial).opacity = reist * 0.85;
        }
    });
    return (
        <group position={[TV.x, 2.35, TV.z + 0.16]}>
            <mesh ref={ring} position={[0, 0.5, -0.03]}>
                <circleGeometry args={[0.85, 40]} />
                <meshBasicMaterial color="#fde68a" transparent opacity={0} />
            </mesh>
            <group ref={ref}>
                <mesh position={[0, 0.35, 0]}>
                    <cylinderGeometry args={[0.13, 0.17, 0.62, 16]} />
                    <meshBasicMaterial color="#1d4ed8" />
                </mesh>
                <mesh position={[0, 0.8, 0]}>
                    <sphereGeometry args={[0.14, 32, 24]} />
                    <meshBasicMaterial color="#fcd9b6" />
                </mesh>
                <mesh position={[0, 0.3, -0.06]}>
                    <boxGeometry args={[0.42, 0.72, 0.02]} />
                    <meshBasicMaterial color="#dc2626" />
                </mesh>
                {[-0.07, 0.07].map((x) => (
                    <mesh key={x} position={[x, -0.12, 0]}>
                        <boxGeometry args={[0.09, 0.38, 0.09]} />
                        <meshBasicMaterial color="#1e3a8a" />
                    </mesh>
                ))}
            </group>
        </group>
    );
}

/** En liten ark på TV-skjermen i flomfilmen. */
function SkjermFlom() {
    return (
        <group position={[TV.x, 2.2, TV.z + 0.14]}>
            <mesh position={[0, -0.35, 0]}>
                <planeGeometry args={[4.4, 0.9]} />
                <meshBasicMaterial color="#1e40af" />
            </mesh>
            <mesh position={[0.2, 0.15, 0.01]}>
                <boxGeometry args={[1.6, 0.34, 0.02]} />
                <meshBasicMaterial color="#7c4a1e" />
            </mesh>
            <mesh position={[0.2, 0.42, 0.01]}>
                <boxGeometry args={[0.8, 0.26, 0.02]} />
                <meshBasicMaterial color="#a16207" />
            </mesh>
        </group>
    );
}

function Rommet({
    modus,
    beat,
    tid,
    hopp,
}: {
    modus: Modus;
    beat: number;
    tid: MutableRefObject<number>;
    hopp: MutableRefObject<boolean>;
}) {
    const l = lyser(modus, beat);
    const tv = useGlod(l.has('tv'), hopp, 0.6);
    const tlf = useGlod(l.has('telefon'), hopp, 1.4);
    const spill = useGlod(l.has('spill'), hopp, 1.4);
    const buddha = useGlod(l.has('buddha'), hopp, 0.9);
    const om = useGlod(l.has('om'), hopp, 0.55);
    const album = useGlod(l.has('album'), hopp, 0.55);
    const omTekstur = useOmTekstur();
    const albumTekstur = useAlbumTekstur();
    const flomPaTv = modus === 'flom' && beat === 0;
    const vidt = (modus === 'kveld' && beat === 4) || (modus === 'lete' && beat === 4);
    return (
        <group>
            {/* Gulv og vegger */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[30, 30]} />
                <meshStandardMaterial color="#7a5a44" roughness={0.9} />
            </mesh>
            <mesh position={[0, 4, -6]}>
                <planeGeometry args={[30, 8]} />
                <meshStandardMaterial color="#56628a" />
            </mesh>
            <mesh position={[-8, 4, 3]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[18, 8]} />
                <meshStandardMaterial color="#636892" />
            </mesh>
            {/* Teppe */}
            <mesh position={[0, 0.01, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[3.2, 40]} />
                <meshStandardMaterial color="#9f1239" />
            </mesh>
            {/* TV-en på benken */}
            <mesh position={[TV.x, 0.5, -5.45]}>
                <boxGeometry args={[6, 1, 1]} />
                <meshStandardMaterial color="#292524" />
            </mesh>
            <mesh position={TV.toArray()}>
                <boxGeometry args={[5, 2.9, 0.2]} />
                <meshStandardMaterial color="#0a0a0a" />
            </mesh>
            <mesh position={[TV.x, TV.y, TV.z + 0.11]}>
                <planeGeometry args={[4.6, 2.55]} />
                <meshStandardMaterial
                    ref={tv(0)}
                    color={flomPaTv ? '#64748b' : '#0f2a5c'}
                    emissive={flomPaTv ? '#94a3b8' : '#3b82f6'}
                    emissiveIntensity={0}
                />
            </mesh>
            {flomPaTv ? <SkjermFlom /> : <Helten modus={modus} beat={beat} tid={tid} />}
            {/* Sofaen */}
            <mesh position={[1, 0.45, 3.4]}>
                <boxGeometry args={[5, 0.9, 1.8]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[1, 1.3, 4.15]}>
                <boxGeometry args={[5, 1.3, 0.4]} />
                <meshStandardMaterial color="#3f4b5e" />
            </mesh>
            {[-1.6, 3.6].map((x) => (
                <mesh key={x} position={[x, 0.75, 3.4]}>
                    <boxGeometry args={[0.4, 1.5, 1.8]} />
                    <meshStandardMaterial color="#3f4b5e" />
                </mesh>
            ))}
            {/* Bordet med telefonen */}
            <mesh position={[1, 0.4, 1.2]}>
                <boxGeometry args={[2.6, 0.8, 1.2]} />
                <meshStandardMaterial color="#a16207" />
            </mesh>
            <mesh position={TELEFON.toArray()}>
                <boxGeometry args={[0.46, 0.06, 0.86]} />
                <meshStandardMaterial color="#111827" />
            </mesh>
            <mesh
                position={[TELEFON.x, TELEFON.y + 0.035, TELEFON.z]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <planeGeometry args={[0.4, 0.78]} />
                <meshStandardMaterial
                    ref={tlf(0)}
                    color="#1e293b"
                    emissive="#a78bfa"
                    emissiveIntensity={0}
                />
            </mesh>
            {/* Lillebroren på gulvet med spillet */}
            <group position={BROR.toArray()}>
                <mesh position={[0, 0.85, 0]}>
                    <cylinderGeometry args={[0.32, 0.4, 1.1, 24]} />
                    <meshStandardMaterial color="#16a34a" />
                </mesh>
                <mesh position={[0, 1.65, 0]}>
                    <sphereGeometry args={[0.3, 32, 24]} />
                    <meshStandardMaterial color="#e8b48a" />
                </mesh>
                <mesh position={[0, 1.82, 0.05]}>
                    <sphereGeometry args={[0.31, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#3f2a1d" />
                </mesh>
                {[-0.18, 0.18].map((x) => (
                    <mesh key={x} position={[x, 0.22, -0.45]}>
                        <boxGeometry args={[0.24, 0.24, 1]} />
                        <meshStandardMaterial color="#1e3a8a" />
                    </mesh>
                ))}
                <mesh position={[0, 1.0, -0.5]} rotation={[0.9, 0, 0]}>
                    <boxGeometry args={[0.7, 0.32, 0.08]} />
                    <meshStandardMaterial color="#1f2937" />
                </mesh>
                <mesh position={[0, 1.03, -0.55]} rotation={[0.9, 0, 0]}>
                    <planeGeometry args={[0.36, 0.22]} />
                    <meshStandardMaterial
                        ref={spill(0)}
                        color="#0f172a"
                        emissive="#22d3ee"
                        emissiveIntensity={0}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            </group>
            {/* Hylla på veggen */}
            <mesh position={[-7.7, 2.2, -1.5]}>
                <boxGeometry args={[0.6, 0.1, 3.2]} />
                <meshStandardMaterial color="#d6b98c" />
            </mesh>
            {/* Buddha-statuen: sittende figur på en lotus-sokkel, vendt ut i rommet */}
            <group position={BUDDHA.toArray()} rotation={[0, Math.PI / 2, 0]} scale={1.25}>
                <mesh position={[0, 0.07, 0]}>
                    <cylinderGeometry args={[0.42, 0.36, 0.14, 12]} />
                    <meshStandardMaterial
                        ref={buddha(0)}
                        color="#b7791f"
                        emissive="#fbbf24"
                        emissiveIntensity={0}
                    />
                </mesh>
                {/* Bena i kors: et bredt, flatt fang */}
                <mesh position={[0, 0.22, 0.04]} scale={[1.45, 0.42, 0.95]}>
                    <sphereGeometry args={[0.3, 32, 24]} />
                    <meshStandardMaterial
                        ref={buddha(1)}
                        color="#c9962b"
                        emissive="#fbbf24"
                        emissiveIntensity={0}
                    />
                </mesh>
                {/* Kroppen */}
                <mesh position={[0, 0.5, -0.04]} scale={[0.78, 1.05, 0.6]}>
                    <sphereGeometry args={[0.3, 32, 24]} />
                    <meshStandardMaterial
                        ref={buddha(2)}
                        color="#c9962b"
                        emissive="#fbbf24"
                        emissiveIntensity={0}
                    />
                </mesh>
                {/* Hendene samlet i fanget */}
                <mesh position={[0, 0.32, 0.2]} scale={[1.3, 0.6, 0.9]}>
                    <sphereGeometry args={[0.09, 24, 16]} />
                    <meshStandardMaterial
                        ref={buddha(3)}
                        color="#c9962b"
                        emissive="#fbbf24"
                        emissiveIntensity={0}
                    />
                </mesh>
                {/* Hodet med en liten topp */}
                <mesh position={[0, 0.9, -0.02]}>
                    <sphereGeometry args={[0.15, 32, 24]} />
                    <meshStandardMaterial
                        ref={buddha(4)}
                        color="#c9962b"
                        emissive="#fbbf24"
                        emissiveIntensity={0}
                    />
                </mesh>
                <mesh position={[0, 1.06, -0.02]}>
                    <sphereGeometry args={[0.065, 24, 16]} />
                    <meshStandardMaterial
                        ref={buddha(5)}
                        color="#c9962b"
                        emissive="#fbbf24"
                        emissiveIntensity={0}
                    />
                </mesh>
                {[-1, 1].map((x) => (
                    <mesh key={x} position={[x * 0.15, 0.86, -0.02]} scale={[0.4, 1.4, 0.6]}>
                        <sphereGeometry args={[0.06, 16, 12]} />
                        <meshStandardMaterial
                            ref={buddha(x === -1 ? 6 : 7)}
                            color="#c9962b"
                            emissive="#fbbf24"
                            emissiveIntensity={0}
                        />
                    </mesh>
                ))}
            </group>
            {/* Albumcoveret lener mot veggen */}
            <group position={ALBUM.toArray()} rotation={[0, Math.PI / 2, 0.12]}>
                <mesh>
                    <boxGeometry args={[0.95, 0.95, 0.04]} />
                    <meshStandardMaterial color="#0f172a" />
                </mesh>
                <mesh position={[0, 0, 0.025]}>
                    <planeGeometry args={[0.9, 0.9]} />
                    <meshStandardMaterial
                        ref={album(0)}
                        map={albumTekstur}
                        emissive="#ffffff"
                        emissiveMap={albumTekstur}
                        emissiveIntensity={0}
                    />
                </mesh>
            </group>
            {/* Plakaten med om */}
            <mesh position={OM.toArray()} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[1.5, 1.9]} />
                <meshStandardMaterial
                    ref={om(0)}
                    map={omTekstur}
                    emissive="#ffffff"
                    emissiveMap={omTekstur}
                    emissiveIntensity={0}
                />
            </mesh>
            {/* Lampa i hjørnet */}
            <mesh position={[5.2, 1.6, -4.4]}>
                <cylinderGeometry args={[0.05, 0.05, 3.2, 8]} />
                <meshStandardMaterial color="#44403c" />
            </mesh>
            <mesh position={[5.2, 3.3, -4.4]}>
                <coneGeometry args={[0.6, 0.7, 24, 1, true]} />
                <meshStandardMaterial
                    color="#fde68a"
                    emissive="#fbbf24"
                    emissiveIntensity={0.7}
                    side={THREE.DoubleSide}
                />
            </mesh>
            <pointLight position={[5.2, 3.0, -4.0]} intensity={18} distance={16} color="#ffd9a0" />
            <pointLight position={[1, 2.8, -4.2]} intensity={10} distance={10} color="#93c5fd" />
            <pointLight position={[-5.5, 4, 0]} intensity={8} distance={10} color="#fde68a" />

            {/* Merkelapper */}
            {modus === 'kveld' && beat === 2 && (
                <Html
                    position={[TELEFON.x, TELEFON.y + 0.7, TELEFON.z]}
                    center
                    zIndexRange={[20, 0]}
                >
                    <Merke tekst="♪ En julelåt" farge={FARGE.pop} />
                </Html>
            )}
            {modus === 'kveld' && beat === 3 && (
                <Html position={[BROR.x + 1.3, 1.55, BROR.z - 0.3]} center zIndexRange={[20, 0]}>
                    <div className="px-5 py-2 rounded-3xl bg-white shadow-xl font-display font-black text-3xl text-slate-900 whitespace-nowrap">
                        Det er karma!
                    </div>
                </Html>
            )}
            {vidt && modus === 'kveld' && (
                <>
                    <Html position={[TV.x, 4.6, TV.z]} center zIndexRange={[20, 0]}>
                        <Merke tekst="Helten står opp igjen" farge={FARGE.opphav} />
                    </Html>
                    <Html
                        position={[TELEFON.x + 1.6, 1.3, TELEFON.z + 0.4]}
                        center
                        zIndexRange={[20, 0]}
                    >
                        <Merke tekst="Julelåt" farge={FARGE.opphav} />
                    </Html>
                    <Html position={[BROR.x - 0.4, 2.5, BROR.z]} center zIndexRange={[20, 0]}>
                        <Merke tekst="Karma" farge={FARGE.opphav} />
                    </Html>
                </>
            )}
            {modus === 'hylla' && beat === 1 && (
                <Html
                    position={[BUDDHA.x + 0.2, BUDDHA.y - 0.55, BUDDHA.z + 0.5]}
                    center
                    zIndexRange={[20, 0]}
                >
                    <Merke tekst="Buddha-statue: fra buddhismen" farge={FARGE.buddhist} />
                </Html>
            )}
            {modus === 'hylla' && beat === 5 && (
                <>
                    <Html
                        position={[BUDDHA.x, BUDDHA.y - 0.45, BUDDHA.z - 0.2]}
                        center
                        zIndexRange={[20, 0]}
                    >
                        <Merke tekst="Buddhismen" farge={FARGE.buddhist} />
                    </Html>
                    <Html
                        position={[OM.x + 0.1, OM.y - 0.2, OM.z - 1.45]}
                        center
                        zIndexRange={[20, 0]}
                    >
                        <Merke tekst="Hinduismen" farge={FARGE.hindu} />
                    </Html>
                    <Html
                        position={[ALBUM.x, ALBUM.y - 0.8, ALBUM.z + 0.7]}
                        center
                        zIndexRange={[20, 0]}
                    >
                        <Merke tekst="Islam" farge={FARGE.islam} />
                    </Html>
                </>
            )}
        </group>
    );
}

/* -------------------------------------- FLOMMEN ------------------------------------- */

const ANTALL_DRAPER = 260;

/** Regn: tynne streker som faller, bare i flommen. */
function Regn({ tid }: { tid: MutableRefObject<number> }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const start = useMemo(
        () =>
            Array.from({ length: ANTALL_DRAPER }, (_, i) => ({
                x: ((i * 37) % 60) - 30,
                z: ((i * 53) % 50) - 25,
                y: (i * 7.3) % 20,
                fart: 14 + (i % 5) * 2,
            })),
        []
    );
    const o = useMemo(() => new THREE.Object3D(), []);
    useFrame(() => {
        const m = ref.current;
        if (!m) return;
        start.forEach((d, i) => {
            const y = 20 - ((d.y + tid.current * d.fart) % 20);
            o.position.set(F.x + d.x, y, F.z + d.z);
            o.updateMatrix();
            m.setMatrixAt(i, o.matrix);
        });
        m.instanceMatrix.needsUpdate = true;
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, ANTALL_DRAPER]} frustumCulled={false}>
            <boxGeometry args={[0.03, 0.7, 0.03]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.6} />
        </instancedMesh>
    );
}

/** Dyrepar på dekket: to og to av samme farge. */
const DYR = [
    { x: -2.2, farge: '#a16207', h: 0.7 },
    { x: -1.6, farge: '#a16207', h: 0.7 },
    { x: 1.4, farge: '#e5e7eb', h: 0.5 },
    { x: 1.9, farge: '#e5e7eb', h: 0.5 },
    { x: 2.8, farge: '#f59e0b', h: 1.1 },
    { x: 3.4, farge: '#f59e0b', h: 1.1 },
];

function Flommen({
    beat,
    tid,
    hopp,
}: {
    beat: number;
    tid: MutableRefObject<number>;
    hopp: MutableRefObject<boolean>;
}) {
    const vann = useRef<THREE.Mesh>(null);
    const ark = useRef<THREE.Group>(null);
    const dyr = useRef<THREE.Group>(null);
    const niva = useRef(0);
    useFrame((_, rawDt) => {
        const mal = beat <= 0 ? 0.2 : beat === 1 ? 1.2 + steg(tid.current, 0, 3) * 1.4 : 2.8;
        niva.current = hopp.current
            ? mal
            : niva.current + (mal - niva.current) * damp(1.2, Math.min(rawDt, 0.05));
        const t = tid.current;
        if (vann.current) vann.current.position.y = niva.current;
        if (ark.current) {
            ark.current.position.y = Math.max(niva.current, 0.6) + 0.1 + Math.sin(t * 1.3) * 0.08;
            ark.current.rotation.z = Math.sin(t * 0.9) * 0.03;
        }
        if (dyr.current) {
            const s = beat >= 3 ? 1 : 0.0001;
            const na = dyr.current.scale.x;
            const ny = hopp.current ? s : na + (s - na) * damp(3, Math.min(rawDt, 0.05));
            dyr.current.scale.setScalar(ny);
            dyr.current.visible = ny > 0.01;
        }
    });
    return (
        <group position={F.toArray()}>
            {/* Åser som forsvinner under vannet */}
            {[
                [-14, -8, 5, 4],
                [-6, -16, 6, 5],
                [12, -12, 7, 4.5],
                [18, 4, 5, 3.5],
                [-18, 8, 6, 3],
            ].map(([x, z, r, h], i) => (
                <mesh key={i} position={[x, h / 2 - 0.2, z]}>
                    <coneGeometry args={[r, h, 10]} />
                    <meshStandardMaterial color="#4d7c4a" flatShading />
                </mesh>
            ))}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color="#6b8f5a" />
            </mesh>
            <mesh ref={vann} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial
                    color="#2563eb"
                    emissive="#1e3a8a"
                    emissiveIntensity={0.35}
                    transparent
                    opacity={0.92}
                />
            </mesh>
            {/* Arken: skrog og hus */}
            <group ref={ark}>
                <mesh position={[0, 0.5, 0]}>
                    <boxGeometry args={[9, 1.2, 3]} />
                    <meshStandardMaterial color="#7c4a1e" />
                </mesh>
                <mesh position={[-4.8, 0.7, 0]} rotation={[0, 0, 0.5]}>
                    <boxGeometry args={[1.4, 1, 3]} />
                    <meshStandardMaterial color="#6b3f19" />
                </mesh>
                <mesh position={[4.8, 0.7, 0]} rotation={[0, 0, -0.5]}>
                    <boxGeometry args={[1.4, 1, 3]} />
                    <meshStandardMaterial color="#6b3f19" />
                </mesh>
                <mesh position={[-0.5, 1.75, 0]}>
                    <boxGeometry args={[3.2, 1.3, 2.2]} />
                    <meshStandardMaterial color="#a16207" />
                </mesh>
                {[-1, 1].map((s) => (
                    <mesh key={s} position={[-0.5, 2.75, s * 0.62]} rotation={[s * 0.55, 0, 0]}>
                        <boxGeometry args={[3.5, 0.15, 1.45]} />
                        <meshStandardMaterial color="#57341a" />
                    </mesh>
                ))}
                <group ref={dyr} scale={0.75}>
                    {DYR.map((d) => (
                        <group key={d.x} position={[d.x, 1.1 + d.h / 2, 0.6]}>
                            <mesh>
                                <boxGeometry args={[0.45, d.h, 0.9]} />
                                <meshStandardMaterial color={d.farge} />
                            </mesh>
                            <mesh position={[0, d.h / 2 + 0.12, 0.45]}>
                                <sphereGeometry args={[0.2, 24, 16]} />
                                <meshStandardMaterial color={d.farge} />
                            </mesh>
                        </group>
                    ))}
                </group>
            </group>
            {beat >= 1 && <Regn tid={tid} />}
        </group>
    );
}

/* -------------------------------------- SCENEN -------------------------------------- */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const { tid, hopp } = useBeatTid(beat, playing);
    const fokus = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = kamera(modus, beat, tid.current);
        const langt = camera.position.distanceTo(mal.pos) > 80;
        if (forste.current || langt || (hopp.current && !playing)) {
            camera.position.copy(mal.pos);
            fokus.current.copy(mal.se);
            forste.current = false;
        } else {
            const k = playing ? damp(1.4, dt) : 1;
            camera.position.lerp(mal.pos, k);
            fokus.current.lerp(mal.se, k);
        }
        camera.lookAt(fokus.current);
    });
    const ute = modus === 'flom' && beat >= 1;
    const himmel = ute ? '#7b8796' : '#1c2030';
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, ute ? 30 : 40, ute ? 120 : 160]} />
            <hemisphereLight args={[ute ? '#e2e8f0' : '#c7d2fe', '#3f2d20', ute ? 1.1 : 0.95]} />
            <directionalLight position={[F.x + 10, 25, 20]} intensity={ute ? 1.1 : 0.45} />
            <Rommet modus={modus} beat={beat} tid={tid} hopp={hopp} />
            <Flommen beat={beat} tid={tid} hopp={hopp} />
        </>
    );
}

const TEKST: Record<Modus, string[]> = {
    kveld: [
        'En vanlig kveld',
        'En superheltfilm',
        'En julelåt',
        'Et spill',
        'Ingenting med religion?',
    ],
    flom: [
        'En film om en flom',
        'En enorm flom, og en båt som berger livet',
        'Fortellingen om Noahs ark',
        'I fortellingen: familien og dyrene reddes',
    ],
    hylla: [
        'Hylla i rommet',
        'Buddha-statuen',
        'Tegnet om',
        'Hinduismen: om er en hellig lyd',
        'Albumcoveret',
        'Tre symboler, tre religioner',
    ],
    lete: ['Still deg spørsmål', 'Spørsmål 1', 'Spørsmål 2', 'Spørsmål 3', 'Spørsmål 4'],
};

const SPORSMAL = [
    'Kjenner jeg igjen en fortelling eller et symbol her? Hvor har jeg sett det før?',
    'Hvilken religion eller hvilket livssyn kommer det fra?',
    'Brukes det med respekt, eller bare som pynt?',
    'Gir det meg et riktig eller et skjevt bilde av religionen?',
];

function Kortene({ modus, beat }: { modus: Modus; beat: number }) {
    return (
        <AnimatePresence>
            {modus === 'flom' && beat === 2 && (
                <Kort key="mosebok" plass={{ left: '4%', bottom: '7%' }}>
                    <div className="text-2xl font-bold text-slate-500">Bibelen</div>
                    <div className="text-4xl font-black" style={{ color: FARGE.opphav }}>
                        Første Mosebok
                    </div>
                    <div className="text-3xl font-black text-slate-800">kapittel 6 til 9</div>
                </Kort>
            )}
            {modus === 'hylla' && beat === 2 && (
                <Kort key="om2" plass={{ left: '4%', bottom: '7%' }}>
                    <div className="text-2xl font-bold text-slate-500">
                        På klær, plakater og album
                    </div>
                    <div className="text-3xl font-black" style={{ color: FARGE.hindu }}>
                        Hinduismen: en hellig lyd
                    </div>
                </Kort>
            )}
            {modus === 'hylla' && beat === 3 && (
                <Kort key="om3" plass={{ left: '4%', bottom: '7%' }}>
                    <div className="text-2xl font-bold text-slate-500">
                        Hinduismen: om kan uttrykke
                    </div>
                    <div className="text-4xl font-black" style={{ color: FARGE.hindu }}>
                        brahman
                    </div>
                    <div className="text-2xl font-bold text-slate-700">
                        urgrunnen i universet, det som ligger under alt
                    </div>
                </Kort>
            )}
            {modus === 'hylla' && beat === 4 && (
                <Kort key="mane" plass={{ right: '4%', bottom: '7%' }}>
                    <div className="text-2xl font-bold text-slate-500">
                        Halvmånen: i islam et tegn
                    </div>
                    <div className="text-3xl font-black" style={{ color: FARGE.islam }}>
                        på moskeer og minareter
                    </div>
                </Kort>
            )}
            {modus === 'lete' && beat >= 1 && (
                <Kort key={`sp${beat}`} plass={{ left: '6%', right: '6%', bottom: '6%' }}>
                    <div className="text-3xl font-black text-center" style={{ color: FARGE.pop }}>
                        {SPORSMAL[beat - 1]}
                    </div>
                </Kort>
            )}
        </AnimatePresence>
    );
}

export function MedierRom3D({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'kveld';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    // Teksturen med emoji trenger fonten før lerretet tegnes.
    useEffect(() => {
        void document.fonts?.load('120px "Noto Color Emoji"');
    }, []);
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 45, position: [6, 5, 9] }}
            >
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Kortene modus={modus} beat={beat} />
            <Brikke
                tekst={tekst}
                nokkel={`${modus}-${beat}`}
                mork={modus !== 'flom' || beat === 0}
            />
        </div>
    );
}
