import { findKey, stepToMidi } from '../../latverksted/theory';
import { newDevice, type Device } from '../devices';
import { chordsOf, findLoop, loopClip, loopTrack, oneRound, partEq, type Loop } from '../loops';
import { allClips, newId, type Clip, type Project, type Track } from '../model';
import { findInstrument, findKit } from '../sounds';
import { bassNotes, chordNotes, drumNotes, tuneNotes } from './language';
import { BLOCK_VOLUME } from './levels';
import type { StyleSpec } from './spec';
import { BAND_STYLES } from './stylesBand';
import { BEAT_STYLES_BLOCKS } from './stylesBeat';
import { CLUB_STYLES } from './stylesClub';

/* Byggeklossene: ferdige klipp som alltid passer sammen, fordi alle følger tonearten og
   akkordrekka i låta. En kloss er en løkke som vet hvilken stil og rolle den har. */

export const ROLES = [
    { id: 'trommer', name: 'Trommer' },
    { id: 'perk', name: 'Perkusjon' },
    { id: 'bass', name: 'Bass' },
    { id: 'akkorder', name: 'Akkorder' },
    { id: 'melodi', name: 'Melodi' },
    { id: 'pynt', name: 'Pynt' },
] as const;
export type Role = (typeof ROLES)[number]['id'];

export interface Block extends Loop {
    genre: string;
    role: Role;
    /** 1 er rolig, 3 er full fart. */
    force: number;
}

/** De mest brukte først. */
const ORDER =
    'pop house hiphop trap edm lofi dubstep dnb rock rnb reggaeton afro funk techno drill synthwave film spill'.split(
        ' '
    );
export const STYLES: StyleSpec[] = [...CLUB_STYLES, ...BEAT_STYLES_BLOCKS, ...BAND_STYLES].sort(
    (a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)
);
export const findStyle = (id: string) => STYLES.find((s) => s.id === id) ?? STYLES[0];

/** Laveste tone. Lyder som ikke står her, ligger midt på pianoet. */
const CHORD_LOW: Record<string, number> = { elgitar: 45, palm: 40, gitar: 48, nylon: 48 };
const TUNE_LOW: Record<string, number> = {
    elgitar: 52,
    saksofon: 52,
    horn: 48,
    marimba: 60,
    'p-klokke': 64,
    'p-kalimba': 60,
    'p-glassplukk': 60,
    spilledase: 67,
    piano: 60,
};

const make = {
    drums: (text: string, fill?: string) => (): ReturnType<Loop['make']> => drumNotes(text, fill),
    bass:
        (text: string): Loop['make'] =>
        (key, chords) =>
            bassNotes(key, chords, text),
};

function blocksOf(style: StyleSpec): Block[] {
    const block = (
        role: Role,
        i: number,
        name: string,
        force: string,
        sound: string,
        notes: Loop['make']
    ): Block => ({
        id: `${style.id}.${role}.${i}`,
        name,
        style: style.name,
        genre: style.id,
        role,
        force: Number(force),
        group:
            role === 'trommer' || role === 'perk'
                ? 'Trommer'
                : role === 'bass'
                  ? 'Bass'
                  : role === 'akkorder'
                    ? 'Akkorder'
                    : 'Melodi',
        kind: role === 'trommer' || role === 'perk' ? 'drums' : 'synth',
        sound,
        make: notes,
    });
    const read = (lines: string[], build: (parts: string[], i: number) => Block) =>
        lines.map((line, i) => build(line.split('|'), i)).sort((a, b) => a.force - b.force);
    return [
        ...read(style.drums, ([name, force, text], i) =>
            block('trommer', i, name, force, style.kit, make.drums(text))
        ),
        ...read(style.perc, ([name, force, text], i) =>
            block('perk', i, name, force, style.kit, make.drums(text))
        ),
        ...read(style.bass, ([name, force, sound, text], i) =>
            block('bass', i, name, force, sound, make.bass(text))
        ),
        ...read(style.chords, ([name, force, sound, kind, text], i) => {
            const low = kind === 'makt' || kind === 'apen' ? 40 : 52;
            return block('akkorder', i, name, force, sound, (key, chords) =>
                chordNotes(key, chords, text, kind, CHORD_LOW[sound] ?? low)
            );
        }),
        ...read(style.melody, ([name, force, sound, text], i) =>
            block('melodi', i, name, force, sound, (key, chords) =>
                tuneNotes(key, chords, text, TUNE_LOW[sound] ?? 57)
            )
        ),
    ];
}

/** Overganger og lyder rundt musikken. De er like for alle stilene. [navn, lyd, slag] */
const EXTRAS: [string, string, [number, number][]][] = [
    ['Stigning', 'stigning', [[0, 15.9]]],
    ['Lang stigning', 'n-stig', [[0, 15.9]]],
    ['Sus mot neste del', 'sus', [[12, 3.9]]],
    ['Fall', 'fall', [[0, 3.9]]],
    ['Smell på eneren', 'smell', [[0, 3.9]]],
    ['Vind', 'vind', [[0, 15.9]]],
    ['Mørk himmel', 'n-atmos', [[0, 15.9]]],
    [
        'Laserdryss',
        'laser',
        [
            [6, 0.5],
            [14, 0.5],
            [15, 0.5],
        ],
    ],
    ['Ufo', 'ufo', [[8, 7.9]]],
    [
        'Kirkeklokke',
        'kirkeklokke',
        [
            [0, 7.9],
            [8, 7.9],
        ],
    ],
];
const EXTRA_BLOCKS: Block[] = EXTRAS.map(([name, sound, hits], i) => ({
    id: `alle.pynt.${i}`,
    name,
    style: 'Overganger og pynt',
    genre: 'alle',
    role: 'pynt',
    force: 2,
    group: 'Melodi',
    kind: 'synth',
    sound,
    make: (key) => ({
        src: 16,
        notes: hits.map(([at, len]) => ({
            id: newId(),
            at,
            len,
            pitch: stepToMidi(key, 0),
            vel: 0.8,
        })),
    }),
}));

const BLOCKS: Block[] = [...STYLES.flatMap(blocksOf), ...EXTRA_BLOCKS];
export const allBlocks = (): readonly Block[] => BLOCKS;

export const blocksFor = (genre: string, role: Role) =>
    BLOCKS.filter((b) => b.role === role && (role === 'pynt' || b.genre === genre));

/** Stilene med nesten samme tempo. Klossene deres passer ofte godt inn. */
export function relatives(genre: string): StyleSpec[] {
    const { bpm } = findStyle(genre);
    // Dubstep i 140 føles som 70, så halvt og dobbelt tempo teller som likt.
    const far = (other: number) =>
        Math.min(...[0.5, 1, 2].map((by) => Math.abs(Math.log2((other * by) / bpm))));
    return STYLES.filter(({ id }) => id !== genre)
        .sort((a, b) => far(a.bpm) - far(b.bpm))
        .slice(0, 3);
}

/** Trommene kan få et fyll på slutten. Da ender id-en på «+». */
export function findBlock(id: string | undefined): Block | null {
    if (!id) return null;
    const plain = id.replace('+', '');
    const found = BLOCKS.find((b) => b.id === plain);
    return found ? (id === plain ? found : withFill(found)) : null;
}
export const plainId = (id: string | undefined) => id?.replace('+', '');

export function withFill(block: Block): Block {
    if (block.role !== 'trommer') return block;
    const style = findStyle(block.genre);
    const index = Number(block.id.split('.')[2]);
    const text = style.drums[index].split('|')[2];
    return {
        ...block,
        id: `${plainId(block.id)}+`,
        make: make.drums(text, style.fills[index % style.fills.length]),
    };
}

/** Finner både klosser og de vanlige løkkene i biblioteket. */
export const findAny = (id: string): Loop => findBlock(id) ?? findLoop(id);

export const blockClip = (block: Block, key: string, progression: string): Clip => ({
    ...oneRound(loopClip(block, key, progression)),
    kloss: block.id,
});

/** Hvilken rolle et spor har, ut fra klossene, lyden og navnet. */
export function roleOf(track: Track | undefined): Role | null {
    if (!track || track.kind === 'audio') return null;
    const block = findBlock(allClips(track).find((c) => c.kloss)?.kloss);
    if (block) return block.role;
    if (track.kind === 'drums') return /perk|shaker|conga/i.test(track.name) ? 'perk' : 'trommer';
    // Et piano kan spille både akkorder og melodi. Navnet på sporet sier hva det er til.
    if (/melodi|krok/i.test(track.name)) return 'melodi';
    const { group, id } = findInstrument(track.sound);
    if (/bass/i.test(group) || /bass/i.test(track.name) || group === 'Prisme: knurr') return 'bass';
    if (/akkord|teppe|gitar|orgel|strykere/i.test(`${group} ${track.name}`)) return 'akkorder';
    if (group === 'Tangenter' || id === 'piano') return 'akkorder';
    return /rare/i.test(group) ? 'pynt' : 'melodi';
}

export const volumeOf = (block: Block) => BLOCK_VOLUME[plainId(block.id)!] ?? 0.6;

const PAN: Record<Role, number> = {
    trommer: 0,
    perk: 0.25,
    bass: 0,
    akkorder: -0.15,
    melodi: 0.12,
    pynt: 0,
};

export function blockDevices({ role, sound, genre }: Block, thin = false): Device[] {
    const { pump } = findStyle(genre);
    const duck = pump && role !== 'pynt' ? [newDevice('pump', { mengde: pump })] : [];
    // Prisme-lydene har sine egne effekter. De trenger ikke mer klang.
    const room = (miks: number) => (sound.startsWith('p-') ? [] : [newDevice('rom', { miks })]);
    switch (role) {
        case 'trommer':
            return [newDevice('komp', { mengde: 0.25 }), partEq('beats')];
        case 'perk':
            return [partEq('beats'), ...room(0.15)];
        case 'bass':
            return [partEq('bass'), ...duck];
        case 'akkorder':
            return [partEq(thin ? 'teppe' : 'akkorder'), ...duck, ...room(thin ? 0.35 : 0.2)];
        case 'melodi':
            return [
                partEq('melodi'),
                ...(sound.startsWith('p-') ? [] : [newDevice('ekko', { miks: 0.18 })]),
                ...room(0.25),
            ];
        case 'pynt':
            return room(0.3);
    }
}

export const roleColor = (role: Role) => ROLES.findIndex(({ id }) => id === role);
const nameOf = (block: Block) =>
    block.role === 'pynt'
        ? findInstrument(block.sound).name
        : ROLES.find(({ id }) => id === block.role)!.name;

/** Et nytt spor til klossen, ferdig mikset for rollen. */
export function blockTrack(block: Block, name = nameOf(block), thin = false): Track {
    return {
        ...loopTrack(block, roleColor(block.role), name),
        volume: volumeOf(block) * (thin ? 0.8 : 1),
        pan: PAN[block.role] * (thin ? -1 : 1),
        devices: blockDevices(block, thin),
    };
}

export const isDefaultName = (track: Track) =>
    track.name === (track.kind === 'drums' ? findKit : findInstrument)(track.sound).name;

const print = (clip: Pick<Clip, 'notes'>) =>
    clip.notes.map((n) => `${n.at.toFixed(2)}/${n.pitch % 12}`).join();

/** Nye akkorder i hele låta. Klosser eleven har endret selv, får stå i fred. */
export function reharmonize(project: Project, from: string, to: string): Project {
    const key = findKey(project.key);
    const change = <T extends Clip | null>(clip: T): T => {
        const block = findBlock(clip?.kloss);
        if (!clip || !block || block.kind === 'drums') return clip;
        const before = block.make(key, chordsOf(from, key));
        if (print(before) !== print(clip)) return clip;
        return { ...clip, ...block.make(key, chordsOf(to, key)) };
    };
    return {
        ...project,
        progression: to,
        tracks: project.tracks.map((track) => ({
            ...track,
            clips: track.clips.map(change),
            slots: track.slots.map(change),
        })),
    };
}
