import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Himmel, Kontaktskygge } from '../../stil/Natur';
import { Overskrift } from '../../stil/Plakat';
import { boks, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Kort, Merke } from './felles';
import { damp, fro, soldat, v } from './felles3d';

/**
 * Roger Fenton på Krim, 1855: kameraet på stativ, vogna med mørkerommet, og veien med
 * kanonkulene i de to utgavene. En soldat i bevegelse blir til en uklar stripe.
 */

const OVERSKRIFT = [
    'Fotografen Roger Fenton',
    'Dette viste bildene ikke',
    'Et tregt kamera',
    'Hvem sto bak?',
    'Den ene utgaven',
    'Den andre utgaven',
];

const veiX = (z: number) => Math.sin((z - 6) * 0.13) * 2.6;

function kameraFor(beat: number, t: number) {
    switch (beat) {
        case 0:
            return { pos: v(1.6 + rolig(t) * 0.12, 3.1, 19), se: v(-0.8, 1.5, 6) };
        case 1:
            return { pos: v(0.3, 2.4, 9), se: v(0, 0.9, -8) };
        case 2:
            return { pos: v(0.3, 2.3, 9), se: v(0.4, 1, -2) };
        case 3:
            return { pos: v(-3.2, 2.5, 16.5), se: v(-1.9, 1.6, 6) };
        case 4:
            return { pos: v(0.6, 3.9, 9), se: v(0, 0, -6) };
        default:
            return { pos: v(0.6, 3.6, 8), se: v(0, 0, -6) };
    }
}

function Dal() {
    const g = useSamlet(() => {
        const d: Del[] = [];
        const kuppel = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
        for (const [x, z, r, h, l, farge] of [
            [-21, -12, 15, 7, 26, '#a48f68'],
            [21, -14, 15, 6, 26, '#ab9770'],
            [-12, -46, 18, 9, 16, '#97855f'],
            [16, -50, 22, 10, 16, '#9f8c66'],
        ] as const)
            d.push({ g: kuppel, farge, p: [x, -0.4, z], s: [r, h, l] });
        for (let i = 0; i < 40; i++) {
            const side = i % 2 ? 1 : -1;
            const z = 6 - fro(i) * 34;
            d.push({
                g: new THREE.SphereGeometry(1, 12, 8),
                farge: i % 3 ? '#8a7a5b' : '#7d8a55',
                p: [veiX(z) + side * (5 + fro(i + 40) * 5), 0.05, z],
                s: [0.3 + fro(i + 80) * 0.5, 0.2, 0.3],
            });
        }
        return d;
    });
    const vei = useMemo(() => {
        const p: number[] = [];
        const ix: number[] = [];
        const N = 60;
        for (let i = 0; i <= N; i++) {
            const z = 22 - i * 1.2;
            const x = veiX(z);
            p.push(x - 1.9, 0.03, z, x + 1.9, 0.03, z);
            if (i < N) {
                const k = i * 2;
                ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        geo.setIndex(ix);
        geo.computeVertexNormals();
        return geo;
    }, []);
    return (
        <>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[220, 180]} />
                <meshLambertMaterial color="#a99470" />
            </mesh>
            <mesh geometry={vei}>
                <meshLambertMaterial color="#e0cda4" side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={g}>
                <meshLambertMaterial vertexColors />
            </mesh>
        </>
    );
}

const ANTALL = 110;

/** Kanonkulene. `paVeien` flytter noen av dem fra grøfta og ut i veien. */
function Kuler({ paVeien, playing }: { paVeien: boolean; playing: boolean }) {
    const ref = useRef<THREE.InstancedMesh>(null);
    const andel = useRef(paVeien ? 1 : 0);
    const steder = useMemo(
        () =>
            Array.from({ length: ANTALL }, (_, i) => {
                const z = 5.5 - fro(i) * 24;
                const grøft = veiX(z) - 2.4 - fro(i + 200) * 1.3;
                const flyttes = i % 2 === 0;
                return { z, fra: grøft, til: flyttes ? veiX(z) + (fro(i + 400) - 0.5) * 3.2 : grøft };
            }),
        []
    );
    const m = useMemo(() => new THREE.Matrix4(), []);
    const sett = (k: number) => {
        const mesh = ref.current;
        if (!mesh) return;
        steder.forEach((s, i) => mesh.setMatrixAt(i, m.makeTranslation(s.fra + (s.til - s.fra) * k, 0.17, s.z)));
        mesh.instanceMatrix.needsUpdate = true;
    };
    useEffect(() => sett(andel.current));
    useFrame((_, raw) => {
        if (!playing) return;
        andel.current = damp(andel.current, paVeien ? 1 : 0, 1.4, Math.min(raw, 0.05));
        sett(andel.current);
    });
    return (
        <instancedMesh ref={ref} args={[undefined, undefined, ANTALL]} frustumCulled={false}>
            <sphereGeometry args={[0.18, 18, 14]} />
            <meshLambertMaterial color="#27303d" />
        </instancedMesh>
    );
}

/** Kameraet på stativ, vogna med mørkerommet, og Fenton selv. */
function Utstyr({ medFenton }: { medFenton: boolean }) {
    const kamera = useSamlet(() => {
        const d: Del[] = [];
        d.push({ g: boks(0.62, 0.55, 0.5), farge: '#8a4f25', p: [1.6, 1.75, 10.6] });
        d.push({ g: boks(0.5, 0.44, 0.45), farge: '#1f2937', p: [1.6, 1.75, 10.2] });
        d.push({ g: boks(0.58, 0.52, 0.12), farge: '#8a4f25', p: [1.6, 1.75, 9.92] });
        d.push({ g: sylinder(0.13, 0.13, 0.3, 20), farge: '#d4a94c', p: [1.6, 1.75, 9.72], r: [Math.PI / 2, 0, 0] });
        for (const [x, z, rx, rz] of [
            [1.25, 10.7, 0.18, -0.22],
            [1.95, 10.7, 0.18, 0.22],
            [1.6, 9.95, -0.25, 0],
        ])
            d.push({ g: sylinder(0.04, 0.04, 1.6, 8), farge: '#6b4426', p: [x, 0.75, z], r: [rx, 0, rz] });
        return d;
    });
    const vogn = useSamlet(() => {
        const d: Del[] = [];
        d.push({ g: boks(3.6, 2, 2), farge: '#5f6f52', p: [-4.4, 2, 6.5] });
        d.push({ g: boks(3.9, 0.16, 2.3), farge: '#3f4a36', p: [-4.4, 3.06, 6.5] });
        d.push({ g: boks(0.9, 1.4, 0.06), farge: '#2f3829', p: [-3.4, 1.85, 7.52] });
        for (const x of [-5.7, -3.1])
            for (const z of [5.4, 7.6]) {
                d.push({ g: new THREE.TorusGeometry(0.62, 0.08, 10, 32), farge: '#3b2616', p: [x, 0.7, z] });
                for (const a of [0, 1, 2, 3])
                    d.push({ g: boks(1.2, 0.07, 0.07), farge: '#6b4426', p: [x, 0.7, z], r: [0, 0, (a * Math.PI) / 4] });
            }
        d.push({ g: boks(2, 0.1, 0.1), farge: '#6b4426', p: [-1.7, 0.8, 6.5], r: [0, 0, 0.18] });
        return d;
    });
    const fenton = useSamlet(() => soldat(0.5, 10.7, '#57534e', 0, '#3f3f46'));
    return (
        <>
            <mesh geometry={vogn}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {medFenton && (
                <>
                    <mesh geometry={fenton}>
                        <meshLambertMaterial vertexColors />
                    </mesh>
                    <mesh geometry={kamera}>
                        <meshLambertMaterial vertexColors />
                    </mesh>
                    <Kontaktskygge pos={[1.1, 0.05, 10.5]} bredde={3.4} dybde={2.4} />
                </>
            )}
            <Kontaktskygge pos={[-4.4, 0.04, 6.5]} bredde={7} dybde={5} />
        </>
    );
}

/** En soldat som står stille er skarp. En som går, blir en uklar stripe. */
function Bevegelse() {
    const staar = useSamlet(() => soldat(-2, 0, '#b91c1c'));
    const gaar = useSamlet(() => soldat(0, 0, '#b91c1c'));
    return (
        <>
            <mesh geometry={staar}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {Array.from({ length: 9 }, (_, i) => (
                <mesh key={i} geometry={gaar} position={[1.4 + i * 0.24, 0, 0]}>
                    <meshLambertMaterial vertexColors transparent opacity={0.16} depthWrite={false} />
                </mesh>
            ))}
            <Merke pos={[-2, 2.7, 0]} tekst="Står stille" />
            <Merke pos={[2.4, 2.7, 0]} tekst="Rører seg" />
        </>
    );
}

function Scene({ beat, playing }: { beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor);
    return (
        <>
            <Himmel />
            <Dal />
            {(beat === 0 || beat === 3) && <Utstyr medFenton={beat === 0} />}
            {beat === 2 && <Bevegelse />}
            {beat >= 4 && <Kuler paVeien={beat === 5} playing={playing} />}
            {beat === 0 && <Merke pos={[-4.4, 3.7, 6.5]} tekst="Mørkerom på hjul" />}
        </>
    );
}

/** Rammen rundt det kameraet ser. */
function Soker() {
    return (
        <div
            className="absolute"
            style={{
                inset: '20% 13% 8% 13%',
                border: '6px solid #fdf6e3',
                borderRadius: 6,
                boxShadow: '0 0 0 2000px rgba(24,16,8,0.62)',
            }}
        />
    );
}

const lapp = { padding: '10px 18px', borderRadius: 12, background: '#fffdf6', color: '#1f2937' };

export function KrimDalen({ beat, playing }: VisualProps) {
    return (
        <div className="absolute inset-0 overflow-hidden">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene beat={beat} playing={playing} />
            </Canvas>
            {(beat === 1 || beat >= 4) && <Soker />}
            <Overskrift tekst={OVERSKRIFT[beat] ?? ''} />
            {beat === 0 && (
                <Kort hoyre="4%" topp="26%" bredde={250}>
                    <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1 }}>360</div>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>bilder på under fire måneder</div>
                </Kort>
            )}
            {beat === 1 && (
                <div
                    className="absolute inset-x-0 flex justify-center gap-4 text-3xl font-bold"
                    style={{ bottom: '13%' }}
                >
                    {['Kamper', 'Døde', 'Syke'].map((t) => (
                        <div key={t} className="flex items-center gap-3" style={lapp}>
                            <span style={{ color: '#b91c1c', fontWeight: 900 }}>✕</span>
                            <span>{t}</span>
                        </div>
                    ))}
                </div>
            )}
            {beat === 2 && (
                <div className="absolute inset-x-0 flex justify-center text-3xl font-bold" style={{ bottom: '6%' }}>
                    <div style={lapp}>Døde: det passet seg ikke å vise dem</div>
                </div>
            )}
            {beat === 3 && (
                <>
                    <Kort hoyre="4%" topp="27%" bredde={400}>
                        <div style={{ fontSize: 27, fontWeight: 800, color: '#b91c1c' }}>Regjeringen</div>
                        <div style={{ fontSize: 24 }}>ga Fenton støtte</div>
                    </Kort>
                    <Kort hoyre="4%" topp="52%" bredde={400}>
                        <div style={{ fontSize: 27, fontWeight: 800, color: '#92400e' }}>Forlaget som betalte</div>
                        <div style={{ fontSize: 24 }}>håpet at bildene ville dempe kritikken i avisene</div>
                    </Kort>
                </>
            )}
            {beat >= 4 && (
                <div
                    className="absolute inset-x-0 flex justify-center text-3xl font-bold"
                    style={{ bottom: '12%' }}
                >
                    <div style={lapp}>{beat === 4 ? 'Kulene ved siden av veien' : 'Kulene utover veien'}</div>
                </div>
            )}
        </div>
    );
}
