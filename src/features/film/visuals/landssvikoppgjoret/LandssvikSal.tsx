import { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { damp, tilfeldig, v } from './felles';

/**
 * To steder i 3D: en gate våren 1945 og en rettssal fra tiden etter krigen.
 * «gate»: folk jubler, flaggene går til topps, fangene kommer hjem, så samler en sint
 * folkemengde seg foran et hus.
 * «quisling»: rettssaken mot Quisling, dommen, anken og den tomme tiltalebenken.
 * «tom»: salen helt tom. Tyskerjentene fikk ingen rettssak.
 * «ordnet»: den sinte folkemengden i gata, så klipper bildet til en full rettssal.
 * Alt styres av (beat, beatTid), så bildet tåler at eleven hopper.
 */

type Modus = 'gate' | 'quisling' | 'tom' | 'ordnet';

/** Gata ligger et stykke unna salen, så kameraet kan klippe mellom dem. */
const GX = 80;

const OVERSKRIFT: Record<Modus, string[]> = {
    gate: ['Våren 1945: freden er her', 'Flaggene er tilbake', 'Midt i festen', 'Et vanskelig spørsmål', 'Mange vil ha hevn'],
    quisling: ['Rettssaken mot Vidkun Quisling', 'Dommen', 'Anken', '24. oktober 1945'],
    tom: ['Noe Norge senere skammet seg over', 'Tyskerjentene', 'Hvilken lov?', 'Ingen dommer, ingen dom', 'Foran sinte folkemengder'],
    ordnet: ['Andre mener: oppgjøret var nødvendig', 'Sinne etter fem år', 'Domstolene tok sakene', 'Et ordnet oppgjør'],
};

const KORT: Record<Modus, (string[] | null)[]> = {
    gate: [null, null, null, ['Hva skal Norge gjøre med', 'nordmennene som hjalp tyskerne?'], null],
    quisling: [
        null,
        ['10. september 1945', 'Quisling dømmes til døden'],
        ['Høyesterett, landets øverste domstol:', 'anken avvises'],
        ['Quisling blir skutt', 'på Akershus festning i Oslo'],
    ],
    tom: [
        null,
        ['40 000 til 50 000 kvinner', 'hadde en tysk kjæreste'],
        ['Ingen lov forbød', 'å ha en tysk kjæreste'],
        ['Flere tusen kvinner satt i leir', 'det første året etter freden, uten dom'],
        ['Mange kvinner', 'fikk håret klippet av'],
    ],
    ordnet: [
        null,
        ['Mange kunne ha tatt', 'loven i egne hender'],
        null,
        ['Saken avgjøres i retten,', 'ikke med hevn i gatene'],
    ],
};

/** Er kameraet i gata (ellers i salen)? */
function iGata(modus: Modus, beat: number) {
    return modus === 'gate' || (modus === 'ordnet' && beat <= 1) || (modus === 'tom' && beat >= 4);
}

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kameraFor(modus: Modus, beat: number, t: number): Kamera {
    const glid = Math.min(t, 12);
    if (modus === 'gate') {
        switch (beat) {
            case 0:
                return { pos: v(GX + 2 + glid * 0.1, 12, 24), se: v(GX, 1, -8) };
            case 1:
                return { pos: v(GX - 2, 8, -6), se: v(GX, 1.5, -26) };
            case 2:
                return { pos: v(GX + 6.5, 3.6, 7 - glid * 0.15), se: v(GX, 1.6, -5) };
            case 3:
                return { pos: v(GX, 15, 18), se: v(GX, 0, -8) };
            default:
                return { pos: v(GX - 3.5, 4.2, 4), se: v(GX + 5, 1.5, -8) };
        }
    }
    if (modus === 'ordnet') {
        switch (beat) {
            case 0:
                return { pos: v(GX - 10, 12, 14), se: v(GX + 3, 1, -8) };
            case 1:
                return { pos: v(GX - 3.5, 4.2, 4 - glid * 0.1), se: v(GX + 5, 1.5, -8) };
            case 2:
                return { pos: v(0, 9, 17 - glid * 0.15), se: v(0, 1.2, -4) };
            default:
                return { pos: v(9, 5, 8), se: v(0, 1.5, -4) };
        }
    }
    if (modus === 'quisling') {
        switch (beat) {
            case 0:
                return { pos: v(-2 + glid * 0.12, 6.5, 13), se: v(0, 1.6, -3) };
            case 1:
                return { pos: v(3.5, 3.8, 0.5), se: v(0, 2.2, -7.4) };
            case 2:
                return { pos: v(1.8, 3.9, -3.4), se: v(0, 1.3, -6.4) };
            default:
                return { pos: v(-6, 7, 13), se: v(0, 1, -2) };
        }
    }
    switch (beat) {
        case 0:
            return { pos: v(0, 9, 17 - glid * 0.15), se: v(0, 1, -4) };
        case 4:
            return { pos: v(GX - 3.5, 4.2, 4), se: v(GX + 5, 1.5, -8) };
        case 1:
            return { pos: v(-3.5, 3.4, 3.5), se: v(0, 1, -2) };
        case 2:
            return { pos: v(2, 3.8, -2.6), se: v(0, 1.3, -6.4) };
        case 3:
            return { pos: v(0, 3.4, -0.5), se: v(0, 2.4, -9) };
        default:
            return { pos: v(6, 4.5, 9), se: v(-14, 3.6, 0) };
    }
}

const mat = {
    gulv: new THREE.MeshStandardMaterial({ color: '#d2c2a6', roughness: 0.9 }),
    vegg: new THREE.MeshStandardMaterial({ color: '#efe9dc', roughness: 0.95 }),
    panel: new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.75 }),
    tre: new THREE.MeshStandardMaterial({ color: '#a0703f', roughness: 0.7 }),
    treMork: new THREE.MeshStandardMaterial({ color: '#5b3a1e', roughness: 0.7 }),
    vindu: new THREE.MeshStandardMaterial({ color: '#cfe8ff', emissive: '#cfe8ff', emissiveIntensity: 0.55 }),
    hud: new THREE.MeshStandardMaterial({ color: '#e8b48c', roughness: 0.85 }),
    kappe: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 }),
    krage: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }),
    papir: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }),
    bok: new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.8 }),
    lys: new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.6 }),
    gate: new THREE.MeshStandardMaterial({ color: '#a8a29e', roughness: 1 }),
    fortau: new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 1 }),
    tak: new THREE.MeshStandardMaterial({ color: '#57534e', roughness: 0.9 }),
    dor: new THREE.MeshStandardMaterial({ color: '#44403c', roughness: 0.9 }),
    stang: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }),
    rod: new THREE.MeshStandardMaterial({ color: '#c8102e', roughness: 0.8, side: THREE.DoubleSide }),
    hvit: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide }),
    bla: new THREE.MeshStandardMaterial({ color: '#00205b', roughness: 0.8, side: THREE.DoubleSide }),
    vinduGate: new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.5 }),
    instans: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }),
};

const TOJ: Record<string, THREE.MeshStandardMaterial> = {};
function toj(farge: string) {
    if (!TOJ[farge]) TOJ[farge] = new THREE.MeshStandardMaterial({ color: farge, roughness: 0.85 });
    return TOJ[farge];
}

/* ------------------------------------------------------------------ */
/* Rettssalen                                                          */
/* ------------------------------------------------------------------ */

const BENK_Z = -7.4;
const BENK_Y = 1.2;
const STAND = v(0, 0, -2.2);

function Person({
    pos,
    farge,
    sitter = false,
    rotY = 0,
    dommer = false,
}: {
    pos: THREE.Vector3;
    farge: string;
    sitter?: boolean;
    rotY?: number;
    dommer?: boolean;
}) {
    const ned = sitter ? -0.5 : 0;
    return (
        <group position={[pos.x, pos.y + ned, pos.z]} rotation={[0, rotY, 0]}>
            <mesh material={dommer ? mat.kappe : toj(farge)} position={[0, 0.85, 0]}>
                <cylinderGeometry args={[0.32, 0.44, 1.3, 16]} />
            </mesh>
            {dommer && (
                <mesh material={mat.krage} position={[0, 1.42, 0.24]}>
                    <boxGeometry args={[0.22, 0.3, 0.06]} />
                </mesh>
            )}
            <mesh material={mat.hud} position={[0, 1.78, 0]}>
                <sphereGeometry args={[0.3, 32, 24]} />
            </mesh>
        </group>
    );
}

function Stol({ pos, hoy = false }: { pos: THREE.Vector3; hoy?: boolean }) {
    return (
        <group position={[pos.x, pos.y, pos.z]}>
            <mesh material={mat.treMork} position={[0, 0.45, 0]}>
                <boxGeometry args={[0.85, 0.12, 0.75]} />
            </mesh>
            <mesh material={mat.treMork} position={[0, hoy ? 1.3 : 0.8, -0.38]}>
                <boxGeometry args={[0.85, hoy ? 1.7 : 0.7, 0.1]} />
            </mesh>
        </group>
    );
}

function Merke({ pos, tekst, farge = '#0f172a' }: { pos: THREE.Vector3; tekst: string; farge?: string }) {
    return (
        <Html position={[pos.x, pos.y, pos.z]} center zIndexRange={[10, 0]}>
            <div
                className="px-3 py-1 rounded-xl shadow-lg font-bold whitespace-nowrap text-2xl"
                style={{ border: `3px solid ${farge}`, color: farge, background: 'rgba(255,255,255,0.95)' }}
            >
                {tekst}
            </div>
        </Html>
    );
}

function Sal({ modus, beat }: { modus: Modus; beat: number }) {
    const tom = modus === 'tom';
    const tiltalt = !tom && !(modus === 'quisling' && beat >= 3);
    const dommereReist = modus === 'quisling' && beat === 1;
    const anke = modus === 'quisling' && beat === 2;
    const dommerX = [-2.6, 0, 2.6];
    return (
        <group>
            {/* Rommet */}
            <mesh material={mat.gulv} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
                <planeGeometry args={[30, 26]} />
            </mesh>
            <mesh material={mat.vegg} position={[0, 4.5, -10]}>
                <boxGeometry args={[30, 9, 0.2]} />
            </mesh>
            <mesh material={mat.panel} position={[0, 1.4, -9.85]}>
                <boxGeometry args={[30, 2.8, 0.1]} />
            </mesh>
            <mesh material={mat.vegg} position={[-15, 4.5, 2]}>
                <boxGeometry args={[0.2, 9, 26]} />
            </mesh>
            <mesh material={mat.panel} position={[-14.85, 1.2, 2]}>
                <boxGeometry args={[0.1, 2.4, 26]} />
            </mesh>
            <mesh material={mat.vegg} position={[15, 4.5, 2]}>
                <boxGeometry args={[0.2, 9, 26]} />
            </mesh>
            {[-7, -1, 5].map((z) => (
                <mesh key={z} material={mat.vindu} position={[-14.85, 4.6, z]}>
                    <boxGeometry args={[0.05, 3.6, 2.2]} />
                </mesh>
            ))}
            {/* Dommerbordet på en forhøyning */}
            <mesh material={mat.treMork} position={[0, BENK_Y / 2, BENK_Z]}>
                <boxGeometry args={[12, BENK_Y, 3.6]} />
            </mesh>
            <mesh material={mat.tre} position={[0, 1.05, BENK_Z + 1.8]}>
                <boxGeometry args={[11, 2.1, 0.3]} />
            </mesh>
            {dommerX.map((x) => (
                <Stol key={x} pos={v(x, BENK_Y, BENK_Z - 0.4)} hoy />
            ))}
            {!tom &&
                dommerX.map((x) => (
                    <Person key={x} pos={v(x, BENK_Y, BENK_Z - 0.2)} farge="#111827" sitter={!dommereReist} dommer />
                ))}
            {/* Papirer, eller lovboka når salen er tom */}
            {!tom && (
                <mesh material={mat.papir} position={[-1.5, 2.22, BENK_Z + 1.3]}>
                    <boxGeometry args={[1, 0.08, 0.7]} />
                </mesh>
            )}
            {anke && (
                <>
                    <mesh material={mat.papir} position={[0.6, 2.24, BENK_Z + 1.25]} rotation={[0, 0.2, 0]}>
                        <boxGeometry args={[0.9, 0.06, 0.65]} />
                    </mesh>
                    <mesh material={mat.lys} position={[0.6, 2.28, BENK_Z + 1.25]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.75, 32]} />
                    </mesh>
                </>
            )}
            {tom && (
                <group position={[0, 2.25, BENK_Z + 1.25]}>
                    <mesh material={mat.bok}>
                        <boxGeometry args={[1.1, 0.2, 0.8]} />
                    </mesh>
                    <mesh material={mat.papir} position={[0.04, 0, 0]}>
                        <boxGeometry args={[1.0, 0.16, 0.74]} />
                    </mesh>
                </group>
            )}
            {/* Tiltalebenken midt på gulvet */}
            <mesh material={mat.tre} position={[STAND.x, 0.55, STAND.z - 0.6]}>
                <boxGeometry args={[1.8, 1.1, 0.14]} />
            </mesh>
            <mesh material={mat.tre} position={[STAND.x - 0.85, 0.55, STAND.z - 0.1]}>
                <boxGeometry args={[0.12, 1.1, 1]} />
            </mesh>
            <mesh material={mat.tre} position={[STAND.x + 0.85, 0.55, STAND.z - 0.1]}>
                <boxGeometry args={[0.12, 1.1, 1]} />
            </mesh>
            {tiltalt && <Person pos={STAND} farge="#6b7280" rotY={Math.PI} />}
            {(tom || (modus === 'quisling' && beat >= 3)) && (
                <mesh material={mat.lys} position={[STAND.x, 0.03, STAND.z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[1, 32]} />
                </mesh>
            )}
            {!tom && (
                <>
                    <Person pos={v(-2.2, 0, -2.4)} farge="#1e3a8a" />
                    <Person pos={v(2.2, 0, -2.4)} farge="#1e3a8a" />
                </>
            )}
            {/* Bordene foran: aktor til venstre, forsvareren til høyre */}
            {[-6.5, 6.5].map((x) => (
                <group key={x}>
                    <mesh material={mat.tre} position={[x, 0.9, 0.4]}>
                        <boxGeometry args={[3.6, 0.12, 1.4]} />
                    </mesh>
                    <mesh material={mat.treMork} position={[x, 0.45, -0.2]}>
                        <boxGeometry args={[3.6, 0.9, 0.1]} />
                    </mesh>
                    <Stol pos={v(x, 0, 1.6)} />
                    {!tom && <Person pos={v(x, 0, 1.6)} farge="#1f2937" sitter rotY={Math.PI} />}
                </group>
            ))}
            {/* Tilhørerne bak */}
            {[5.5, 8].map((z) => (
                <mesh key={z} material={mat.tre} position={[0, 0.5, z]}>
                    <boxGeometry args={[18, 0.2, 1]} />
                </mesh>
            ))}
            {!tom &&
                (
                    [
                        [-6, 5.8, '#57534e'],
                        [-3.5, 5.8, '#7c2d12'],
                        [-1, 5.8, '#334155'],
                        [2.5, 5.8, '#78716c'],
                        [5.5, 5.8, '#1e3a8a'],
                        [-5, 8.3, '#44403c'],
                        [-1.8, 8.3, '#6b7280'],
                        [1.5, 8.3, '#292524'],
                        [4.5, 8.3, '#7c2d12'],
                    ] as const
                ).map(([x, z, f]) => <Person key={`${x}${z}`} pos={v(x, 0, z)} farge={f} sitter rotY={Math.PI} />)}
            {/* Merkelapper */}
            {modus === 'quisling' && beat === 0 && <Merke pos={v(STAND.x, 1.2, STAND.z)} tekst="Vidkun Quisling" />}
                        {modus === 'quisling' && beat === 3 && <Merke pos={v(STAND.x, 1.9, STAND.z)} tekst="Tom tiltalebenk" />}
                                </group>
    );
}

/* ------------------------------------------------------------------ */
/* Gata                                                                */
/* ------------------------------------------------------------------ */

const HUS = [-26, -18, -10, -2, 6].flatMap((z, i) => [
    { x: GX - 10, z, h: 5 + (i % 3) * 1.2, farge: ['#e9d8a6', '#c97b63', '#9cb4c9', '#e2c290', '#b56b4a'][i] },
    { x: GX + 10, z, h: 6 + ((i + 1) % 3) * 1.1, farge: ['#b56b4a', '#e2c290', '#e9d8a6', '#9cb4c9', '#c97b63'][i] },
]);
const STENGER = [-22, -12, -2].flatMap((z) => [v(GX - 5.6, 0, z), v(GX + 5.6, 0, z)]);
const STANG_H = 6.5;

/** Ett norsk flagg: rød duk med hvitt og blått kors. Heises til topps fra beat 1. */
function Flagg({ pos, heist }: { pos: THREE.Vector3; heist: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const forste = useRef(true);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const mal = heist ? STANG_H - 0.7 : 2.2;
        g.position.y = forste.current ? mal : damp(g.position.y, mal, 1.4, Math.min(rawDt, 0.05));
        forste.current = false;
    });
    const side = pos.x < GX ? 1 : -1;
    return (
        <group position={[pos.x, 0, pos.z]}>
            <mesh material={mat.stang} position={[0, STANG_H / 2, 0]}>
                <cylinderGeometry args={[0.06, 0.08, STANG_H, 8]} />
            </mesh>
            <group ref={ref} position={[side * 0.95, 2.2, 0]} rotation={[0, Math.PI / 2, 0]}>
                <mesh material={mat.rod}>
                    <planeGeometry args={[1.8, 1.25]} />
                </mesh>
                <mesh material={mat.hvit} position={[-0.25 * side, 0, 0.005]}>
                    <planeGeometry args={[0.3, 1.25]} />
                </mesh>
                <mesh material={mat.hvit} position={[0, 0, 0.005]}>
                    <planeGeometry args={[1.8, 0.3]} />
                </mesh>
                <mesh material={mat.bla} position={[-0.25 * side, 0, 0.01]}>
                    <planeGeometry args={[0.15, 1.25]} />
                </mesh>
                <mesh material={mat.bla} position={[0, 0, 0.01]}>
                    <planeGeometry args={[1.8, 0.15]} />
                </mesh>
                <mesh material={mat.rod} position={[-0.25 * side, 0, -0.005]}>
                    <planeGeometry args={[1.8, 1.25]} />
                </mesh>
            </group>
        </group>
    );
}

const FOLK = 30;
const KLAR = ['#1e3a8a', '#b91c1c', '#ca8a04', '#15803d', '#7c2d12', '#334155', '#be185d', '#0f766e'];

/** Spredt i gata (jubel) og samlet foran et hus (sinne). */
const SPREDT: THREE.Vector3[] = (() => {
    const r = tilfeldig(19450508);
    return Array.from({ length: FOLK }, () => v(GX - 4.2 + r() * 8.4, 0, -13 + r() * 17));
})();
const SAMLET: THREE.Vector3[] = (() => {
    const r = tilfeldig(1945);
    return Array.from({ length: FOLK }, (_, i) => {
        const a = r() * Math.PI;
        const d = 1 + Math.sqrt(i / FOLK) * 3.8;
        return v(GX + 6.4 - Math.sin(a) * d, 0, -8 + Math.cos(a) * d * 1.2);
    });
})();

function Folkemengde({ samlet, playing }: { samlet: boolean; playing: boolean }) {
    const kropp = useRef<THREE.InstancedMesh>(null);
    const hode = useRef<THREE.InstancedMesh>(null);
    const pos = useRef<THREE.Vector3[]>(SPREDT.map((p) => p.clone()));
    const forste = useRef(true);
    const m = useMemo(() => new THREE.Object3D(), []);
    useLayoutEffect(() => {
        const k = kropp.current;
        if (!k) return;
        const c = new THREE.Color();
        for (let i = 0; i < FOLK; i++) k.setColorAt(i, c.set(KLAR[i % KLAR.length]));
        if (k.instanceColor) k.instanceColor.needsUpdate = true;
    }, []);
    useFrame((_, rawDt) => {
        const k = kropp.current;
        const h = hode.current;
        if (!k || !h) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        const mal = samlet ? SAMLET : SPREDT;
        for (let i = 0; i < FOLK; i++) {
            const p = pos.current[i];
            if (forste.current) p.copy(mal[i]);
            else p.lerp(mal[i], 1 - Math.exp(-1.6 * dt));
            m.position.set(p.x, 0.85, p.z);
            m.rotation.set(0, samlet ? -Math.PI / 2 : 0, 0);
            m.updateMatrix();
            k.setMatrixAt(i, m.matrix);
            m.position.set(p.x, 1.78, p.z);
            m.updateMatrix();
            h.setMatrixAt(i, m.matrix);
        }
        forste.current = false;
        k.instanceMatrix.needsUpdate = true;
        h.instanceMatrix.needsUpdate = true;
    });
    return (
        <>
            <instancedMesh ref={kropp} args={[undefined, mat.instans, FOLK]} frustumCulled={false}>
                <cylinderGeometry args={[0.32, 0.44, 1.3, 12]} />
            </instancedMesh>
            <instancedMesh ref={hode} args={[undefined, mat.hud, FOLK]} frustumCulled={false}>
                <sphereGeometry args={[0.3, 32, 24]} />
            </instancedMesh>
        </>
    );
}

/** Fangene som kommer hjem: går inn fra enden av gata på beat 1. */
const FANGER = [-1.2, 0, 1.2, -0.6, 0.6].map((x, i) => ({ x: GX + x, dz: i < 3 ? 0 : 1.3 }));

function Fanger({ beat, playing }: { beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, rawDt) => {
        const g = ref.current;
        if (!g) return;
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrige.current) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const p = beat === 0 ? 0 : beat === 1 ? Math.min(1, tid.current / 4) : 1;
        const e = 1 - Math.pow(1 - p, 2);
        g.position.z = -40 + e * 16;
    });
    return (
        <group ref={ref} position={[0, 0, -40]}>
            {FANGER.map((f, i) => (
                <Person key={i} pos={v(f.x, 0, f.dz)} farge="#64748b" />
            ))}
        </group>
    );
}

function Gate({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const samlet = (modus === 'gate' && beat >= 4) || modus === 'ordnet' || modus === 'tom';
    const heist = modus === 'ordnet' || beat >= 1;
    return (
        <group>
            <mesh material={mat.gate} rotation={[-Math.PI / 2, 0, 0]} position={[GX, 0, -12]}>
                <planeGeometry args={[12, 60]} />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} material={mat.fortau} rotation={[-Math.PI / 2, 0, 0]} position={[GX + s * 7, 0.01, -12]}>
                    <planeGeometry args={[4, 60]} />
                </mesh>
            ))}
            {HUS.map((h, i) => (
                <group key={i} position={[h.x, 0, h.z]}>
                    <mesh material={toj(h.farge)} position={[0, h.h / 2, 0]}>
                        <boxGeometry args={[6, h.h, 7.6]} />
                    </mesh>
                    <mesh material={mat.tak} position={[0, h.h + 0.15, 0]}>
                        <boxGeometry args={[6.4, 0.3, 8]} />
                    </mesh>
                    <mesh material={mat.vinduGate} position={[h.x < GX ? 3.01 : -3.01, h.h * 0.62, 0]}>
                        <boxGeometry args={[0.04, 0.9, 5]} />
                    </mesh>
                </group>
            ))}
            {/* Døra der den sinte folkemengden samler seg */}
            <mesh material={mat.dor} position={[GX + 7.02, 1.2, -8]}>
                <boxGeometry args={[0.06, 2.4, 1.4]} />
            </mesh>
            {STENGER.map((p, i) => (
                <Flagg key={i} pos={p} heist={heist} />
            ))}
            <Folkemengde samlet={samlet} playing={playing} />
            {modus === 'gate' && <Fanger beat={beat} playing={playing} />}
            {modus === 'gate' && beat === 1 && <Merke pos={v(GX, 3, -23)} tekst="Fangene" farge="#334155" />}
        </group>
    );
}

function Kamerastyring({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const se = useRef(new THREE.Vector3());
    const forste = useRef(true);
    useFrame(({ camera }, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        let hopp = false;
        if (beat !== forrige.current) {
            // Mellom gata og salen klipper kameraet i stedet for å fly over byen.
            hopp = forrige.current >= 0 && iGata(modus, beat) !== iGata(modus, forrige.current);
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const m = kameraFor(modus, beat, beatTid.current);
        if (forste.current || hopp) {
            camera.position.copy(m.pos);
            se.current.copy(m.se);
            forste.current = false;
        }
        const k = 1 - Math.exp(-1.3 * dt);
        camera.position.lerp(m.pos, k);
        se.current.lerp(m.se, k);
        camera.lookAt(se.current);
    });
    return null;
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    const ute = modus === 'gate' || modus === 'ordnet' || modus === 'tom';
    const himmel = ute && iGata(modus, beat) ? '#cfe3f3' : '#d9d2c3';
    return (
        <>
            <color attach="background" args={[himmel]} />
            <fog attach="fog" args={[himmel, 45, 110]} />
            <hemisphereLight args={['#ffffff', '#b59b7a', 1.5]} />
            <directionalLight position={[-10, 20, 12]} intensity={1.2} />
            {modus !== 'gate' && <Sal modus={modus} beat={beat} />}
            {ute && <Gate modus={modus} beat={beat} playing={playing} />}
            <Kamerastyring modus={modus} beat={beat} playing={playing} />
        </>
    );
}

export function LandssvikSal({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'gate';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const linjer = OVERSKRIFT[modus];
    const tekst = linjer[Math.min(beat, linjer.length - 1)];
    const kort = KORT[modus][Math.min(beat, KORT[modus].length - 1)];
    return (
        <div className="absolute inset-0">
            <Canvas resize={{ offsetSize: true }} dpr={dpr} camera={{ fov: 42, position: [0, 8, 16] }}>
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <div className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-5 py-2 rounded-2xl text-slate-900 font-display font-bold text-3xl shadow-xl text-center"
                        style={{ background: 'rgba(255,255,255,0.95)', maxWidth: '80%' }}
                    >
                        {tekst}
                    </motion.div>
                </AnimatePresence>
            </div>
            {kort && (
                <div className="absolute inset-x-0 bottom-[6%] flex justify-center pointer-events-none">
                    <motion.div
                        key={`${modus}-${beat}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="px-7 py-3 rounded-2xl shadow-xl text-center"
                        style={{ background: 'rgba(255,255,255,0.96)', maxWidth: '84%' }}
                    >
                        <div className="text-2xl font-bold" style={{ color: '#475569' }}>
                            {kort[0]}
                        </div>
                        <div className="text-3xl font-black text-slate-900">{kort[1]}</div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
