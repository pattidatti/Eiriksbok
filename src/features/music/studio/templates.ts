import type { Song } from '../latverksted/song';
import { chordMidi, findKey, KEYS, stepToMidi } from '../latverksted/theory';
import { BEATS, BEAT_STYLES } from './beats';
import { newDevice, type Device } from './devices';
import {
    BAR,
    findLoop,
    loopClip,
    LOOPS,
    loopTrack,
    oneRound,
    PROGRESSIONS,
    type LoopGroup,
} from './loops';
import { newClip, newId, newProject, newTrack, type Note, type Project, type Track } from './model';

/* Ferdige startpunkter. Hver mal gir de samme klippene i rutenettet og som en hel låt på tidslinja. */

type Role = 'tr' | 'ba' | 'ak' | 'te' | 'me';

interface Spec {
    id: string;
    name: string;
    text: string;
    tile: string;
    key: string;
    bpm: number;
    swing?: number;
    progression: string;
    /** Rytmen i verset, i refrenget og den lette i introen. */
    beats: [string, string, string];
    bass: [string, string];
    /** [løkke, lyd] */
    chords: [string, string];
    pad: [string, string];
    melody: [string, string];
    pump?: number;
}

export type Template = Pick<Spec, 'id' | 'name' | 'text' | 'tile'> & { make: () => Project };

const YELLOW = 'bg-gul text-blekk';
const BLUE = 'bg-aksent text-white';
const DARK = 'bg-blekk text-white';
const SKY = 'bg-himmel text-blekk';
const CORAL = 'bg-korall text-blekk';

const SPECS: Spec[] = [
    {
        id: 'pop',
        name: 'Pop',
        text: 'Lyst band med vers og refreng',
        tile: YELLOW,
        key: 'C',
        bpm: 106,
        progression: 'pop',
        beats: ['b-pop', 'b-rock', 'b-hat'],
        bass: ['ba-lang', 'ba-pop'],
        chords: ['ak-pop', 'piano'],
        pad: ['ak-lang', 'varm'],
        melody: ['me-krok', 'lead'],
    },
    {
        id: 'house',
        name: 'House',
        text: 'Dansebeat som pumper',
        tile: BLUE,
        key: 'Am',
        bpm: 124,
        progression: 'pop',
        beats: ['b-dyphouse', 'b-klubb', 'b-shaker'],
        bass: ['ba-house', 'ba-klubb'],
        chords: ['ak-house', 'piano'],
        pad: ['ak-lang', 'lyst'],
        melody: ['me-rask', 'plukk'],
        pump: 0.75,
    },
    {
        id: 'hiphop',
        name: 'Hiphop',
        text: 'Tung beat du kan rappe over',
        tile: DARK,
        key: 'Cm',
        bpm: 88,
        swing: 0.35,
        progression: 'rolig',
        beats: ['b-boombap', 'b-hiphop', 'b-hat'],
        bass: ['ba-808', 'ba-808'],
        chords: ['ak-jazz', 'elpiano'],
        pad: ['ak-kor', 'ooh'],
        melody: ['me-klokke', 'spilledase'],
    },
    {
        id: 'film',
        name: 'Filmmusikk',
        text: 'Stort, mørkt og spennende',
        tile: SKY,
        key: 'Dm',
        bpm: 76,
        progression: 'drom',
        beats: ['b-kick', 'b-rock2', 'b-kick'],
        bass: ['ba-lang', 'ba-sub'],
        chords: ['ak-stryk', 'strykere'],
        pad: ['ak-kor', 'kor'],
        melody: ['me-mork', 'cello'],
    },
    {
        id: 'trap',
        name: 'Trap',
        text: 'Raske hi-hater og dyp 808',
        tile: DARK,
        key: 'Em',
        bpm: 140,
        progression: 'morke',
        beats: ['b-trap', 'b-trap2', 'b-hat'],
        bass: ['ba-trap', 'ba-trap'],
        chords: ['ak-lang', 'mork'],
        pad: ['ak-is', 'is'],
        melody: ['me-klokke', 'kalimba'],
    },
    {
        id: 'lofi',
        name: 'Lofi',
        text: 'Rolig og varmt til lekselesing',
        tile: CORAL,
        key: 'F',
        bpm: 78,
        swing: 0.45,
        progression: 'jazz',
        beats: ['b-lofi', 'b-triphop', 'b-shaker'],
        bass: ['ba-halve', 'ba-pop'],
        chords: ['ak-lofi', 'rhodes'],
        pad: ['ak-lang', 'varm'],
        melody: ['me-lang', 'vibrafon'],
    },
    {
        id: 'edm',
        name: 'EDM',
        text: 'Festival med stort slipp',
        tile: BLUE,
        key: 'Gm',
        bpm: 128,
        progression: 'episk',
        beats: ['b-klubb', 'b-edm', 'b-klapp'],
        bass: ['ba-rull', 'ba-klubb'],
        chords: ['ak-supersag', 'supersag'],
        pad: ['ak-lang', 'sveip'],
        melody: ['me-edm', 'hoover'],
        pump: 0.85,
    },
    {
        id: 'reggaeton',
        name: 'Reggaeton',
        text: 'Dansbart og varmt',
        tile: CORAL,
        key: 'Am',
        bpm: 94,
        progression: 'trapp',
        beats: ['b-reggaeton', 'b-reggaeton', 'b-conga'],
        bass: ['ba-ton', 'ba-ton'],
        chords: ['ak-nylon', 'nylon'],
        pad: ['ak-lang', 'teppe'],
        melody: ['me-tropisk', 'tropisk'],
    },
    {
        id: 'rock',
        name: 'Rock',
        text: 'Hardt driv og vrengt gitar',
        tile: YELLOW,
        key: 'Em',
        bpm: 132,
        progression: 'episk',
        beats: ['b-indie', 'b-rock', 'b-klapp'],
        bass: ['ba-rock', 'ba-rock'],
        chords: ['ak-funk', 'palm'],
        pad: ['ak-lang', 'orgel'],
        melody: ['me-krok', 'skarp'],
    },
    {
        id: 'dnb',
        name: 'Drum and bass',
        text: 'Raskt, dypt og svevende',
        tile: DARK,
        key: 'Dm',
        bpm: 172,
        progression: 'sving',
        beats: ['b-dnb', 'b-jungle', 'b-shaker'],
        bass: ['ba-reese', 'ba-reese'],
        chords: ['ak-lang', 'is'],
        pad: ['ak-kor', 'kor'],
        melody: ['me-stemme', 'kutt'],
    },
    {
        id: 'synthwave',
        name: '80-tall',
        text: 'Neon, bil og natt',
        tile: CORAL,
        key: 'Am',
        bpm: 112,
        progression: 'episk',
        beats: ['b-synthpop', 'b-synthpop', 'b-kick'],
        bass: ['ba-80', 'ba-80'],
        chords: ['ak-lang', 'lyst'],
        pad: ['ak-stryk', 'disco'],
        melody: ['me-krok', 'firkant'],
        pump: 0.4,
    },
    {
        id: 'dataspill',
        name: 'Dataspill',
        text: 'Åtte bit og full fart',
        tile: SKY,
        key: 'C',
        bpm: 150,
        progression: 'hap',
        beats: ['b-arkade', 'b-arkade', 'b-hat'],
        bass: ['ba-80', 'ba-rock'],
        chords: ['me-marimba', 'spill'],
        pad: ['ak-ballade', 'firkant'],
        melody: ['me-spill', 'spill'],
    },
];

export const SCENES = ['Intro', 'Vers', 'Refreng', 'Pause', 'Slutt'];
const ROLES: { role: Role; name: string }[] = [
    { role: 'tr', name: 'Trommer' },
    { role: 'ba', name: 'Bass' },
    { role: 'ak', name: 'Akkorder' },
    { role: 'te', name: 'Teppe' },
    { role: 'me', name: 'Melodi' },
];
/** Hvem som spiller i hver scene. Tallet velger rytme eller basslinje. */
const PLAN: Partial<Record<Role, number>>[] = [
    { tr: 2, ak: 0 },
    { tr: 0, ba: 0, ak: 0 },
    { tr: 1, ba: 1, ak: 0, te: 0, me: 0 },
    { ak: 0, te: 0 },
    { tr: 2, te: 0, me: 0 },
];
/** Tidslinja: hvilken scene, og hvor mange takter. */
const ORDER: [number, number][] = [
    [0, 4],
    [1, 8],
    [2, 8],
    [3, 4],
    [2, 8],
    [4, 4],
];

const VOLUME: Record<Role, number> = { tr: 0.82, ba: 0.76, ak: 0.66, te: 0.55, me: 0.6 };
const PAN: Record<Role, number> = { tr: 0, ba: 0, ak: -0.18, te: 0, me: 0.2 };

function devicesFor(role: Role, spec: Spec): Device[] {
    const pump = spec.pump ? [newDevice('pump', { mengde: spec.pump })] : [];
    switch (role) {
        case 'tr':
            return [newDevice('komp', { mengde: 0.25 }), newDevice('rom', { miks: 0.1, rom: 0 })];
        case 'ba':
            return pump;
        case 'ak':
            return [...pump, newDevice('rom', { miks: 0.25 })];
        case 'te':
            return [...pump, newDevice('kor', { miks: 0.35 }), newDevice('rom', { miks: 0.45 })];
        case 'me':
            return [newDevice('ekko', { miks: 0.25 }), newDevice('rom', { miks: 0.3 })];
    }
}

function build(spec: Spec): Project {
    const loops: Record<Role, string[]> = {
        tr: spec.beats,
        ba: spec.bass,
        ak: [spec.chords[0]],
        te: [spec.pad[0]],
        me: [spec.melody[0]],
    };
    const sounds: Record<Role, string | undefined> = {
        tr: findLoop(spec.beats[1]).sound,
        ba: undefined,
        ak: spec.chords[1],
        te: spec.pad[1],
        me: spec.melody[1],
    };
    const tracks = ROLES.map(({ role, name }, i): Track => {
        const main = findLoop(loops[role][loops[role].length > 1 ? 1 : 0]);
        const clipFor = (scene: number) => {
            const which = PLAN[scene][role];
            return which === undefined
                ? null
                : loopClip(findLoop(loops[role][which]), spec.key, spec.progression);
        };
        let bar = 0;
        const clips = ORDER.flatMap(([scene, bars]) => {
            const clip = clipFor(scene);
            const at = bar * BAR;
            bar += bars;
            return clip ? [{ ...clip, at, len: bars * BAR }] : [];
        });
        return {
            ...loopTrack(main, i, name, sounds[role]),
            volume: VOLUME[role],
            pan: PAN[role],
            devices: devicesFor(role, spec),
            clips,
            slots: SCENES.map((_, scene) => {
                const clip = clipFor(scene);
                return clip && oneRound(clip);
            }),
        };
    });
    return {
        ...newProject(spec.name),
        bpm: spec.bpm,
        key: spec.key,
        swing: spec.swing ?? 0,
        scenes: [...SCENES, '', '', ''],
        tracks,
    };
}

/* --- Tung bassmusikk ------------------------------------------------------------------ */

/** Ett spor: lyd, effekter og hvilken løkke det spiller i hver scene. */
interface Lane {
    name: string;
    sound?: string;
    volume: number;
    pan?: number;
    devices: () => Device[];
    parts: (string | null)[];
}
interface HeavySpec extends Pick<Spec, 'id' | 'name' | 'text' | 'tile' | 'key' | 'bpm'> {
    progression: string;
    lanes: Lane[];
}

const HEAVY_SCENES = ['Intro', 'Oppbygging', 'Drop', 'Pause', 'Drop 2', 'Slutt'];
const HEAVY_ORDER: [number, number][] = [
    [0, 8],
    [1, 4],
    [2, 16],
    [3, 8],
    [1, 4],
    [4, 16],
    [5, 4],
];
const drumBus = () => [
    newDevice('ott', { mengde: 0.3, bass: 2, topp: 1 }),
    newDevice('vreng', { mengde: 0.12, klang: 0.95, miks: 0.35 }),
    newDevice('rom', { miks: 0.08, rom: 0 }),
];
const space = (miks: number) => () => [
    newDevice('ekko', { miks: 0.2 }),
    newDevice('rom', { miks }),
];

const HEAVY: HeavySpec[] = [
    {
        id: 'dubstep',
        name: 'Dubstep',
        text: 'Halvt tempo, wobbel og knurr',
        tile: DARK,
        key: 'Em',
        bpm: 140,
        progression: 'en',
        lanes: [
            {
                name: 'Trommer',
                sound: 'dubstep',
                volume: 0.74,
                devices: drumBus,
                parts: ['b-hat', 'b-oppbygg', 'b-dubtung', 'b-shaker', 'b-riddim', 'b-hat'],
            },
            {
                name: 'Knurr',
                volume: 0.94,
                devices: () => [
                    newDevice('ott', { mengde: 0.6, topp: 4 }),
                    newDevice('bredde', { bredde: 1.3 }),
                ],
                parts: [null, null, 'ba-knurr', null, 'ba-maskin', null],
            },
            {
                name: 'Yoi',
                volume: 0.9,
                devices: () => [
                    newDevice('ott', { mengde: 0.55, topp: 3 }),
                    newDevice('rom', { miks: 0.1, rom: 0 }),
                ],
                parts: [null, null, 'ba-yoi', null, 'ba-skrik', null],
            },
            {
                name: 'Wobbel',
                volume: 0.82,
                devices: () => [newDevice('ott', { mengde: 0.4 })],
                parts: [null, null, null, 'ba-halvtakt', null, null],
            },
            {
                name: 'Himmel',
                volume: 0.68,
                devices: space(0.5),
                parts: ['ak-himmel', 'ak-himmel', null, 'ak-himmel', null, 'ak-himmel'],
            },
            {
                name: 'Stigning',
                volume: 0.6,
                devices: space(0.3),
                parts: [null, 'me-stig', null, null, null, null],
            },
            {
                name: 'Melodi',
                sound: 'is',
                volume: 0.6,
                pan: 0.15,
                devices: space(0.45),
                parts: ['me-klokke', 'me-klokke', null, 'me-klokke', null, 'me-klokke'],
            },
        ],
    },
    {
        id: 'neurofunk',
        name: 'Neurofunk',
        text: 'Rask, mørk og full av bass som snakker',
        tile: BLUE,
        key: 'Fm',
        bpm: 174,
        progression: 'en',
        lanes: [
            {
                name: 'Trommer',
                sound: 'neuro',
                volume: 0.74,
                devices: drumBus,
                parts: ['b-shaker', 'b-oppbygg', 'b-neuro', 'b-halvtid', 'b-neuro2', 'b-shaker'],
            },
            {
                name: 'Neurobass',
                volume: 0.94,
                devices: () => [
                    newDevice('hull', { frekvens: 0.4, bredde: 0.6, sveip: 0.35, fart: 0 }),
                    newDevice('ott', { mengde: 0.6, topp: 4 }),
                    newDevice('bredde', { bredde: 1.3 }),
                ],
                parts: [null, null, 'ba-neuro', null, 'ba-neuro', null],
            },
            {
                name: 'Snakk',
                volume: 0.88,
                devices: () => [
                    newDevice('ott', { mengde: 0.55, topp: 3 }),
                    newDevice('rom', { miks: 0.08, rom: 0 }),
                ],
                parts: [null, null, null, null, 'ba-nsnakk', null],
            },
            {
                name: 'Reese',
                volume: 0.68,
                devices: () => [newDevice('ott', { mengde: 0.35 })],
                parts: ['ba-nreese', null, null, 'ba-nreese', null, 'ba-nreese'],
            },
            {
                name: 'Himmel',
                volume: 0.66,
                devices: space(0.5),
                parts: ['ak-himmel', 'ak-himmel', null, 'ak-himmel', null, 'ak-himmel'],
            },
            {
                name: 'Stigning',
                volume: 0.6,
                devices: space(0.3),
                parts: [null, 'me-stig', null, null, null, null],
            },
            {
                name: 'Zap',
                volume: 0.6,
                pan: -0.25,
                devices: space(0.35),
                parts: ['me-zap', null, 'me-zap', null, 'me-zap', null],
            },
        ],
    },
];

function buildHeavy(spec: HeavySpec): Project {
    const tracks = spec.lanes.map((lane, i): Track => {
        const clipFor = (scene: number) => {
            const id = lane.parts[scene];
            return id === null ? null : loopClip(findLoop(id), spec.key, spec.progression);
        };
        let bar = 0;
        return {
            ...loopTrack(findLoop(lane.parts.find((id) => id !== null)!), i, lane.name, lane.sound),
            volume: lane.volume,
            pan: lane.pan ?? 0,
            devices: lane.devices(),
            clips: HEAVY_ORDER.flatMap(([scene, bars]) => {
                const clip = clipFor(scene);
                const at = bar * BAR;
                bar += bars;
                return clip ? [{ ...clip, at, len: bars * BAR }] : [];
            }),
            slots: HEAVY_SCENES.map((_, scene) => {
                const clip = clipFor(scene);
                return clip && oneRound(clip);
            }),
        };
    });
    return {
        ...newProject(spec.name),
        bpm: spec.bpm,
        key: spec.key,
        scenes: [...HEAVY_SCENES, '', ''],
        tracks,
    };
}

const heavy = HEAVY.map((spec) => ({ ...spec, make: () => buildHeavy(spec) }));
export const TEMPLATES: Template[] = SPECS.flatMap((spec) => {
    const mine = { ...spec, make: () => build(spec) };
    return spec.id === 'trap' ? [mine, ...heavy] : [mine];
});

const any = <T>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

/** En ny låt ingen har hørt før. Alt følger samme toneart og akkorder, så det passer sammen. */
export function surprise(): Project {
    const style = any(BEAT_STYLES.slice(0, -1));
    const beats = BEATS.filter((beat) => beat.style === style);
    const [verse, chorus] = [any(beats), any(beats)];
    const light = any(
        BEATS.filter(({ id }) => ['b-hat', 'b-shaker', 'b-kick', 'b-knips', 'b-conga'].includes(id))
    );
    const pick = (group: LoopGroup, sort?: string) =>
        any(LOOPS.filter((l) => l.group === group && (!sort || l.style === sort)));
    const chords = any(LOOPS.filter((l) => l.group === 'Akkorder' && l.style !== 'Teppe'));
    const pad = pick('Akkorder', 'Teppe');
    const melody = pick('Melodi');
    return {
        ...build({
            id: 'tilfeldig',
            name: 'Overraskelse',
            text: '',
            tile: '',
            key: any(KEYS).id,
            bpm: verse.bpm,
            swing: any([0, 0, 0.3]),
            progression: any(PROGRESSIONS.slice(0, -1)).id,
            beats: [verse.id, chorus.id, light.id],
            bass: [pick('Bass').id, pick('Bass').id],
            chords: [chords.id, chords.sound],
            pad: [pad.id, pad.sound],
            melody: [melody.id, melody.sound],
            pump: style === BEAT_STYLES[2] ? 0.7 : undefined,
        }),
        title: 'Overraskelse',
    };
}

/* --- Fra Låtverksted ----------------------------------------------------------------- */

const note = (at: number, len: number, pitch: number, vel: number): Note => ({
    id: newId(),
    at,
    len,
    pitch,
    vel,
});

/** Gjør en låt fra Låtverksted om til spor. Hver del blir også en scene i rutenettet. */
export async function projectFromSong(song: Song): Promise<Project> {
    const { STYLES } = await import('../latverksted/player');
    const { bassMidi } = await import('../latverksted/theory');
    const style = STYLES.find(({ id }) => id === song.style) ?? STYLES[0];
    const key = findKey(song.key);
    const tracks = [
        newTrack('drums', 'Trommer', song.style === 'dans' ? 'klubb' : 'band', 0),
        newTrack('synth', 'Bass', 'bass', 1),
        { ...newTrack('synth', 'Piano', 'piano', 2), volume: 0.7 },
        newTrack('synth', 'Melodi', 'piano', 3),
    ];
    let start = 0;
    song.parts.forEach((part, scene) => {
        const src = part.chords.length * BAR;
        const [drums, bass, piano, melody]: Note[][] = [[], [], [], []];
        part.chords.forEach((chord, bar) => {
            const at = (step: number) => bar * BAR + step / 2;
            if (part.band.drums) {
                style.kick.forEach((s) => drums.push(note(at(s), 0.25, 0, 0.9)));
                style.snare.forEach((s) => drums.push(note(at(s), 0.25, 1, 0.9)));
                style.hat.forEach((s) => drums.push(note(at(s), 0.25, 4, s % 2 ? 0.45 : 0.9)));
            }
            if (chord === null) return;
            if (part.band.bass) {
                style.bass.forEach(([s, up, len]) =>
                    bass.push(note(at(s), len / 2, bassMidi(key, chord) - 12 + up, 0.85))
                );
            }
            if (part.band.piano) {
                const tones = chordMidi(key, chord);
                style.piano.forEach(([s, len]) =>
                    (style.broken ? [tones[[0, 1, 2, 1][s % 4]]] : tones).forEach((p) =>
                        piano.push(note(at(s), len / 2, p, 0.55))
                    )
                );
            }
        });
        part.melody.forEach((n) =>
            melody.push(note(n.at / 2, n.length / 2, stepToMidi(key, n.row), 0.95))
        );
        [drums, bass, piano, melody].forEach((notes, i) => {
            const clip = { ...newClip(start, src * part.times, notes, part.name), src };
            const { clips, slots } = tracks[i];
            if (notes.length > 0) clips.push(clip);
            slots[scene] = notes.length > 0 ? { ...clip, id: newId(), at: 0, len: src } : null;
        });
        start += src * part.times;
    });
    const names = song.parts.map((part) => part.name as string);
    while (names.length < 8) names.push('');
    return {
        ...newProject(song.title || 'Fra Låtverksted'),
        key: song.key,
        bpm: song.bpm,
        scenes: names,
        tracks: tracks.filter((track) => track.clips.length > 0),
    };
}
