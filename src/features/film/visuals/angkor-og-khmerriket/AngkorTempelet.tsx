import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { useBeatKamera, rolig } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import {
    figurDeler,
    glatt,
    husDeler,
    lotusDeler,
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
 * Angkor Wat i tre moduser. Fem enheter er omtrent 25 meter på tempelet; vollgraven ligger
 * nærmere enn i virkeligheten, så den kommer med i bildet.
 * - skogen: Mouhot går mellom trærne i 1860
 * - bygging: gudekongen, byggingen, målene og fjellet Meru
 * - idag: munkene, byen som ble borte, de besøkende og flagget
 */

type Modus = 'skogen' | 'bygging' | 'idag';

const OVERSKRIFT: Record<Modus, string[]> = {
    skogen: [
        'Kambodsja, januar 1860',
        'Fem tårn av stein',
        'Et enormt tempel',
        'Munkene bor her fortsatt',
        'Tempel i jungelen, eller en by?',
    ],
    bygging: [
        'Devaraja: gudekonge',
        'Angkor Wat blir bygd',
        'Omkring 160 hektar',
        '65 meter høyt',
        '700 meter med bilder i stein',
        'Tårnene skal ligne Meru',
    ],
    idag: [
        'Munkene ble værende',
        'Byen rundt kom aldri tilbake',
        'Verdensarv siden 1992',
        'Tårnene i flagget',
    ],
};

const STEIN = '#9c907a';
const MORK = '#7d7260';
const TAK = '#8a6f5c';

const MOUHOT: Figurmal = {
    drakt: '#e9dfc4',
    bukser: '#8a7350',
    hud: '#e6b893',
    har: '#6b4a2c',
    hender: [
        [0.36, 1.12, 0.34],
        [-0.3, 0.86, 0.06],
    ],
    ekstra: [
        { g: sylinder(0.31, 0.31, 0.03, 24), farge: '#d8c48e', p: [0, 1.75, 0] },
        { g: sylinder(0.14, 0.17, 0.16, 20), farge: '#d8c48e', p: [0, 1.83, 0] },
        { g: boks(0.3, 0.38, 0.16), farge: '#6b4423', p: [0, 1.2, -0.24] },
        stang([0.36, 0, 0.44], [0.36, 1.35, 0.34], 0.022, '#5d4026'),
    ],
};
const MUNK: Figurmal = { drakt: '#e07b1a', munk: true };
const KONGE: Figurmal = {
    drakt: '#b45309',
    bar: true,
    har: '#1f1510',
    ekstra: [
        { g: sylinder(0.2, 0.17, 0.09, 24), farge: '#e8b54a', p: [0, 1.79, 0] },
        { g: kjegle(0.15, 0.32, 20), farge: '#e8b54a', p: [0, 1.97, 0] },
        {
            g: new THREE.TorusGeometry(0.18, 0.045, 10, 28),
            farge: '#e8b54a',
            p: [0, 1.41, 0.02],
            r: [Math.PI / 2 - 0.25, 0, 0],
        },
        { g: sylinder(0.215, 0.215, 0.07, 20), farge: '#e8b54a', p: [0, 0.94, 0] },
    ],
};
const TJENER: Figurmal = {
    drakt: '#475569',
    bar: true,
    har: '#1f1510',
    hender: [
        [0.24, 1.25, 0.3],
        [0.1, 1.0, 0.3],
    ],
    ekstra: [
        stang([0.18, 0.75, 0.32], [0.18, 2.85, 0.32], 0.025, '#5d4026'),
        { g: kjegle(0.95, 0.36, 24), farge: '#c0392b', p: [0.18, 2.95, 0.32] },
        { g: sylinder(0.95, 0.95, 0.08, 24), farge: '#e8b54a', p: [0.18, 2.76, 0.32] },
    ],
};

/** Åpent galleri: vegg innerst, søyler ytterst og skråtak over. Langs x når `langs` er 'x'. */
function galleri(cx: number, y: number, cz: number, l: number, h: number, d: number, yaw: number) {
    const c = Math.cos(yaw);
    const n = Math.sin(yaw);
    const ut = (a: number, b: number, e: number): [number, number, number] => [
        cx + a * c + e * n,
        y + b,
        cz - a * n + e * c,
    ];
    const deler: Del[] = [
        { g: boks(l, h, 0.3), farge: '#5f5648', p: ut(0, h / 2, -d / 2 + 0.2), r: [0, yaw, 0] },
        { g: boks(l, 0.18, d + 0.2), farge: STEIN, p: ut(0, h + 0.05, 0), r: [0, yaw, 0] },
        {
            g: new THREE.CylinderGeometry(d * 0.58, d * 0.58, l, 3, 1),
            farge: TAK,
            p: ut(0, h + 0.4, 0),
            r: [0, yaw, Math.PI / 2],
            s: [0.8, 1, 1],
        },
    ];
    const antall = Math.round(l / 0.95);
    for (let i = 0; i <= antall; i++)
        deler.push({
            g: boks(0.24, h, 0.24),
            farge: i % 2 ? STEIN : '#aea289',
            p: ut(-l / 2 + (l * i) / antall, h / 2, d / 2 - 0.15),
            r: [0, yaw, 0],
        });
    return deler;
}

function etasje(b: number, d: number, y: number, h: number, dybde: number): Del[] {
    return [
        ...galleri(0, y, d / 2 - dybde / 2, b, h, dybde, 0),
        ...galleri(0, y, -d / 2 + dybde / 2, b, h, dybde, Math.PI),
        ...galleri(b / 2 - dybde / 2, y, 0, d, h, dybde, Math.PI / 2),
        ...galleri(-b / 2 + dybde / 2, y, 0, d, h, dybde, -Math.PI / 2),
    ];
}

/** Porthus med trapp, midt på hver side. */
function porter(b: number, d: number, y: number, h: number): Del[] {
    return [0, 1, 2, 3].flatMap((i) => {
        const yaw = (i * Math.PI) / 2;
        const r = i % 2 ? b / 2 : d / 2;
        const p = (a: number, hh: number): [number, number, number] => [
            Math.sin(yaw) * (r + a),
            y + hh,
            Math.cos(yaw) * (r + a),
        ];
        return [
            { g: boks(2.6, h + 1, 2.2), farge: STEIN, p: p(0, (h + 1) / 2), r: [0, yaw, 0] },
            { g: boks(1, h * 0.8, 0.2), farge: '#2f2a22', p: p(1.05, h * 0.4), r: [0, yaw, 0] },
            {
                g: kjegle(2, 1.5, 4),
                farge: TAK,
                p: p(0, h + 1.7),
                r: [0, yaw + Math.PI / 4, 0],
            },
            ...[0, 1, 2, 3].map((t) => ({
                g: boks(2, 0.25 + t * 0.25, 0.5),
                farge: t % 2 ? STEIN : MORK,
                p: p(3 - t * 0.5, -1.05 + t * 0.12),
                r: [0, yaw, 0] as [number, number, number],
            })),
        ] as Del[];
    });
}

const TIER1 = (): Del[] => [
    { g: boks(45, 1.2, 39), farge: MORK, p: [0, 0.6, 0] },
    ...etasje(43, 37, 1.2, 1.7, 1.9),
    ...porter(43, 37, 1.2, 1.7),
    // Hjørnebygg i ytterste etasje, uten spir, så bare de fem tårnene teller.
    ...[1, -1].flatMap((a) =>
        [1, -1].map((c) => ({
            g: boks(2.8, 2.6, 2.8),
            farge: STEIN,
            p: [a * 20.6, 2.5, c * 17.6] as [number, number, number],
        }))
    ),
];
const TIER2 = (): Del[] => [
    { g: boks(27, 3, 24), farge: '#8d816c', p: [0, 2.2, 0] },
    ...etasje(25, 22, 3.7, 1.5, 1.7),
    ...porter(25, 22, 3.7, 1.5),
];
const TIER3 = (): Del[] => [
    { g: boks(17, 2.2, 17), farge: '#8d816c', p: [0, 4.6, 0] },
    { g: boks(16, 2, 16), farge: STEIN, p: [0, 6.2, 0] },
    ...etasje(15, 15, 7.2, 1.3, 1.4),
];
const TARN = (): Del[] => [
    { g: boks(4.6, 2, 4.6), farge: MORK, p: [0, 8, 0] },
    ...lotusDeler(0, 8.6, 0, 8.8, 2.2),
    ...[1, -1].flatMap((a) => [1, -1].flatMap((c) => lotusDeler(a * 6.3, 7.2, c * 6.3, 6, 1.6))),
];

/** Vollgraven som en firkantet ramme av vann, med steinkant og gangvei. */
function vollgrav(): Del[] {
    const deler: Del[] = [];
    for (const [w, h] of [
        [62.6, 0.24],
        [89.4, 0.24],
    ]) {
        const d = w * 0.9;
        for (const s of [1, -1])
            deler.push(
                { g: boks(w, h, 0.7), farge: '#b7ab92', p: [0, 0.12, (s * d) / 2] },
                { g: boks(0.7, h, d), farge: '#b7ab92', p: [(s * w) / 2, 0.12, 0] }
            );
    }
    deler.push({ g: boks(5, 0.5, 34), farge: '#c3b699', p: [0, 0.27, 36] });
    for (const x of [2.4, -2.4])
        deler.push({ g: boks(0.25, 0.7, 34), farge: MORK, p: [x, 0.6, 36] });
    return deler;
}

function Vann() {
    const b = 13;
    const flater: [number, number, number, number][] = [
        [0, 34, 89, b],
        [0, -34, 89, b],
        [38, 0, b, 56],
        [-38, 0, b, 56],
    ];
    return (
        <>
            {flater.map(([x, z, w, d], i) => (
                <mesh key={i} position={[x, 0.07, z]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[w, d]} />
                    <meshBasicMaterial color="#5b9bb0" />
                </mesh>
            ))}
        </>
    );
}

function skogDeler(tett: boolean): Del[] {
    const deler: Del[] = [];
    let n = 0;
    for (let i = 0; i < (tett ? 330 : 150); i++) {
        const a = tilfeldig(i) * Math.PI * 2;
        const r = (tett ? 53 : 58) + tilfeldig(i + 500) * 66;
        const x = Math.cos(a) * r * 1.05;
        const z = Math.sin(a) * r - 12;
        if (z > 24 && Math.abs(x) < 46) continue;
        deler.push(...treDeler(x, 0, z, (tett ? 0.95 : 0.75) + tilfeldig(i + 900) * 0.6, n++));
    }
    return deler;
}

function nesteSkog(): Del[] {
    const deler: Del[] = [];
    // Stammer og busker nær kameraet, med en åpning mot tempelet.
    const pkt: [number, number, number][] = [
        [-6.5, 59, 1.15],
        [-10, 54, 1.4],
        [-15, 58, 1.3],
        [-17, 49, 1.5],
        [-24, 53, 1.4],
        [-30, 47, 1.6],
        [25, 56, 1.4],
        [24, 44, 1.4],
        [33, 58, 1.4],
        [30, 42, 1.5],
        [29, 54, 1.5],
        [35, 47, 1.6],
        [-38, 52, 1.6],
    ];
    pkt.forEach(([x, z, s], i) => deler.push(...treDeler(x, 0, z, s, i * 7)));
    for (let i = 0; i < 70; i++) {
        const x = (tilfeldig(i + 40) - 0.5) * 84;
        const z = 24 + tilfeldig(i + 80) * 38;
        if (Math.abs(x) < 4.5) continue;
        const s = 0.5 + tilfeldig(i + 120) * 0.8;
        deler.push({
            g: new THREE.SphereGeometry(1, 9, 7),
            farge: ['#5b8740', '#47703a', '#6f9a4a'][i % 3],
            p: [x, s * 0.35, z],
            s: [s * 1.5, s * 0.8, s * 1.2],
        });
    }
    return deler;
}

/** Trehus og rismarker utenfor vollgraven. */
function byDeler(): Del[] {
    const deler: Del[] = [];
    for (let i = 0; i < 74; i++) {
        const side = i % 2 ? 1 : -1;
        const x = side * (50 + tilfeldig(i + 3) * 40);
        const z = -42 + tilfeldig(i + 33) * 92;
        deler.push(...husDeler(x, 0.05, z, 1.15, tilfeldig(i + 9) * 3));
    }
    for (let i = 0; i < 40; i++) {
        const side = i % 2 ? 1 : -1;
        deler.push({
            g: boks(8, 0.08, 6),
            farge: i % 3 ? '#9cc25a' : '#b7cf6a',
            p: [side * (52 + (i % 5) * 9), 0.04, -40 + Math.floor(i / 10) * 24 + (i % 3) * 3],
        });
    }
    return deler;
}

const kamSkog = (beat: number, t: number) => {
    switch (beat) {
        case 0:
            return { pos: v(3, 2.2, 68.5 - rolig(t) * 0.25), se: v(0.4, 3.2, 56) };
        case 1:
            return { pos: v(18, 9, 58), se: v(-0.5, 8.2, 0) };
        case 2:
            return { pos: v(21 - rolig(t) * 0.5, 4.2, 40), se: v(-6, 5, 6) };
        case 3:
            return { pos: v(4.2, 2.7, 35.5), se: v(-0.5, 1.9, 26) };
        default:
            return { pos: v(14, 74, 104), se: v(-6, 0, 6) };
    }
};
const kamBygg = (beat: number, t: number) => {
    switch (beat) {
        case 0:
            return { pos: v(2.6, 2.4, 62.5 - rolig(t) * 0.12), se: v(0.2, 1.75, 54) };
        case 1:
            return { pos: v(34, 20, 56), se: v(0, 4, 0) };
        case 2:
            return { pos: v(18, 68, 84), se: v(0, 0, 8) };
        case 3:
            return { pos: v(12, 11, 58), se: v(8, 8.4, 0) };
        case 4:
            return { pos: v(8.5 - rolig(t) * 0.6, 2.7, 25.6), se: v(-6, 2.4, 18) };
        default:
            return { pos: v(22, 9, 64), se: v(3, 7, 0) };
    }
};
const kamIdag = (beat: number, t: number) => {
    switch (beat) {
        case 0:
            return { pos: v(4.6, 2.9, 38), se: v(-0.3, 3.4, 22) };
        case 1:
            return { pos: v(44, 54, 92), se: v(4, 0, 0) };
        case 2:
            return { pos: v(8.5, 6.2, 63 - rolig(t) * 0.3), se: v(0, 4.8, 20) };
        default:
            return { pos: v(4.4, 6, 64), se: v(4.4, 8.4, 40) };
    }
};
const KAMERA = { skogen: kamSkog, bygging: kamBygg, idag: kamIdag };

/** Flagget til Kambodsja: blått, rødt, blått, med tempelet i hvitt. */
function flaggKart() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const g = c.getContext('2d')!;
    g.fillStyle = '#032ea1';
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#e00025';
    g.fillRect(0, 80, 512, 160);
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#1f2937';
    g.lineWidth = 2.5;
    const del = (p: number[][]) => {
        g.beginPath();
        p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fill();
        g.stroke();
    };
    const boksen = (x: number, y: number, b: number, h: number) =>
        del([
            [x, y],
            [x + b, y],
            [x + b, y + h],
            [x, y + h],
        ]);
    const taarn = (x: number, fot: number, b: number, h: number) =>
        del([
            [x - b / 2, fot],
            [x - b / 2, fot - h * 0.45],
            [x - b * 0.42, fot - h * 0.6],
            [x - b * 0.2, fot - h * 0.85],
            [x, fot - h],
            [x + b * 0.2, fot - h * 0.85],
            [x + b * 0.42, fot - h * 0.6],
            [x + b / 2, fot - h * 0.45],
            [x + b / 2, fot],
        ]);
    taarn(196, 200, 32, 72);
    taarn(316, 200, 32, 72);
    taarn(256, 200, 40, 104);
    boksen(168, 184, 176, 16);
    boksen(150, 200, 212, 12);
    boksen(132, 212, 248, 14);
    g.fillStyle = '#1f2937';
    for (let i = 0; i < 9; i++) g.fillRect(180 + i * 18, 187, 6, 11);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

function StortFlagg({ playing }: { playing: boolean }) {
    const kart = useMemo(() => flaggKart(), []);
    const geo = useMemo(() => {
        const g = new THREE.PlaneGeometry(6.4, 4, 24, 1);
        g.translate(3.2, 0, 0);
        return g;
    }, []);
    const ref = useRef<THREE.Mesh>(null);
    useBeatTid(0, playing, (t) => {
        const a = ref.current?.geometry.attributes.position;
        if (!a) return;
        for (let i = 0; i < a.count; i++) {
            const x = a.getX(i);
            a.setZ(i, Math.sin(x * 1.1 - t * 1.6) * 0.05 * x);
        }
        a.needsUpdate = true;
    });
    return (
        <group position={[4.4, 8.2, 50]}>
            <mesh position={[0, -3.2, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 11, 12]} />
                <meshLambertMaterial color="#e5e7eb" />
            </mesh>
            <mesh ref={ref} geometry={geo}>
                <meshBasicMaterial map={kart} side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
}

function besokende(): Del[] {
    const farger = ['#2563eb', '#db2777', '#059669', '#f59e0b', '#7c3aed', '#e11d48', '#0891b2'];
    const deler: Del[] = [];
    for (let i = 0; i < 46; i++) {
        const x = (tilfeldig(i + 7) - 0.5) * 4;
        const z = 24 + tilfeldig(i + 70) * 31;
        const mal: Figurmal = {
            drakt: farger[i % 7],
            bukser: i % 2 ? '#334155' : '#a8906a',
            hud: ['#e6b893', '#b98258', '#7c5236'][i % 3],
            har: ['#2b1d12', '#6b4a2c', '#1f1510'][i % 3],
        };
        for (const d of figurDeler(mal)) {
            const p = d.p ?? [0, 0, 0];
            // Folk går mot tempelet, med ryggen til oss.
            deler.push({
                ...d,
                g: d.g,
                p: [x - p[0], 0.52 + p[1], z - p[2]],
                r: d.r ? [d.r[0], d.r[1] + Math.PI, d.r[2]] : undefined,
            });
        }
    }
    return deler;
}

function Scene({ beat, playing, modus }: { beat: number; playing: boolean; modus: Modus }) {
    useBeatKamera(beat, playing, KAMERA[modus]);
    const t1 = useSamlet(TIER1);
    const t2 = useSamlet(TIER2);
    const t3 = useSamlet(TIER3);
    const tarn = useSamlet(TARN);
    const grav = useSamlet(vollgrav);
    const skog = useSamlet(() => skogDeler(modus !== 'bygging'));
    const naer = useSamlet(nesteSkog);
    const by = useSamlet(byDeler);
    const folk = useSamlet(besokende);
    const mouhot = useFigur(MOUHOT);
    const munk = useFigur(MUNK);
    const konge = useFigur(KONGE);
    const tjener = useFigur(TJENER);
    const deler = useRef<(THREE.Group | null)[]>([]);
    const mouhotRef = useRef<THREE.Group>(null);
    const byRef = useRef<THREE.Group>(null);

    useBeatTid(beat, playing, (t) => {
        // Tempelet reiser seg etasje for etasje på beat 1. Før det er bare grunnmuren der.
        deler.current.forEach((g, i) => {
            if (!g) return;
            let k = 1;
            if (modus === 'bygging' && beat === 0) k = i === 0 ? 0.35 : 0;
            if (modus === 'bygging' && beat === 1) k = glatt(t, 0.3 + i * 1.1, 2 + i * 1.1);
            g.visible = k > 0.01;
            g.scale.set(1, Math.max(0.01, k), 1);
        });
        if (mouhotRef.current) {
            const z = beat === 0 ? 61.5 - rolig(t, 4) * 0.45 : beat === 1 ? 45 : 44;
            mouhotRef.current.position.set(
                beat === 0 ? -0.4 : beat === 1 ? 7.5 : 1.4,
                beat < 2 ? 0 : 0.52,
                z
            );
        }
        if (byRef.current) {
            // Husene og markene blir borte, og skogen står igjen.
            const k = beat === 1 ? 1 - glatt(t, 1.4, 3.6) : 0;
            byRef.current.visible = k > 0.01;
            byRef.current.scale.set(1, Math.max(0.01, k), 1);
        }
    });

    const skogbilde = modus === 'skogen';
    return (
        <>
            <Himmel />
            <Skyer />
            <Lys />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[420, 420]} />
                <meshLambertMaterial color={skogbilde ? '#6f8a4a' : '#8fa65a'} />
            </mesh>
            <Vann />
            <Klump g={grav} />
            {[t1, t2, t3, tarn].map((g, i) => (
                <group
                    key={i}
                    ref={(el) => {
                        deler.current[i] = el;
                    }}
                >
                    <Klump g={g} />
                </group>
            ))}
            {!(skogbilde && beat === 4) && <Klump g={skog} />}
            {skogbilde && beat < 3 && <Klump g={naer} />}
            {skogbilde && beat !== 4 && (
                <group ref={mouhotRef} position={[-0.4, 0, 61.5]}>
                    <Klump g={mouhot} yaw={Math.PI + 0.35} />
                    <Kontaktskygge pos={[0, 0.03, 0]} bredde={1.6} dybde={1.2} />
                </group>
            )}
            {((skogbilde && beat === 3) || (modus === 'idag' && beat === 0)) &&
                (
                    [
                        [-1.3, 29.5, 0.25],
                        [0.1, 28.6, 0.05],
                        [1.4, 29.8, -0.2],
                    ] as const
                ).map(([x, z, yaw], i) => <Klump key={i} g={munk} pos={[x, 0.52, z]} yaw={yaw} />)}
            {modus === 'bygging' && beat === 0 && (
                <>
                    <Klump g={konge} pos={[0.4, 0.05, 56]} yaw={0.15} s={1.08} />
                    <Klump g={tjener} pos={[-0.55, 0.05, 55.2]} yaw={0.1} />
                </>
            )}
            {skogbilde && beat === 4 && (
                <>
                    <Merke pos={[0, 20, 0]}>Mouhot så et tempel</Merke>
                    <Klump g={by} />
                    <Merke pos={[-62, 4, 14]} farge="#b45309">
                        Her lå en hel by
                    </Merke>
                </>
            )}
            {modus === 'bygging' && beat === 2 && (
                <Line
                    points={[
                        [-45.5, 0.5, -41],
                        [45.5, 0.5, -41],
                        [45.5, 0.5, 41],
                        [-45.5, 0.5, 41],
                        [-45.5, 0.5, -41],
                    ]}
                    color="#b91c1c"
                    lineWidth={6}
                />
            )}
            {modus === 'bygging' && beat === 3 && (
                <>
                    <Line
                        points={[
                            [29.5, 0.1, 0],
                            [29.5, 17.4, 0],
                        ]}
                        color="#b91c1c"
                        lineWidth={7}
                    />
                    <Line
                        points={[
                            [0.4, 17.4, 0],
                            [29.5, 17.4, 0],
                        ]}
                        color="#b91c1c"
                        lineWidth={4}
                    />
                    <Merke pos={[29.5, 9, 0]} farge="#b91c1c">
                        65 meter
                    </Merke>
                </>
            )}
            {modus === 'bygging' && beat === 5 && (
                <>
                    <Merke pos={[-20, 16.5, 0]} farge="#92400e">
                        Toppene på Meru
                    </Merke>
                    <Merke pos={[17, 0.6, 34]} farge="#155e75">
                        Verdenshavene
                    </Merke>
                </>
            )}
            {modus === 'idag' && beat === 1 && (
                <group ref={byRef}>
                    <Klump g={by} />
                </group>
            )}
            {modus === 'idag' && beat === 2 && <Klump g={folk} />}
            {modus === 'idag' && beat === 3 && <StortFlagg playing={playing} />}
        </>
    );
}

export function AngkorTempelet({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const { modus } = props;
    return (
        <div className="absolute inset-0">
            <Canvas
                flat
                resize={{ offsetSize: true }}
                dpr={[1, 1.25]}
                camera={{ fov: 42, near: 0.2, far: 420 }}
            >
                <Scene beat={beat} playing={playing} modus={modus} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[modus][beat]} />
            {modus === 'bygging' && beat === 1 && (
                <Brikke key="b1">Omkring tretti års arbeid</Brikke>
            )}
            {modus === 'bygging' && beat === 2 && <Brikke key="b2">Over tusen bygninger</Brikke>}
            {modus === 'bygging' && beat === 4 && (
                <motion.div
                    className="absolute"
                    style={{ right: '3%', bottom: '6%', width: 430 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                >
                    <img
                        src="/images/middelalderen/angkor-og-khmerriket-02.webp"
                        alt=""
                        className="w-full block rounded-xl shadow-2xl"
                        style={{ border: '5px solid #fffdf7' }}
                    />
                </motion.div>
            )}
        </div>
    );
}
