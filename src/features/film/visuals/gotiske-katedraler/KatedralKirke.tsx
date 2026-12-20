import { useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { Overskrift } from './felles';
import { damp, useKamera, v } from './felles3d';

/**
 * Katedralen i 3D. Skipet (hovedrommet) ligger langs z, fra z = -12 til z = 12, i seks fag
 * på 4 meter. Veggene står på x = ±4.
 * «inne»: inne i skipet, søyler og lys gjennom farget glass, så ut til et lavt hus.
 * «romansk»: den lave kirka med tykke murer og små vinduer, taket som blir stein.
 * «strebe»: presspunktene, strebepilarene som reiser seg og strebebuene som spennes over.
 * «glass»: muren åpnes for glass, og tårnene reiser seg.
 */

type Modus = 'inne' | 'romansk' | 'strebe' | 'glass';

const FAG_Z = [-10, -6, -2, 2, 6, 10];
const GRENSE_Z = [-12, -8, -4, 0, 4, 8, 12];
const VEGG_X = 4;

const OVERSKRIFT: Record<Modus, string[]> = {
    inne: [
        'Inne i en gotisk katedral',
        'Søyler som stammer i en skog',
        'Lys gjennom farget glass',
        'Utenfor: lave, mørke hus',
    ],
    romansk: [
        'Før gotikken: romansk stil',
        'Tykke murer, små vinduer',
        'Tak av stein i stedet for tre',
    ],
    strebe: [
        'Presset er samlet i noen få punkter',
        'Strebepilarer utenfor kirka',
        'Strebebuer: fra muren til pilaren',
        'Presset går ned i bakken',
    ],
    glass: ['Muren slipper å holde igjen', 'Tynne murer, store glassvinduer', 'Mot himmelen'],
};

function kameraFor(modus: Modus, beat: number, t: number) {
    if (modus === 'inne') {
        if (beat === 0) return { pos: v(0, 2, 11 - Math.min(t, 6) * 0.3), se: v(0, 8, -12) };
        if (beat === 1) return { pos: v(-1, 1.8, 6), se: v(3.2, 11, -2) };
        if (beat === 2) return { pos: v(-2.6, 2.4, 6), se: v(3.6, 5, -3) };
        return { pos: v(28, 5, 30), se: v(6, 7, 4) };
    }
    if (modus === 'romansk') {
        if (beat === 0) return { pos: v(22, 8, 24), se: v(0, 3, 0) };
        if (beat === 1) return { pos: v(3, 4.5, 22), se: v(0, 3, 9) };
        return { pos: v(18, 15, 18), se: v(0, 6, 0) };
    }
    if (modus === 'strebe') {
        if (beat === 0) return { pos: v(10, 15, 30), se: v(0, 12, 4) };
        if (beat === 1) return { pos: v(24, 9, 28), se: v(3, 7, 0) };
        if (beat === 2) return { pos: v(20, 12, 26), se: v(4, 10, 2) };
        return { pos: v(16, 8, 24), se: v(6, 7, 8) };
    }
    if (beat === 0) return { pos: v(22, 7, 22), se: v(0, 8, 0) };
    if (beat === 1) return { pos: v(-20, 7, 12), se: v(0, 8, 0) };
    return { pos: v(18, 3, 38), se: v(0, 15, 8) };
}

/* ------------------------------------------------------------------ geometri */

/** Spissbue-form: rett nedre del, to buer som møtes i en spiss. Sentrert i x, fra y0 til y1. */
function spissbue(form: THREE.Shape | THREE.Path, b: number, y0: number, y1: number) {
    const h = b * 0.95;
    form.moveTo(-b / 2, y0);
    form.lineTo(b / 2, y0);
    form.lineTo(b / 2, y1 - h);
    form.quadraticCurveTo(b / 2, y1 - h * 0.25, 0, y1);
    form.quadraticCurveTo(-b / 2, y1 - h * 0.25, -b / 2, y1 - h);
    form.lineTo(-b / 2, y0);
}

/** Rundbue-form for de små romanske vinduene. */
function rundbue(form: THREE.Shape | THREE.Path, b: number, y0: number, y1: number) {
    form.moveTo(-b / 2, y0);
    form.lineTo(b / 2, y0);
    form.lineTo(b / 2, y1 - b / 2);
    form.absarc(0, y1 - b / 2, b / 2, 0, Math.PI, false);
    form.lineTo(-b / 2, y0);
}

/** Ett veggfelt (4 m bredt) med eller uten vindushull, ekstrudert til veggtykkelsen. */
function veggfelt(h: number, tykk: number, hull: 'ingen' | 'spiss' | 'rund') {
    const s = new THREE.Shape();
    s.moveTo(-2, 0);
    s.lineTo(2, 0);
    s.lineTo(2, h);
    s.lineTo(-2, h);
    s.lineTo(-2, 0);
    if (hull !== 'ingen') {
        const p = new THREE.Path();
        if (hull === 'spiss') spissbue(p, 3, 2.4, h - 1.4);
        else rundbue(p, 0.9, 3.4, 5.2);
        s.holes.push(p);
    }
    return new THREE.ExtrudeGeometry(s, { depth: tykk, bevelEnabled: false });
}

/** Glassmaleri: et rutenett av farget glass med mørke blyrammer. */
function glassTekstur() {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 288;
    const g = c.getContext('2d')!;
    const farger = [
        '#b91c1c',
        '#1d4ed8',
        '#eab308',
        '#1e40af',
        '#dc2626',
        '#15803d',
        '#7e22ce',
        '#f59e0b',
    ];
    const rute = 24;
    for (let y = 0; y < c.height / rute; y++) {
        for (let x = 0; x < c.width / rute; x++) {
            g.fillStyle = farger[(x * 3 + y * 5 + ((x * y) % 3)) % farger.length];
            g.fillRect(x * rute, y * rute, rute, rute);
        }
    }
    g.strokeStyle = '#1f1a17';
    g.lineWidth = 3;
    for (let x = 0; x <= c.width; x += rute) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, c.height);
        g.stroke();
    }
    for (let y = 0; y <= c.height; y += rute) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(c.width, y);
        g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    // ShapeGeometry gir UV i meter: ett rutenett per 3 x 9 meter.
    t.repeat.set(1 / 3, 1 / 9);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

/* ------------------------------------------------------------------ deler */

/** Gruppe som vokser opp fra bakken (skala y), eller ut fra et punkt (skala x). */
function Vokser({
    synlig,
    playing,
    akse = 'y',
    position,
    children,
}: {
    synlig: boolean;
    playing: boolean;
    akse?: 'x' | 'y';
    position?: [number, number, number];
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, raw) => {
        const g = ref.current;
        if (!g) return;
        const mal = synlig ? 1 : 0.001;
        const dt = playing ? Math.min(raw, 0.05) : 0;
        const naa = akse === 'y' ? g.scale.y : g.scale.x;
        const ny = forste.current ? mal : damp(naa, mal, 2.2, dt);
        forste.current = false;
        if (akse === 'y') g.scale.y = ny;
        else g.scale.x = ny;
        g.visible = ny > 0.01;
    });
    return (
        <group ref={ref} position={position}>
            {children}
        </group>
    );
}

function Merke({
    pos,
    tekst,
    farge = '#0f172a',
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[10, 0]}>
            <div
                className="px-4 py-2 rounded-xl shadow-xl text-2xl font-black text-white whitespace-nowrap"
                style={{ background: farge }}
            >
                {tekst}
            </div>
        </Html>
    );
}

/** Skipets vegger: seks felt per side, med vinduer eller uten. */
function Vegger({
    h,
    tykk,
    hull,
    farge,
    glass,
    glassMørkt,
}: {
    h: number;
    tykk: number;
    hull: 'ingen' | 'spiss' | 'rund';
    farge: string;
    glass: THREE.Texture | null;
    glassMørkt?: boolean;
}) {
    const geo = useMemo(() => veggfelt(h, tykk, hull), [h, tykk, hull]);
    const glassGeo = useMemo(() => {
        if (hull === 'ingen') return null;
        const s = new THREE.Shape();
        if (hull === 'spiss') spissbue(s, 3, 2.4, h - 1.4);
        else rundbue(s, 0.9, 3.4, 5.2);
        return new THREE.ShapeGeometry(s, 12);
    }, [h, hull]);
    return (
        <>
            {[1, -1].map((side) =>
                FAG_Z.map((z) => (
                    <group key={`${side}${z}`}>
                        <mesh
                            geometry={geo}
                            position={[side * VEGG_X - tykk / 2, 0, z]}
                            rotation={[0, Math.PI / 2, 0]}
                        >
                            <meshStandardMaterial color={farge} roughness={0.9} />
                        </mesh>
                        {glassGeo && (
                            <mesh
                                geometry={glassGeo}
                                position={[side * VEGG_X, 0, z]}
                                rotation={[0, Math.PI / 2, 0]}
                            >
                                {glass && !glassMørkt ? (
                                    <meshBasicMaterial map={glass} side={THREE.DoubleSide} />
                                ) : (
                                    <meshBasicMaterial color="#2f2b38" side={THREE.DoubleSide} />
                                )}
                            </mesh>
                        )}
                    </group>
                ))
            )}
        </>
    );
}

/** Saltak over skipet. */
function Tak({ h, mone, farge }: { h: number; mone: number; farge: string }) {
    const bredde = VEGG_X + 0.7;
    const lengde = Math.hypot(bredde, mone);
    const vinkel = Math.atan2(mone, bredde);
    return (
        <>
            {[1, -1].map((side) => (
                <mesh
                    key={side}
                    position={[(side * bredde) / 2, h + mone / 2, 0]}
                    rotation={[0, 0, -side * vinkel]}
                >
                    <boxGeometry args={[lengde, 0.35, 25]} />
                    <meshStandardMaterial color={farge} roughness={0.8} />
                </mesh>
            ))}
        </>
    );
}

/** Endeveggen bak (øst), med et rundt glassvindu i de gotiske modusene. */
function Endevegg({
    h,
    mone,
    farge,
    glass,
}: {
    h: number;
    mone: number;
    farge: string;
    glass: THREE.Texture | null;
}) {
    const geo = useMemo(() => {
        const s = new THREE.Shape();
        s.moveTo(-VEGG_X - 0.3, 0);
        s.lineTo(VEGG_X + 0.3, 0);
        s.lineTo(VEGG_X + 0.3, h);
        s.lineTo(0, h + mone);
        s.lineTo(-VEGG_X - 0.3, h);
        s.lineTo(-VEGG_X - 0.3, 0);
        return new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false });
    }, [h, mone]);
    return (
        <group position={[0, 0, -12.6]}>
            <mesh geometry={geo}>
                <meshStandardMaterial color={farge} roughness={0.9} />
            </mesh>
            {glass && (
                <mesh position={[0, h * 0.62, 0.65]}>
                    <circleGeometry args={[2.4, 32]} />
                    <meshBasicMaterial map={glass} />
                </mesh>
            )}
        </group>
    );
}

/** Søylene inne i skipet og ribbene i taket. */
function Innsiden({ h }: { h: number }) {
    const ribbe = Math.hypot(6.4, 4);
    const vinkel = Math.atan2(4, 6.4);
    return (
        <>
            {[3.2, -3.2].map((x) =>
                GRENSE_Z.map((z) => (
                    <mesh key={`${x}${z}`} position={[x, h / 2, z]}>
                        <cylinderGeometry args={[0.38, 0.45, h, 16]} />
                        <meshStandardMaterial color="#d6ccb8" roughness={0.85} />
                    </mesh>
                ))
            )}
            {FAG_Z.map((z) =>
                [1, -1].map((s) => (
                    <mesh
                        key={`${z}${s}`}
                        position={[0, h - 0.15, z]}
                        rotation={[0, s * vinkel, 0]}
                    >
                        <boxGeometry args={[ribbe, 0.3, 0.3]} />
                        <meshStandardMaterial color="#8a7d6a" />
                    </mesh>
                ))
            )}
            {GRENSE_Z.map((z) => (
                <mesh key={z} position={[0, h - 0.15, z]}>
                    <boxGeometry args={[6.4, 0.3, 0.3]} />
                    <meshStandardMaterial color="#8a7d6a" />
                </mesh>
            ))}
            {/* Taket inni, i halvmørke */}
            <mesh position={[0, h + 0.1, 0]}>
                <boxGeometry args={[8.4, 0.2, 25]} />
                <meshStandardMaterial color="#7a7062" />
            </mesh>
        </>
    );
}

const STRALE_FARGER = ['#ef4444', '#3b82f6', '#facc15', '#ef4444', '#3b82f6', '#facc15'];

/** Fargede lysstriper fra vinduene på høyre side ned mot gulvet. */
function Lysstriper({ synlig, playing }: { synlig: boolean; playing: boolean }) {
    const fra = new THREE.Vector3();
    const til = new THREE.Vector3();
    return (
        <Vokser synlig={synlig} playing={playing}>
            {FAG_Z.map((z, i) => {
                fra.set(VEGG_X, 8, z);
                til.set(0.2, 0, z - 1.2);
                const lengde = fra.distanceTo(til);
                const midt = fra.clone().add(til).multiplyScalar(0.5);
                const vinkel = Math.atan2(fra.y - til.y, fra.x - til.x);
                return (
                    <mesh key={z} position={[midt.x, midt.y, midt.z]} rotation={[0, 0, vinkel]}>
                        <boxGeometry args={[lengde, 0.25, 2.4]} />
                        <meshBasicMaterial
                            color={STRALE_FARGER[i]}
                            transparent
                            opacity={0.22}
                            depthWrite={false}
                            blending={THREE.AdditiveBlending}
                        />
                    </mesh>
                );
            })}
        </Vokser>
    );
}

/** Strebepilarene og strebebuene. */
function Strebesystem({
    pilarer,
    buer,
    playing,
}: {
    pilarer: boolean;
    buer: boolean;
    playing: boolean;
}) {
    const topp = Math.hypot(3.2, 3.5);
    const toppVinkel = Math.atan2(3.5, 3.2);
    return (
        <>
            <Vokser synlig={pilarer} playing={playing}>
                {[1, -1].map((s) =>
                    GRENSE_Z.map((z) => (
                        <group key={`${s}${z}`}>
                            <mesh position={[s * 7.5, 4.75, z]}>
                                <boxGeometry args={[1.3, 9.5, 1.1]} />
                                <meshStandardMaterial color="#b9ad98" roughness={0.9} />
                            </mesh>
                            <mesh position={[s * 7.5, 10.5, z]}>
                                <coneGeometry args={[0.55, 2, 4]} />
                                <meshStandardMaterial color="#a89c86" />
                            </mesh>
                        </group>
                    ))
                )}
            </Vokser>
            {[1, -1].map((s) => (
                <Vokser
                    key={s}
                    synlig={buer}
                    playing={playing}
                    akse="x"
                    position={[s * 4.2, 12.8, 0]}
                >
                    {GRENSE_Z.map((z) => (
                        <group key={z} position={[0, 0, z]}>
                            <mesh
                                position={[s * 4.775, 1.475, 0]}
                                rotation={[0, 0, s > 0 ? 3.442 : -1.271]}
                            >
                                <torusGeometry args={[5, 0.3, 8, 16, 0.97]} />
                                <meshStandardMaterial color="#c4b8a2" roughness={0.9} />
                            </mesh>
                            <mesh position={[s * 1.7, -1.35, 0]} rotation={[0, 0, -s * toppVinkel]}>
                                <boxGeometry args={[topp, 0.45, 0.6]} />
                                <meshStandardMaterial color="#c4b8a2" roughness={0.9} />
                            </mesh>
                        </group>
                    ))}
                </Vokser>
            ))}
        </>
    );
}

/** Røde presspunkter øverst på muren, med små piler utover. */
function Presspunkter() {
    return (
        <>
            {[1, -1].map((s) =>
                GRENSE_Z.map((z) => (
                    <group key={`${s}${z}`}>
                        <mesh position={[s * 4.3, 12.8, z]}>
                            <sphereGeometry args={[0.42, 16, 12]} />
                            <meshStandardMaterial
                                color="#dc2626"
                                emissive="#991b1b"
                                emissiveIntensity={0.6}
                            />
                        </mesh>
                        <mesh position={[s * 5.3, 12.8, z]} rotation={[0, 0, -s * (Math.PI / 2)]}>
                            <coneGeometry args={[0.35, 0.9, 12]} />
                            <meshStandardMaterial color="#dc2626" />
                        </mesh>
                    </group>
                ))
            )}
        </>
    );
}

/** Veien presset tar: langs strebebuen og ned gjennom pilaren (fremste fag på høyre side). */
const PRESSVEI: [number, number, number][] = (() => {
    const z = 8;
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 12; i++) {
        const a = 3.442 + (i / 12) * 0.97;
        pts.push([8.975 + 5 * Math.cos(a), 14.275 + 5 * Math.sin(a), z]);
    }
    pts.push([7.5, 0.1, z]);
    return pts;
})();

function Pressflyt({ beatTid }: { beatTid: { current: number } }) {
    const kule = useRef<THREE.Mesh>(null);
    useFrame(() => {
        const m = kule.current;
        if (!m) return;
        const p = THREE.MathUtils.clamp((beatTid.current - 0.6) / 2.6, 0, 1);
        // Første del (buen) er 13 punkter, siste strekning er pilaren.
        const n = PRESSVEI.length - 1;
        const f = p * n;
        const i = Math.min(Math.floor(f), n - 1);
        const k = f - i;
        const a = PRESSVEI[i];
        const b = PRESSVEI[i + 1];
        m.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + 0.8);
    });
    return (
        <>
            <Line
                points={PRESSVEI.map(([x, y, z]) => [x, y, z + 0.75] as [number, number, number])}
                color="#f97316"
                lineWidth={6}
            />
            <mesh ref={kule}>
                <sphereGeometry args={[0.5, 16, 12]} />
                <meshStandardMaterial color="#f97316" emissive="#c2410c" emissiveIntensity={0.7} />
            </mesh>
            <mesh position={[7.5, 0.05, 8]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[1.6, 32]} />
                <meshBasicMaterial color="#f97316" transparent opacity={0.45} />
            </mesh>
        </>
    );
}

/** Tårnene foran (vest) og fasaden mellom dem. */
function Tarn({
    synlig,
    playing,
    glass,
}: {
    synlig: boolean;
    playing: boolean;
    glass: THREE.Texture | null;
}) {
    return (
        <Vokser synlig={synlig} playing={playing}>
            {[1, -1].map((s) => (
                <group key={s}>
                    <mesh position={[s * 5.2, 13, 14]}>
                        <boxGeometry args={[3.6, 26, 3.6]} />
                        <meshStandardMaterial color="#d8cfbd" roughness={0.9} />
                    </mesh>
                    <mesh position={[s * 5.2, 30, 14]} rotation={[0, Math.PI / 4, 0]}>
                        <coneGeometry args={[2.6, 8, 4]} />
                        <meshStandardMaterial color="#6b7280" />
                    </mesh>
                </group>
            ))}
            <mesh position={[0, 10, 13.2]}>
                <boxGeometry args={[7, 20, 1]} />
                <meshStandardMaterial color="#d8cfbd" roughness={0.9} />
            </mesh>
            {glass && (
                <mesh position={[0, 13, 13.75]}>
                    <circleGeometry args={[2.5, 32]} />
                    <meshBasicMaterial map={glass} />
                </mesh>
            )}
        </Vokser>
    );
}

/** Et lavt, mørkt hus ved siden av katedralen. */
function Hus() {
    return (
        <group position={[11, 0, 10]} scale={1.4}>
            <mesh position={[0, 1.1, 0]}>
                <boxGeometry args={[4, 2.2, 3]} />
                <meshStandardMaterial color="#6b4f3a" />
            </mesh>
            <mesh position={[0, 3.1, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[3.1, 1.8, 4]} />
                <meshStandardMaterial color="#3f3326" />
            </mesh>
        </group>
    );
}

/* ------------------------------------------------------------------ scenen */

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const beatTid = useKamera((b, t) => kameraFor(modus, b, t), beat, playing);
    const glass = useMemo(() => glassTekstur(), []);

    const inne = modus === 'inne';
    const romansk = modus === 'romansk';
    const ute = !inne || beat >= 3;
    const h = romansk ? 7 : 14;
    const mone = romansk ? 3 : 5;
    const hull: 'ingen' | 'spiss' | 'rund' = romansk
        ? 'rund'
        : inne || (modus === 'glass' && beat >= 1)
          ? 'spiss'
          : 'rund';
    const takFarge = romansk ? (beat >= 2 ? '#8f8a82' : '#8b5a2b') : '#64748b';

    return (
        <>
            {inne && beat < 3 ? (
                <>
                    <color attach="background" args={['#a39a8c']} />
                    <fog attach="fog" args={['#a39a8c', 22, 70]} />
                </>
            ) : (
                <>
                    <color attach="background" args={['#cfe0ee']} />
                    <fog attach="fog" args={['#cfe0ee', 70, 170]} />
                </>
            )}
            <hemisphereLight args={['#fff7e6', '#8a7f70', 1.5]} />
            <directionalLight position={[20, 30, 15]} intensity={1.2} />

            {/* Bakken, og steingulvet inni */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color={ute ? '#9fae86' : '#d2c2a6'} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                <planeGeometry args={[8, 24]} />
                <meshStandardMaterial color="#d2c2a6" />
            </mesh>

            <Vegger
                h={h}
                tykk={romansk ? 1.4 : 0.35}
                hull={hull}
                farge={romansk ? '#c9b79a' : '#d8cfbd'}
                glass={glass}
                glassMørkt={hull === 'rund'}
            />
            <Endevegg
                h={h}
                mone={mone}
                farge={romansk ? '#c9b79a' : '#d8cfbd'}
                glass={romansk ? null : glass}
            />
            {(ute || romansk) && <Tak h={h} mone={mone} farge={takFarge} />}
            {inne && <Innsiden h={h} />}
            {inne && <Lysstriper synlig={beat === 2} playing={playing} />}
            {inne && beat >= 3 && <Hus />}

            {(modus === 'strebe' || modus === 'glass') && (
                <Strebesystem
                    pilarer={modus === 'glass' || beat >= 1}
                    buer={modus === 'glass' || beat >= 2}
                    playing={playing}
                />
            )}
            {modus === 'strebe' && <Presspunkter />}
            {modus === 'strebe' && beat >= 3 && <Pressflyt beatTid={beatTid} />}
            {modus === 'glass' && <Tarn synlig={beat >= 2} playing={playing} glass={glass} />}

            {/* Merkelapper */}
            {romansk && beat === 1 && (
                <Merke pos={[4, 1.2, 12.4]} tekst="Tykk mur" farge="#78350f" />
            )}
            {romansk && beat === 2 && (
                <Merke pos={[0, 12.5, 2]} tekst="Stein brenner ikke" farge="#475569" />
            )}
            {modus === 'strebe' && beat === 0 && (
                <Merke pos={[7.8, 11.4, 12]} tekst="Hvelvet presser utover her" farge="#b91c1c" />
            )}
            {modus === 'strebe' && beat === 1 && <Merke pos={[7.5, 4, 12.8]} tekst="Strebepilar" />}
            {modus === 'strebe' && beat === 2 && <Merke pos={[9.4, 13.6, 12]} tekst="Strebebue" />}
            {modus === 'strebe' && beat === 3 && (
                <Merke pos={[10.5, 2.2, 8]} tekst="Ned i bakken" farge="#c2410c" />
            )}
            {inne && beat >= 3 && (
                <Merke pos={[11, 8.2, 10]} tekst="Et vanlig hus" farge="#3f3326" />
            )}
        </>
    );
}

export function KatedralKirke({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'inne';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const linjer = OVERSKRIFT[modus];
    return (
        <div className="absolute inset-0">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 50, position: [20, 8, 30] }}
            >
                <Scene key={modus} modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={linjer[Math.min(beat, linjer.length - 1)]} />
        </div>
    );
}
