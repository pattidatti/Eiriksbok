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
    partEq,
    PROGRESSIONS,
    type LoopGroup,
} from './loops';
import { buildSong, type SongSpec } from './songKit';
import { BAND_SONGS } from './songsBand';
import { BEAT_SONGS } from './songsBeat';
import { CLUB_SONGS } from './songsClub';
import { HEAVY_SONGS } from './songsHeavy';
import { newClip, newId, newProject, newTrack, type Note, type Project, type Track } from './model';

/* Startpunktene i Studio: de ferdige låtene, en tilfeldig låt og låter fra Låtverksted.
   Selve låtene er komponert i songs*.ts. */

type Role = 'tr' | 'ba' | 'ak' | 'te' | 'me';

/** Oppskriften på en tilfeldig låt. */
interface Spec {
    name: string;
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

export type Template = Pick<SongSpec, 'id' | 'name' | 'text' | 'tile'> & { make: () => Project };

const SCENES = ['Intro', 'Vers', 'Refreng', 'Pause', 'Slutt'];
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
            return [
                newDevice('komp', { mengde: 0.25 }),
                partEq('beats'),
                newDevice('rom', { miks: 0.1, rom: 0 }),
            ];
        case 'ba':
            return [partEq('bass'), ...pump];
        case 'ak':
            return [partEq('akkorder'), ...pump, newDevice('rom', { miks: 0.25 })];
        case 'te':
            return [
                partEq('teppe'),
                ...pump,
                newDevice('kor', { miks: 0.35 }),
                newDevice('rom', { miks: 0.45 }),
            ];
        case 'me':
            return [
                partEq('melodi'),
                newDevice('ekko', { miks: 0.25 }),
                newDevice('rom', { miks: 0.3 }),
            ];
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

/* --- De ferdige låtene --------------------------------------------------------------- */

const ORDER_ON_SCREEN = [
    'pop',
    'house',
    'hiphop',
    'film',
    'trap',
    'dubstep',
    'neurofunk',
    'lofi',
    'edm',
    'reggaeton',
    'rock',
    'dnb',
    'synthwave',
    'dataspill',
];
export const TEMPLATES: Template[] = [...BAND_SONGS, ...CLUB_SONGS, ...BEAT_SONGS, ...HEAVY_SONGS]
    .sort((a, b) => ORDER_ON_SCREEN.indexOf(a.id) - ORDER_ON_SCREEN.indexOf(b.id))
    .map((song) => ({ ...song, make: () => buildSong(song) }));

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
            name: 'Overraskelse',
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
