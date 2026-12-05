import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';

/**
 * Landene som dominobrikker på et bord. Tre moduser:
 * - allianser: brikkene samler seg i to lag på en vippe som står i balanse. Til slutt velter
 *   en liten brikke i midten, og alle de andre velter med.
 * - juli: rekka står klar. Tyskland lover støtte, Serbia får ultimatum, og Østerrike-Ungarn
 *   velter mot Serbia.
 * - kjede: brikkene velter én etter én, med datoen over, til hele rekka ligger.
 * Merkelappene er DOM over lerretet, plassert med kameraets projeksjon. På vippa står de over
 * brikkene. I rekka (juli og kjede) står de som navneskilt på bordet foran foten, for en brikke
 * som velter, ville ellers dratt merket over naboen.
 */

type Modus = 'allianser' | 'juli' | 'kjede';

const BLA = '#2563eb';
const ROD = '#dc2626';
const NOYTRAL = '#a8a29e';
const GRA = '#94a3b8';

const H = 3;
const B = 0.5;
const D = 1.7;
const AVSTAND = 2.3;
/** Vinkelen en brikke får når den lener seg mot den neste. */
const LENER = Math.asin((AVSTAND - B) / H);

interface Brikke {
    id: string;
    navn: string;
    farge: string;
}

const BRIKKER: Brikke[] = [
    { id: 'ou', navn: 'Østerrike-Ungarn', farge: ROD },
    { id: 'serbia', navn: 'Serbia', farge: NOYTRAL },
    { id: 'russland', navn: 'Russland', farge: BLA },
    { id: 'tyskland', navn: 'Tyskland', farge: ROD },
    { id: 'frankrike', navn: 'Frankrike', farge: BLA },
    { id: 'belgia', navn: 'Belgia', farge: NOYTRAL },
    { id: 'storbritannia', navn: 'Storbritannia', farge: BLA },
    { id: 'italia', navn: 'Italia', farge: ROD },
    { id: 'krangel', navn: 'En liten krangel', farge: '#f59e0b' },
];

/** Plassen i rekka i juli og kjeden (Italia og krangelen er ikke med). */
const REKKE = ['ou', 'serbia', 'russland', 'tyskland', 'frankrike', 'belgia', 'storbritannia'];
const rekkeX = (id: string) => (REKKE.indexOf(id) - 3) * AVSTAND;

/** Når hver brikke velter i kjeden, og datoen som står over. */
const VELTER: Record<string, { beat: number; dato: string }> = {
    ou: { beat: 0, dato: '28. juli' },
    serbia: { beat: 0, dato: '28. juli' },
    russland: { beat: 2, dato: '1. august' },
    tyskland: { beat: 2, dato: '1. august' },
    frankrike: { beat: 3, dato: '3. august' },
    belgia: { beat: 5, dato: '4. august' },
    storbritannia: { beat: 5, dato: '4. august' },
};

interface Mal {
    x: number;
    z: number;
    y: number;
    /** Helling rundt z-aksen. Negativ = velter mot +x. */
    vipp: number;
    farge: string;
    synlig: boolean;
    skala: number;
}

const VIPPE_Y = 0.6;

function mal(modus: Modus, beat: number, b: Brikke): Mal {
    if (modus === 'allianser') {
        const lag: Record<string, { x: number; side: -1 | 1 }> = {
            storbritannia: { x: -8.8, side: -1 },
            frankrike: { x: -6.2, side: -1 },
            russland: { x: -3.6, side: -1 },
            tyskland: { x: 3.6, side: 1 },
            ou: { x: 6.2, side: 1 },
            italia: { x: 8.8, side: 1 },
        };
        if (b.id === 'krangel') {
            return {
                x: 0,
                z: 0,
                y: VIPPE_Y,
                vipp: beat >= 4 ? -1.45 : 0,
                farge: b.farge,
                synlig: beat >= 4,
                skala: 0.6,
            };
        }
        const l = lag[b.id];
        if (!l) return { x: 0, z: 0, y: 0, vipp: 0, farge: GRA, synlig: false, skala: 1 };
        const iLag = (beat >= 1 && l.side === -1) || (beat >= 2 && l.side === 1);
        // Før lagene finnes, står brikkene spredt og grå.
        const spredt: Record<string, number> = {
            storbritannia: -3.6,
            frankrike: -8.8,
            russland: -6.2,
            tyskland: 8.8,
            ou: 3.6,
            italia: 6.2,
        };
        const x = iLag ? l.x : spredt[b.id];
        // Til slutt: krangelen i midten velter, og lagene velter utover.
        const vipp = beat >= 4 ? -l.side * (Math.abs(l.x) > 8 ? 1.45 : LENER) : 0;
        return {
            x,
            z: 0,
            y: VIPPE_Y,
            vipp,
            farge: iLag ? b.farge : GRA,
            synlig: true,
            skala: 1,
        };
    }
    if (!REKKE.includes(b.id)) return { x: 0, z: 0, y: 0, vipp: 0, farge: GRA, synlig: false, skala: 1 };
    const x = rekkeX(b.id);
    let vipp = 0;
    if (modus === 'juli') {
        if (b.id === 'serbia' && beat === 5) vipp = 0.08;
        if (b.id === 'ou' && beat >= 6) vipp = -LENER;
        if (b.id === 'serbia' && beat >= 6) vipp = -0.12;
    } else {
        const v = VELTER[b.id];
        if (v.beat <= beat) vipp = b.id === 'storbritannia' ? -1.45 : -LENER;
        // Russland mobiliserer: brikken vakler, men faller først når Tyskland erklærer krig.
        if (b.id === 'russland' && beat === 1) vipp = -0.12;
        // Belgia vakler idet planen nevnes.
        if (b.id === 'belgia' && beat === 4) vipp = -0.1;
    }
    return { x, z: 0, y: 0, vipp, farge: b.farge, synlig: true, skala: 1 };
}

function kameraFor(modus: Modus, beat: number): { pos: THREE.Vector3; se: THREE.Vector3 } {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    if (modus === 'allianser') {
        if (beat === 1) return { pos: v(-10, 6, 13), se: v(-5.5, 2.2, 0) };
        if (beat === 2) return { pos: v(5, 6, 14), se: v(6.2, 2.2, 0) };
        return { pos: v(-1.5, 8, 23), se: v(0, 1.8, 0) };
    }
    if (modus === 'juli') {
        if (beat === 0) return { pos: v(-6, 8, 20), se: v(0, 1.8, 0) };
        if (beat <= 2) return { pos: v(-8, 7, 17), se: v(-1.5, 1.8, 0) };
        return { pos: v(-11, 6, 13), se: v(-4.5, 1.8, 0) };
    }
    // kjede: følg den brikken som velter nå
    const fokus = [-4.6, -2.3, 0, 2.3, 4.6, 5.8][Math.min(beat, 5)];
    if (beat >= 6) return { pos: v(-1, 9, 19), se: v(0, 0.6, 0) };
    return { pos: v(fokus - 6, 6, 13), se: v(fokus, 1.6, 0) };
}

const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

interface Merke {
    id: string;
    tekst: string;
    x: number;
    y: number;
    farge: string;
    synlig: boolean;
}

function Scene({
    modus,
    beat,
    playing,
    setMerker,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    setMerker: (m: Merke[]) => void;
}) {
    const { camera, size } = useThree();
    const grupper = useRef<(THREE.Group | null)[]>([]);
    const materialer = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
    const vippe = useRef<THREE.Group>(null);
    const beatTid = useRef(0);
    const forrigeBeat = useRef(-1);
    const kamSe = useRef(new THREE.Vector3());
    const forste = useRef(true);
    const sistMerket = useRef('');
    const farge = useMemo(() => new THREE.Color(), []);
    const tmp = useMemo(() => new THREE.Vector3(), []);

    useFrame((_, rawDt) => {
        const dt = playing ? Math.min(rawDt, 0.05) : 0;
        if (beat !== forrigeBeat.current) {
            forrigeBeat.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const forsteBilde = forste.current;
        const steg = forsteBilde ? 1000 : dt;

        BRIKKER.forEach((b, i) => {
            const g = grupper.current[i];
            const m = materialer.current[i];
            if (!g || !m) return;
            const mål = mal(modus, beat, b);
            g.visible = mål.synlig;
            g.position.x = damp(g.position.x, mål.x, 2.2, steg);
            g.position.z = damp(g.position.z, mål.z, 2.2, steg);
            g.position.y = mål.y;
            // Velting går fortere enn flytting, og akselererer som en ekte brikke.
            g.rotation.z = damp(g.rotation.z, mål.vipp, 3.2, steg);
            g.scale.setScalar(mål.skala);
            farge.set(mål.farge);
            m.color.lerp(farge, forsteBilde ? 1 : 1 - Math.exp(-3 * dt));
            // Tyskland lyser når løftet gis.
            const gløder = modus === 'juli' && b.id === 'tyskland' && beat >= 1 && beat <= 2;
            m.emissive.set(gløder ? '#f59e0b' : '#000000');
            m.emissiveIntensity = gløder ? 0.35 + 0.25 * Math.sin(beatTid.current * 4) : 0;
        });
        if (vippe.current) vippe.current.visible = modus === 'allianser';

        const mål = kameraFor(modus, beat);
        const k = forsteBilde ? 1 : 1 - Math.exp(-1.3 * dt);
        forste.current = false;
        camera.position.lerp(mål.pos, k);
        kamSe.current.lerp(mål.se, k);
        camera.lookAt(kamSe.current);
        camera.updateMatrixWorld();

        // Merkelapper: over brikken på vippa, foran foten i rekka. Projisert til skjermen.
        const merker: Merke[] = [];
        BRIKKER.forEach((b, i) => {
            const g = grupper.current[i];
            if (!g || !g.visible) return;
            if (modus === 'allianser') {
                // Fast høyde over foten, så merkene står jevnt også når brikkene ligger.
                tmp.set(g.position.x, g.position.y + H * g.scale.y + 0.5, g.position.z);
            } else {
                // Foten flytter seg ikke når brikken velter.
                tmp.set(g.position.x, 0, g.position.z + D / 2 + 0.25);
            }
            tmp.project(camera);
            merker.push({
                id: b.id,
                tekst: b.navn,
                x: Math.round(((tmp.x + 1) / 2) * size.width),
                y: Math.round(((1 - tmp.y) / 2) * size.height),
                farge: mal(modus, beat, b).farge,
                synlig: tmp.z < 1,
            });
        });
        const nokkel = merker.map((m) => `${m.id}${m.x >> 2},${m.y >> 2}`).join('|') + beat;
        if (nokkel !== sistMerket.current) {
            sistMerket.current = nokkel;
            setMerker(merker);
        }
    });

    return (
        <>
            <color attach="background" args={['#e9e2d3']} />
            <fog attach="fog" args={['#e9e2d3', 30, 70]} />
            <ambientLight intensity={0.75} />
            <directionalLight position={[8, 14, 10]} intensity={1.5} color="#fff3dc" />
            <hemisphereLight args={['#ffffff', '#7c5a3a', 0.4]} />
            {/* Bordet */}
            <mesh position={[0, -0.25, 0]}>
                <boxGeometry args={[40, 0.5, 14]} />
                <meshStandardMaterial color="#8a5a35" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[34, 10]} />
                <meshStandardMaterial color="#2f5d46" roughness={0.95} />
            </mesh>
            {/* Vippa: en planke på en kile, i balanse */}
            <group ref={vippe}>
                <mesh position={[0, VIPPE_Y - 0.15, 0]}>
                    <boxGeometry args={[21, 0.3, 2.6]} />
                    <meshStandardMaterial color="#d6b88a" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.22, 0]} rotation={[0, 0, Math.PI / 4]}>
                    <boxGeometry args={[0.55, 0.55, 2.4]} />
                    <meshStandardMaterial color="#6b4a2c" />
                </mesh>
            </group>
            {BRIKKER.map((b, i) => (
                <group
                    key={b.id}
                    ref={(g) => {
                        grupper.current[i] = g;
                    }}
                >
                    <mesh position={[0, H / 2, 0]}>
                        <boxGeometry args={[B, H, D]} />
                        <meshStandardMaterial
                            ref={(m) => {
                                materialer.current[i] = m;
                            }}
                            color={GRA}
                            roughness={0.45}
                        />
                    </mesh>
                    {/* Hvit stripe og prikker, så det ser ut som en dominobrikke */}
                    {[1, -1].map((side) => (
                        <group key={side} position={[(side * B) / 2 + side * 0.006, 0, 0]} rotation={[0, (side * Math.PI) / 2, 0]}>
                            <mesh position={[0, H / 2, 0]}>
                                <planeGeometry args={[D * 0.8, 0.07]} />
                                <meshBasicMaterial color="#f8fafc" />
                            </mesh>
                            {[0.75, 2.25].map((y) => (
                                <mesh key={y} position={[0, y, 0]}>
                                    <circleGeometry args={[0.16, 16]} />
                                    <meshBasicMaterial color="#f8fafc" />
                                </mesh>
                            ))}
                        </group>
                    ))}
                </group>
            ))}
        </>
    );
}

/**
 * Løfter merkene så ingen to bokser overlapper på skjermen. Hvert merke prøver høyder
 * nedenfra og opp og tar den første som er ledig, regnet i ekte skjermrektangler.
 */
function plasserMerker(
    merker: Merke[],
    modus: Modus,
    beat: number,
    tittel: string | null,
    bildeBredde: number,
    bildeHoyde: number
) {
    const under = modus !== 'allianser';
    const plassert: { v: number; h: number; o: number; u: number }[] = [];
    // Kortene i juli står øverst til høyre; ingen merkelapp under dem.
    if ((modus === 'juli' && beat >= 1 && beat <= 5) || (modus === 'kjede' && beat >= 6)) {
        plassert.push({ v: bildeBredde * 0.96 - 340, h: bildeBredde * 0.96, o: 0, u: bildeHoyde * 0.04 + 150 });
    }
    const ut: { m: Merke; loft: number; dato: string | null }[] = [];
    const tittelHoyre = 30 + (tittel?.length ?? 0) * 15 + 60;
    [...merker]
        .sort((a, b) => (under ? a.x - b.x : b.y - a.y))
        .forEach((m) => {
            // Datoen står bare under brikken som velter nå. Oversikten til slutt har eget kort.
            const velter = VELTER[m.id];
            const dato =
                modus === 'kjede' && m.id === 'russland' && beat === 1
                    ? 'mobiliserer'
                    : modus === 'kjede' && velter && velter.beat === beat
                      ? velter.dato
                      : null;
            const italia = modus === 'allianser' && m.id === 'italia' && beat >= 2;
            const bredde = Math.max(m.tekst.length * 11.5 + 24, dato ? dato.length * 11.5 + 16 : 0, italia ? 190 : 0);
            const hoyde = 34 + (dato ? 30 : 0) + (italia ? 26 : 0);
            const v = m.x - bredde / 2;
            const h = m.x + bredde / 2;
            // Aldri ut av bildet til siden.
            if (v < 8 || h > bildeBredde - 8) return;
            const steg = hoyde / 2 + 4;
            const faktorer = under ? [0, -2, -4, -6, -1, -3, -5, 2, 4] : [0, 1, 2, 3, 4, 5, 6, -1, -2, -3];
            for (const faktor of faktorer) {
                const loft = faktor * steg;
                // Over: boksen henger over punktet. Under: boksen starter i punktet og går ned.
                const o = under ? m.y - loft : m.y - loft - hoyde;
                const u = o + hoyde;
                if (u > bildeHoyde - 8) continue;
                // Aldri oppå tittelen øverst til venstre, og aldri ut av bildet.
                if (v < tittelHoyre && o < 110) continue;
                if (o < 10) continue;
                const kolliderer = plassert.some((p) => v < p.h + 8 && h > p.v - 8 && o < p.u + 6 && u > p.o - 6);
                if (kolliderer) continue;
                plassert.push({ v, h, o, u });
                ut.push({ m, loft, dato });
                return;
            }
        });
    return ut;
}

const TITLER: Record<Modus, (string | null)[]> = {
    allianser: ['Hvem holder med hvem?', 'Trippelententen', 'Trippelalliansen', 'Maktbalanse', 'Én faller, de andre kan følge'],
    juli: ['Juli 1914', 'Trenger ryggdekning', '5. juli: blankofullmakt', '23. juli: ultimatum', 'Harde krav', 'Ikke alle krav', '28. juli: krig mot Serbia'],
    kjede: ['Løfter og krigsplaner', 'Russland mobiliserer', '1. august', '3. august', 'Schlieffen-planen', '4. august', 'Under en uke'],
};

export function OpptaktDomino({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'kjede';
    const dpr = useMemo<[number, number]>(() => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]), []);
    const [merker, setMerker] = useState<Merke[]>([]);
    const [bredde, setBredde] = useState(1000);
    const [bildeHoyde, setBildeHoyde] = useState(562);
    const titler = TITLER[modus];
    const tittel = titler[Math.min(beat, titler.length - 1)];

    // Hvilke merkelapper vises: i nærbilder bare brikkene i fokus, ellers alle (vekselvis høyde).
    const vis = (id: string) => {
        if (modus === 'allianser') {
            if (id === 'krangel') return beat >= 4;
            // I nærbildene: bare laget kameraet ser på.
            if (beat === 1) return ['storbritannia', 'frankrike', 'russland'].includes(id);
            if (beat === 2) return ['tyskland', 'ou', 'italia'].includes(id);
            return true;
        }
        return REKKE.includes(id);
    };

    return (
        <div
            className="absolute inset-0"
            ref={(el) => {
                if (el && el.offsetWidth && el.offsetWidth !== bredde) setBredde(el.offsetWidth);
                if (el && el.offsetHeight && el.offsetHeight !== bildeHoyde) setBildeHoyde(el.offsetHeight);
            }}
        >
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 42, near: 0.5, far: 200, position: [0, 6, 19] }}
                gl={{ antialias: true }}
            >
                <Scene modus={modus} beat={beat} playing={playing} setMerker={setMerker} />
            </Canvas>
            {plasserMerker(
                merker.filter((m) => m.synlig && vis(m.id)),
                modus,
                beat,
                tittel,
                bredde,
                bildeHoyde
            ).map(({ m, loft, dato }) => (
                <div
                    key={m.id}
                    className={`absolute -translate-x-1/2 ${modus === 'allianser' ? '-translate-y-full' : ''} flex flex-col items-center text-center pointer-events-none`}
                    style={{ left: m.x, top: m.y - loft, transition: 'left 0.2s, top 0.2s' }}
                >
                    {dato && (
                        <div className="text-lg font-black text-slate-900 whitespace-nowrap mb-0.5 px-1.5 rounded bg-white/85">{dato}</div>
                    )}
                    <div
                        className="px-2.5 py-0.5 rounded-lg text-white font-black text-lg whitespace-nowrap shadow-md"
                        style={{ background: m.farge === GRA ? '#64748b' : m.farge === NOYTRAL ? '#78716c' : m.farge }}
                    >
                        {m.tekst}
                    </div>
                    {modus === 'allianser' && m.id === 'italia' && beat >= 2 && (
                        <div className="text-base font-black text-slate-900 whitespace-nowrap mt-0.5 px-1.5 rounded bg-white/90">byttet side i 1915</div>
                    )}
                </div>
            ))}
            <AnimatePresence mode="wait">
                {tittel && (
                    <motion.div
                        key={`${modus}-${tittel}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute px-6 py-2.5 rounded-2xl bg-white/95 text-slate-900 font-black text-3xl shadow-xl whitespace-nowrap"
                        style={{ top: '4%', left: '3%' }}
                    >
                        {tittel}
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {modus === 'juli' && (beat === 3 || beat === 4) && (
                    <motion.div
                        key="ultimatum"
                        initial={{ opacity: 0, rotate: -6, y: 20 }}
                        animate={{ opacity: 1, rotate: -3, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute rounded-xl bg-amber-50 border-2 border-amber-800 shadow-2xl px-6 py-4 text-amber-950"
                        style={{ right: '4%', top: '4%', width: 320 }}
                    >
                        <div className="font-black text-2xl">ULTIMATUM</div>
                        <div className="text-lg font-semibold mt-1">Et siste krav som må godtas</div>
                        <div className="text-lg font-semibold mt-2 text-amber-950">Fra Østerrike-Ungarn til Serbia</div>
                    </motion.div>
                )}
                {modus === 'kjede' && beat >= 6 && (
                    <motion.div
                        key="uke"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute rounded-xl bg-white/95 border-l-8 border-red-600 shadow-2xl px-6 py-4 text-slate-900"
                        style={{ right: '4%', top: '4%', width: 340 }}
                    >
                        <div className="font-black text-2xl">28. juli til 4. august</div>
                        <div className="text-lg font-semibold mt-1">Fra krig på Balkan til storkrig i Europa</div>
                    </motion.div>
                )}
                {modus === 'juli' && beat === 1 && (
                    <motion.div
                        key="sporsmal"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute rounded-xl bg-white/95 border-l-8 border-red-600 shadow-2xl px-6 py-4 text-slate-900"
                        style={{ right: '4%', top: '4%', width: 340 }}
                    >
                        <div className="text-lg font-semibold">Østerrike-Ungarn spør Tyskland:</div>
                        <div className="font-black text-2xl mt-1">Støtter dere oss?</div>
                    </motion.div>
                )}
                {modus === 'juli' && beat === 5 && (
                    <motion.div
                        key="svar"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute rounded-xl bg-white/95 border-l-8 border-stone-500 shadow-2xl px-6 py-4 text-slate-900"
                        style={{ right: '4%', top: '4%', width: 340 }}
                    >
                        <div className="font-black text-2xl">Serbias svar</div>
                        <div className="text-lg font-semibold mt-1">
                            <span className="text-green-700 font-black">✓</span>&nbsp;Ja til de fleste kravene
                        </div>
                        <div className="text-lg font-semibold">
                            <span className="text-red-600 font-black">✗</span>&nbsp;Nei til noen
                        </div>
                        <div className="text-lg font-black text-red-700 mt-1">Ikke nok for Østerrike-Ungarn</div>
                    </motion.div>
                )}
                {modus === 'juli' && beat === 2 && (
                    <motion.div
                        key="lofte"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute rounded-xl bg-white/95 border-l-8 border-amber-500 shadow-2xl px-6 py-4 text-slate-900"
                        style={{ right: '4%', top: '4%', width: 340 }}
                    >
                        <div className="font-black text-2xl">Full støtte</div>
                        <div className="text-lg font-semibold mt-1">uansett hva Østerrike-Ungarn gjør</div>
                    </motion.div>
                )}
                {modus === 'allianser' && beat === 3 && (
                    <motion.div
                        key="balanse"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute left-1/2 -translate-x-1/2 rounded-xl bg-white/95 shadow-2xl px-6 py-3 text-slate-900 text-center"
                        style={{ bottom: '8%' }}
                    >
                        <div className="font-black text-2xl">Begge sider har mektige venner</div>
                        <div className="text-lg font-semibold">Da tør ingen å starte</div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
