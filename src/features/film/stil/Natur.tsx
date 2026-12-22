import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { myktKart, vannKart, type Himmeltype, HIMMEL } from './teksturer';

/**
 * Himmel, tåke og lys i ett. Himmelen er en fargeovergang med en varm horisont, og tåken har
 * samme farge som horisonten, så alt langt unna glir inn i den. Ingen ekte skygger.
 */
export function Himmel({ type = 'ettermiddag' }: { type?: Himmeltype }) {
    const h = HIMMEL[type];
    const scene = useThree((s) => s.scene);
    const himmel = useMemo(() => {
        const c = document.createElement('canvas');
        c.width = 4;
        c.height = 256;
        const g = c.getContext('2d')!;
        const gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, h.topp);
        gr.addColorStop(0.3, h.midt);
        gr.addColorStop(0.62, h.horisont);
        g.fillStyle = gr;
        g.fillRect(0, 0, 4, 256);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
    }, [h]);
    useLayoutEffect(() => () => himmel.dispose(), [himmel, scene]);
    return (
        <>
            <primitive attach="background" object={himmel} />
            <fog attach="fog" args={[h.horisont, 60, 190]} />
            <hemisphereLight args={[h.midt, h.bakke, 1.7]} />
            <directionalLight color={h.sol} position={[-30, 22, 24]} intensity={2.1} />
            <directionalLight color={h.topp} position={[25, 12, -20]} intensity={0.6} />
        </>
    );
}

/** Falsk skygge eller speiling: en myk, mørk flekk rett over underlaget. */
export function Kontaktskygge({
    pos,
    bredde,
    dybde,
    styrke = 0.45,
}: {
    pos: [number, number, number];
    bredde: number;
    dybde: number;
    styrke?: number;
}) {
    const kart = useMemo(() => myktKart(), []);
    return (
        <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
            <planeGeometry args={[bredde, dybde]} />
            <meshBasicMaterial
                map={kart}
                color="#06202e"
                transparent
                opacity={styrke}
                depthWrite={false}
            />
        </mesh>
    );
}

/**
 * Hav. Bølgene er tegnet ferdig i en liten tekstur som skyves bortover: ett oppslag per
 * piksel, så det går på alle maskiner.
 */
export function Hav({ playing, type = 'ettermiddag' }: { playing: boolean; type?: Himmeltype }) {
    const kart = useMemo(() => vannKart(HIMMEL[type]), [type]);
    const ref = useRef<THREE.MeshBasicMaterial>(null);
    useFrame((_, dt) => {
        const m = ref.current?.map;
        if (!m || !playing) return;
        const d = Math.min(dt, 0.05);
        m.offset.x = (m.offset.x + d * 0.012) % 1;
        m.offset.y = (m.offset.y + d * 0.007) % 1;
    });
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0, 30]}>
            <planeGeometry args={[500, 400]} />
            <meshBasicMaterial ref={ref} map={kart} />
        </mesh>
    );
}

/** Skyer som myke flekker langt bak. */
export function Skyer() {
    const kart = useMemo(() => myktKart(), []);
    const skyer: [number, number, number, number][] = [
        [-70, 24, -90, 46],
        [-48, 29, -92, 30],
        [12, 34, -100, 56],
        [62, 22, -85, 40],
        [96, 30, -60, 34],
    ];
    return (
        <>
            {skyer.map(([x, y, z, s], i) => (
                <sprite key={i} position={[x, y, z]} scale={[s, s * 0.26, 1]}>
                    <spriteMaterial
                        map={kart}
                        color="#fff6e8"
                        transparent
                        opacity={0.85}
                        fog={false}
                        depthWrite={false}
                    />
                </sprite>
            ))}
        </>
    );
}
