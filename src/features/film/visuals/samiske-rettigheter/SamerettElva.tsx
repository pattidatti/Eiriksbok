import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Gavel } from 'lucide-react';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';
import { Himmel, Skyer } from '../../stil/Natur';
import { slaSammen, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera } from '../../stil/kamera';
import {
    damp,
    flytt,
    fro,
    glatt,
    gravemaskin,
    kul,
    lagTerreng,
    person,
    rein,
    tre,
    v,
} from './felles3d';
import { Kort } from './Kort';

/**
 * Alta-Kautokeino-vassdraget i 3D: et elvegjel, en vidde og en dam.
 * - plan: elva som den var, og planen i rødt (dam, vei, oppdemmet vann)
 * - aksjon: demonstrantene foran gravemaskinen, og vinteraksjonene
 * - dam: rettssakene, og så dammen og vannet som stiger bak den
 */

type Modus = 'plan' | 'aksjon' | 'dam';

const DAM_Z = -10;
const VANN_OPPE = 6.6;
const elvX = (z: number) => Math.sin(z * 0.055) * 5 * glatt(6, 30, Math.abs(z - DAM_Z));

function hoyde(x: number, z: number) {
    const d = Math.abs(x - elvX(z));
    const vegg = glatt(3.4, 14, d) * 9.6;
    const vidde = glatt(12, 30, d) * (kul(x, z) + 0.6);
    const fjell = glatt(44, 85, d) * (9 + kul(x * 0.6, z * 0.6) * 5);
    const bak = glatt(-52, -95, z) * glatt(8, 26, d) * 9;
    return -1.2 + vegg + vidde + fjell + bak + kul(x * 2, z * 2) * 0.35 * glatt(3, 9, d);
}

function sommer(_x: number, y: number, _z: number, flat: number) {
    if (flat < 0.72) return '#8a7f74';
    if (y < 0.5) return '#a79c86';
    if (y > 15) return '#a9ad9c';
    return flat < 0.86 ? '#7f8a5b' : '#839a5a';
}
function vinter(_x: number, _y: number, _z: number, flat: number) {
    if (flat < 0.68) return '#808a96';
    return flat < 0.86 ? '#cfdbe6' : '#eef4f9';
}

function kameraFor(modus: Modus, beat: number, t: number) {
    const s = Math.min(t, 9);
    if (modus === 'plan') {
        if (beat === 0) return { pos: v(12 - s * 0.5, 21, 50), se: v(0, 2, -8) };
        if (beat === 1) return { pos: v(4, 17, 30), se: v(0, 3, -10) };
        if (beat === 2) return { pos: v(-15, 28, 39), se: v(0, 4, -6) };
        return { pos: v(-9 - s * 0.15, 13, 31), se: v(-21, 9.6, 15) };
    }
    if (modus === 'aksjon') {
        if (beat === 0) return { pos: v(28.5 - s * 0.2, 13.5, 33), se: v(21, 10, 14) };
        if (beat === 1) return { pos: v(17, 11.8, 28.5), se: v(21, 10, 16) };
        if (beat === 2) return { pos: v(10, 19, 38), se: v(18, 8, 8) };
        return { pos: v(5, 23, 40), se: v(6, 7, -6) };
    }
    if (beat === 0) return { pos: v(8, 20, 40), se: v(0, 3, -10) };
    if (beat === 1) return { pos: v(-7, 17, 32), se: v(1, 4, -10) };
    return { pos: v(7 - s * 0.4, 22, 33), se: v(0, 3.5, -14) };
}

function Terreng({ sno }: { sno: boolean }) {
    const g = useMemo(
        () => lagTerreng(190, 170, 118, (x, z) => hoyde(x, z - 22), sno ? vinter : sommer),
        [sno]
    );
    const skog = useMemo(() => {
        const d: Del[] = [];
        for (let i = 0; i < 260 && d.length < 3 * 90; i++) {
            const x = (fro(i + 5) - 0.5) * 130;
            const z = 36 - fro(i + 900) * 110;
            const a = Math.abs(x - elvX(z));
            // Hold plass til reinflokken, veien og kameraet.
            if (a < 17 || (x < -10 && z > 0) || (x > 8 && x < 36 && z > -6)) continue;
            d.push(
                ...flytt(tre(sno), [x, hoyde(x, z) - 0.1, z], fro(i) * 6, 0.7 + fro(i + 40) * 0.5)
            );
        }
        return slaSammen(d);
    }, [sno]);
    return (
        <>
            <mesh geometry={g} position={[0, 0, -22]}>
                <meshLambertMaterial
                    key={sno ? 'v' : 's'}
                    vertexColors
                    emissive={sno ? '#7f98b5' : '#2a3018'}
                    emissiveIntensity={0.45}
                />
            </mesh>
            <mesh geometry={skog}>
                <meshLambertMaterial vertexColors />
            </mesh>
        </>
    );
}

/** Formen på dammen sett ovenfra: en bue som buler mot vannet. */
const R = 22;
const VINKEL = 0.74;
function useDam() {
    return useMemo(() => {
        const s = new THREE.Shape();
        const m = Math.PI / 2;
        s.absarc(0, 0, R, m - VINKEL, m + VINKEL, false);
        s.absarc(0, 0, R - 1.7, m + VINKEL, m - VINKEL, true);
        const g = new THREE.ExtrudeGeometry(s, {
            depth: 9.4,
            bevelEnabled: false,
            curveSegments: 28,
        });
        g.rotateX(-Math.PI / 2);
        g.translate(0, -1.4, DAM_Z + R);
        return g;
    }, []);
}

/** Vannflaten bak dammen. Følger buen, så det ikke blir en glipe. */
function useMagasin() {
    return useMemo(() => {
        const s = new THREE.Shape();
        const c = -(DAM_Z + R);
        s.moveTo(70, 5);
        for (let i = 0; i <= 20; i++) {
            const a = Math.PI / 2 - VINKEL + (i / 20) * VINKEL * 2;
            s.lineTo(Math.cos(a) * (R - 0.4), Math.sin(a) * (R - 0.4) + c);
        }
        s.lineTo(-70, 5);
        s.lineTo(-70, 110);
        s.lineTo(70, 110);
        const g = new THREE.ShapeGeometry(s);
        g.rotateX(-Math.PI / 2);
        return g;
    }, []);
}

function Dam({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const g = useDam();
    const kanter = useMemo(() => new THREE.EdgesGeometry(g, 30), [g]);
    const magasin = useMagasin();
    const vann = useRef<THREE.Mesh>(null);
    const forste = useRef(true);
    const bygd = modus === 'dam' && beat >= 2;
    const skisse =
        (modus === 'plan' && (beat === 1 || beat === 2)) || (modus === 'dam' && beat < 2);
    const skisseVann = modus === 'plan' && beat === 2;
    useFrame((_, raw) => {
        const m = vann.current;
        if (!m) return;
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (forste.current) {
            m.position.y = skisseVann ? VANN_OPPE : 0;
            forste.current = false;
        }
        m.position.y = damp(m.position.y, bygd || skisseVann ? VANN_OPPE : 0, 0.8, dt);
    });
    return (
        <>
            <mesh geometry={g} visible={bygd || skisse}>
                {bygd ? (
                    <meshLambertMaterial key="b" color="#d3d0c8" />
                ) : (
                    <meshBasicMaterial
                        key="s"
                        color="#dc2626"
                        transparent
                        opacity={0.3}
                        depthWrite={false}
                    />
                )}
            </mesh>
            {skisse && (
                <lineSegments geometry={kanter}>
                    <lineBasicMaterial color="#b91c1c" />
                </lineSegments>
            )}
            {(bygd || skisseVann) && (
                <mesh ref={vann} geometry={magasin}>
                    <meshLambertMaterial
                        color={skisseVann ? '#9adcf7' : '#3d86b8'}
                        emissive={skisseVann ? '#4aa3cc' : '#1d5a86'}
                        emissiveIntensity={0.45}
                        transparent
                        opacity={skisseVann ? 0.8 : 0.96}
                    />
                </mesh>
            )}
        </>
    );
}

/** Elva: en flate med små krusninger på tvers. Striper på langs så ut som veimerking. */
function Elv({ playing, sno }: { playing: boolean; sno: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const t = useRef(0);
    useFrame((_, dt) => {
        if (playing) t.current += Math.min(dt, 0.05);
        ref.current?.children.forEach((c, i) => {
            const z = -70 + ((t.current * 3.2 + i * 3.1) % 125);
            c.position.set(elvX(z) + (fro(i) - 0.5) * 6.4, 0.06, z);
        });
    });
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
                <planeGeometry args={[60, 170]} />
                <meshLambertMaterial
                    color={sno ? '#5f8fb0' : '#3f8abb'}
                    emissive="#1d5a86"
                    emissiveIntensity={0.45}
                />
            </mesh>
            <group ref={ref}>
                {Array.from({ length: 40 }, (_, i) => (
                    <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
                        <planeGeometry args={[0.6 + fro(i + 70) * 1.1, 0.13]} />
                        <meshBasicMaterial color="#cfe8f5" transparent opacity={0.45} />
                    </mesh>
                ))}
            </group>
        </>
    );
}

/** Sidebekker på vidda, for å vise hva et vassdrag er. Lagt oppå terrenget. */
const BEKKER: [number, number][][] = [
    [
        [40, -28],
        [31, -19],
        [23, -14],
        [15, -9],
        [8, -3],
        [2, 1],
    ],
    [
        [-44, -22],
        [-33, -14],
        [-24, -10],
        [-15, -5],
        [-8, 1],
        [-2, 4],
    ],
    [
        [38, 14],
        [29, 10],
        [20, 13],
        [12, 17],
        [4, 21],
    ],
];
function Bekker() {
    const g = useMemo(() => {
        const p: number[] = [];
        for (const pkt of BEKKER) {
            const kurve = new THREE.CatmullRomCurve3(pkt.map(([x, z]) => v(x, 0, z)));
            const n = 70;
            const kant = (i: number, s: number) => {
                const c = kurve.getPoint(i / n);
                const r = kurve.getTangent(i / n);
                const b = 0.5 + (i / n) * 0.5;
                const x = c.x - r.z * s * b;
                const z = c.z + r.x * s * b;
                return [x, Math.max(hoyde(x, z), hoyde(c.x, c.z)) + 0.3, z];
            };
            for (let i = 0; i < n; i++) {
                const [a, b, c, d] = [kant(i, -1), kant(i, 1), kant(i + 1, -1), kant(i + 1, 1)];
                p.push(...a, ...b, ...c, ...b, ...d, ...c);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        return geo;
    }, []);
    return (
        <mesh geometry={g}>
            <meshBasicMaterial color="#5aa6d6" side={THREE.DoubleSide} />
        </mesh>
    );
}

/** Anleggsveien langs kanten av gjelet. */
/** Nær dammen svinger veien inn mot damkanten. */
const veiX = (z: number) => 21 + Math.sin(z * 0.08) * 1.6 - 6 * (1 - glatt(-5, 9, z));
function Vei({
    fra,
    til,
    farge,
    skisse,
}: {
    fra: number;
    til: number;
    farge: string;
    skisse?: boolean;
}) {
    const g = useMemo(() => {
        const n = 46;
        const p: number[] = [];
        const punkt = (i: number, s: number) => {
            const z = fra + ((til - fra) * i) / n;
            const x = veiX(z) + s * 2;
            return [x, Math.max(hoyde(x, z), hoyde(veiX(z), z)) + 0.32, z];
        };
        for (let i = 0; i < n; i++) {
            const [a, b, c, d] = [punkt(i, -1), punkt(i, 1), punkt(i + 1, -1), punkt(i + 1, 1)];
            p.push(...a, ...b, ...c, ...b, ...d, ...c);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        return geo;
    }, [fra, til]);
    return (
        <mesh geometry={g}>
            <meshBasicMaterial
                color={farge}
                side={THREE.DoubleSide}
                transparent
                opacity={skisse ? 0.7 : 1}
            />
        </mesh>
    );
}

function Flokk({ cx = -21, cz = 14 }: { cx?: number; cz?: number }) {
    const g = useSamlet(() =>
        Array.from({ length: 13 }, (_, i) => {
            const x = cx + (fro(i + 60) - 0.5) * 15;
            const z = cz + (fro(i + 160) - 0.5) * 15;
            return flytt(rein(i % 3 !== 0), [x, hoyde(x, z + 0) - 0.02, z], fro(i + 9) * 6, 0.95);
        }).flat()
    );
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors emissive="#5c4a3a" emissiveIntensity={0.35} />
        </mesh>
    );
}

const pa = (x: number, z: number, ekstra = 0.3): [number, number, number] => [
    x,
    hoyde(x, z) + ekstra,
    z,
];

function Aksjon() {
    const maskin = useSamlet(() => flytt(gravemaskin(), pa(20.6, 9.5), 0, 0.95));
    const sittende = useSamlet(() => {
        const lue = ['#b3261e', '#d8a531', '#23407c', '#6b7a5a'];
        return [
            [18.4, 16],
            [19.7, 16.3],
            [21, 16.1],
            [22.3, 16.4],
            [23.6, 16],
            [19, 17.8],
            [20.4, 18.1],
            [21.8, 17.9],
            [23.1, 18.1],
        ].flatMap(([x, z], i) =>
            flytt(
                person({
                    sitter: true,
                    kofte: i % 2 === 0,
                    farge: ['#4c5f52', '#6d5a3f', '#5a4a62', '#3f5f6d'][i % 4],
                    lue: lue[i % 4],
                }),
                pa(x, z, 0.36),
                Math.PI + (fro(i) - 0.5) * 0.7
            )
        );
    });
    return (
        <>
            <mesh geometry={maskin}>
                <meshLambertMaterial vertexColors />
            </mesh>
            <mesh geometry={sittende}>
                <meshLambertMaterial vertexColors />
            </mesh>
        </>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, (b, t) => kameraFor(modus, b, t));
    const sno = (modus === 'aksjon' && beat === 3) || (modus === 'dam' && beat === 0);
    return (
        <>
            <Himmel />
            <Skyer />
            <Terreng sno={sno} />
            <Elv playing={playing} sno={sno} />
            <Dam modus={modus} beat={beat} playing={playing} />
            {modus === 'plan' && beat === 0 && <Bekker />}
            {modus === 'plan' && <Flokk />}
            {/* Rein på begge sider av veien: den skjærer gjennom beitet. */}
            {modus === 'plan' && beat === 2 && <Flokk cx={27} cz={2} />}
            {modus === 'plan' && beat === 2 && <Vei fra={34} til={-5} farge="#dc2626" skisse />}
            {modus === 'aksjon' && (
                <Vei fra={40} til={-5} farge={beat < 3 ? '#a58c68' : '#c3ccd6'} />
            )}
            {/* Vinteren 1981: artikkelen sier ikke hvor aksjonene var, så vidda står tom. */}
            {modus === 'aksjon' && beat < 3 && <Aksjon />}
            {modus === 'dam' && beat >= 1 && <Vei fra={40} til={-5} farge="#a58c68" />}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    plan: [
        'Alta-Kautokeino-vassdraget',
        'Planen: en dam',
        'Motstanderne: reindrifta rammes',
        'Reindrift',
    ],
    aksjon: [
        'Sommeren 1979',
        'Sivil ulydighet',
        'Hvorfor gjøre det?',
        'Vinteren 1981: nye aksjoner',
    ],
    dam: ['Desember 1980', '1982', '1987: Alta-dammen åpner'],
};

export function SamerettElva({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'plan';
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
            <Info modus={modus} beat={beat} />
        </div>
    );
}

function Info({ modus, beat }: { modus: Modus; beat: number }) {
    const rod = '#c62828';
    if (modus === 'plan') {
        if (beat === 0)
            return (
                <Kort key="p0" side="hoyre" under="elva, sidebekkene og vannene">
                    Et vassdrag:
                </Kort>
            );
        if (beat === 1)
            return (
                <Kort key="p1" kant={rod} under="Slik kan en dam stenge elva">
                    Skisse
                </Kort>
            );
        if (beat === 2)
            return (
                <Kort key="p2" kant={rod} under="Lyseblått: oppdemmet vann">
                    Rødt: anleggsvei og dam
                </Kort>
            );
        if (beat === 3)
            return (
                <Kort key="p3" side="hoyre" under="en bærebjelke i samisk kultur her">
                    Å leve av å holde rein
                </Kort>
            );
        return null;
    }
    if (modus === 'aksjon') {
        if (beat === 0)
            return (
                <Kort key="a0" under="foran maskinene">
                    De setter seg i veien
                </Kort>
            );
        if (beat === 1)
            return (
                <Kort key="a1" side="hoyre" kant={rod} under="med vilje, åpent, og du tar straffen">
                    Du bryter en lov
                </Kort>
            );
        if (beat === 2)
            return (
                <Kort key="a2" kant={rod} under="at loven eller vedtaket er urettferdig">
                    For å vise
                </Kort>
            );
        return <Kalender key="a3" />;
    }
    if (beat <= 1)
        return beat === 0 ? (
            <Dom key="d0" rett="Herredsretten" />
        ) : (
            <Dom key="d1" rett="Høyesterett" />
        );
    return (
        <Kort key="d2" kant={rod} under="Elva er demmet opp">
            Kampen om elva er tapt
        </Kort>
    );
}

/** Avgjørelsen fra retten: et ark som får stempelet «lovlig». */
function Dom({ rett }: { rett: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute text-center shadow-2xl"
            style={{
                right: '5%',
                top: '27%',
                width: 290,
                height: 350,
                background: '#fffdf6',
                padding: '22px 18px',
            }}
        >
            <Gavel size={56} color="#7a4a22" className="mx-auto" />
            <div className="text-3xl font-black text-slate-900" style={{ marginTop: 8 }}>
                {rett}
            </div>
            <div className="text-2xl font-semibold text-slate-700">Utbyggingen er</div>
            <div style={{ height: 6, background: '#d8d1bf', margin: '16px 20px 0' }} />
            <div style={{ height: 6, background: '#d8d1bf', margin: '10px 50px 0 20px' }} />
            <motion.div
                initial={{ opacity: 0, scale: 1.5, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: -8 }}
                transition={{ delay: 1, duration: 0.3 }}
                className="text-4xl font-black"
                style={{
                    marginTop: 24,
                    color: '#1d4ed8',
                    border: '6px solid #1d4ed8',
                    borderRadius: 10,
                    padding: '6px 0',
                }}
            >
                LOVLIG
            </motion.div>
        </motion.div>
    );
}

/** Datoene for sultestreiken. Artikkelen sier ikke hvor den var, så den vises bare som datoer. */
function Kalender() {
    return (
        <div
            className="absolute flex items-center rounded-2xl shadow-2xl"
            style={{
                left: '4%',
                bottom: '6%',
                gap: 18,
                background: '#ffffff',
                padding: '16px 24px',
            }}
        >
            {['24. januar', '25. februar'].map((d, i) => (
                <motion.div
                    key={d}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.9 }}
                    className="text-center"
                    style={{
                        order: i * 2,
                        border: '4px solid #c62828',
                        borderRadius: 12,
                        width: 190,
                    }}
                >
                    <div style={{ height: 20, background: '#c62828' }} />
                    <div
                        className="text-3xl font-black text-slate-900"
                        style={{ padding: '14px 0' }}
                    >
                        {d}
                    </div>
                </motion.div>
            ))}
            <div className="text-3xl font-black text-slate-900" style={{ order: 1 }}>
                til
            </div>
            <div className="text-center" style={{ order: -1, marginRight: 10 }}>
                {/* En tom tallerken med kniv og gaffel. */}
                <svg width={150} height={84} viewBox="0 0 150 84" className="mx-auto">
                    <ellipse
                        cx={75}
                        cy={44}
                        rx={40}
                        ry={36}
                        fill="#eef2f6"
                        stroke="#64748b"
                        strokeWidth={4}
                    />
                    <ellipse
                        cx={75}
                        cy={44}
                        rx={25}
                        ry={22}
                        fill="#ffffff"
                        stroke="#b6c0cc"
                        strokeWidth={3}
                    />
                    <path
                        d="M 18 80 V 34 M 9 8 V 26 Q 9 36 18 36 Q 27 36 27 26 V 8 M 18 8 V 34 M 132 80 V 8 Q 118 22 122 46 H 132"
                        fill="none"
                        stroke="#475569"
                        strokeWidth={5}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="text-3xl font-black text-slate-900">Sultestreik</div>
            </div>
        </div>
    );
}
