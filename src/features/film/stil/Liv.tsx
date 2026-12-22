import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { myktKart } from './teksturer';

/** Klokke som står stille når filmen er på pause. */
function useTid(playing: boolean, bruk: (t: number) => void) {
    const t = useRef(0);
    useFrame((_, dt) => {
        if (playing) t.current += Math.min(dt, 0.05);
        bruk(t.current);
    });
}

/** Noe som ligger på vannet: hever seg og ruller rolig. */
export function Duver({
    playing,
    fase = 0,
    children,
}: {
    playing: boolean;
    fase?: number;
    children: ReactNode;
}) {
    const ref = useRef<THREE.Group>(null);
    useTid(playing, (t) => {
        const g = ref.current;
        if (!g) return;
        g.position.y = Math.sin(t * 0.9 + fase) * 0.09;
        g.rotation.x = Math.sin(t * 0.8 + fase * 2) * 0.022;
        g.rotation.z = Math.sin(t * 0.6 + fase) * 0.012;
    });
    return <group ref={ref}>{children}</group>;
}

/** Flagg eller vimpel som blafrer. Festet i venstre kant. */
export function Flagg({
    playing,
    pos,
    bredde,
    hoyde,
    farge = '#c8392d',
}: {
    playing: boolean;
    pos: [number, number, number];
    bredde: number;
    hoyde: number;
    farge?: string;
}) {
    const geo = useMemo(() => {
        const g = new THREE.PlaneGeometry(bredde, hoyde, 10, 1);
        g.translate(bredde / 2, 0, 0);
        return g;
    }, [bredde, hoyde]);
    const ref = useRef<THREE.Mesh>(null);
    useTid(playing, (t) => {
        const a = ref.current?.geometry.attributes.position;
        if (!a) return;
        for (let i = 0; i < a.count; i++) {
            const u = a.getX(i) / bredde;
            a.setZ(i, Math.sin(u * 7 - t * 3.5 + pos[0]) * u * hoyde * 0.3);
        }
        a.needsUpdate = true;
    });
    return (
        <mesh ref={ref} geometry={geo} position={pos}>
            <meshBasicMaterial color={farge} side={THREE.DoubleSide} />
        </mesh>
    );
}

/** Myke hvite flekker på vannet: skum rundt et skrog eller en strand. */
export function Skum({
    playing,
    pos,
    bredde,
    dybde,
}: {
    playing: boolean;
    pos: [number, number, number];
    bredde: number;
    dybde: number;
}) {
    const kart = useMemo(() => myktKart(), []);
    const ref = useRef<THREE.Mesh>(null);
    useTid(playing, (t) => {
        const m = ref.current;
        if (!m) return;
        const s = 1 + Math.sin(t * 2.1 + pos[0]) * 0.07;
        m.scale.set(s, s, 1);
    });
    return (
        <mesh ref={ref} position={pos} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
            <planeGeometry args={[bredde, dybde]} />
            <meshBasicMaterial
                map={kart}
                color="#e8f6f4"
                transparent
                opacity={0.38}
                depthWrite={false}
            />
        </mesh>
    );
}

/** Røyk som stiger og blir borte. */
export function Royk({ playing, pos }: { playing: boolean; pos: [number, number, number] }) {
    const kart = useMemo(() => myktKart(), []);
    const ref = useRef<THREE.Group>(null);
    useTid(playing, (t) => {
        ref.current?.children.forEach((c, i) => {
            const u = (t * 0.22 + i / 5) % 1;
            c.position.set(u * u * 2.4, u * 4.2, 0);
            c.scale.setScalar(0.5 + u * 1.9);
            (c as THREE.Sprite).material.opacity = 0.55 * Math.sin(u * Math.PI);
        });
    });
    return (
        <group ref={ref} position={pos}>
            {[0, 1, 2, 3, 4].map((i) => (
                <sprite key={i}>
                    <spriteMaterial map={kart} color="#d9d2c8" transparent depthWrite={false} />
                </sprite>
            ))}
        </group>
    );
}

function Make({
    playing,
    i,
    midt,
}: {
    playing: boolean;
    i: number;
    midt: [number, number, number];
}) {
    const ref = useRef<THREE.Group>(null);
    const vinger = useRef<(THREE.Group | null)[]>([]);
    const geo = useMemo(() => {
        const g = new THREE.BufferGeometry();
        g.setAttribute(
            'position',
            new THREE.Float32BufferAttribute([0, 0, 0.18, 0, 0, -0.18, 1.1, 0, -0.12], 3)
        );
        return g;
    }, []);
    useTid(playing, (t) => {
        const g = ref.current;
        if (!g) return;
        const v = t * (0.14 + i * 0.02) + i * 2.1;
        const r = 7 + i * 2.5;
        g.position.set(
            midt[0] + Math.cos(v) * r,
            midt[1] + i * 1.1 + Math.sin(t + i) * 0.5,
            midt[2] + Math.sin(v) * r * 0.6
        );
        g.rotation.y = -v;
        const slag = Math.sin(t * 3.5 + i * 1.7) * 0.35;
        vinger.current.forEach((w, s) => w && (w.rotation.z = (s ? -1 : 1) * slag));
    });
    return (
        <group ref={ref}>
            {[1, -1].map((s, k) => (
                <group
                    key={s}
                    ref={(w) => {
                        vinger.current[k] = w;
                    }}
                >
                    <mesh geometry={geo} scale={[s, 1, 1]}>
                        <meshBasicMaterial color="#fdfbf5" side={THREE.DoubleSide} />
                    </mesh>
                </group>
            ))}
        </group>
    );
}

export function Maker({ playing, midt }: { playing: boolean; midt: [number, number, number] }) {
    return (
        <>
            {[0, 1].map((i) => (
                <Make key={i} i={i} playing={playing} midt={midt} />
            ))}
        </>
    );
}
