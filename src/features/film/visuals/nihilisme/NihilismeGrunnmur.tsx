import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, fro, tekstTekstur, useKamera, v } from './tre';

/**
 * Moralen som en plate på søyler (samme bilde som VerdiGrunnlaget i artikkelen).
 * «soyler»: fire søyler (Gud, Naturen, Samfunnet, Fornuften) velter én for én, og platen
 * henger i løse lufta. «gud»: én stor søyle, Gud, sprekker og smuldrer, og menneskene står
 * igjen under platen. «bygg»: i ruinene reiser Nietzsche, Sartre og Camus nye søyler.
 */

type Modus = 'soyler' | 'gud' | 'bygg';

const PLATE_Y = 5.7;
const PASTAND = ['Det er galt å plage noen', 'bare for moro skyld'];

const GAMLE = [
    { navn: 'Gud', x: -5.1 },
    { navn: 'Naturen', x: -1.7 },
    { navn: 'Samfunnet', x: 1.7 },
    { navn: 'Fornuften', x: 5.1 },
];

const NYE = [
    { navn: 'Nietzsche', x: -4.4, farge: '#ea580c', fraBeat: 1 },
    { navn: 'Sartre', x: 0, farge: '#7c3aed', fraBeat: 2 },
    { navn: 'Camus', x: 4.4, farge: '#0284c7', fraBeat: 4 },
];

function useDt(playing: boolean) {
    return (raw: number) => (playing ? Math.min(raw, 0.05) : 0);
}

/** Platen med påstanden på forsiden. */
function Plate({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forste = useRef(true);
    const tekstur = useMemo(() => tekstTekstur(PASTAND, { b: 2048, h: 220, str: 92, bakgrunn: '#fef3c7', farge: '#451a03' }), []);
    const dtAv = useDt(playing);
    useFrame((_, raw) => {
        const g = ref.current;
        if (!g) return;
        const dt = dtAv(raw);
        tid.current += dt;
        let y = PLATE_Y;
        let tilt = 0;
        let svev = false;
        if (modus === 'soyler' && beat >= 5) svev = true;
        if (modus === 'gud' && beat >= 2) svev = true;
        if (modus === 'bygg') {
            if (beat < 5) {
                y = 5.2;
                tilt = 0.08;
                svev = true;
            }
        }
        if (svev) y += 0.5 + Math.sin(Math.min(tid.current, 1.6) * 1.2) * 0.12;
        if (forste.current) {
            g.position.y = y;
            g.rotation.z = tilt;
            forste.current = false;
        }
        g.position.y = damp(g.position.y, y, 2.2, dt);
        g.rotation.z = damp(g.rotation.z, tilt, 2.2, dt);
    });
    return (
        <group ref={ref}>
            <mesh>
                <boxGeometry args={[13, 1.4, 4.2]} />
                <meshStandardMaterial color="#f59e0b" flatShading />
            </mesh>
            <mesh position={[0, 0, 2.11]}>
                <planeGeometry args={[12.2, 1.31]} />
                <meshBasicMaterial map={tekstur} toneMapped={false} />
            </mesh>
        </group>
    );
}

/** En søyle med navnet skrevet loddrett på forsiden. Velter bakover når `falt`. */
function Soyle({
    x,
    z = 0,
    navn,
    farge = '#e7e5e4',
    tekstFarge = '#1c1917',
    falt,
    reist = 1,
    playing,
    hoyde = 5,
    bredde = 1.5,
    ruin = false,
    sideTilt = 0,
}: {
    x: number;
    z?: number;
    navn: string;
    farge?: string;
    tekstFarge?: string;
    falt: boolean;
    reist?: number;
    playing: boolean;
    hoyde?: number;
    bredde?: number;
    ruin?: boolean;
    sideTilt?: number;
}) {
    const ref = useRef<THREE.Group>(null);
    const forste = useRef(true);
    const tekstur = useMemo(
        () => tekstTekstur([navn], { b: 256, h: 1024, str: 120, bakgrunn: farge, farge: tekstFarge, loddrett: true }),
        [navn, farge, tekstFarge]
    );
    const dtAv = useDt(playing);
    useFrame((_, raw) => {
        const g = ref.current;
        if (!g) return;
        const dt = dtAv(raw);
        const rx = falt ? -Math.PI / 2 + 0.02 : 0;
        const rz = falt ? sideTilt : 0;
        if (forste.current || ruin) {
            g.rotation.x = rx;
            g.rotation.z = rz;
            g.scale.y = Math.max(reist, 0.001);
            g.visible = g.scale.y > 0.03;
            forste.current = false;
            return;
        }
        g.rotation.x = damp(g.rotation.x, rx, 2.6, dt);
        g.rotation.z = damp(g.rotation.z, rz, 2.6, dt);
        g.scale.y = Math.max(damp(g.scale.y, reist, 2.4, dt), 0.001);
        g.visible = g.scale.y > 0.03;
    });
    const blokker = 5;
    const bh = hoyde / blokker;
    return (
        <group ref={ref} position={[x, 0, z]}>
            {Array.from({ length: blokker }).map((_, i) => (
                <mesh key={i} position={[0, bh * i + bh / 2, 0]}>
                    <boxGeometry args={[bredde, bh * 0.94, bredde]} />
                    <meshStandardMaterial color={ruin ? '#a8a29e' : farge} flatShading />
                </mesh>
            ))}
            <mesh position={[0, hoyde * 0.5, bredde / 2 + 0.01]}>
                <planeGeometry args={[bredde * 0.8, hoyde * 0.86]} />
                <meshBasicMaterial map={tekstur} toneMapped={false} transparent opacity={ruin ? 0.5 : 1} />
            </mesh>
        </group>
    );
}

/** Gud-søylen: fem store biter som sprekker og faller ned rundt foten. */
function GudSoyle({ beat, playing }: { beat: number; playing: boolean }) {
    const refs = useRef<(THREE.Mesh | null)[]>([]);
    const forste = useRef(true);
    const tekstur = useMemo(
        () => tekstTekstur(['Gud'], { b: 512, h: 256, str: 150, bakgrunn: '#fde68a', farge: '#713f12' }),
        []
    );
    const mal = useMemo(
        () =>
            Array.from({ length: 5 }, (_, i) => ({
                hel: new THREE.Vector3(0, i + 0.5, 0),
                falt: new THREE.Vector3(
                    (fro(i + 3) - 0.5) * 7,
                    0.45,
                    1.2 + (fro(i + 9) - 0.2) * 3
                ),
                rot: (fro(i + 17) - 0.5) * 1.6,
            })),
        []
    );
    const dtAv = useDt(playing);
    useFrame((_, raw) => {
        const dt = dtAv(raw);
        const smuldret = beat >= 2;
        refs.current.forEach((m, i) => {
            if (!m) return;
            const t = smuldret ? mal[i].falt : mal[i].hel;
            const r = smuldret ? mal[i].rot : 0;
            if (forste.current) {
                m.position.copy(t);
                m.rotation.set(0, r, smuldret ? 0.3 : 0);
                return;
            }
            m.position.lerp(t, 1 - Math.exp(-2.4 * dt));
            m.rotation.y = damp(m.rotation.y, r, 2.4, dt);
            m.rotation.z = damp(m.rotation.z, smuldret ? 0.3 : 0, 2.4, dt);
        });
        forste.current = false;
    });
    const sprukket = beat >= 1;
    return (
        <group>
            {mal.map((_, i) => (
                <mesh
                    key={i}
                    ref={(m) => {
                        refs.current[i] = m;
                    }}
                >
                    <boxGeometry args={[2.4, 0.94, 2.4]} />
                    <meshStandardMaterial
                        color={sprukket ? '#a8a29e' : '#fde68a'}
                        emissive={sprukket ? '#000000' : '#b45309'}
                        emissiveIntensity={0.35}
                        flatShading
                    />
                </mesh>
            ))}
            {beat === 0 && (
                <mesh position={[0, 2.5, 1.22]}>
                    <planeGeometry args={[2, 1]} />
                    <meshBasicMaterial map={tekstur} toneMapped={false} />
                </mesh>
            )}
            {beat === 1 &&
                [0.8, 2.1, 3.3].map((y, i) => (
                    <mesh key={i} position={[(i - 1) * 0.4, y, 1.22]} rotation={[0, 0, 0.6 - i * 0.5]}>
                        <planeGeometry args={[1.6, 0.08]} />
                        <meshBasicMaterial color="#1c1917" />
                    </mesh>
                ))}
        </group>
    );
}

/** Små mennesker i ring rundt foten. */
function Folk({ vis, radius = 4.2 }: { vis: boolean; radius?: number }) {
    if (!vis) return null;
    const farger = ['#c2410c', '#1d4ed8', '#15803d', '#7c3aed', '#be123c', '#0f766e', '#a16207'];
    return (
        <group>
            {farger.map((f, i) => {
                const a = Math.PI * 0.15 + (i / (farger.length - 1)) * Math.PI * 0.7;
                const x = Math.cos(a) * radius * 1.3;
                const z = Math.sin(a) * radius * 0.6 - 0.6;
                return (
                    <group key={i} position={[x, 0, z]}>
                        <mesh position={[0, 0.55, 0]}>
                            <cylinderGeometry args={[0.26, 0.34, 1.1, 16]} />
                            <meshStandardMaterial color={f} />
                        </mesh>
                        <mesh position={[0, 1.35, 0]}>
                            <sphereGeometry args={[0.26, 32, 24]} />
                            <meshStandardMaterial color="#e0b98a" />
                        </mesh>
                    </group>
                );
            })}
        </group>
    );
}

function kameraFor(modus: Modus, beat: number) {
    if (modus === 'soyler') {
        if (beat >= 5) return { pos: v(0, 2.2, 15.5), se: v(0, 4.6, 0) };
        const x = beat === 0 ? 0 : GAMLE[Math.min(beat, 4) - 1].x * 0.35;
        return { pos: v(x, 5.5, 16), se: v(x * 0.5, 3, 0) };
    }
    if (modus === 'gud') {
        return [
            { pos: v(0, 4, 14), se: v(0, 3.5, 0) },
            { pos: v(3, 4, 13.5), se: v(0, 3.9, 0) },
            { pos: v(0, 5, 17), se: v(0, 3.9, 0) },
            { pos: v(-4, 4.5, 17), se: v(0, 3.9, 0) },
            { pos: v(0, 2.6, 14), se: v(0, 4.2, 0) },
        ][Math.min(beat, 4)];
    }
    return [
        { pos: v(-9, 6.5, 12), se: v(0, 3, 0) },
        { pos: v(-7, 5, 13), se: v(-1.5, 3, 0) },
        { pos: v(-2, 5, 16), se: v(0, 3.6, 0) },
        { pos: v(0, 5, 16), se: v(0, 3.6, 0) },
        { pos: v(5, 5, 15.5), se: v(1.5, 3.6, 0) },
        { pos: v(7, 4, 13), se: v(0, 3.4, 0) },
    ][Math.min(beat, 5)];
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useKamera((b) => kameraFor(modus, b), beat, playing);
    const himmel = modus === 'gud' ? '#3f3d56' : modus === 'bygg' ? '#fde7c8' : '#cfe3f0';
    const bakke = modus === 'gud' ? '#57534e' : modus === 'bygg' ? '#d6c3a5' : '#cbd5c0';
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 22, 60]} />
            <ambientLight intensity={modus === 'gud' ? 0.9 : 1.1} />
            <hemisphereLight args={['#ffffff', bakke, 0.6]} />
            <directionalLight position={[6, 12, 8]} intensity={1.5} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                <circleGeometry args={[30, 48]} />
                <meshStandardMaterial color={bakke} />
            </mesh>

            <Plate modus={modus} beat={beat} playing={playing} />

            {modus === 'soyler' &&
                GAMLE.map((s, i) => (
                    <Soyle
                        key={s.navn}
                        x={s.x}
                        navn={s.navn}
                        falt={beat >= i + 1}
                        sideTilt={(i - 1.5) * 0.12}
                        playing={playing}
                    />
                ))}

            {modus === 'gud' && (
                <>
                    <GudSoyle beat={beat} playing={playing} />
                    <Folk vis={beat >= 2} />
                </>
            )}

            {modus === 'bygg' && (
                <>
                    {GAMLE.map((s, i) => (
                        <group key={s.navn} position={[0, 0, -4.5 - (i % 2) * 1.8]}>
                            <Soyle x={s.x * 1.2} navn={s.navn} falt ruin sideTilt={(i - 1.5) * 0.3} playing={playing} />
                        </group>
                    ))}
                    {NYE.map((s) => (
                        <Soyle
                            key={s.navn}
                            x={s.x}
                            z={0.3}
                            navn={s.navn}
                            farge={s.farge}
                            tekstFarge="#ffffff"
                            falt={false}
                            reist={beat >= s.fraBeat + (s.navn === 'Sartre' ? 1 : 0) ? 1 : beat >= s.fraBeat ? 0.6 : 0}
                            playing={playing}
                        />
                    ))}
                    <Folk vis={beat >= 5} radius={5} />
                </>
            )}
        </>
    );
}

const OVERSKRIFT: Record<Modus, string[]> = {
    soyler: ['Moralen på fire søyler', 'Søyle 1: Gud', 'Søyle 2: Naturen', 'Søyle 3: Samfunnet', 'Søyle 4: Fornuften', 'Ingen grunnmur'],
    gud: ['Nietzsche: «Gud er død»', 'Troen bærer ikke lenger', 'Nietzsche: godt og ondt er menneskelaget', 'En fare og en overgang', 'Hva gjør vi nå?'],
    bygg: ['Kan vi lage verdiene selv?', 'Nietzsche', 'Sartre', 'Sartre: dømt til å være fri', 'Camus: det absurde', 'Camus: opprør mot tomheten'],
};

const UNDERTEKST: Record<Modus, (string | null)[]> = {
    soyler: [
        'Hver søyle er en grunn til at noe er galt',
        'Nihilisten: uten Gud faller regelen fra Gud bort',
        'Nihilisten: naturen bare er. Løver dreper ungene sine',
        'Nihilisten: samfunn er uenige og skifter mening',
        'Nihilisten: fornuften kan ikke bevise at målet er rett',
        'For nihilisten: verdiene henger i løse lufta',
    ],
    gud: [
        'Gud som grunnmur for moralen',
        'Han mente ikke at en person hadde dødd',
        'Nietzsche: skillet er laget av mennesker gjennom historien',
        'Nietzsche: nihilismen er både en fare og en overgang',
        null,
    ],
    bygg: [
        'Ruinene av de gamle søylene',
        'Nietzsche: bygg dine egne verdier, si ja til livet',
        'Sartre: mennesket er fritt og må velge',
        'Sartre: fullt ansvar for hvordan vi lever',
        'Camus: vi vil ha klare svar, verden er ikke fornuftig',
        'Camus: måtehold, medmenneskelighet og solidaritet',
    ],
};

export function NihilismeGrunnmur({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'soyler';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const overskrift = OVERSKRIFT[modus][Math.min(beat, OVERSKRIFT[modus].length - 1)];
    const under = UNDERTEKST[modus][Math.min(beat, UNDERTEKST[modus].length - 1)];
    const mork = modus === 'gud';
    return (
        <div className="absolute inset-0">
            <Canvas key={modus} resize={{ offsetSize: true }} dpr={dpr} camera={{ fov: 42, position: [0, 5, 16] }}>
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-x-0 flex justify-center pointer-events-none" style={{ top: '4%' }}>
                <div
                    className="px-8 py-3 rounded-3xl font-extrabold"
                    style={{
                        fontFamily: 'Outfit, Inter, sans-serif',
                        fontSize: 34,
                        background: mork ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.92)',
                        color: mork ? '#f8fafc' : '#0f172a',
                    }}
                >
                    {overskrift}
                </div>
            </div>
            {under && (
                <div className="absolute inset-x-0 flex justify-center pointer-events-none" style={{ bottom: '5%' }}>
                    <div
                        className="px-6 py-3 rounded-2xl font-bold"
                        style={{
                            fontFamily: 'Outfit, Inter, sans-serif',
                            fontSize: 26,
                            background: 'rgba(15,23,42,0.86)',
                            color: '#ffffff',
                        }}
                    >
                        {under}
                    </div>
                </div>
            )}
            {modus === 'gud' && beat === 3 && (
                <div className="absolute inset-x-0 flex justify-between pointer-events-none" style={{ top: '42%', paddingLeft: '5%', paddingRight: '5%' }}>
                    <div className="px-6 py-3 rounded-2xl font-extrabold" style={{ fontFamily: 'Outfit, Inter, sans-serif', fontSize: 30, background: '#fee2e2', color: '#991b1b' }}>
                        En fare
                    </div>
                    <div className="px-6 py-3 rounded-2xl font-extrabold" style={{ fontFamily: 'Outfit, Inter, sans-serif', fontSize: 30, background: '#dcfce7', color: '#166534' }}>
                        En overgang
                    </div>
                </div>
            )}
            {modus === 'gud' && beat === 4 && (
                <div className="absolute inset-x-0 flex justify-center pointer-events-none" style={{ top: '38%' }}>
                    <div style={{ fontFamily: 'Outfit, Inter, sans-serif', fontSize: 110, fontWeight: 900, color: '#fde68a' }}>?</div>
                </div>
            )}
        </div>
    );
}
