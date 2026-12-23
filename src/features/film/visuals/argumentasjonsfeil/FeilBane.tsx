import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { Overskrift } from '../../stil/Plakat';
import { Himmel, Kontaktskygge, Skyer } from '../../stil/Natur';
import { boks, kjegle, sylinder, useSamlet, type Del } from '../../stil/former';
import { useBeatKamera } from '../../stil/kamera';
import { Kort, Merke } from './FeilDeler';
import { damp, myk, pilDeler, useBeatTid, v, type V3 } from './felles3d';

/**
 * Skytebanen: et svar er en pil. Den kan treffe saken (blinken), personen (et malt treskilt),
 * stråmannen (et fugleskremsel) eller sidesporet (en veiviser). Fire moduser:
 * person, straamann, prov (eleven gjetter) og vitne (når personen er saken).
 */

type Modus = 'person' | 'straamann' | 'prov' | 'vitne';
type Mal = 'saken' | 'personen' | 'straamannen';

const PLASS = { personen: -6, saken: 0, straamannen: 6, sidesporet: 12.2 } as const;

interface Pil {
    til: Mal;
    beat: number;
    /** Pila henger stille i lufta på denne beaten, mens eleven gjetter. */
    svev?: number;
    /** Pila tas bort fra og med denne beaten. */
    slutt?: number;
    /** Forskyvning på målet, så to piler ikke står i samme punkt. */
    av?: [number, number];
    /** Målet velter, og pila tegnes i målets gruppe etter treffet. */
    veltMed?: boolean;
}

const PILER: Record<Modus, Pil[]> = {
    person: [
        { til: 'saken', beat: 0, slutt: 2 },
        { til: 'personen', beat: 1, av: [0.15, -0.55] },
        { til: 'personen', beat: 4, av: [-0.3, -0.4] },
    ],
    straamann: [{ til: 'straamannen', beat: 3, veltMed: true }],
    prov: [
        { til: 'personen', beat: 2, svev: 1, slutt: 3, av: [0, -0.35] },
        { til: 'saken', beat: 5, svev: 4 },
    ],
    vitne: [
        { til: 'personen', beat: 0, slutt: 1, av: [0, -0.5] },
        { til: 'straamannen', beat: 0, slutt: 1 },
        { til: 'saken', beat: 2, slutt: 3, av: [0, -0.15] },
    ],
};

const TITLER: Record<Modus, string[]> = {
    person: ['Et svar er som en pil', 'Personangrep', 'Ingenting om skatt', 'Ad hominem', '«Du gjør det jo selv!»'],
    straamann: ['Stråmann', 'Lett å velte', 'Forslaget', 'Svaret', 'Forslaget står urørt'],
    prov: ['Amina har et argument', 'Hvor lander pilen?', 'Personangrep', 'Kasper har et argument', 'Hvor lander pilen?', 'Saklig svar'],
    vitne: ['Vær forsiktig', 'Et vitne i retten', 'Her er personen viktig for saken', 'Forklar hvorfor'],
};

const kameraFor = (modus: Modus) => (beat: number, t: number) => {
    const glid = Math.min(t, 8) * 0.06;
    const alt = { pos: v(3.2, 3.6, 19.5), se: v(3.2, 1.3, 0) };
    if (modus === 'person') {
        if (beat === 0) return { pos: v(3 - glid, 2.8, 9.5), se: v(0, 1.7, 0) };
        if (beat === 1) return { pos: v(-1.6, 3, 13), se: v(-3, 1.6, 0) };
        if (beat === 2) return { pos: v(-2.2, 2.6, 11.5), se: v(-3, 1.1, 0) };
        if (beat === 3) return { pos: v(-5 + glid, 2.2, 6.4), se: v(-5, 1.6, 0) };
        return { pos: v(-3.6, 2.8, 12), se: v(-3, 1.1, 0) };
    }
    if (modus === 'straamann') {
        if (beat === 0) return { pos: v(4.4 + glid, 1.9, 7.4), se: v(5.4, 1.5, 0) };
        if (beat === 1) return { pos: v(9.6, 2.6, 7), se: v(6, 0.9, -0.4) };
        if (beat === 2) return { pos: v(1.2 - glid, 2.4, 8), se: v(0, 1.3, 0) };
        if (beat === 3) return { pos: v(3.6, 2.9, 12), se: v(3, 1.1, 0) };
        return { pos: v(1.6, 2.8, 11), se: v(2.4, 1.1, 0) };
    }
    if (modus === 'prov') {
        if (beat === 0 || beat === 3) return { pos: v(1.5 - glid, 2.6, 8.6), se: v(0, 1, 0) };
        if (beat === 1 || beat === 4) return alt;
        if (beat === 2) return { pos: v(-4, 2.6, 10), se: v(-4, 1.1, 0) };
        return { pos: v(-1.6, 2.4, 8.4), se: v(0, 1.1, 0) };
    }
    if (beat === 0) return { pos: v(3.2, 3, 16.5), se: v(3.1, 1.5, 0) };
    if (beat === 1) return { pos: v(-4.6 + glid, 2.3, 7.8), se: v(-5, 1.1, 0) };
    if (beat === 2) return { pos: v(1.4, 2.4, 8.6), se: v(0, 1.3, 0) };
    return { pos: v(6.6, 2.4, 8.6), se: v(6, 1.1, 0) };
};

function blinkDeler(): Del[] {
    const d: Del[] = [];
    const ringer = ['#f8fafc', '#1e293b', '#3b82c4', '#dc2626', '#facc15'];
    ringer.forEach((f, i) =>
        d.push({
            g: sylinder(1.35 - i * 0.27, 1.35 - i * 0.27, 0.16 + i * 0.03, 48),
            farge: f,
            p: [0, 1.9, 0],
            r: [Math.PI / 2, 0, 0],
        })
    );
    for (const s of [-1, 1])
        d.push({ g: boks(0.13, 3.3, 0.13), farge: '#8a5a30', p: [s * 0.75, 1.55, -0.2], r: [0, 0, s * 0.2] });
    d.push({ g: boks(0.13, 3.2, 0.13), farge: '#744a26', p: [0, 1.45, -0.8], r: [0.38, 0, 0] });
    return d;
}

/** Malt treskilt med en person. Det er skiltet pila treffer, aldri et menneske. */
function personDeler(): Del[] {
    const skive = (r: number) => sylinder(r, r, 0.04, 40);
    return [
        { g: boks(2.1, 2.7, 0.14), farge: '#c99a5e', p: [0, 1.9, 0] },
        { g: boks(1.86, 2.46, 0.04), farge: '#f3e6c8', p: [0, 1.9, 0.08] },
        { g: skive(0.42), farge: '#6b4226', p: [0, 2.5, 0.11], r: [Math.PI / 2, 0, 0], s: [1.08, 1, 1.08] },
        { g: skive(0.38), farge: '#efc6a4', p: [0, 2.42, 0.13], r: [Math.PI / 2, 0, 0] },
        { g: skive(0.045), farge: '#241c1a', p: [-0.13, 2.47, 0.16], r: [Math.PI / 2, 0, 0] },
        { g: skive(0.045), farge: '#241c1a', p: [0.13, 2.47, 0.16], r: [Math.PI / 2, 0, 0] },
        { g: boks(0.2, 0.035, 0.03), farge: '#a14a44', p: [0, 2.24, 0.16] },
        { g: skive(0.72), farge: '#7c3f8c', p: [0, 1.32, 0.11], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.9] },
        { g: boks(1.8, 0.62, 0.05), farge: '#f3e6c8', p: [0, 0.98, 0.125] },
        { g: boks(0.16, 1.4, 0.16), farge: '#744a26', p: [-0.7, 0.4, -0.12] },
        { g: boks(0.16, 1.4, 0.16), farge: '#744a26', p: [0.7, 0.4, -0.12] },
    ];
}

function skremselDeler(): Del[] {
    const d: Del[] = [
        { g: sylinder(0.07, 0.08, 3, 10), farge: '#744a26', p: [0, 1.5, -0.1] },
        { g: sylinder(0.06, 0.06, 2.7, 10), farge: '#744a26', p: [0, 2.05, -0.1], r: [0, 0, Math.PI / 2] },
        { g: sylinder(0.36, 0.48, 1.15, 16), farge: '#5f7f9c', p: [0, 1.65, 0] },
        { g: sylinder(0.17, 0.22, 0.95, 12), farge: '#5f7f9c', p: [-0.72, 2.05, 0], r: [0, 0, Math.PI / 2] },
        { g: sylinder(0.22, 0.17, 0.95, 12), farge: '#5f7f9c', p: [0.72, 2.05, 0], r: [0, 0, Math.PI / 2] },
        { g: new THREE.SphereGeometry(0.38, 32, 24), farge: '#e6c56b', p: [0, 2.68, 0] },
        { g: sylinder(0.66, 0.66, 0.06, 28), farge: '#7a5230', p: [0, 2.95, 0] },
        { g: sylinder(0.3, 0.38, 0.45, 24), farge: '#7a5230', p: [0, 3.18, 0] },
        { g: sylinder(0.385, 0.39, 0.1, 24), farge: '#b4232f', p: [0, 3.03, 0] },
        { g: boks(0.34, 0.3, 0.03), farge: '#c9803a', p: [0.12, 1.5, 0.43], r: [0, 0.25, 0.1] },
    ];
    for (const x of [-0.14, 0.14])
        d.push({ g: new THREE.SphereGeometry(0.055, 16, 12), farge: '#241c1a', p: [x, 2.73, 0.35] });
    d.push({ g: boks(0.24, 0.035, 0.03), farge: '#7a4a20', p: [0, 2.53, 0.36] });
    // Strå ut av ermer, krage og nederst på skjorta
    for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        d.push({
            g: kjegle(0.04, 0.5, 5),
            farge: i % 2 ? '#e3bb52' : '#cfa23c',
            p: [Math.cos(a) * 0.4, 0.95, Math.sin(a) * 0.4],
            r: [Math.PI + Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3],
        });
    }
    for (const s of [-1, 1])
        for (let i = 0; i < 7; i++)
            d.push({
                g: kjegle(0.035, 0.42, 5),
                farge: i % 2 ? '#e3bb52' : '#cfa23c',
                p: [s * 1.34, 2.05 + Math.sin(i * 0.9) * 0.1, Math.cos(i * 0.9) * 0.1],
                r: [0, 0, -s * (Math.PI / 2) + Math.sin(i * 1.7) * 0.3],
            });
    return d;
}

function veiviserDeler(): Del[] {
    return [
        { g: sylinder(0.09, 0.1, 3, 12), farge: '#744a26', p: [0, 1.5, 0] },
        { g: boks(1.9, 0.6, 0.12), farge: '#e08a2e', p: [0.35, 2.4, 0.1] },
        { g: new THREE.CylinderGeometry(0.42, 0.42, 0.12, 3), farge: '#e08a2e', p: [1.5, 2.4, 0.1], r: [Math.PI / 2, Math.PI / 2, 0] },
        { g: boks(1.1, 0.1, 0.04), farge: '#fff7e6', p: [0.35, 2.4, 0.18] },
    ];
}

function engDeler(): Del[] {
    const d: Del[] = [];
    for (let i = 0; i < 34; i++) {
        const x = -34 + i * 2.1 + Math.sin(i * 5.3) * 0.8;
        const z = -15 - Math.abs(Math.sin(i * 2.7)) * 9;
        const h = 2.6 + Math.abs(Math.sin(i * 3.1)) * 2.4;
        d.push({ g: sylinder(0.16, 0.22, 1.4, 7), farge: '#6b4a2c', p: [x, 0.6, z] });
        if (i % 3)
            d.push({
                g: new THREE.SphereGeometry(1.35, 14, 10),
                farge: i % 2 ? '#5f9150' : '#6f9f58',
                p: [x, 1.6 + h * 0.35, z],
                s: [1, h * 0.38, 1],
            });
        else d.push({ g: kjegle(1.15, h + 1.4, 9), farge: '#4a7a4c', p: [x, 1.2 + h * 0.6, z] });
    }
    for (let i = 0; i < 20; i++)
        d.push({ g: boks(0.14, 1, 0.14), farge: '#a07a4e', p: [-24 + i * 2.6, 0.5, -8.5] });
    for (const y of [0.45, 0.82])
        d.push({ g: boks(52, 0.1, 0.07), farge: '#b28a5c', p: [0.6, y, -8.4] });
    return d;
}

function Mesh({ lag }: { lag: () => Del[] }) {
    const g = useSamlet(lag);
    return (
        <mesh geometry={g}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

const START: V3 = [1.2, 1.5, 9.5];
const SVEV = new THREE.Vector3(3, 2.05, 11.5);

function PilMesh({
    pil,
    beat,
    playing,
}: {
    pil: Pil;
    beat: number;
    playing: boolean;
}) {
    const geo = useSamlet(pilDeler);
    const ref = useRef<THREE.Group>(null);
    const slutt = useMemo(() => {
        const [ax, ay] = pil.av ?? [0, 0];
        return new THREE.Vector3(PLASS[pil.til] + ax, 1.9 + ay, 1.05);
    }, [pil]);
    const fra = useMemo(() => (pil.svev !== undefined ? SVEV.clone() : v(...START)), [pil]);
    const synlig =
        (beat >= pil.beat || beat === pil.svev) && !(pil.slutt !== undefined && beat >= pil.slutt);
    useBeatTid(beat, playing, (t) => {
        const g = ref.current;
        if (!g) return;
        // Hopper eleven rett til en senere beat, sitter pila der den skal.
        const p = beat > pil.beat ? 1 : beat === pil.beat ? myk((t - 0.7) / 0.9) : 0;
        g.position.lerpVectors(fra, slutt, p);
        const bue = pil.svev !== undefined ? 0.5 : 1.1;
        g.position.y += Math.sin(p * Math.PI) * bue;
        const dx = slutt.x - fra.x;
        const dz = fra.z - slutt.z;
        const svever = p === 0 && pil.svev !== undefined;
        const sving = p >= 1 ? 0.35 : svever ? 0 : 1;
        g.rotation.y = -Math.atan2(dx, dz) * sving;
        // Svevende peker pila litt opp, så eleven ser hele skaftet og ikke bare fjærene.
        g.rotation.x = svever ? 0.75 : p > 0 && p < 1 ? Math.cos(p * Math.PI) * 0.3 : 0;
        // Når stråmannen velter, følger pila med ham (den ligger i samme gruppe der).
        g.scale.setScalar(pil.veltMed && p >= 1 ? 0 : 1);
    });
    return (
        <group ref={ref} visible={synlig}>
            <mesh geometry={geo}>
                <meshLambertMaterial vertexColors />
            </mesh>
        </group>
    );
}

function Scene({ modus, beat, playing }: { modus: Modus; beat: number; playing: boolean }) {
    useBeatKamera(beat, playing, kameraFor(modus));
    const skremsel = useRef<THREE.Group>(null);
    const person = useRef<THREE.Group>(null);
    const pilIStraa = useRef<THREE.Mesh>(null);
    const pilGeo = useSamlet(pilDeler);
    const personErSaken = modus === 'vitne' && beat === 2;
    useBeatTid(beat, playing, (t, dt) => {
        const s = skremsel.current;
        if (s) {
            const veltet =
                modus === 'straamann' &&
                (beat === 4 || (beat === 1 && t > 1.6) || (beat === 3 && t > 1.7));
            // Treffbeaten stopper midt i fallet, så eleven ser at det er pila som velter ham.
            const helt = beat === 3 ? -0.55 : -1.35;
            s.rotation.x = damp(s.rotation.x, veltet ? helt : 0, veltet ? 3.2 : 6, dt);
        }
        if (pilIStraa.current)
            pilIStraa.current.visible =
                modus === 'straamann' && (beat === 4 || (beat === 3 && t >= 1.6));
        const p = person.current;
        if (p) {
            p.position.x = damp(p.position.x, personErSaken ? 0 : PLASS.personen, 2.6, dt);
            p.position.z = damp(p.position.z, personErSaken ? 0.35 : 0, 2.6, dt);
            p.position.y = damp(p.position.y, personErSaken ? 1.05 : 0, 2.6, dt);
            p.scale.setScalar(damp(p.scale.x, personErSaken ? 0.45 : 1, 2.6, dt));
        }
    });
    const visStraa = modus !== 'person';
    const visSide = modus === 'prov' || modus === 'vitne';
    const gjett = modus === 'prov' && (beat === 1 || beat === 4);
    const navn = gjett || (modus === 'vitne' && beat === 0);
    return (
        <>
            <Himmel />
            <ambientLight intensity={0.9} />
            <Skyer />
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[300, 220]} />
                <meshLambertMaterial color="#86a95c" />
            </mesh>
            <Mesh lag={engDeler} />
            <group position={[PLASS.saken, 0, 0]}>
                <Mesh lag={blinkDeler} />
            </group>
            <Kontaktskygge pos={[PLASS.saken, 0.02, -0.2]} bredde={4} dybde={2.4} />
            <group
                ref={(g) => {
                    if (g && !person.current) g.position.x = PLASS.personen;
                    person.current = g;
                }}
            >
                <Mesh lag={personDeler} />
            </group>
            {!personErSaken && (
                <Kontaktskygge pos={[PLASS.personen, 0.02, 0]} bredde={3.4} dybde={2} />
            )}
            {visStraa && (
                <>
                    <group ref={skremsel} position={[PLASS.straamannen, 0, 0]}>
                        <Mesh lag={skremselDeler} />
                        <mesh ref={pilIStraa} geometry={pilGeo} position={[0, 1.9, 1.05]} visible={false}>
                            <meshLambertMaterial vertexColors />
                        </mesh>
                    </group>
                    <Kontaktskygge pos={[PLASS.straamannen, 0.02, 0]} bredde={3} dybde={2} />
                </>
            )}
            {visSide && (
                <group position={[PLASS.sidesporet, 0, 0]}>
                    <Mesh lag={veiviserDeler} />
                </group>
            )}
            {PILER[modus].map((p, i) => (
                <PilMesh key={i} pil={p} beat={beat} playing={playing} />
            ))}

            {modus === 'person' && beat === 0 && (
                <Merke pos={[0, 3.7, 0]} farge="#0f766e">
                    Det den andre sa
                </Merke>
            )}
            {modus === 'person' && beat === 1 && (
                <>
                    <Merke pos={[0, 3.7, 0]} farge="#0f766e">
                        Saken
                    </Merke>
                    <Merke pos={[-6, 3.75, 0]} farge="#7c3f8c">
                        Den som snakker
                    </Merke>
                </>
            )}
            {modus === 'prov' && beat === 2 && (
                <>
                    <Merke pos={[-6, 3.75, 0]} farge="#7c3f8c">
                        Amina
                    </Merke>
                    <Merke pos={[0, 3.7, 0]} farge="#0f766e">
                        Friminutt: ingen pil
                    </Merke>
                </>
            )}
            {modus === 'person' && beat === 2 && (
                <Merke pos={[-6, 3.75, 0]} farge="#7c3f8c">
                    14 år
                </Merke>
            )}
            {modus === 'person' && beat === 2 && (
                <Merke pos={[0, 3.7, 0]} farge="#0f766e">
                    Skatt: ingen pil
                </Merke>
            )}
            {modus === 'person' && beat === 4 && (
                <Merke pos={[0, 3.7, 0]} farge="#0f766e">
                    Rådet: ingen pil
                </Merke>
            )}
            {modus === 'straamann' && (beat === 3 || beat === 4) && (
                <Merke pos={[0, 3.7, 0]} farge="#0f766e">
                    Saken
                </Merke>
            )}
            {gjett && (
                <Merke pos={[3.75, 1.7, 11.5]} farge="#b4232f">
                    ?
                </Merke>
            )}
            {navn && (
                <>
                    <Merke pos={[PLASS.personen, 4, 0]} farge="#7c3f8c">
                        Personen
                    </Merke>
                    <Merke pos={[PLASS.saken, 4, 0]} farge="#0f766e">
                        Saken
                    </Merke>
                    <Merke pos={[PLASS.straamannen, 4, 0]} farge="#8a6410">
                        Stråmannen
                    </Merke>
                    <Merke pos={[PLASS.sidesporet, 4, 0]} farge="#b45309">
                        Sidesporet
                    </Merke>
                </>
            )}
        </>
    );
}

const GRONN = '#0f766e';
const ROD = '#b4232f';
const LILLA = '#7c3f8c';

function Tekster({ modus, beat }: { modus: Modus; beat: number }) {
    const n = `${modus}-${beat}`;
    switch (n) {
        case 'person-2':
            return (
                <Kort x={180} y={440} b={640} farge={LILLA} str={28}>
                    «Du er jo bare 14 år, hva vet du om skatt?»
                </Kort>
            );
        case 'person-3':
            return (
                <Kort x={560} y={200} b={390} hvem="Argumentum ad hominem" farge={LILLA} str={28}>
                    Et argument som handler om mennesket
                </Kort>
            );
        case 'person-4':
            return (
                <>
                    <Kort x={60} y={440} b={400} hvem="Svaret" farge={LILLA}>
                        «Du gjør det jo selv!»
                    </Kort>
                    <Kort x={520} y={440} b={420} hvem="Rådet" farge={GRONN} forsinkelse={0.8}>
                        Røyking er farlig
                    </Kort>
                </>
            );
        case 'straamann-0':
            return (
                <Kort x={40} y={215} b={350} hvem="Stråmann" farge="#8a6410" str={28}>
                    En mening den andre aldri har hatt
                </Kort>
            );
        case 'straamann-2':
            return (
                <Kort x={220} y={440} b={560} hvem="Én sier" farge={GRONN} str={28}>
                    «Vi bør ha færre biler i byen.»
                </Kort>
            );
        case 'straamann-3':
            return (
                <>
                    <Kort x={40} y={440} b={500} hvem="Én sier" farge={GRONN}>
                        «Vi bør ha færre biler i byen.»
                    </Kort>
                    <Kort x={570} y={440} b={390} hvem="En annen svarer" farge={ROD}>
                        «Vil du forby alle biler?»
                    </Kort>
                </>
            );
        case 'straamann-4':
            return (
                <Kort x={60} y={440} b={560} hvem="Ingen har svart på dette" farge={GRONN} str={28}>
                    «Vi bør ha færre biler i byen.»
                </Kort>
            );
        case 'prov-0':
            return (
                <Kort x={130} y={425} b={740} hvem="Amina" farge={GRONN}>
                    «Vi bør få lengre friminutt, fordi vi følger bedre med etter en pause.»
                </Kort>
            );
        case 'prov-1':
            return (
                <Kort x={240} y={440} b={520} hvem="Jonas" farge={ROD}>
                    «Det sier du bare fordi du er lat!»
                </Kort>
            );
        case 'prov-2':
            return (
                <Kort x={240} y={440} b={520} hvem="Jonas snakker om Amina" farge={LILLA}>
                    «Det sier du bare fordi du er lat!»
                </Kort>
            );
        case 'prov-3':
            return (
                <Kort x={130} y={425} b={740} hvem="Kasper" farge={GRONN}>
                    «Vi må få bruke mobilen i timen, fordi vi trenger den til å regne.»
                </Kort>
            );
        case 'prov-4':
            return (
                <Kort x={180} y={425} b={640} hvem="Live" farge="#1d4ed8">
                    «Den grunnen holder ikke. Vi har jo kalkulator på skolemaskinen.»
                </Kort>
            );
        case 'prov-5':
            return (
                <Kort x={180} y={425} b={640} hvem="Live svarer på grunnen til Kasper" farge={GRONN}>
                    «Den grunnen holder ikke. Vi har jo kalkulator på skolemaskinen.»
                </Kort>
            );
        case 'vitne-1':
            return (
                <Kort x={240} y={440} b={520} hvem="Advokaten" farge={LILLA}>
                    Vitnet har løyet i retten før
                </Kort>
            );
        case 'vitne-2':
            return (
                <Kort x={240} y={440} b={520} hvem="Saken" farge={GRONN} str={28}>
                    Kan vi stole på det vitnet sier?
                </Kort>
            );
        case 'vitne-3':
            return (
                <>
                    <Kort x={60} y={430} b={400} hvem="Ikke nok" farge={ROD} str={30}>
                        «Stråmann!»
                    </Kort>
                    <Kort x={490} y={430} b={450} hvem="Bedre" farge={GRONN} str={26} forsinkelse={0.9}>
                        Forklar hvorfor svaret bommer
                    </Kort>
                </>
            );
        default:
            return null;
    }
}

export function FeilBane({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    return (
        <div className="absolute inset-0">
            <Canvas flat resize={{ offsetSize: true }} dpr={[1, 1.25]} camera={{ fov: 42 }}>
                <Scene modus={props.modus} beat={beat} playing={playing} />
            </Canvas>
            <Overskrift tekst={TITLER[props.modus][beat] ?? ''} />
            <Flate>
                <Tekster key={`${props.modus}-${beat}`} modus={props.modus} beat={beat} />
            </Flate>
        </div>
    );
}
