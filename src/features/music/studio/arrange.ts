import { allBlocks, blockTrack, findBlock, roleOf, type Role } from './blocks/blocks';
import { recipeFor } from './blocks/song';
import {
    BEATS_PER_BAR,
    clamp,
    clipEnd,
    newClip,
    newId,
    type Clip,
    type Note,
    type Project,
    type Track,
} from './model';

/* Fra rader i rutenettet til en hel låt: deler etter hverandre, med hver sin energi og overgang. */

export type Way = '' | 'fyll' | 'stigning' | 'pause' | 'smell' | 'alt';
export const WAYS: { id: Way; name: string; text: string }[] = [
    { id: '', name: 'Rett over', text: 'Neste del begynner uten forvarsel' },
    { id: 'fyll', name: 'Trommefyll', text: 'Trommene varsler neste del i den siste takta' },
    {
        id: 'stigning',
        name: 'Stigning',
        text: 'En lyd stiger mot neste del, som starter med et smell',
    },
    { id: 'pause', name: 'Kort pause', text: 'Alt blir stille i to slag rett før neste del' },
    { id: 'smell', name: 'Smell', text: 'Neste del begynner med et smell' },
    {
        id: 'alt',
        name: 'Alt sammen',
        text: 'Stigning, pause og smell. Størst effekt før et refreng',
    },
];

export interface Part {
    id: string;
    name: string;
    /** Raden i rutenettet delen henter klippene fra. */
    scene: number;
    bars: number;
    /** Sporene som er tatt ut i denne delen. */
    out: string[];
    /** Hvordan delen går over i den neste. */
    way: Way;
}

export const LENGTHS = [2, 4, 8, 12, 16, 24, 32];

/* --- Energi --------------------------------------------------------------------- */

const WEIGHT: Record<Role, number> = {
    trommer: 3,
    bass: 2.2,
    akkorder: 1.8,
    melodi: 1.8,
    perk: 1,
    pynt: 0.6,
};

/** Hvor mye et klipp løfter låta. Tunge spor og tette rytmer teller mest. */
function power(track: Track, clip: Clip): number {
    const role = roleOf(track);
    const force = findBlock(clip.kloss)?.force;
    const busy = force ? force / 3 : clamp(0.35 + clip.notes.length / clip.src / 6, 0.35, 1);
    return (role ? WEIGHT[role] : 2) * (clip.audio ? 0.8 : busy);
}
const total = (project: Project) =>
    project.tracks.reduce((sum, track) => {
        const all = [...track.slots, ...track.clips].flatMap((c) => (c && !c.off ? [c] : []));
        return sum + Math.max(0, ...all.map((c) => power(track, c)));
    }, 0) || 1;

export const playsIn = (project: Project, { scene, out }: Pick<Part, 'scene' | 'out'>): Track[] =>
    project.tracks.filter((t) => t.slots[scene] && !t.slots[scene]!.off && !out.includes(t.id));

export const energyOf = (project: Project, part: Pick<Part, 'scene' | 'out'>): number =>
    playsIn(project, part).reduce((sum, t) => sum + power(t, t.slots[part.scene]!), 0) /
    total(project);

/** Energien på et sted på tidslinja, fra 0 til 1. */
export function energyAt(project: Project, from: number, to: number): number {
    const middle = (from + to) / 2;
    const sum = project.tracks.reduce((all, track) => {
        const clip = track.mute
            ? undefined
            : track.clips.find((c) => !c.off && c.at <= middle && clipEnd(c) > middle);
        return all + (clip ? power(track, clip) : 0);
    }, 0);
    return clamp(sum / total(project), 0, 1);
}

/* --- Forslag til form ------------------------------------------------------------ */

const filledScenes = (project: Project) =>
    project.scenes.map((_, i) => i).filter((i) => project.tracks.some((t) => t.slots[i]));
const plain = (name: string) => name.replace(/ \d+$/, '').toLowerCase();
const isPeak = (name: string) => ['refreng', 'drop'].includes(plain(name));

/** Radene slik de står, etter hverandre. */
export function partsFromScenes(project: Project): Part[] {
    return withWays(
        filledScenes(project).map((scene) => ({
            id: newId(),
            name: project.scenes[scene] || `Del ${scene + 1}`,
            scene,
            bars: Math.max(
                8,
                ...project.tracks.map((t) => (t.slots[scene]?.src ?? 0) / BEATS_PER_BAR)
            ),
            out: [],
            way: '' as Way,
        }))
    );
}

/** Et fyll mellom delene, og noe større før refrenget. */
function withWays(parts: Part[]): Part[] {
    return parts.map((part, i) => {
        const next = parts[i + 1];
        if (!next) return { ...part, way: '' };
        if (isPeak(next.name) && !isPeak(part.name)) return { ...part, way: 'stigning' };
        return { ...part, way: ['vers', 'refreng'].includes(plain(part.name)) ? 'fyll' : '' };
    });
}

export interface Form {
    id: string;
    name: string;
    text: string;
    parts: [string, number][];
}
export const FORMS: Form[] = [
    {
        id: 'pop',
        name: 'Pop',
        text: 'Vers og refreng om hverandre, og en rolig del før det siste refrenget',
        parts: [
            ['Intro', 4],
            ['Vers', 8],
            ['Bro', 4],
            ['Refreng', 8],
            ['Vers 2', 8],
            ['Bro', 4],
            ['Refreng 2', 8],
            ['Pause', 4],
            ['Refreng 2', 8],
            ['Slutt', 4],
        ],
    },
    {
        id: 'klubb',
        name: 'Klubb',
        text: 'Lange deler som bygger seg opp mot to store topper',
        parts: [
            ['Intro', 8],
            ['Vers', 8],
            ['Bro', 8],
            ['Refreng', 16],
            ['Pause', 8],
            ['Bro', 8],
            ['Refreng 2', 16],
            ['Slutt', 8],
        ],
    },
    {
        id: 'kort',
        name: 'Kort',
        text: 'Rett på sak, som i en kort video',
        parts: [
            ['Intro', 2],
            ['Vers', 8],
            ['Refreng', 8],
            ['Slutt', 2],
        ],
    },
];

/**
 * Fyller en form med det eleven har laget. Finnes det en rad med riktig navn, brukes den.
 * Ellers brukes raden med mest i, og sporene som ikke hører til i delen, tas ut. Da holder det
 * med én eneste rad for å få en hel låt.
 */
export function partsFromForm(project: Project, form: Form): Part[] {
    const rows = filledScenes(project);
    if (rows.length === 0) return [];
    const named = (name: string) =>
        rows.find((i) => project.scenes[i].toLowerCase() === name.toLowerCase()) ??
        rows.find((i) => plain(project.scenes[i]) === plain(name));
    const energy = (scene: number) => energyOf(project, { scene, out: [] });
    const fullest = rows.reduce((a, b) => (energy(b) > energy(a) ? b : a));
    return withWays(
        form.parts.map(([name, bars]) => {
            const own = named(name);
            const part = { id: newId(), name, bars, way: '' as Way };
            if (own !== undefined) return { ...part, scene: own, out: [] };
            const recipe = recipeFor(name);
            const here = playsIn(project, { scene: fullest, out: [] });
            const fits = (t: Track) => {
                const role = roleOf(t);
                return role ? recipe[role] !== undefined : recipe.melodi !== undefined;
            };
            const kept = isPeak(name) ? here : here.filter(fits);
            // En del skal aldri bli helt tom.
            const stay = kept.length > 0 ? kept : here.slice(0, 1);
            const out = here.filter((t) => !stay.includes(t)).map(({ id }) => id);
            return { ...part, scene: fullest, out };
        })
    );
}

/* --- Råd ------------------------------------------------------------------------- */

export interface Advice {
    text: string;
    fix: (parts: Part[]) => Part[];
}
const change = (parts: Part[], i: number, part: Partial<Part>) =>
    parts.map((p, k) => (k === i ? { ...p, ...part } : p));

/** Det viktigste som kan bli bedre med formen, eller null når den er god. */
export function adviceFor(project: Project, parts: Part[]): Advice | null {
    if (parts.length === 0) return null;
    const energy = parts.map((p) => energyOf(project, p));
    for (let i = 1; i < parts.length; i++) {
        if (!isPeak(parts[i].name) || isPeak(parts[i - 1].name)) continue;
        if (energy[i] < energy[i - 1] + 0.1) {
            const loud = playsIn(project, parts[i - 1]).sort(
                (a, b) =>
                    power(b, b.slots[parts[i - 1].scene]!) - power(a, a.slots[parts[i - 1].scene]!)
            );
            if (loud.length < 2) continue;
            return {
                text: `«${parts[i].name}» er ikke sterkere enn delen før. Ta ut ${loud[0].name} der, så blir løftet større.`,
                fix: (all) => change(all, i - 1, { out: [...all[i - 1].out, loud[0].id] }),
            };
        }
        if (parts[i - 1].way === '') {
            return {
                text: `Varsle «${parts[i].name}» med en stigning, så merker alle at noe kommer.`,
                fix: (all) => change(all, i - 1, { way: 'stigning' }),
            };
        }
    }
    const same = parts.findIndex((p, i) => {
        const [a, b] = [parts[i + 1], parts[i + 2]];
        const like = (q?: Part) => q?.scene === p.scene && q.out.join() === p.out.join();
        return like(a) && (like(b) || p.bars + a.bars > 16);
    });
    if (same !== -1) {
        const spare = playsIn(project, parts[same]);
        if (spare.length > 2) {
            const goes = spare[spare.length - 1];
            return {
                text: `Det skjer lite nytt fra «${parts[same].name}» til «${parts[same + 1].name}». Ta ut ${goes.name} i den første.`,
                fix: (all) => change(all, same, { out: [...all[same].out, goes.id] }),
            };
        }
    }
    const last = parts.length - 1;
    if (parts.length > 2 && energy[last] > 0.7) {
        const here = playsIn(project, parts[last]);
        const calm = here.filter((t) => ['akkorder', 'melodi'].includes(roleOf(t) ?? ''));
        const stay = calm.length > 0 && calm.length < here.length ? calm : here.slice(0, 1);
        return {
            text: 'Låta stopper brått på det sterkeste. Legg til en rolig slutt.',
            fix: (all) => [
                ...change(all, last, { way: 'smell' }),
                {
                    ...all[last],
                    id: newId(),
                    name: 'Slutt',
                    bars: 4,
                    way: '',
                    out: [
                        ...all[last].out,
                        ...here.filter((t) => !stay.includes(t)).map(({ id }) => id),
                    ],
                },
            ],
        };
    }
    return null;
}

/* --- Bygging ---------------------------------------------------------------------- */

const FILL: [number, number, number][] = [
    [0, 0, 0.95],
    [0, 1, 0.55],
    [0.75, 1, 0.5],
    [1, 1, 0.75],
    [1.5, 1, 0.65],
    [2, 1, 0.8],
    [2.25, 1, 0.55],
    [2.5, 6, 0.85],
    [2.75, 6, 0.7],
    [3, 6, 0.9],
    [3.25, 8, 0.8],
    [3.5, 8, 0.95],
    [3.75, 8, 0.9],
];
const PAUSE = 2;

const extra = (sound: 'stigning' | 'smell') => allBlocks().find((b) => b.sound === sound)!;
const long = (len: number): Note => ({ id: newId(), at: 0, len: len - 0.1, pitch: 60, vel: 0.8 });

export const songBars = (parts: Part[]) => parts.reduce((sum, p) => sum + p.bars, 0);

/** Legger delene etter hverandre på tidslinja. Det som lå der, byttes ut. */
export function buildFrom(project: Project, parts: Part[]): Project {
    const rises: Clip[] = [];
    const hits: Clip[] = [];
    let at = 0;
    const places = parts.map((part) => {
        const from = at;
        at += part.bars * BEATS_PER_BAR;
        return { part, from, to: at };
    });
    const hasSound = (part: Part | undefined, sound: string) =>
        part !== undefined && playsIn(project, part).some((t) => t.sound === sound);
    places.forEach(({ part, from, to }, i) => {
        const next = parts[i + 1];
        if (!next) return;
        const gap = part.way === 'alt' ? PAUSE / 2 : 0;
        if (['stigning', 'alt'].includes(part.way) && !hasSound(part, 'stigning')) {
            const len = Math.min(16, to - from) - gap;
            rises.push({ ...newClip(to - gap - len, len, [long(len)], 'Stigning'), src: len });
        }
        if (['stigning', 'alt', 'smell'].includes(part.way) && !hasSound(next, 'smell')) {
            hits.push(newClip(to, BEATS_PER_BAR, [long(BEATS_PER_BAR)], 'Smell'));
        }
    });

    const tracks = project.tracks.map((track): Track => {
        const clips = places.flatMap(({ part, from, to }, i): Clip[] => {
            const clip = track.slots[part.scene];
            if (!clip || part.out.includes(track.id)) return [];
            const way = parts[i + 1] ? part.way : '';
            const rising = track.sound === 'stigning';
            const quiet = way === 'pause' ? PAUSE : way === 'alt' && !rising ? PAUSE / 2 : 0;
            const fills =
                way === 'fyll' && roleOf(track) === 'trommer' && !clip.kloss?.includes('+');
            const end = to - (fills ? BEATS_PER_BAR : quiet);
            const placed = { ...clip, id: newId(), follow: undefined, at: from, len: end - from };
            if (!fills) return [placed];
            const notes = FILL.map(([start, pitch, vel]) => ({
                id: newId(),
                at: start,
                len: 0.25,
                pitch,
                vel,
            }));
            const fill = newClip(end, BEATS_PER_BAR, notes, 'Fyll');
            return [placed, { ...fill, groove: clip.groove }];
        });
        // Kurvene på sporet hørte til den gamle formen.
        return { ...track, clips, curves: {} };
    });

    const add = (sound: 'stigning' | 'smell', clips: Clip[]) => {
        if (clips.length === 0) return;
        const found = tracks.findIndex((t) => t.sound === sound && t.kind === 'synth');
        if (found === -1) return void tracks.push({ ...blockTrack(extra(sound)), clips });
        const old = tracks[found];
        // Det som allerede ligger der, får stå.
        const free = clips.filter(
            (c) => !old.clips.some((o) => o.at < clipEnd(c) - 1e-6 && clipEnd(o) > c.at + 1e-6)
        );
        tracks[found] = {
            ...old,
            clips: [...old.clips, ...free].sort((a, b) => a.at - b.at),
        };
    };
    add('stigning', rises);
    add('smell', hits);
    return {
        ...project,
        tracks,
        marks: places.map(({ part, from }) => ({ at: from, name: part.name })),
    };
}
