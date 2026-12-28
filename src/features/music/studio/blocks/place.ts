import { create } from 'zustand';
import { addLoop, insertTrack, isFull, launchClip, launchScene, trackOf } from '../actions';
import { audition, liveTracks, stopAudition } from '../engine';
import { chordNames, PROGRESSIONS } from '../loops';
import { findKey } from '../../latverksted/theory';
import {
    allClips,
    findClip,
    mapTrack,
    setSlot,
    type Clip,
    type Project,
    type Track,
} from '../model';
import { edit, get, say, set } from '../store';
import {
    blockClip,
    blocksFor,
    blockTrack,
    findBlock,
    findStyle,
    isDefaultName,
    plainId,
    reharmonize,
    roleOf,
    volumeOf,
    withFill,
    type Block,
    type Role,
} from './blocks';
import { FORM, pickBlock, recipeFor, songScenes, songTracks } from './song';

/* Legger klossene i låta. Den som bytter en kloss mens låta går, hører den nye med en gang. */

interface BlockState {
    /** Stilen eleven har valgt. null betyr den låta alt bruker. */
    genre: string | null;
    /** En rolle låta ikke har spor til ennå. Gjelder så lenge eleven står på samme spor. */
    wanted: { role: Role; on: string | null } | null;
    fill: boolean;
}
export const useBlocks = create<BlockState>(() => ({ genre: null, wanted: null, fill: false }));
export const resetBlocks = () => useBlocks.setState({ genre: null, wanted: null, fill: false });

export function genreOf(project: Project, chosen: string | null): string {
    if (chosen) return chosen;
    for (const track of project.tracks) {
        const block = allClips(track)
            .map((clip) => findBlock(clip.kloss))
            .find((b) => b && b.genre !== 'alle');
        if (block) return block.genre;
    }
    return 'pop';
}

export function roleNow(wanted: BlockState['wanted'], trackId: string | null, track?: Track): Role {
    if (wanted && wanted.on === trackId) return wanted.role;
    return roleOf(track) ?? 'trommer';
}

/** Klippet klossene bytter ut: ruta i rutenettet, eller det merkede klippet på tidslinja. */
export function clipHere(project: Project, track: Track | undefined, clipId: string | null) {
    const { view, scene } = get();
    if (!track) return null;
    if (view === 'rute') return track.slots[scene] ?? null;
    const found = findClip(project, clipId);
    return found?.track.id === track.id && found.scene === null ? found.clip : null;
}

/** Sporet en kloss hører hjemme på: det valgte hvis rollen er den samme, ellers det første. */
function homeOf(project: Project, block: Pick<Block, 'role' | 'sound'>): Track | undefined {
    const chosen = trackOf(get().trackId);
    const fits = (track?: Track) =>
        roleOf(track) === block.role &&
        // Pynt er mange ulike lyder, så hver lyd får sitt eget spor.
        (block.role !== 'pynt' || track!.sound === block.sound);
    return fits(chosen) ? chosen : project.tracks.find(fits);
}

/** Går til sporet med denne rollen. Finnes det ikke, lages det når eleven velger en kloss. */
export function chooseRole(role: Role): void {
    const { project, trackId, view, scene } = get();
    if (!project) return;
    const chosen = trackOf(trackId);
    const home = roleOf(chosen) === role ? chosen : project.tracks.find((t) => roleOf(t) === role);
    if (home) {
        useBlocks.setState({ wanted: null });
        set({
            trackId: home.id,
            clipId: view === 'rute' ? (home.slots[scene]?.id ?? null) : null,
        });
    } else useBlocks.setState({ wanted: { role, on: trackId } });
}

const soundOnly = (track: Track, block: Block): Track => ({
    ...track,
    sound: block.sound,
    // Har sporet lyden fra før, skal volumet eleven har valgt, stå.
    volume: track.sound === block.sound ? track.volume : volumeOf(block),
    synth: undefined,
    prisme: undefined,
    pads: undefined,
    name: isDefaultName(track) ? blockTrack(block).name : track.name,
});
export const wearSound = (track: Track, block: Block): void =>
    edit((p) => mapTrack(p, track.id, (t) => soundOnly(t, block)));

/** Bytter innholdet i et klipp, men lar det være det samme klippet. Da går låta videre. */
const swap = (old: Clip | null, fresh: Clip): Clip =>
    old ? { ...fresh, id: old.id, at: old.at, gain: old.gain } : fresh;

const plays = (track: Track, clip: Clip) => {
    const live = liveTracks().get(track.id);
    return (live?.next ? live.next.clipId : live?.now?.clipId) === clip.id;
};

export function placeBlock(chosen: Block): void {
    const { project, view, scene, clipId, progression, mode } = get();
    if (!project) return;
    const block = useBlocks.getState().fill ? withFill(chosen) : chosen;
    const home = homeOf(project, block);
    const fresh = blockClip(block, project.key, progression);
    stopAudition();
    // En kloss fra en annen stil skal ikke bytte hylla eleven står ved.
    useBlocks.setState({ genre: genreOf(project, useBlocks.getState().genre) });
    if (view === 'tid') {
        const old = clipHere(project, home, clipId);
        if (!home || !old) return addLoop(block, progression, home && { trackId: home.id });
        const clip = { ...swap(old, fresh), len: old.len };
        edit(
            (p) =>
                mapTrack(p, home.id, (t) => ({
                    ...t,
                    clips: t.clips.map((c) => (c.id === old.id ? clip : c)),
                })),
            `kloss/${old.id}`
        );
        return hear(trackOf(home.id)!, clip);
    }
    if (!home) {
        if (isFull(project)) return;
        insertTrack(setSlot(blockTrack(block), scene, fresh));
        useBlocks.setState({ wanted: null });
        set({ clipId: fresh.id });
    } else {
        const old = home.slots[scene] ?? null;
        const clip = swap(old, fresh);
        // Er sporet ellers tomt, følger lyden med. Ellers ville de andre klippene endret seg.
        const alone = allClips(home).every((c) => c.id === old?.id);
        edit(
            (p) =>
                mapTrack(p, home.id, (t) => setSlot(alone ? soundOnly(t, block) : t, scene, clip)),
            `kloss/${home.id}/${scene}`
        );
        set({ trackId: home.id, clipId: clip.id, range: null });
    }
    const track = trackOf(get().trackId)!;
    const clip = track.slots[scene]!;
    if (mode === 'spiller') {
        if (!plays(track, clip)) launchClip(track.id, scene);
    } else hear(track, clip);
}

function hear(track: Track, clip: Clip): void {
    const { project, mode } = get();
    if (project && mode === 'stopp') audition(track, { ...clip, at: 0 }, project, () => undefined);
}

/** Klossene eleven blar i nå, og hvilken som er i bruk. */
export function shelfNow() {
    const { project, trackId, clipId } = get();
    if (!project) return null;
    const { genre, wanted } = useBlocks.getState();
    const role = roleNow(wanted, trackId, trackOf(trackId));
    const blocks = blocksFor(genreOf(project, genre), role);
    const track = wanted?.on === trackId && wanted.role === role ? undefined : trackOf(trackId);
    const current = plainId(clipHere(project, track, clipId)?.kloss);
    return { role, blocks, current };
}

export function stepBlock(by: number): void {
    const shelf = shelfNow();
    if (!shelf) return;
    const { blocks, current } = shelf;
    const at = blocks.findIndex((b) => b.id === current);
    const next = at === -1 ? (by > 0 ? 0 : blocks.length - 1) : at + by;
    placeBlock(blocks[(next + blocks.length) % blocks.length]);
}

/** Terningen for én rute. */
export function rollBlock(): void {
    const shelf = shelfNow();
    if (!shelf) return;
    const others = shelf.blocks.filter((b) => b.id !== shelf.current);
    placeBlock(others[Math.floor(Math.random() * others.length)]);
}

/** Terningen for hele raden. Sporene beholder lydene sine. */
export function rollScene(): void {
    const { project, scene, progression } = get();
    if (!project) return;
    stopAudition();
    const genre = genreOf(project, useBlocks.getState().genre);
    const named = project.scenes[scene];
    const recipe = Object.entries(recipeFor(named)) as [Role, number][];
    edit((p) => {
        let tracks = p.tracks;
        recipe.forEach(([role, force]) => {
            const homes = tracks.filter((t) => roleOf(t) === role);
            // Har rollen flere spor, byttes de som er i bruk i raden.
            const used = homes.filter((t) => t.slots[scene]);
            const goals = used.length > 0 ? used : homes.slice(0, 1);
            if (goals.length === 0) {
                if (tracks.length >= 16 || role === 'pynt') return;
                const block = pickBlock(genre, role, force);
                const clip = blockClip(block, p.key, progression);
                tracks = [...tracks, setSlot(blockTrack(block), scene, clip)];
                return;
            }
            if (role === 'pynt') return;
            goals.forEach((goal, i) => {
                const old = goal.slots[scene] ?? null;
                // Et teppe under støtene skal fortsatt være et teppe.
                const before = findBlock(old?.kloss)?.force;
                const block = pickBlock(
                    genre,
                    role,
                    goals.length > 1 ? (before ?? force) : force,
                    plainId(old?.kloss)
                );
                const filled = i === 0 && old?.kloss?.endsWith('+') ? withFill(block) : block;
                const clip = swap(old, blockClip(filled, p.key, progression));
                tracks = tracks.map((t) => (t.id === goal.id ? setSlot(t, scene, clip) : t));
            });
        });
        return { ...p, tracks };
    });
    const now = get().project!;
    set({ clipId: trackOf(get().trackId)?.slots[scene]?.id ?? null });
    if (!now.tracks.every((t) => !t.slots[scene] || plays(t, t.slots[scene]!))) launchScene(scene);
}

/** Terningen for hele låta: alt som er bygget av klosser, blir nytt i den valgte stilen. */
export function rollSong(): void {
    const { project } = get();
    if (!project) return;
    stopAudition();
    const genre = genreOf(project, useBlocks.getState().genre);
    const style = findStyle(genre);
    const same = findBlock(
        project.tracks.flatMap(allClips).find((c) => c.kloss && !c.kloss.startsWith('alle'))?.kloss
    );
    const change = same?.genre !== genre;
    // Opptak og spor eleven har laget selv, blir stående.
    const own = project.tracks.filter((t) => {
        const clips = allClips(t);
        return clips.length > 0 && !clips.some((c) => c.kloss);
    });
    const key = change && own.length === 0 ? style.key : project.key;
    const fresh = songTracks(genre, key).slice(0, 16 - own.length);
    edit((p) => ({
        ...p,
        key,
        ...(change && { bpm: style.bpm, swing: style.swing ?? 0 }),
        progression: style.progression,
        scenes: [...songScenes(), ...p.scenes.slice(FORM.length)],
        tracks: [...fresh, ...own],
    }));
    const row = project.scenes[get().scene] && get().scene < FORM.length ? get().scene : 3;
    set({
        progression: style.progression,
        trackId: fresh[0].id,
        clipId: fresh[0].slots[row]?.id ?? null,
        scene: row,
    });
    useBlocks.setState({ wanted: null });
    launchScene(row);
    say(`Ny låt i stilen ${style.name}. Angre henter tilbake den gamle.`);
}

/** Et fyll på slutten av trommene. Er det en trommekloss i ruta, får den det med en gang. */
export function toggleFill(): void {
    const { project, trackId, clipId } = get();
    const fill = !useBlocks.getState().fill;
    useBlocks.setState({ fill });
    const track = trackOf(trackId);
    const block = project && findBlock(plainId(clipHere(project, track, clipId)?.kloss));
    if (block && block.role === 'trommer') placeBlock(block);
}

/** Ny akkordrekke. Alle klossene i låta følger med. */
export function setProgression(id: string): void {
    const from = get().progression;
    edit((p) => reharmonize(p, from, id));
    set({ progression: id });
}
export const progressionNames = (keyId: string) =>
    PROGRESSIONS.map(({ id, name }) => ({
        id,
        name: `${name}: ${chordNames(id, findKey(keyId)).join(' ')}`,
    }));
