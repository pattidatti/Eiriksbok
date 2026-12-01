import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { geoEquirectangular, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { guessTier } from '../../../../components/microgames/kit/quality';
import type { VisualProps } from '../../types';
import { ID, RUTE_NORD, RUTE_SUEZ, damp, rutePunkter, tilPunkt, type LngLat } from './felles';

/**
 * Jorda i 3D, sett ovenfra Nordpolen. Fire moduser:
 *
 * - `is`: havisen rundt Nordpolen, sommer og vinter, satellitten, isen i 2026, tynnere is.
 * - `rute`: Nordøstpassasjen mot ruten gjennom Suezkanalen, to skip, isen som stenger.
 * - `ressurser`: olje og gass, Russland og USA, urfolk i den europeiske og asiatiske delen.
 * - `kola`: Kolahalvøya og Nordflåten tett på, Ukraina 2022, flåten som blir.
 *
 * Isen er en skisse: en kalott rundt polen. Forholdet mellom 1980-tallet og 2026 er hentet
 * fra artikkelens ArktisKartet (iceRadius 130 og 92).
 */

type Modus = 'is' | 'rute' | 'ressurser' | 'kola';

const R = 5;
const GRAD = Math.PI / 180;
/** Isens vinkelradius fra polen (grader). */
const IS_VINTER = 20;
const IS_FOR = 15;
const IS_2026 = (IS_FOR * 92) / 130;

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

interface Merke {
    id: string;
    sted: LngLat;
    tekst: string;
    farge?: string;
}

interface Kort {
    tittel: string;
    tekst?: string;
}

/* ------------------------------------------------------------------ */
/* Hva som vises per beat                                              */
/* ------------------------------------------------------------------ */

function isFor(modus: Modus, beat: number) {
    if (modus === 'is') {
        if (beat === 0) return IS_VINTER;
        if (beat <= 2) return IS_FOR;
        return IS_2026;
    }
    if (modus === 'rute' && beat === 3) return IS_FOR + 2;
    return IS_2026;
}

function kortFor(modus: Modus, beat: number): Kort {
    if (modus === 'is') {
        return [
            { tittel: 'Havisen rundt Nordpolen' },
            { tittel: 'Sommer: isen smelter', tekst: 'Vinter: den fryser til igjen' },
            { tittel: 'Målt fra satellitter', tekst: 'siden 1978' },
            { tittel: 'September 2026', tekst: 'ca. 4,6 millioner km² is' },
            { tittel: 'Yngre og tynnere is', tekst: 'den isen som er igjen' },
        ][Math.min(beat, 4)];
    }
    if (modus === 'rute') {
        return [
            { tittel: 'Mindre is', tekst: 'lettere å komme fram i nord' },
            { tittel: 'Nordøstpassasjen', tekst: 'ca. 5600 km langs Russlands nordkyst' },
            {
                tittel: 'Europa til Asia',
                tekst: 'ca. en tredel kortere tid enn gjennom Suezkanalen',
            },
            {
                tittel: 'Ingen motorvei',
                tekst: 'stort sett bare åpen om sommeren, isen kan stenge den',
            },
            { tittel: '2023: rekord', tekst: '75 lasteskip seilte hele veien' },
            {
                tittel: 'Russland styrer trafikken',
                tekst: 'planen: isbrytere med atomkraft, åpent hele året',
            },
        ][Math.min(beat, 5)];
    }
    if (modus === 'ressurser') {
        return [
            { tittel: 'Olje og gass', tekst: 'under havbunnen i Arktis (skisse)' },
            { tittel: 'Russland og USA', tekst: 'henter allerede ut olje og gass i sine deler' },
            { tittel: 'Krangel og skader', tekst: 'om hvordan landet skal brukes, og på naturen' },
            {
                tittel: 'Ca. 850 000 fra urfolk',
                tekst: 'i den europeiske og asiatiske delen av Arktis',
            },
            { tittel: 'Ikke et kart med ressurser', tekst: 'men et hjem' },
        ][Math.min(beat, 4)];
    }
    return [
        { tittel: 'Kolahalvøya', tekst: 'Russlands Nordflåte' },
        { tittel: 'Nordflåten', tekst: 'den viktigste delen av Russlands atomvåpen på havet' },
        { tittel: 'Russland vil ha kontroll', tekst: 'over Barentshavet' },
        { tittel: '2022', tekst: 'full krig mot Ukraina. Mer spent i nord?' },
        { tittel: 'Friis: ganske stabilt', tekst: 'den militære aktiviteten i nord' },
        {
            tittel: 'Mange soldater sendt til Ukraina',
            tekst: 'flåten og flyene er fortsatt på Kola',
        },
    ][Math.min(beat, 5)];
}

function merkerFor(modus: Modus, beat: number): Merke[] {
    if (modus === 'is') {
        if (beat === 3)
            return [
                {
                    id: 'for',
                    sted: [150, 90 - IS_FOR + 1.5],
                    tekst: '1980-tallet (skisse)',
                    farge: '#475569',
                },
            ];
        return [];
    }
    if (modus === 'rute') {
        const m: Merke[] = [];
        if (beat >= 1)
            m.push({ id: 'passasje', sted: [95, 72], tekst: 'Nordøstpassasjen', farge: '#b45309' });
        if (beat === 2) {
            m.push({ id: 'suez', sted: [32.5, 27], tekst: 'Suezkanalen', farge: '#334155' });
            m.push({ id: 'europa', sted: [8, 50], tekst: 'Europa' });
            m.push({ id: 'asia', sted: [112, 34], tekst: 'Asia' });
        }
        if (beat === 5)
            m.push({ id: 'russland', sted: [95, 62], tekst: 'Russland', farge: '#b91c1c' });
        return m;
    }
    if (modus === 'ressurser') {
        const m: Merke[] = [];
        if (beat === 1 || beat === 2) {
            m.push({ id: 'ru', sted: [75, 64], tekst: 'Russland', farge: '#b91c1c' });
            m.push({ id: 'us', sted: [-152, 66], tekst: 'USA', farge: '#1d4ed8' });
        }
        if (beat >= 3)
            m.push({ id: 'samene', sted: [22, 66.6], tekst: 'Samene', farge: '#9a3412' });
        return m;
    }
    const m: Merke[] = [];
    if (beat <= 2 || beat === 4) {
        m.push({ id: 'kola', sted: [37.5, 66.9], tekst: 'Kolahalvøya', farge: '#b91c1c' });
        m.push({ id: 'norge', sted: [22.5, 69.4], tekst: 'Norge', farge: '#1d4ed8' });
    }
    if (beat === 2)
        m.push({ id: 'barents', sted: [44, 74.6], tekst: 'Barentshavet', farge: '#0f172a' });
    if (beat === 1 || beat === 4)
        m.push({ id: 'ubat', sted: [34.6, 70.9], tekst: 'Ubåter', farge: '#334155' });
    if (beat === 2) m.push({ id: 'ubat2', sted: [37.5, 74.0], tekst: 'Ubåter', farge: '#334155' });
    if (beat === 3 || beat === 5) {
        m.push({ id: 'ukraina', sted: [31.5, 48.5], tekst: 'Ukraina' });
        m.push({ id: 'kola2', sted: [36, 66.8], tekst: 'Kola', farge: '#b91c1c' });
    }
    return m;
}

interface Kamera {
    pos: THREE.Vector3;
    se: THREE.Vector3;
}

function kameraFor(modus: Modus, beat: number, t: number): Kamera {
    if (modus === 'is') {
        if (beat === 4)
            return { pos: tilPunkt(40, 52 + Math.min(t, 8) * 0.4, 10.5), se: v(0, 4.3, 0) };
        if (beat === 2) return { pos: tilPunkt(10, 55, 17), se: v(0, 2.4, 0) };
        if (beat === 0)
            return { pos: tilPunkt(30 + Math.min(t, 10) * 1.5, 80, 15.5), se: v(0, 3.4, 0) };
        return { pos: tilPunkt(30 + Math.min(t, 10) * 1.5, 66, 15.5), se: v(0, 2.6, 0) };
    }
    if (modus === 'rute') {
        if (beat === 0) return { pos: tilPunkt(90, 72, 15.5), se: v(0, 3.4, 0) };
        if (beat === 3) return { pos: tilPunkt(105, 66, 11.5), se: tilPunkt(105, 75, 3.9) };
        if (beat === 2)
            return { pos: tilPunkt(75, 46, 18.5), se: tilPunkt(75, 46, 0).add(v(0, 1.3, 0)) };
        return { pos: tilPunkt(110, 68, 13.5), se: tilPunkt(110, 77, 3.7) };
    }
    if (modus === 'ressurser') {
        if (beat >= 3)
            return { pos: tilPunkt(85 + Math.min(t, 10) * 1.2, 64, 13), se: tilPunkt(90, 74, 3.7) };
        return { pos: tilPunkt(150 - 40 * Math.min(1, beat), 70, 15), se: v(0, 3.4, 0) };
    }
    if (beat === 3 || beat === 5) return { pos: tilPunkt(38, 52, 11.5), se: tilPunkt(34, 59, 4.6) };
    if (beat === 0)
        return {
            pos: tilPunkt(33, 62.5, 7.6 - Math.min(t, 8) * 0.06),
            se: tilPunkt(33, 68.6, 4.95),
        };
    return { pos: tilPunkt(34, 63.5, 7.0), se: tilPunkt(34, 69.3, 4.95) };
}

/* ------------------------------------------------------------------ */
/* Teksturen: landene tegnet på et ekvirektangulært lerret             */
/* ------------------------------------------------------------------ */

type Variant = 'vanlig' | 'olje' | 'urfolk';

function lagTekstur(geos: GeoFeature[], variant: Variant) {
    const W = 4096;
    const H = 2048;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d')!;
    g.fillStyle = '#3f7fb4';
    g.fillRect(0, 0, W, H);
    const proj = geoEquirectangular()
        .scale(W / (2 * Math.PI))
        .translate([W / 2, H / 2]);
    const sti = geoPath(proj, g);
    const farge = (id: string) => {
        if (variant === 'olje') {
            if (id === ID.russland) return '#f2b8b0';
            if (id === ID.usa) return '#b9cdf3';
        }
        if (variant === 'vanlig' || variant === 'urfolk') {
            if (id === ID.russland) return '#efd9cf';
        }
        return '#efe7d2';
    };
    for (const geo of geos) {
        g.beginPath();
        sti(geo as never);
        g.fillStyle = farge(String(geo.id));
        g.fill();
        g.strokeStyle = '#a89a7c';
        g.lineWidth = 1.6;
        g.stroke();
    }
    if (variant === 'urfolk') {
        // Den europeiske og asiatiske delen av Arktis: land nord for polarsirkelen.
        const y0 = proj([0, 82])![1];
        const y1 = proj([0, 66.56])![1];
        g.save();
        g.beginPath();
        g.rect(proj([4, 0])![0], y0, proj([180, 0])![0] - proj([4, 0])![0], y1 - y0);
        g.rect(0, y0, proj([-168, 0])![0], y1 - y0);
        g.clip();
        for (const geo of geos) {
            const id = String(geo.id);
            if (![ID.norge, ID.sverige, ID.finland, ID.russland].includes(id)) continue;
            g.beginPath();
            sti(geo as never);
            g.fillStyle = '#f59e0b';
            g.fill();
        }
        g.restore();
    }
    // Polarsirkelen, stiplet.
    const yp = proj([0, 66.56])![1];
    g.setLineDash([14, 12]);
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, yp);
    g.lineTo(W, yp);
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
}

/* ------------------------------------------------------------------ */
/* 3D-delene                                                          */
/* ------------------------------------------------------------------ */

const IS_VERT = /* glsl */ `
varying vec3 vPos;
varying vec3 vNormal;
void main() {
    vPos = normalize(position);
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const IS_FRAG = /* glsl */ `
uniform float grense;
uniform float alfa;
uniform vec3 farge;
varying vec3 vPos;
varying vec3 vNormal;
void main() {
    float a = atan(vPos.z, vPos.x);
    float kant = 1.0 - (1.0 - grense) * (1.0 + 0.10 * sin(a * 7.0) + 0.07 * sin(a * 13.0 + 1.3));
    if (vPos.y < kant) discard;
    float lys = 0.78 + 0.22 * clamp(dot(vNormal, normalize(vec3(0.3, 0.9, 0.4))), 0.0, 1.0);
    gl_FragColor = vec4(farge * lys, alfa);
}`;

/** Havisen: et skall der alt sør for grensen er skjært bort. */
function Isen({
    vinkel,
    alfa,
    farge,
    r,
}: {
    vinkel: number;
    alfa: number;
    farge: string;
    r: number;
}) {
    const mat = useRef<THREE.ShaderMaterial>(null);
    const [uniforms] = useState(() => ({
        grense: { value: Math.cos(vinkel * GRAD) },
        alfa: { value: alfa },
        farge: { value: new THREE.Color(farge) },
    }));
    const forste = useRef(true);
    useFrame((_, raw) => {
        const m = mat.current;
        if (!m) return;
        const dt = Math.min(raw, 0.05);
        const mal = Math.cos(vinkel * GRAD);
        const u = m.uniforms;
        if (forste.current) {
            u.grense.value = mal;
            forste.current = false;
        }
        u.grense.value = damp(u.grense.value, mal, 1.6, dt);
        u.alfa.value = damp(u.alfa.value, alfa, 2, dt);
        (u.farge.value as THREE.Color).lerp(new THREE.Color(farge), 1 - Math.exp(-2 * dt));
    });
    return (
        <mesh renderOrder={2}>
            <sphereGeometry args={[r, 128, 48, 0, Math.PI * 2, 0, 0.7]} />
            <shaderMaterial
                ref={mat}
                vertexShader={IS_VERT}
                fragmentShader={IS_FRAG}
                uniforms={uniforms}
                transparent
                depthWrite={false}
            />
        </mesh>
    );
}

/** Et rør langs en rute på kula, som tegnes opp med `andel` (0-1). */
function Rute({
    steder,
    farge,
    tykk,
    andel,
}: {
    steder: LngLat[];
    farge: string;
    tykk: number;
    andel: number;
}) {
    const geo = useMemo(() => {
        const kurve = new THREE.CatmullRomCurve3(rutePunkter(steder, R * 1.012, 10));
        return new THREE.TubeGeometry(kurve, 400, tykk, 6, false);
    }, [steder, tykk]);
    useEffect(() => () => geo.dispose(), [geo]);
    const mat = useRef<THREE.MeshBasicMaterial>(null);
    const vist = useRef(0);
    const meshRef = useRef<THREE.Mesh>(null);
    useFrame((_, raw) => {
        const dt = Math.min(raw, 0.05);
        vist.current = damp(vist.current, andel, andel > vist.current ? 0.9 : 6, dt);
        if (andel >= 0.999 && vist.current > 0.995) vist.current = 1;
        const m = meshRef.current;
        if (!m) return;
        const n = geo.index ? geo.index.count : 0;
        const del = Math.floor((n / 6) * vist.current) * 6;
        m.geometry.setDrawRange(0, del);
        m.visible = vist.current > 0.002;
        if (mat.current) mat.current.color.lerp(new THREE.Color(farge), 1 - Math.exp(-3 * dt));
    });
    return (
        <mesh ref={meshRef} geometry={geo} renderOrder={3}>
            <meshBasicMaterial ref={mat} color={farge} />
        </mesh>
    );
}

/** Punkt langs en rute etter avstand (0-1), og retningen videre. */
function langs(punkter: THREE.Vector3[], lengder: number[], f: number) {
    const total = lengder[lengder.length - 1];
    const mal = Math.max(0, Math.min(1, f)) * total;
    let i = 1;
    while (i < lengder.length - 1 && lengder[i] < mal) i++;
    const a = punkter[i - 1];
    const b = punkter[i];
    const t = (mal - lengder[i - 1]) / Math.max(1e-6, lengder[i] - lengder[i - 1]);
    return { p: a.clone().lerp(b, t), mot: b.clone() };
}

function useRuteMal(steder: LngLat[]) {
    return useMemo(() => {
        const punkter = rutePunkter(steder, R * 1.02, 10);
        const lengder = [0];
        for (let i = 1; i < punkter.length; i++)
            lengder.push(lengder[i - 1] + punkter[i].distanceTo(punkter[i - 1]));
        return { punkter, lengder };
    }, [steder]);
}

/** Legger en gruppe flatt på kula i punktet, med nesa mot `mot`. */
function leggPa(g: THREE.Object3D, p: THREE.Vector3, mot: THREE.Vector3) {
    g.position.copy(p);
    g.up.copy(p).normalize();
    g.lookAt(mot);
}

function Skip({ farge, stor = false }: { farge: string; stor?: boolean }) {
    const s = stor ? 3.6 : 2.6;
    return (
        <group scale={[s, s, s]}>
            <mesh position={[0, 0.03, 0]}>
                <boxGeometry args={[0.11, 0.06, 0.34]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 0.06, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.055, 0.09, 4]} />
                <meshStandardMaterial color={farge} />
            </mesh>
            <mesh position={[0, 0.09, -0.08]}>
                <boxGeometry args={[0.09, 0.07, 0.1]} />
                <meshStandardMaterial color="#f8fafc" />
            </mesh>
        </group>
    );
}

/** Et skip som går langs ruta. `fra`/`til` er andeler, `varighet` sekunder. */
function SkipLangs({
    steder,
    fra,
    til,
    varighet,
    farge,
    stor,
    synlig,
    beat,
    playing,
}: {
    steder: LngLat[];
    fra: number;
    til: number;
    varighet: number;
    farge: string;
    stor?: boolean;
    synlig: boolean;
    beat: number;
    playing: boolean;
}) {
    const { punkter, lengder } = useRuteMal(steder);
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const g = ref.current;
        if (!g) return;
        g.visible = synlig;
        const k = Math.min(1, tid.current / varighet);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const { p, mot } = langs(punkter, lengder, fra + (til - fra) * e);
        leggPa(g, p, mot);
    });
    return (
        <group ref={ref}>
            <Skip farge={farge} stor={stor} />
        </group>
    );
}

/** En kalott (rund flekk) på kula. */
function Flekk({
    sted,
    vinkel,
    farge,
    alfa,
    synlig,
}: {
    sted: LngLat;
    vinkel: number;
    farge: string;
    alfa: number;
    synlig: boolean;
}) {
    const ref = useRef<THREE.Mesh>(null);
    const mat = useRef<THREE.MeshBasicMaterial>(null);
    const q = useMemo(
        () =>
            new THREE.Quaternion().setFromUnitVectors(
                v(0, 1, 0),
                tilPunkt(sted[0], sted[1], 1).normalize()
            ),
        [sted]
    );
    useFrame((_, raw) => {
        const dt = Math.min(raw, 0.05);
        const m = mat.current;
        if (!m || !ref.current) return;
        m.opacity = damp(m.opacity, synlig ? alfa : 0, 3, dt);
        ref.current.visible = m.opacity > 0.01;
    });
    return (
        <mesh ref={ref} quaternion={q} renderOrder={1}>
            <sphereGeometry args={[R * 1.006, 32, 6, 0, Math.PI * 2, 0, vinkel * GRAD]} />
            <meshBasicMaterial ref={mat} color={farge} transparent opacity={0} depthWrite={false} />
        </mesh>
    );
}

/** Noe som står på kula (rigg, hus, fly), og vokser fram når det skal vises. */
function PaKula({
    sted,
    synlig,
    children,
    retning = 0,
}: {
    sted: LngLat;
    synlig: boolean;
    children: ReactNode;
    retning?: number;
}) {
    const ref = useRef<THREE.Group>(null);
    const [plass] = useState(() => {
        const p = tilPunkt(sted[0], sted[1], R * 1.003);
        const mot = tilPunkt(
            sted[0] + Math.sin(retning) * 0.5,
            sted[1] + Math.cos(retning) * 0.5,
            R * 1.003
        );
        return { p, mot };
    });
    const skala = useRef(0);
    useFrame((_, raw) => {
        const dt = Math.min(raw, 0.05);
        const g = ref.current;
        if (!g) return;
        skala.current = damp(skala.current, synlig ? 1 : 0, 5, dt);
        if (synlig && skala.current > 0.97) skala.current = 1;
        leggPa(g, plass.p, plass.mot);
        g.scale.setScalar(Math.max(0.001, skala.current));
        g.visible = skala.current > 0.01;
    });
    return <group ref={ref}>{children}</group>;
}

function Rigg() {
    return (
        <group>
            <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[0.2, 0.04, 0.2]} />
                <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0, 0.16, 0]}>
                <cylinderGeometry args={[0.015, 0.04, 0.26, 4]} />
                <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0.3, 0]}>
                <sphereGeometry args={[0.035, 12, 8]} />
                <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.8} />
            </mesh>
        </group>
    );
}

function Hus() {
    return (
        <group>
            <mesh position={[0, 0.035, 0]}>
                <boxGeometry args={[0.08, 0.07, 0.08]} />
                <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={0.7} />
            </mesh>
            <mesh position={[0, 0.09, 0]} rotation={[0, Math.PI / 4, 0]}>
                <coneGeometry args={[0.07, 0.05, 4]} />
                <meshStandardMaterial color="#7c2d12" />
            </mesh>
        </group>
    );
}

function Ubat() {
    return (
        <group>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <capsuleGeometry args={[0.022, 0.16, 6, 12]} />
                <meshStandardMaterial color="#cbd5e1" emissive="#64748b" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0, 0.03, 0.02]}>
                <boxGeometry args={[0.014, 0.035, 0.045]} />
                <meshStandardMaterial color="#111827" />
            </mesh>
        </group>
    );
}

function Fly() {
    return (
        <group>
            <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[0.025, 0.02, 0.14]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
            <mesh position={[0, 0.02, 0.01]}>
                <boxGeometry args={[0.15, 0.008, 0.035]} />
                <meshStandardMaterial color="#475569" />
            </mesh>
        </group>
    );
}

/** Ubåtene: ved kysten, så ut i Barentshavet. */
function Ubater({ beat, modusKola }: { beat: number; modusKola: boolean }) {
    const ved: LngLat[] = [
        [33.2, 70.25],
        [34.6, 70.15],
        [36.0, 70.05],
    ];
    const ute: LngLat[] = [
        [33.5, 72.4],
        [37.5, 73.2],
        [41, 72.2],
    ];
    const refs = useRef<(THREE.Group | null)[]>([]);
    const pos = useRef<LngLat[]>(ved.map((p) => [...p] as LngLat));
    const skala = useRef(0);
    useFrame((_, raw) => {
        const dt = Math.min(raw, 0.05);
        const synlig = modusKola && beat >= 1;
        skala.current = damp(skala.current, synlig ? 1 : 0, 4, dt);
        if (synlig && skala.current > 0.97) skala.current = 1;
        ved.forEach((v0, i) => {
            const mal = beat === 2 ? ute[i] : v0;
            const p = pos.current[i];
            p[0] = damp(p[0], mal[0], 0.9, dt);
            p[1] = damp(p[1], mal[1], 0.9, dt);
            const g = refs.current[i];
            if (!g) return;
            const pkt = tilPunkt(p[0], p[1], R * 1.002);
            const mot = tilPunkt(p[0] + 1.2, p[1] + 0.15, R * 1.002);
            leggPa(g, pkt, mot);
            g.scale.setScalar(Math.max(0.001, skala.current));
            g.visible = skala.current > 0.01;
        });
    });
    return (
        <>
            {ved.map((_, i) => (
                <group
                    key={i}
                    ref={(g) => {
                        refs.current[i] = g;
                    }}
                >
                    <group scale={[1.9, 1.9, 1.9]}>
                        <Ubat />
                    </group>
                </group>
            ))}
        </>
    );
}

function Satellitt({ synlig, beat, playing }: { synlig: boolean; beat: number; playing: boolean }) {
    const ref = useRef<THREE.Group>(null);
    const tid = useRef(0);
    const forrige = useRef(-1);
    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            tid.current = 0;
        }
        tid.current += dt;
        const g = ref.current;
        if (!g) return;
        g.visible = synlig;
        // Over polen i en bue, som stopper på toppen.
        const a = 0.05 + Math.min(1, tid.current / 6) * 0.3;
        const r = R * 1.3;
        const u = v(0, 1, 0);
        const w = tilPunkt(10, 0, 1);
        g.position.copy(u.multiplyScalar(Math.cos(a) * r).add(w.multiplyScalar(Math.sin(a) * r)));
        g.lookAt(0, 0, 0);
    });
    return (
        <group ref={ref} scale={[1.2, 1.2, 1.2]}>
            <mesh>
                <boxGeometry args={[0.28, 0.28, 0.4]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.5} />
            </mesh>
            {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 0.55, 0, 0]}>
                    <boxGeometry args={[0.7, 0.32, 0.02]} />
                    <meshStandardMaterial
                        color="#1e3a8a"
                        emissive="#1e40af"
                        emissiveIntensity={0.3}
                    />
                </mesh>
            ))}
            <mesh position={[0, 0, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.12, 0.2, 16, 1, true]} />
                <meshStandardMaterial color="#cbd5e1" side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
}

const OLJE: LngLat[] = [
    [40, 73.5],
    [68, 74.5],
    [-147, 71.5],
    [-165, 71],
    [128, 75],
];
const RIGGER: LngLat[] = [
    [72, 70.6],
    [56, 68.6],
    [-150, 70.2],
];
const SKADE: LngLat[] = [
    [73.5, 69.3],
    [57.5, 67.4],
    [-148, 69.2],
];
const HJEM: LngLat[] = [
    [23.5, 69.5],
    [19, 68.2],
    [27.5, 68.6],
    [33.5, 68.2],
    [53, 67.6],
    [66.6, 66.8],
    [86, 69.4],
    [102.5, 71.9],
    [128.9, 71.6],
    [150, 70.5],
    [161.3, 68.7],
    [175, 67.2],
];
const FLY: LngLat[] = [
    [33.2, 68.3],
    [33.9, 68.15],
];

function Scene({
    modus,
    beat,
    playing,
    teksturer,
    merker,
    plasser,
}: {
    modus: Modus;
    beat: number;
    playing: boolean;
    teksturer: Record<Variant, THREE.Texture> | null;
    merker: Merke[];
    plasser: (id: string, x: number, y: number, synlig: boolean) => void;
}) {
    const { camera, size } = useThree();
    const beatTid = useRef(0);
    const forrige = useRef(-1);
    const forste = useRef(true);
    const se = useRef(v(0, 0, 0));
    const klode = useRef<THREE.Group>(null);

    useFrame((_, raw) => {
        const dt = playing ? Math.min(raw, 0.05) : 0;
        if (forrige.current !== beat) {
            forrige.current = beat;
            beatTid.current = 0;
        }
        beatTid.current += dt;
        const k = kameraFor(modus, beat, beatTid.current);
        if (forste.current) {
            camera.position.copy(k.pos);
            se.current.copy(k.se);
            forste.current = false;
        } else {
            const a = 1 - Math.exp(-1.3 * Math.min(raw, 0.05));
            camera.position.lerp(k.pos, a);
            se.current.lerp(k.se, a);
        }
        camera.up.set(0, 1, 0);
        camera.lookAt(se.current);
        camera.updateMatrixWorld();

        // DOM-merker: projiser og skjul dem på baksiden av kloden.
        const cam = camera.position;
        for (const m of merker) {
            const p = tilPunkt(m.sted[0], m.sted[1], R * 1.02);
            const n = p.clone().normalize();
            const foran = n.dot(cam.clone().sub(p).normalize()) > 0.15;
            const s = p.project(camera);
            const x = ((s.x + 1) / 2) * size.width;
            const y = ((1 - s.y) / 2) * size.height;
            plasser(m.id, x, y, foran && y > size.height * 0.3 && y < size.height * 0.95);
        }
    });

    const variant: Variant =
        modus === 'ressurser' ? (beat >= 3 ? 'urfolk' : beat >= 1 ? 'olje' : 'vanlig') : 'vanlig';
    const tekstur = teksturer?.[variant] ?? null;

    const isFarge = modus === 'is' && beat === 4 ? '#bfe3f7' : '#f8fbff';
    const isAlfa = modus === 'is' && beat === 4 ? 0.62 : 0.94;

    const vis = {
        nord: modus === 'rute' && beat >= 1,
        innUt: modus === 'rute' && beat >= 2,
        suez: modus === 'rute' && beat === 2,
    };
    const passasjeFarge =
        modus === 'rute' && beat === 3
            ? '#ef4444'
            : modus === 'rute' && beat === 5
              ? '#b91c1c'
              : '#f59e0b';
    const iNord = RUTE_NORD.findIndex((p) => p[0] === 40);
    const iBering = RUTE_NORD.findIndex((p) => p[0] === -169.5);

    return (
        <>
            <color attach="background" args={['#0b1426']} />
            <ambientLight intensity={0.9} />
            <directionalLight position={[8, 12, 10]} intensity={1.1} />
            <Stars radius={60} depth={20} count={900} factor={2.5} fade speed={0} />
            <group ref={klode}>
                <mesh>
                    <sphereGeometry args={[R, 96, 64]} />
                    {tekstur ? (
                        <meshLambertMaterial map={tekstur} />
                    ) : (
                        <meshLambertMaterial color="#3f7fb4" />
                    )}
                </mesh>
                <mesh>
                    <sphereGeometry args={[R * 1.06, 48, 32]} />
                    <meshBasicMaterial
                        color="#60a5fa"
                        transparent
                        opacity={0.12}
                        side={THREE.BackSide}
                    />
                </mesh>
                {modus === 'is' && (
                    <Isen
                        vinkel={beat === 3 ? IS_FOR : 0.01}
                        alfa={beat === 3 ? 0.3 : 0}
                        farge="#e2e8f0"
                        r={R * 1.0025}
                    />
                )}
                <Isen vinkel={isFor(modus, beat)} alfa={isAlfa} farge={isFarge} r={R * 1.004} />

                {modus === 'rute' && (
                    <>
                        <Rute
                            steder={RUTE_NORD.slice(0, iNord + 1)}
                            farge="#f8fafc"
                            tykk={0.03}
                            andel={vis.innUt ? 1 : 0}
                        />
                        <Rute
                            steder={RUTE_NORD.slice(iNord, iBering + 1)}
                            farge={passasjeFarge}
                            tykk={0.055}
                            andel={vis.nord ? 1 : 0}
                        />
                        <Rute
                            steder={RUTE_NORD.slice(iBering)}
                            farge="#f8fafc"
                            tykk={0.03}
                            andel={vis.innUt ? 1 : 0}
                        />
                        <Rute
                            steder={RUTE_SUEZ}
                            farge="#94a3b8"
                            tykk={0.035}
                            andel={vis.suez ? 1 : 0}
                        />
                        {/* Beat 2: samme start, nordskipet er framme når Suez-skipet er to tredeler på vei. */}
                        <SkipLangs
                            steder={RUTE_NORD}
                            fra={0}
                            til={1}
                            varighet={7}
                            farge="#f59e0b"
                            synlig={beat === 2}
                            beat={beat}
                            playing={playing}
                        />
                        <SkipLangs
                            steder={RUTE_SUEZ}
                            fra={0}
                            til={2 / 3}
                            varighet={7}
                            farge="#64748b"
                            synlig={beat === 2}
                            beat={beat}
                            playing={playing}
                        />
                        <SkipLangs
                            steder={RUTE_NORD}
                            fra={0.32}
                            til={0.42}
                            varighet={4}
                            farge="#f59e0b"
                            synlig={beat === 3}
                            beat={beat}
                            playing={playing}
                        />
                        <SkipLangs
                            steder={RUTE_NORD}
                            fra={0.2}
                            til={0.62}
                            varighet={10}
                            farge="#f59e0b"
                            synlig={beat === 4 || beat === 1}
                            beat={beat}
                            playing={playing}
                        />
                        <SkipLangs
                            steder={RUTE_NORD}
                            fra={0.3}
                            til={0.47}
                            varighet={8}
                            farge="#f59e0b"
                            synlig={beat === 5}
                            beat={beat}
                            playing={playing}
                        />
                        <SkipLangs
                            steder={RUTE_NORD}
                            fra={0.335}
                            til={0.505}
                            varighet={8}
                            farge="#b91c1c"
                            stor
                            synlig={beat === 5}
                            beat={beat}
                            playing={playing}
                        />
                    </>
                )}

                {modus === 'ressurser' && (
                    <>
                        {OLJE.map((s, i) => (
                            <Flekk
                                key={i}
                                sted={s}
                                vinkel={3.2}
                                farge="#d97706"
                                alfa={0.55}
                                synlig={beat === 0}
                            />
                        ))}
                        {RIGGER.map((s, i) => (
                            <PaKula key={i} sted={s} synlig={beat === 1 || beat === 2}>
                                <group scale={[1.6, 1.6, 1.6]}>
                                    <Rigg />
                                </group>
                            </PaKula>
                        ))}
                        {SKADE.map((s, i) => (
                            <Flekk
                                key={i}
                                sted={s}
                                vinkel={1.6}
                                farge="#1c1917"
                                alfa={0.7}
                                synlig={beat === 2}
                            />
                        ))}
                        {HJEM.map((s, i) => (
                            <PaKula key={i} sted={s} synlig={beat === 4}>
                                <group scale={[1.5, 1.5, 1.5]}>
                                    <Hus />
                                </group>
                            </PaKula>
                        ))}
                    </>
                )}

                {modus === 'kola' && (
                    <>
                        <Flekk
                            sted={[39, 73]}
                            vinkel={5.5}
                            farge="#dc2626"
                            alfa={0.28}
                            synlig={beat === 2}
                        />
                        <Flekk
                            sted={[31.5, 49]}
                            vinkel={2.6}
                            farge="#facc15"
                            alfa={0.6}
                            synlig={beat === 3 || beat === 5}
                        />
                        {FLY.map((s, i) => (
                            <PaKula
                                key={i}
                                sted={s}
                                synlig={beat === 5 || beat === 4}
                                retning={0.4}
                            >
                                <group scale={[1.4, 1.4, 1.4]}>
                                    <Fly />
                                </group>
                            </PaKula>
                        ))}
                        {beat === 5 && (
                            <Rute
                                steder={[
                                    [36, 66.6],
                                    [34.5, 58],
                                    [33, 50.5],
                                ]}
                                farge="#facc15"
                                tykk={0.03}
                                andel={1}
                            />
                        )}
                    </>
                )}
                <Ubater beat={beat} modusKola={modus === 'kola' && beat !== 3} />
                <Satellitt synlig={modus === 'is' && beat === 2} beat={beat} playing={playing} />
            </group>
        </>
    );
}

export function NordomradeneKlode({ beat, playing, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'is';
    const dpr = useMemo<[number, number]>(
        () => (guessTier().tier === 'lav' ? [1, 1] : [1, 1.5]),
        []
    );
    const { geographies } = useFilmVerden();
    const teksturer = useMemo(() => {
        if (!geographies.length) return null;
        const geos = geographies as GeoFeature[];
        return {
            vanlig: lagTekstur(geos, 'vanlig'),
            olje: modus === 'ressurser' ? lagTekstur(geos, 'olje') : lagTekstur(geos, 'vanlig'),
            urfolk: modus === 'ressurser' ? lagTekstur(geos, 'urfolk') : lagTekstur(geos, 'vanlig'),
        } as Record<Variant, THREE.Texture>;
    }, [geographies, modus]);
    useEffect(
        () => () => {
            if (teksturer) Object.values(teksturer).forEach((t) => t.dispose());
        },
        [teksturer]
    );

    const merker = merkerFor(modus, beat);
    const kort = kortFor(modus, beat);
    const merkeRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const plasser = useCallback((id: string, x: number, y: number, synlig: boolean) => {
        const el = merkeRefs.current[id];
        if (!el) return;
        el.style.transform = `translate(${x}px, ${y}px)`;
        el.style.opacity = synlig ? '1' : '0';
    }, []);

    return (
        <div className="absolute inset-0 overflow-hidden bg-[#0b1426]">
            <Canvas
                resize={{ offsetSize: true }}
                dpr={dpr}
                camera={{ fov: 40, position: [0, 12, 12], near: 0.1, far: 200 }}
            >
                <Scene
                    modus={modus}
                    beat={beat}
                    playing={playing}
                    teksturer={teksturer}
                    merker={merker}
                    plasser={plasser}
                />
            </Canvas>
            {merker.map((m) => (
                <div
                    key={m.id}
                    ref={(el) => {
                        merkeRefs.current[m.id] = el;
                    }}
                    className="absolute left-0 top-0 pointer-events-none"
                    style={{ opacity: 0, transition: 'opacity 0.4s' }}
                >
                    <div
                        className="px-3 py-1 rounded-xl bg-white/90 shadow-lg text-2xl font-black whitespace-nowrap"
                        style={{ color: m.farge ?? '#0f172a', transform: 'translate(-50%, -120%)' }}
                    >
                        {m.tekst}
                    </div>
                </div>
            ))}
            <div className="absolute inset-x-0 top-[4%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${modus}-${beat}`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="px-6 py-3 rounded-2xl bg-white/95 shadow-xl text-center"
                        style={{ maxWidth: '80%' }}
                    >
                        <div className="text-3xl font-black text-slate-900">{kort.tittel}</div>
                        {kort.tekst && (
                            <div className="text-xl font-semibold text-slate-600 mt-1">
                                {kort.tekst}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
            {(modus === 'is' || (modus === 'rute' && beat === 3)) && (
                <div className="absolute left-[3%] bottom-[4%] px-3 py-1 rounded-lg bg-slate-900/70 text-slate-100 text-lg font-semibold">
                    Isen er en skisse
                </div>
            )}
        </div>
    );
}
