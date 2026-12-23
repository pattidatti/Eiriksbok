import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Hav, Himmel, Skyer } from '../../stil/Natur';
import { Royk } from '../../stil/Liv';
import { useBeatKamera } from '../../stil/kamera';
import { Overskrift } from '../../stil/Plakat';
import { slaSammen, sylinder, useSamlet, type Del } from '../../stil/former';
import {
    damp,
    dyrDeler,
    stang,
    teltDeler,
    tilfeldig,
    treDeler,
    useBeatTid,
    useFigur,
    v,
    type Dyremal,
    type Figurmal,
    type P3,
} from './felles3d';
import { Brikke, Klump, Merke } from './felles';

/**
 * Sletta på Doggerland, med havet i vest (venstre) og skog i øst. To moduser:
 * - livet: skogen, elva, dyra, stranda og leiren
 * - generasjoner: havet stiger, og leiren flytter seg østover
 */

type Modus = 'livet' | 'generasjoner';

const OVERSKRIFT: Record<Modus, string[]> = {
    livet: [
        'Furu, bjørk og hassel',
        'Elver, innsjøer og myrer',
        'Dyr å jakte på',
        'Mat fra havet',
        'Jegere og samlere',
    ],
    generasjoner: [
        'En leir ved kysten',
        'Bestefars fiskeplass',
        'Leiren flytter østover',
        'Litt mindre enn før',
    ],
};

/** Terrenget stiger én meter for hver 20. meter mot øst. */
const FALL = 0.05;
const hoyde = (x: number, z: number) =>
    x * FALL + Math.sin(x * 0.21 + z * 0.13) * 0.12 + Math.sin(z * 0.3) * 0.06;

/** Havnivået på bestefars tid, med kysten rett ved fiskeplassen. */
const BESTEFAR = -0.66;

function havniva(modus: Modus, beat: number) {
    if (modus === 'livet') return -0.35;
    return [-0.35, -0.3, 0.42, 0.62][beat];
}

/** Hvor leiren ligger i hver beat. */
const leirX = (modus: Modus, beat: number) => (modus === 'livet' ? 12 : [2.5, 2.5, 19, 21][beat]);

function kamera(modus: Modus) {
    return (beat: number) => {
        if (modus === 'livet')
            switch (beat) {
                case 0:
                    return { pos: v(21, 3, 13), se: v(22, 3.6, -14) };
                case 1:
                    return { pos: v(22, 6.2, -1.5), se: v(26, 0.6, -15.5) };
                case 2:
                    return { pos: v(22.9, 3.3, 14.6), se: v(22.9, 2.4, 0) };
                case 3:
                    return { pos: v(-0.5, 2.7, 13.5), se: v(-4.6, 0.1, 4) };
                default:
                    return { pos: v(11.6, 2.9, 11.6), se: v(12.6, 2.1, 0) };
            }
        switch (beat) {
            case 0:
                return { pos: v(1, 5, 18), se: v(1.5, 0.8, 0) };
            case 1:
                return { pos: v(-5, 7.5, 20), se: v(-5.8, 0, 0) };
            case 2:
                return { pos: v(11, 8.5, 23), se: v(11, 0.4, 0) };
            default:
                return { pos: v(4, 14, 33), se: v(6, 0, -3) };
        }
    };
}

const JEGER: Figurmal = {
    tunikk: '#8a6238',
    har: '#3b2a1c',
    skjegg: true,
    hender: [
        [0.36, 0.85, 0.12],
        [-0.42, 1.1, 0.25],
    ],
    ekstra: [
        stang([-0.42, 0.05, 0.3], [-0.42, 2.3, 0.2], 0.022, '#6b4a2b'),
        stang([-0.42, 2.3, 0.2], [-0.42, 2.52, 0.19], 0.045, '#475569', 0.004),
    ],
};
const KVINNE: Figurmal = {
    tunikk: '#a9743f',
    har: '#7a4a24',
    hender: [
        [0.2, 0.95, 0.34],
        [-0.2, 0.95, 0.34],
    ],
    ekstra: [{ g: sylinder(0.26, 0.17, 0.22, 16), farge: '#caa262', p: [0, 0.98, 0.42] }],
};
const BARN: Figurmal = { tunikk: '#c08a4e', har: '#5b3a1e' };

const DYR: { navn: string; mal: Dyremal; pos: [number, number]; yaw: number; hoy: number }[] = [
    {
        navn: 'Hjort',
        mal: { h: 1.35, farge: '#a5663a', mork: '#7d4a28', gevir: 'hjort', tykk: 0.25 },
        pos: [16.6, 1],
        yaw: -0.4,
        hoy: 3.05,
    },
    {
        navn: 'Elg',
        mal: { h: 2, farge: '#5b4332', mork: '#3f2e22', gevir: 'elg', tykk: 0.27 },
        pos: [21, -2.5],
        yaw: -0.3,
        hoy: 3.9,
    },
    {
        navn: 'Urokse',
        mal: { h: 1.8, farge: '#6b4a35', mork: '#4a3225', gevir: 'horn', tykk: 0.34, lav: true },
        pos: [25.6, -1],
        yaw: -0.4,
        hoy: 2.75,
    },
    {
        navn: 'Villsvin',
        mal: { h: 0.95, farge: '#54463c', mork: '#372d26', gevir: 'tenner', tykk: 0.36, lav: true },
        pos: [28.3, 3.4],
        yaw: -2.6,
        hoy: 1.75,
    },
];

function terreng() {
    const g = new THREE.PlaneGeometry(210, 130, 150, 80);
    g.rotateX(-Math.PI / 2);
    g.translate(30, 0, -35);
    const p = g.attributes.position;
    const farger = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const z = p.getZ(i);
        const h = hoyde(x, z);
        p.setY(i, h);
        c.set(
            h < -0.1 ? '#d9c690' : h < 0.12 ? '#b9b46d' : tilfeldig(i) > 0.5 ? '#87a052' : '#7f984d'
        );
        farger.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(farger, 3));
    g.computeVertexNormals();
    return g;
}

/** Elva som svinger fram fra skogen og ut i havet, og en innsjø. */
const elvZ = (x: number) => -9.5 + Math.sin(x * 0.16) * 3.2;
function vann() {
    const pkt: number[] = [];
    const idx: number[] = [];
    const n = 90;
    for (let i = 0; i <= n; i++) {
        const x = -10 + (i / n) * 80;
        const z = elvZ(x);
        const b = 1.5 - (i / n) * 0.5;
        for (const s of [-1, 1]) pkt.push(x, hoyde(x, z) + 0.13, z + s * b);
        if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pkt, 3));
    g.setIndex(idx);
    return g;
}

function skog(modus: Modus) {
    const d: Del[] = [];
    const typer = ['furu', 'bjork', 'hassel'] as const;
    for (let i = 0; i < 210; i++) {
        const x = 6 + tilfeldig(i) * 96;
        const z = -58 + tilfeldig(i + 300) * 44;
        if (Math.abs(z - elvZ(x)) < 3 || hoyde(x, z) < 0.9) continue;
        // Innsjøen holdes åpen.
        if (Math.hypot((x - 27) / 10, (z + 17) / 5) < 1) continue;
        d.push(...treDeler(typer[i % 3], x, hoyde(x, z) - 0.05, z, 0.85 + tilfeldig(i + 8) * 0.45));
    }
    if (modus === 'livet')
        for (const [t, x, z] of [
            ['furu', 14.5, -4.8],
            ['bjork', 18.4, -4.6],
            ['hassel', 27.5, -4.4],
            ['furu', 30, -4.8],
            ['hassel', 16.6, -5.2],
            ['bjork', 32, -2],
            ['furu', 34, 3],
        ] as const)
            d.push(...treDeler(t, x, hoyde(x, z), z, 1));
    return d;
}

function strandDeler(): Del[] {
    const d: Del[] = [];
    for (let i = 0; i < 46; i++) {
        const x = -5.2 + tilfeldig(i) * 3.6;
        const z = 3 + tilfeldig(i + 40) * 6;
        const s = 0.16 + tilfeldig(i + 80) * 0.08;
        // Skjell: en vifte med ribber, som ligger litt på skrå.
        const a = tilfeldig(i + 5) * 6;
        for (let k = -3; k <= 3; k++)
            d.push({
                g: new THREE.SphereGeometry(1, 8, 6),
                farge: (i + k) % 2 ? '#fbf3e2' : i % 3 ? '#e6c9a8' : '#8593a3',
                p: [
                    x + Math.cos(a + k * 0.28) * s * 0.6,
                    hoyde(x, z) + 0.05,
                    z - Math.sin(a + k * 0.28) * s * 0.6,
                ],
                r: [0, a + k * 0.28, 0],
                s: [s * 0.7, s * 0.3, s * 0.17],
            });
    }
    return d;
}

const kule = new THREE.SphereGeometry(1, 28, 18);
/** Sel som ligger på stranda og ser mot +x. */
const selDeler = (): Del[] => [
    { g: kule, farge: '#6b7683', p: [0, 0.3, 0], s: [0.95, 0.32, 0.36] },
    { g: kule, farge: '#77838f', p: [0.85, 0.55, 0], s: [0.3, 0.26, 0.24], r: [0, 0, 0.3] },
    { g: kule, farge: '#94a0ab', p: [1.08, 0.5, 0], s: [0.12, 0.09, 0.12] },
    { g: kule, farge: '#0f172a', p: [1.19, 0.54, 0], s: [0.035, 0.03, 0.04] },
    { g: kule, farge: '#0f172a', p: [1.02, 0.64, 0.17], s: [0.035, 0.035, 0.03] },
    { g: kule, farge: '#0f172a', p: [1.02, 0.64, -0.17], s: [0.035, 0.035, 0.03] },
    { g: kule, farge: '#56616d', p: [0.35, 0.12, 0.4], s: [0.28, 0.05, 0.13], r: [0, -0.5, 0] },
    { g: kule, farge: '#56616d', p: [-1, 0.2, 0], s: [0.3, 0.06, 0.2] },
];

/** Siv i kanten av innsjøen. */
const sivDeler = (): Del[] =>
    Array.from({ length: 70 }, (_, i) => {
        const a = Math.PI * (0.02 + tilfeldig(i) * 0.96) + (i % 5 === 0 ? Math.PI : 0);
        const x = 27 + Math.cos(a) * (7.9 + tilfeldig(i + 20) * 0.7);
        const z = -17 + Math.sin(a) * (3.5 + tilfeldig(i + 60) * 0.6);
        const y = hoyde(x, z);
        const h = 0.9 + tilfeldig(i + 90) * 0.7;
        return stang([x, y, z], [x + 0.1, y + h, z], 0.04, i % 3 ? '#7c8f3a' : '#9a7a3c', 0.02);
    });

/** Fugler som ligger på innsjøen. */
const enderDeler = (): Del[] =>
    [
        [0, 0],
        [1.5, -0.7],
        [2.9, 0.2],
        [4.3, -1.1],
    ].flatMap(([x, z]): Del[] => [
        { g: kule, farge: '#8a6a4a', p: [x, 0.2 + x * FALL, z], s: [0.46, 0.22, 0.24] },
        { g: kule, farge: '#efe6d2', p: [x - 0.38, 0.3 + x * FALL, z], s: [0.2, 0.12, 0.13] },
        { g: kule, farge: '#1f5b46', p: [x + 0.42, 0.55 + x * FALL, z], s: [0.15, 0.15, 0.13] },
        stang([x + 0.3, 0.25 + x * FALL, z], [x + 0.4, 0.5 + x * FALL, z], 0.08, '#1f5b46'),
        {
            g: new THREE.ConeGeometry(0.06, 0.24, 8),
            farge: '#e0a12e',
            p: [x + 0.62, 0.52 + x * FALL, z],
            r: [0, 0, -Math.PI / 2],
        },
    ]);

/** Tre fisker på rad i sanden. */
const fangstDeler = (): Del[] =>
    [0, 1, 2].flatMap((i): Del[] => [
        { g: kule, farge: '#9fb3c1', p: [0, 0.08, i * 0.42], s: [0.55, 0.12, 0.15] },
        {
            g: new THREE.ConeGeometry(0.17, 0.3, 8),
            farge: '#6f8696',
            p: [-0.6, 0.08, i * 0.42],
            r: [0, 0, -Math.PI / 2],
            s: [1, 1, 0.5],
        },
        { g: kule, farge: '#0f172a', p: [0.4, 0.15, i * 0.42 + 0.07], s: [0.03, 0.03, 0.03] },
    ]);

/** Stokkebåt. */
const batDeler = (): Del[] => [
    { g: kule, farge: '#7a4f2c', p: [0, 0.28, 0], s: [2.3, 0.34, 0.42] },
    { g: kule, farge: '#3f2817', p: [0, 0.5, 0], s: [1.95, 0.2, 0.3] },
];

const TELT: [number, number, number][] = [
    [-2.6, -1.8, 1],
    [1.2, -3, 1.1],
    [4.4, -1.4, 0.95],
];

function balDeler(): Del[] {
    const d: Del[] = [];
    for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        d.push({
            g: kule,
            farge: '#8d8a84',
            p: [Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55],
            s: [0.17, 0.13, 0.15],
        });
    }
    for (let i = 0; i < 4; i++)
        d.push(
            stang(
                [Math.cos(i * 1.6) * 0.4, 0.05, Math.sin(i * 1.6) * 0.4],
                [0, 0.42, 0],
                0.05,
                '#4a2f1b'
            )
        );
    d.push(
        { g: new THREE.ConeGeometry(0.22, 0.65, 10), farge: '#f59e0b', p: [0, 0.4, 0] },
        { g: new THREE.ConeGeometry(0.12, 0.42, 10), farge: '#fde68a', p: [0.03, 0.34, 0.1] }
    );
    return d;
}

function Leir({ x, playing, barn }: { x: number; playing: boolean; barn: boolean }) {
    const telt = useSamlet(() => TELT.flatMap(([dx, dz, s]) => flytt(teltDeler(s), dx, dz)));
    const bal = useSamlet(balDeler);
    const jeger = useFigur(JEGER);
    const kvinne = useFigur(KVINNE);
    const lite = useFigur(BARN);
    // Leiren settes rett på plass i hver beat, så den står riktig også når eleven hopper.
    return (
        <group position={[x, hoyde(x, 0) + 0.03, 0]} rotation={[0, 0, FALL]}>
            <Klump g={telt} />
            <Klump g={bal} pos={[1, 0, 1]} />
            <Royk playing={playing} pos={[1, 0.8, 1]} />
            <Klump g={jeger} pos={[-0.9, 0, 2]} yaw={-0.5} />
            <Klump g={kvinne} pos={[2.6, 0, 1.8]} yaw={-0.4} />
            {barn && <Klump g={lite} pos={[1.8, 0, 2.7]} yaw={0.2} s={0.62} />}
        </group>
    );
}

const flytt = (deler: Del[], dx: number, dz: number): Del[] =>
    deler.map((d) => ({
        ...d,
        p: [(d.p?.[0] ?? 0) + dx, d.p?.[1] ?? 0, (d.p?.[2] ?? 0) + dz] as P3,
    }));

/** Den gamle fiskeplassen: staker i en rekke. */
const fiskeplass = (): Del[] =>
    Array.from({ length: 12 }, (_, i): Del => {
        const z = -4 + i * 0.75;
        return {
            g: sylinder(0.06, 0.08, 2.1, 7),
            farge: '#5d4026',
            p: [-10 + Math.sin(i * 0.5) * 0.7, 0.35, z],
            r: [0, 0, (tilfeldig(i) - 0.5) * 0.3],
        };
    });

/** Stiplet strek der vannkanten gikk på bestefars tid. */
const gammelKystlinje = (): Del[] =>
    Array.from({ length: 15 }, (_, i): Del => {
        const z = -16 + i * 1.6;
        let x = -20;
        while (hoyde(x, z) < BESTEFAR) x += 0.1;
        return {
            g: sylinder(0.07, 0.07, 1, 8),
            farge: '#fff3cf',
            p: [x, -0.2, z],
            r: [Math.PI / 2, 0, 0],
        };
    });

/** Sporet etter leiren som sto lenger vest: ildsted og nakne teltstenger som møtes i toppen. */
function gammelLeir(): Del[] {
    const d = balDeler().slice(0, 9);
    for (const [x, z] of TELT)
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            d.push(
                stang(
                    [x + Math.cos(a) * 1.6, 0, z + Math.sin(a) * 1.6],
                    [x - Math.cos(a) * 0.25, 3, z - Math.sin(a) * 0.25],
                    0.06,
                    '#4a3524',
                    0.045
                )
            );
        }
    return d;
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kamera(modus));
    const bakke = useMemo(() => terreng(), []);
    const elv = useMemo(() => vann(), []);
    const traer = useMemo(() => slaSammen(skog(modus)), [modus]);
    const strand = useSamlet(strandDeler);
    const siv = useSamlet(sivDeler);
    const ender = useSamlet(enderDeler);
    const fisker = useFigur(JEGER);
    const sel = useSamlet(selDeler);
    const fangst = useSamlet(fangstDeler);
    const bat = useSamlet(batDeler);
    const dyr = useMemo(() => DYR.map((d) => slaSammen(dyrDeler(d.mal))), []);
    const staker = useSamlet(fiskeplass);
    const gammel = useSamlet(gammelLeir);
    const gammelKyst = useSamlet(gammelKystlinje);
    const hav = useRef<THREE.Group>(null);
    const forste = useRef(true);
    const mal = havniva(modus, beat);
    const start = modus === 'generasjoner' ? havniva(modus, Math.max(0, beat - 1)) : mal;
    useBeatTid(beat, playing, (t, dt) => {
        const g = hav.current;
        if (!g) return;
        if (forste.current) g.position.y = start;
        forste.current = false;
        // Bestefars tid: havet står først ved fiskeplassen, og stiger så forbi den.
        const bestefar = modus === 'generasjoner' && beat === 1 && t < 2.2;
        g.position.y = damp(g.position.y, bestefar ? BESTEFAR : mal, bestefar ? 3 : 1.1, dt);
    });
    const lx = leirX(modus, beat);
    const batX = modus === 'livet' ? -3.4 : [-3.6, -3.6, 10.6, 14][beat];
    return (
        <>
            <Himmel />
            <Skyer />
            <mesh geometry={bakke}>
                <meshLambertMaterial vertexColors />
            </mesh>
            {modus === 'livet' && (
                <mesh geometry={elv}>
                    <meshBasicMaterial color="#4f9bb0" side={THREE.DoubleSide} />
                </mesh>
            )}
            {modus === 'livet' && (
                <mesh
                    position={[27, hoyde(27, -17) + 0.28, -17]}
                    rotation={[-Math.PI / 2, -FALL, 0]}
                    scale={[8, 3.6, 1]}
                >
                    <circleGeometry args={[1, 40]} />
                    <meshBasicMaterial color="#5fa9bd" />
                </mesh>
            )}
            <Klump g={traer} />
            {modus === 'livet' && beat <= 1 && (
                <>
                    <Klump g={siv} />
                    {beat === 1 && (
                        <>
                            <Klump g={ender} pos={[25.6, hoyde(25.6, -16) + 0.3, -16]} />
                            <Klump
                                g={fisker}
                                pos={[20.4, hoyde(20.4, -14.2), -14.2]}
                                yaw={2.2}
                                s={1.15}
                            />
                        </>
                    )}
                </>
            )}
            <group ref={hav}>
                <Hav playing={playing} />
            </group>
            {modus === 'livet' &&
                beat === 2 &&
                dyr.map((g, i) => {
                    const [x, z] = DYR[i].pos;
                    return (
                        <Klump key={DYR[i].navn} g={g} pos={[x, hoyde(x, z), z]} yaw={DYR[i].yaw} />
                    );
                })}
            {modus === 'livet' &&
                beat === 2 &&
                DYR.map((d) => (
                    <Merke
                        key={d.navn}
                        pos={[d.pos[0] + 0.3, hoyde(...d.pos) + d.hoy, d.pos[1]]}
                        farge="#4a2f1b"
                    >
                        {d.navn}
                    </Merke>
                ))}
            {modus === 'livet' && beat === 3 && (
                <>
                    <Klump g={strand} />
                    <Klump g={sel} pos={[-4.6, hoyde(-4.6, 4.2), 4.2]} yaw={-0.5} />
                    <Klump g={sel} pos={[-3.4, hoyde(-3.4, 1.6), 1.6]} yaw={-2.4} s={0.9} />
                    <Klump g={fangst} pos={[-2.2, hoyde(-2.2, 6.4) + 0.06, 6.4]} s={0.62} />
                    <Merke pos={[-1, 0.3, 6.8]} farge="#334155">
                        Fisk
                    </Merke>
                    <Merke pos={[-4.4, 1.35, 4.2]} farge="#334155">
                        Sel
                    </Merke>
                    <Merke pos={[-1.7, 0.55, 4.3]} farge="#334155">
                        Skjell
                    </Merke>
                </>
            )}
            {(modus === 'generasjoner' || beat >= 3) && (
                <Klump
                    g={bat}
                    pos={[
                        batX,
                        hoyde(batX, -1.5) + (modus === 'livet' ? 0.05 : 0.02),
                        modus === 'livet' ? -1.5 : 3.6,
                    ]}
                    yaw={0.35}
                />
            )}
            {(modus === 'generasjoner' || beat === 4) && (
                <Leir x={lx} playing={playing} barn={modus === 'livet' || beat >= 2} />
            )}
            {modus === 'generasjoner' && (
                <>
                    {beat >= 1 && <Klump g={staker} />}
                    {beat === 1 && (
                        <>
                            <Klump g={gammelKyst} />
                            <Merke pos={[-9.4, 0.1, 8.2]} farge="#7c2d12">
                                Kysten på bestefars tid
                            </Merke>
                        </>
                    )}
                    {(beat === 1 || beat === 3) && (
                        <Merke
                            pos={[beat === 3 ? -9.4 : -10, beat === 3 ? 3.4 : 2.9, 0]}
                            farge="#155e75"
                        >
                            Fiskeplassen til bestefar
                        </Merke>
                    )}
                    {beat >= 2 && <Klump g={gammel} pos={[2.5, hoyde(2.5, 0), 0]} />}
                    {beat >= 2 && (
                        <Merke pos={[2.8, beat === 3 ? 5.4 : 4.4, 0]} farge="#334155">
                            Den gamle leiren
                        </Merke>
                    )}
                    {beat >= 2 && (
                        <Merke pos={[lx + 1, hoyde(lx, 0) + 4.5, 0]} farge="#4a2f1b">
                            Den nye leiren
                        </Merke>
                    )}
                </>
            )}
        </>
    );
}

export function DoggerlandSletta({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const { modus } = props;
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene modus={modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={OVERSKRIFT[modus][beat]} />
            {modus === 'generasjoner' && beat >= 1 && (
                <div
                    className="absolute inset-x-0 flex justify-between px-8 font-bold pointer-events-none"
                    style={{
                        bottom: '5%',
                        fontSize: 28,
                        color: '#fffdf7',
                        textShadow: '0 2px 8px #000',
                    }}
                >
                    <span>← Vest</span>
                    <span>Øst →</span>
                </div>
            )}
            {modus === 'livet' && beat === 3 && <Brikke>Trolig den viktigste maten</Brikke>}
        </div>
    );
}
