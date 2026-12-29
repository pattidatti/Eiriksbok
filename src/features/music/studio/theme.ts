import { useInsertionEffect } from 'react';
import { flushSync } from 'react-dom';
import { create } from 'zustand';
import { contrast, readable, toHex, type Shade } from './color';
import './theme.css';

/* Utseendet i Studio. Fargene regnes ut fra noen få valg og legges oppå temaet til resten av
   Eiriksbok mens Studio er åpent. Velger eleven det lyse, står alt som i tema.css. */

export interface Theme {
    id: string;
    name: string;
    dark: boolean;
    /** Hvor lys bakgrunnen er, og hvor langt det er mellom flatene. */
    ground: number;
    step: number;
}

export const THEMES: Theme[] = [
    { id: 'lys', name: 'Lys', dark: false, ground: 1, step: 1 },
    { id: 'dis', name: 'Dis', dark: false, ground: 0.885, step: 1.15 },
    { id: 'skumring', name: 'Skumring', dark: true, ground: 0.36, step: 0.95 },
    { id: 'mork', name: 'Mørk', dark: true, ground: 0.245, step: 1 },
    { id: 'natt', name: 'Natt', dark: true, ground: 0.125, step: 1.1 },
];

export const TONES = [
    { id: 'kald', name: 'Kald', h: 262, c: 1 },
    { id: 'noytral', name: 'Nøytral', h: 262, c: 0 },
    { id: 'varm', name: 'Varm', h: 62, c: 0.75 },
] as const;
type ToneId = (typeof TONES)[number]['id'];

export interface Look {
    /** Temaet om dagen og temaet i mørket. `follow` lar maskinen bestemme hvilket. */
    light: string;
    dark: string;
    night: boolean;
    follow: boolean;
    tone: ToneId;
    strong: boolean;
    /** Fra -1 til 1, der 0 er vanlig. */
    bright: number;
    /** 1 er vanlig. */
    color: number;
    grid: number;
    /** Grader rundt fargehjulet. */
    hue: number;
}

const USUAL: Look = {
    light: 'lys',
    dark: 'mork',
    night: false,
    follow: false,
    tone: 'kald',
    strong: false,
    bright: 0,
    color: 1,
    grid: 1,
    hue: 0,
};

const KEY = 'studio-utseende';
const system = window.matchMedia('(prefers-color-scheme: dark)');

function read(): Look {
    try {
        const found = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<
            Record<keyof Look, unknown>
        >;
        const theme = (id: unknown, dark: boolean, rest: string) =>
            THEMES.find((t) => t.id === id && t.dark === dark)?.id ?? rest;
        const num = (v: unknown, min: number, max: number, rest: number) =>
            typeof v === 'number' && v >= min && v <= max ? v : rest;
        return {
            light: theme(found.light, false, USUAL.light),
            dark: theme(found.dark, true, USUAL.dark),
            night: found.night === true,
            follow: found.follow === true,
            tone: TONES.find((t) => t.id === found.tone)?.id ?? USUAL.tone,
            strong: found.strong === true,
            bright: num(found.bright, -1, 1, USUAL.bright),
            color: num(found.color, 0, 1.5, USUAL.color),
            grid: num(found.grid, 0, 2, USUAL.grid),
            hue: num(found.hue, -180, 180, USUAL.hue),
        };
    } catch {
        return USUAL;
    }
}

/** `stamp` telles opp når fargene er byttet, så lerretene tegnes på nytt. */
export const useTheme = create<Look & { stamp: number }>(() => ({ ...read(), stamp: 0 }));
export const useThemeStamp = (): number => useTheme((s) => s.stamp);

export function themeOf(look: Look): Theme {
    const dark = look.follow ? system.matches : look.night;
    const id = dark ? look.dark : look.light;
    return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/* --- Fargene ---------------------------------------------------------------------------- */

/** Fargene sporene kan ha. De er de samme i alle temaene, men blender ikke i mørket. */
const TRACKS: Record<string, Shade> = {
    gul: { l: 0.884, c: 0.152, h: 90 },
    himmel: { l: 0.885, c: 0.061, h: 256 },
    korall: { l: 0.733, c: 0.169, h: 36 },
    'emerald-300': { l: 0.845, c: 0.143, h: 165 },
    'violet-300': { l: 0.757, c: 0.108, h: 291 },
    'rose-300': { l: 0.81, c: 0.117, h: 12 },
    'orange-300': { l: 0.837, c: 0.128, h: 66 },
    'teal-200': { l: 0.91, c: 0.096, h: 180 },
    'indigo-300': { l: 0.816, c: 0.086, h: 260 },
};

/** Kildene i Prisme, se prisme/sources.ts. I mørket må de være lysere for å synes. */
const SOURCES = Object.entries({
    e1: 262,
    e2: 62,
    e3: 185,
    l1: 16,
    l2: 305,
    l3: 235,
    slag: 130,
    hoyde: 50,
    slump: 88,
}).map(([id, h]) => [`kilde-${id}`, { l: 0.76, c: id === 'hoyde' ? 0.02 : 0.14, h }] as const);

/** Alle fargene temaet setter, som navn og hex. */
export function paletteOf(look: Look, theme = themeOf(look)): Record<string, string> {
    const tone = TONES.find((t) => t.id === look.tone)!;
    const { dark } = theme;
    const way = (dark ? 1 : -1) * (look.strong ? 1.3 : 1);
    const lit = theme.ground + look.bright * (dark ? 0.09 : 0.11);
    const ground = Math.min(1, Math.max(0.04, look.strong ? lit + (dark ? -0.08 : 0.06) : lit));
    const ink = (l: number): Shade => ({ l, c: tone.c * (dark ? 0.015 : 0.06), h: tone.h });
    const blekk = look.strong ? ink(dark ? 1 : 0.1) : ink(dark ? 0.945 : 0.245);
    /** Flate som ligger et stykke unna bakgrunnen. Fargetonen synes best midt på skalaen. */
    const flat = (by: number): Shade => {
        let l = ground + way * by * theme.step * (dark ? 1 : 0.5);
        // Lyse valg i et mørkt tema stopper før teksten blir vanskelig å lese.
        while (dark && l > 0 && contrast({ l, c: 0, h: 0 }, blekk) < 5) l -= 0.01;
        return {
            l,
            c:
                tone.c *
                (dark
                    ? 0.028
                    : 0.012 + (1 - Math.max(l, 0.86)) * 0.14 - (1 - Math.max(ground, 0.86)) * 0.1),
            h: tone.h,
        };
    };
    const side: Shade = ground > 0.995 ? { l: 1, c: 0, h: 0 } : flat(0);
    const [band, pille, valgt] = [flat(0.035), flat(0.085), flat(0.13)];
    // Undertekst skal kunne leses på alle flatene, også på den som er valgt.
    const dempet = readable(ink(dark ? 0.72 : 0.48), valgt, look.strong ? 7 : 4.6);
    const linje = look.strong ? readable(flat(0.3), side, 3) : flat(dark ? 0.17 : 0.24);
    const aksent = readable(
        dark ? { l: 0.72, c: 0.14, h: 262 } : { l: 0.525, c: 0.216, h: 264 },
        pille,
        4.6
    );
    const warn = readable({ l: dark ? 0.74 : 0.5, c: 0.17, h: 15 }, pille, 4.6);
    const good = readable({ l: dark ? 0.78 : 0.48, c: 0.14, h: 162 }, pille, 4.6);
    const grid = flat((dark ? 0.12 : 0.24) * look.grid);
    const colors = Object.entries(TRACKS).map(([name, shade]) => [
        name,
        {
            // Klippene skal skille seg fra bakgrunnen også når den er grå.
            l: shade.l * (dark ? 0.93 : 1 - (1 - ground) * 0.45),
            c: shade.c * look.color,
            h: shade.h + look.hue,
        },
    ]) as [string, Shade][];
    const all: Record<string, Shade> = {
        blekk,
        dempet,
        side,
        band,
        pille,
        valgt,
        linje,
        aksent,
        rute: grid,
        takt: flat((dark ? 0.22 : 0.42) * Math.min(1.6, look.grid)),
        'slate-200': flat(0.075),
        'slate-400': flat(dark ? 0.33 : 0.62),
        'slate-500': flat(dark ? 0.42 : 0.85),
        'slate-800': { ...blekk, l: blekk.l + (dark ? -0.08 : 0.08) },
        'rose-100': { l: dark ? 0.36 : 0.94, c: dark ? 0.09 : 0.03, h: 12 },
        'rose-200': { l: dark ? 0.43 : 0.89, c: dark ? 0.11 : 0.058, h: 10 },
        'rose-600': warn,
        'rose-700': warn,
        'emerald-700': good,
        // Store mørke flater, som toppen over scenene, skal ikke bli hvite i mørket.
        topp: dark ? flat(0.21) : blekk,
        paa: dark ? { ...side, l: Math.min(side.l, 0.2) } : { l: 1, c: 0, h: 0 },
        'fag-historie-svak': { l: dark ? ground + 0.09 : 0.976, c: 0.036, h: 95 },
        ...Object.fromEntries(colors),
        ...(dark && Object.fromEntries(SOURCES)),
    };
    return Object.fromEntries(Object.entries(all).map(([name, shade]) => [name, toHex(shade)]));
}

const isUsual = (look: Look) =>
    themeOf(look).id === 'lys' &&
    look.tone === 'kald' &&
    !look.strong &&
    look.bright === 0 &&
    look.color === 1 &&
    look.grid === 1 &&
    look.hue === 0;

let set: string[] = [];

function clear(): void {
    const { style, dataset } = document.documentElement;
    set.forEach((name) => style.removeProperty(name));
    set = [];
    style.colorScheme = '';
    delete dataset.studioTema;
    delete dataset.studioMork;
}

/** Legger fargene på siden. */
function paint(look: Look): void {
    clear();
    if (isUsual(look)) return;
    const { style, dataset } = document.documentElement;
    const theme = themeOf(look);
    Object.entries(paletteOf(look, theme)).forEach(([name, hex]) => {
        // De siste er kopier som ikke endres inne i en farget flate.
        for (const at of [`--color-${name}`, `--studio-${name}`]) {
            style.setProperty(at, hex);
            set.push(at);
        }
    });
    style.colorScheme = theme.dark ? 'dark' : 'light';
    dataset.studioTema = theme.id;
    if (theme.dark) dataset.studioMork = '';
}

/** Endrer utseendet. Med et punkt på skjermen åpner det nye temaet seg som en sirkel derfra. */
export function changeLook(part: Partial<Look>, from?: { x: number; y: number }): void {
    const next = { ...useTheme.getState(), ...part };
    const put = () => {
        paint(next);
        useTheme.setState({ ...part, stamp: next.stamp + 1 });
    };
    try {
        const { stamp: _, ...look } = next;
        localStorage.setItem(KEY, JSON.stringify(look));
    } catch {
        // Uten lagring gjelder valget bare til siden lukkes.
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!from || calm || !document.startViewTransition) return put();
    const page = document.documentElement;
    page.dataset.studioBytter = '';
    const change = document.startViewTransition(() => flushSync(put));
    const { x, y } = from;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    change.ready
        .then(() =>
            page.animate(
                { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
                {
                    duration: 480,
                    easing: 'cubic-bezier(0.3, 0, 0.1, 1)',
                    pseudoElement: '::view-transition-new(root)',
                }
            )
        )
        .catch(() => undefined);
    void change.finished.finally(() => delete page.dataset.studioBytter);
}

export function pickTheme(theme: Theme, from?: { x: number; y: number }): void {
    changeLook(
        { [theme.dark ? 'dark' : 'light']: theme.id, night: theme.dark, follow: false },
        from
    );
}

/** Bytter mellom det lyse og det mørke temaet eleven brukte sist. */
export function flipTheme(): void {
    const look = useTheme.getState();
    changeLook(
        { night: !themeOf(look).dark, follow: false },
        { x: innerWidth / 2, y: innerHeight / 2 }
    );
}

export const resetLook = () => changeLook(USUAL);

/** Fargene gjelder bare mens Studio er åpent. Må ligge på før lerretene tegnes. */
export function useStudioTheme(): void {
    useInsertionEffect(() => {
        paint(useTheme.getState());
        const changed = () => useTheme.getState().follow && changeLook({});
        system.addEventListener('change', changed);
        return () => {
            system.removeEventListener('change', changed);
            clear();
        };
    }, []);
}
