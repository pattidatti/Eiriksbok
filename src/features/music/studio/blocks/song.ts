import { DEFAULT_SCENES, newProject, setSlot, type Project, type Track } from '../model';
import {
    allBlocks,
    blockClip,
    blocksFor,
    blockTrack,
    findStyle,
    withFill,
    type Block,
    type Role,
} from './blocks';

/* Setter sammen en hel låt av klosser i én stil. Eleven bytter ut det som ikke passer. */

const any = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** Klossen med riktig kraft, eller den som ligger nærmest. */
export function pickBlock(genre: string, role: Role, force: number, not?: string): Block {
    const all = blocksFor(genre, role);
    const near = Math.min(...all.map((b) => Math.abs(b.force - force)));
    const fits = all.filter((b) => Math.abs(b.force - force) === near);
    const fresh = fits.filter((b) => b.id !== not);
    if (fresh.length > 0) return any(fresh);
    const others = all.filter((b) => b.id !== not);
    return any(others.length > 0 ? others : all);
}

/** Hvor mye som skjer i en del av låta. */
export type Recipe = Partial<Record<Role, number>>;

export const FORM: [string, Recipe][] = [
    ['Intro', { perk: 1, akkorder: 1 }],
    ['Vers', { trommer: 2, bass: 2, akkorder: 1 }],
    ['Bro', { trommer: 1, bass: 1, akkorder: 1, pynt: 2 }],
    ['Refreng', { trommer: 3, perk: 2, bass: 3, akkorder: 3, melodi: 3 }],
    ['Vers 2', { trommer: 2, perk: 1, bass: 2, akkorder: 1, melodi: 1 }],
    ['Refreng 2', { trommer: 3, perk: 2, bass: 3, akkorder: 3, melodi: 3 }],
    ['Pause', { akkorder: 1, melodi: 1 }],
    ['Slutt', { trommer: 1, bass: 1, akkorder: 1 }],
];

/** Oppskriften til en rad. Rader med ukjent navn får litt av alt. */
export const recipeFor = (scene: string): Recipe => {
    const plain = scene.replace(/ \d+$/, '').toLowerCase();
    if (plain === 'drop') return FORM[3][1];
    const found = FORM.find(([name]) => name.toLowerCase() === plain);
    return found?.[1] ?? { trommer: 2, bass: 2, akkorder: 2, melodi: 2 };
};

/** Sporene i låta. To spor kan ha samme rolle, for eksempel støt og teppe. */
interface Part {
    name: string;
    role: Role;
    forces: number[];
    thin?: boolean;
}
const PARTS: Part[] = [
    { name: 'Trommer', role: 'trommer', forces: [1, 2, 3] },
    { name: 'Perkusjon', role: 'perk', forces: [1, 2] },
    { name: 'Bass', role: 'bass', forces: [1, 2, 3] },
    { name: 'Akkorder', role: 'akkorder', forces: [3] },
    { name: 'Teppe', role: 'akkorder', forces: [1], thin: true },
    { name: 'Krok', role: 'melodi', forces: [3] },
    { name: 'Melodi', role: 'melodi', forces: [1], thin: true },
];

export function songTracks(genre: string, key: string): Track[] {
    const { progression } = findStyle(genre);
    const tracks = PARTS.map(({ name, role, forces, thin }): Track => {
        const chosen = new Map(forces.map((force) => [force, pickBlock(genre, role, force)]));
        const main = chosen.get(forces[forces.length - 1])!;
        let track = blockTrack(main, name, thin);
        FORM.forEach(([scene, recipe], row) => {
            const force = recipe[role];
            if (!force) return;
            // Teppet ligger under refrenget også. Kroken hører bare hjemme der det er fullt.
            const block = thin && role === 'akkorder' ? main : chosen.get(force);
            if (!block) return;
            // Et fyll fører låta inn i neste del.
            const last = scene === 'Bro' || scene === 'Refreng 2';
            track = setSlot(
                track,
                row,
                blockClip(last ? withFill(block) : block, key, progression)
            );
        });
        return track;
    });
    const rise = allBlocks().find((b) => b.sound === 'stigning')!;
    const crash = allBlocks().find((b) => b.sound === 'smell')!;
    return [
        ...tracks,
        setSlot(blockTrack(rise), 2, blockClip(rise, key, progression)),
        [3, 5].reduce(
            (track, row) => setSlot(track, row, blockClip(crash, key, progression)),
            blockTrack(crash)
        ),
    ];
}

export const songScenes = (): string[] =>
    Array.from({ length: DEFAULT_SCENES }, (_, i) => FORM[i]?.[0] ?? '');

export function songOfBlocks(genre: string): Project {
    const style = findStyle(genre);
    const empty = newProject(style.name);
    return {
        ...empty,
        // Løftes til samme styrke som de ferdige låtene.
        master: empty.master.map((d) => (d.type === 'maks' ? { ...d, values: { loft: 6 } } : d)),
        bpm: style.bpm,
        key: style.key,
        swing: style.swing ?? 0,
        progression: style.progression,
        scenes: songScenes(),
        tracks: songTracks(genre, style.key),
    };
}
