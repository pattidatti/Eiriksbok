import { addSound } from './audioBank';
import {
    getContext,
    heardBeat,
    noteOn,
    outputDelay,
    startPlayback,
    startTime,
    stopPlayback,
    wake,
} from './engine';
import { findInstrument, findKit } from './instruments';
import { loopClip, loopTrack, type Loop } from './loops';
import { openMicrophone, type Recording } from './microphone';
import {
    BEATS_PER_BAR,
    barCeil,
    barFloor,
    clipEnd,
    cutClip,
    findClip,
    flatten,
    MAX_TRACKS,
    mapTrack,
    newClip,
    newId,
    newTrack,
    placeClip,
    projectEnd,
    snapTo,
    type Clip,
    type Note,
    type TrackKind,
} from './model';
import { edit, get, say, set } from './store';

/* --- Avspilling og opptak ---------------------------------------------------------- */

let microphone: Recording | null = null;
let recordFrom = 0;
let recordTrack: string | null = null;
let recorded: Note[] = [];
/** Toner som holdes nede. Nøkkelen er tasten. */
const held = new Map<string, { off: () => void; note: Note | null }>();
let countTimer = 0;
/** Et opptak som ikke stoppes av eleven, stopper seg selv. */
const MAX_RECORD_MINUTES = 10;

export const micLevel = () => microphone?.level() ?? 0;

function begin(endless: boolean, countIn: boolean) {
    const { cursor, project } = get();
    // Uten noe å spille til trengs metronomen under opptaket.
    const emptySong = projectEnd(project!) === 0;
    startPlayback({
        getProject: () => get().project!,
        from: cursor,
        countIn,
        metronome: () => get().metronome || (get().mode !== 'spiller' && emptySong),
        endless,
        onEnd: () => stop(true),
    });
}

export async function play(): Promise<void> {
    if (get().mode !== 'stopp' || !get().project) return;
    set({ mode: 'spiller' });
    await wake();
    if (get().mode !== 'spiller') return;
    const { project, cursor } = get();
    // Står markøren etter slutten, begynner låta forfra.
    if (project && projectEnd(project) > 0 && cursor >= projectEnd(project)) set({ cursor: 0 });
    begin(false, false);
}

export async function record(): Promise<void> {
    const { mode, project, trackId } = get();
    if (!project) return;
    if (mode === 'opptak' || mode === 'teller') return stop();
    if (mode === 'spiller') stop();
    const track = project.tracks.find(({ id }) => id === trackId);
    if (!track) return say('Velg sporet du vil spille inn på først.');
    set({ mode: 'teller' });
    try {
        await wake();
        if (track.kind === 'audio') microphone = await openMicrophone();
    } catch {
        set({ mode: 'stopp' });
        return say('Studio får ikke bruke mikrofonen. Gi tilgang i nettleseren og prøv igjen.');
    }
    if (get().mode !== 'teller') {
        microphone?.stop();
        microphone = null;
        return;
    }
    recordFrom = track.kind === 'audio' ? get().cursor : barFloor(get().cursor);
    recordTrack = track.id;
    recorded = [];
    set({ cursor: recordFrom, ...(track.kind !== 'audio' && { panel: 'spill' as const }) });
    begin(true, true);
    const wait = (startTime() - getContext().currentTime + outputDelay()) * 1000;
    countTimer = window.setTimeout(() => {
        if (get().mode === 'teller') set({ mode: 'opptak' });
        countTimer = window.setTimeout(() => stop(), MAX_RECORD_MINUTES * 60_000);
    }, wait);
}

export function stop(ring = false): void {
    const { mode, project } = get();
    if (mode === 'stopp') return;
    window.clearTimeout(countTimer);
    const end = heardBeat();
    const began = startTime();
    const stopped = getContext().currentTime;
    if (mode === 'opptak') held.forEach((_, code) => release(code));
    stopPlayback(project, ring);
    set({ mode: 'stopp' });
    const mic = microphone?.stop() ?? null;
    microphone = null;
    if (mode !== 'opptak') return;
    if (mic) void keepSound(mic, began, stopped);
    else keepNotes(end);
}

async function keepSound(
    mic: NonNullable<ReturnType<Recording['stop']>>,
    began: number,
    stopped: number
) {
    const { project } = get();
    const trackId = recordTrack;
    if (!project || !trackId) return;
    // Eleven synger til det som høres, og lyden bruker litt tid både ut og inn igjen.
    const offset = Math.max(0, began - mic.time + outputDelay() + mic.inputDelay);
    const seconds = Math.min(stopped - began, mic.buffer.duration - offset);
    if (seconds < 0.1) return;
    const { id, saved } = await addSound(project.id, mic.buffer);
    if (!saved) {
        say('Opptaket er her, men maskinen er full. Last ned prosjektfila for å ta vare på det.');
    }
    const len = (seconds * project.bpm) / 60;
    const clip: Clip = { ...newClip(recordFrom, len, [], 'Opptak'), audio: { id, offset } };
    edit((p) => mapTrack(p, trackId, (t) => ({ ...t, clips: placeClip(t.clips, clip, p.bpm) })));
    set({ clipId: clip.id, panel: 'rediger' });
}

/** Legger det eleven spilte sammen med det som alt lå på sporet. */
function keepNotes(end: number) {
    const trackId = recordTrack;
    if (!trackId || recorded.length === 0) return;
    const taken = recorded;
    recorded = [];
    let from = recordFrom;
    let to = Math.max(
        from + BEATS_PER_BAR,
        barCeil(Math.min(end, barCeil(Math.max(...taken.map((n) => n.at + n.len)))))
    );
    let made: Clip | null = null;
    edit((p) =>
        mapTrack(p, trackId, (t) => {
            const under = t.clips.filter((c) => c.at < to && clipEnd(c) > from);
            from = Math.min(from, ...under.map((c) => c.at));
            to = Math.max(to, ...under.map(clipEnd));
            const old = under.flatMap((c) =>
                flatten(c).notes.map((n) => ({ ...n, at: n.at + c.at - from }))
            );
            const fresh = taken.map((n) => ({ ...n, at: n.at - from }));
            made = newClip(from, to - from, [...old, ...fresh], t.name);
            return { ...t, clips: placeClip(t.clips, made, p.bpm) };
        })
    );
    if (made) set({ clipId: (made as Clip).id, panel: 'rediger' });
}

export function toggle(): void {
    if (get().mode === 'stopp') void play();
    else stop();
}

/** Flytter startstedet. Spiller låta, fortsetter den derfra. */
export function seek(beat: number): void {
    const { mode, project } = get();
    if (mode === 'opptak' || mode === 'teller') return;
    set({ cursor: Math.max(0, beat) });
    if (mode !== 'spiller') return;
    stopPlayback(project);
    begin(false, false);
}

/* --- Spille selv --------------------------------------------------------------------- */

/** En tast er trykket ned. Tas det opp, huskes tonen. */
export function press(code: string, pitch: number, vel = 0.8): void {
    const { project, trackId, mode } = get();
    const track = project?.tracks.find(({ id }) => id === trackId);
    if (!track || track.kind === 'audio' || held.has(code)) return;
    const off = noteOn(track, pitch, vel);
    let note: Note | null = null;
    if (mode === 'opptak' && track.id === recordTrack) {
        note = { id: newId(), at: Math.max(recordFrom, heardBeat()), len: 0.25, pitch, vel };
        recorded.push(note);
    }
    held.set(code, { off, note });
}

export function release(code: string): void {
    const key = held.get(code);
    if (!key) return;
    held.delete(code);
    key.off();
    if (key.note) key.note.len = Math.max(0.1, heardBeat() - key.note.at);
}

export const releaseAll = () => [...held.keys()].forEach(release);

/* --- Spor ------------------------------------------------------------------------------- */

export function addTrack(kind: TrackKind, sound: string): string | null {
    const { project } = get();
    if (!project) return null;
    if (project.tracks.length >= MAX_TRACKS) {
        say(`Et prosjekt kan ha ${MAX_TRACKS} spor.`);
        return null;
    }
    const name =
        kind === 'drums'
            ? findKit(sound).name
            : kind === 'audio'
              ? 'Mikrofon'
              : findInstrument(sound).name;
    const track = newTrack(kind, name, sound, project.tracks.length);
    edit((p) => ({ ...p, tracks: [...p.tracks, track] }));
    set({ trackId: track.id, clipId: null, panel: kind === 'audio' ? 'lyd' : 'spill' });
    return track.id;
}

export function deleteTrack(id: string): void {
    edit((p) => ({ ...p, tracks: p.tracks.filter((track) => track.id !== id) }));
    const { project, trackId, clipId } = get();
    set({
        trackId: trackId === id ? (project?.tracks[0]?.id ?? null) : trackId,
        clipId: findClip(project, clipId) ? clipId : null,
    });
}

export function moveTrack(id: string, by: number): void {
    edit((p) => {
        const from = p.tracks.findIndex((track) => track.id === id);
        const to = from + by;
        if (to < 0 || to >= p.tracks.length) return p;
        const tracks = [...p.tracks];
        tracks.splice(to, 0, ...tracks.splice(from, 1));
        return { ...p, tracks };
    });
}

/* --- Klipp --------------------------------------------------------------------------------- */

export function putClip(trackId: string, clip: Clip): void {
    edit((p) => ({
        ...p,
        tracks: p.tracks.map((t) => {
            if (t.id === trackId) return { ...t, clips: placeClip(t.clips, clip, p.bpm) };
            return t.clips.some(({ id }) => id === clip.id)
                ? { ...t, clips: t.clips.filter(({ id }) => id !== clip.id) }
                : t;
        }),
    }));
    set({ trackId, clipId: clip.id });
}

export function emptyClip(trackId: string, beat: number): void {
    const track = get().project?.tracks.find(({ id }) => id === trackId);
    if (!track || track.kind === 'audio') return;
    putClip(trackId, newClip(barFloor(beat), 2 * BEATS_PER_BAR, [], track.name));
    set({ panel: 'rediger' });
}

export function deleteClip(): void {
    const found = findClip(get().project, get().clipId);
    if (!found) return;
    edit((p) =>
        mapTrack(p, found.track.id, (t) => ({
            ...t,
            clips: t.clips.filter(({ id }) => id !== found.clip.id),
        }))
    );
    set({ clipId: null });
}

export function duplicateClip(): void {
    const found = findClip(get().project, get().clipId);
    if (!found) return;
    const { clip, track } = found;
    putClip(track.id, {
        ...clip,
        id: newId(),
        at: clip.audio ? barCeil(clipEnd(clip)) : clipEnd(clip),
    });
}

let copied: Clip | null = null;
let copiedKind: TrackKind = 'synth';

export function copyClip(): void {
    const found = findClip(get().project, get().clipId);
    if (!found) return;
    copied = found.clip;
    copiedKind = found.track.kind;
    say('Klippet er kopiert. Flytt markøren og trykk Ctrl + V.');
}

export function pasteClip(): void {
    const { project, trackId, cursor } = get();
    const track = project?.tracks.find(({ id }) => id === trackId);
    if (!copied || !track) return;
    if (track.kind !== copiedKind) return say('Klippet passer ikke på dette sporet.');
    putClip(track.id, { ...copied, id: newId(), at: cursor });
}

/** Deler klippet ved markøren. */
export function splitClip(): void {
    const { project, cursor } = get();
    const found = findClip(project, get().clipId);
    if (!found || !project) return say('Velg klippet du vil dele.');
    const { clip, track } = found;
    const at = get().mode === 'stopp' ? cursor : snapTo(heardBeat(), 0.25);
    if (at <= clip.at + 0.01 || at >= clipEnd(clip) - 0.01) {
        return say('Sett markøren inne i klippet, der du vil dele det.');
    }
    const [a, b] = [
        cutClip(clip, clip.at, at, project.bpm),
        cutClip(clip, at, clipEnd(clip), project.bpm),
    ];
    edit((p) =>
        mapTrack(p, track.id, (t) => ({
            ...t,
            clips: t.clips.flatMap((c) => (c.id === clip.id ? [a, b] : [c])),
        }))
    );
    set({ clipId: b.id });
}

/* --- Løkker og lydfiler ----------------------------------------------------------------------- */

/** Setter inn en løkke. Uten spor legges den etter det siste på et spor med samme lyd, eller på et nytt. */
export function addLoop(
    loop: Loop,
    progression: string,
    target?: { trackId?: string; at: number }
) {
    const { project } = get();
    if (!project) return;
    const wanted = project.tracks.find(({ id }) => id === target?.trackId);
    if (wanted && wanted.kind !== loop.kind) {
        return say(
            loop.kind === 'drums'
                ? 'Trommeløkker må ligge på et trommespor.'
                : 'Denne løkka må ligge på et instrumentspor.'
        );
    }
    const same = target
        ? wanted
        : project.tracks.find((t) => t.kind === loop.kind && t.sound === loop.sound);
    if (!same && project.tracks.length >= MAX_TRACKS) {
        return say(`Et prosjekt kan ha ${MAX_TRACKS} spor.`);
    }
    const at = target?.at ?? (same ? barCeil(Math.max(0, ...same.clips.map(clipEnd))) : 0);
    const clip = loopClip(loop, project.key, progression, at);
    if (same) return putClip(same.id, clip);
    const track = { ...loopTrack(loop, project.tracks.length), clips: [clip] };
    edit((p) => ({ ...p, tracks: [...p.tracks, track] }));
    set({ trackId: track.id, clipId: clip.id });
}

const MAX_FILE_MB = 60;

export async function addAudioFile(
    file: File,
    target?: { trackId?: string; at: number }
): Promise<void> {
    const { project } = get();
    if (!project) return;
    if (file.size > MAX_FILE_MB * 1_000_000) {
        return say(`Lydfila er for stor. Den kan være på ${MAX_FILE_MB} MB.`);
    }
    let buffer: AudioBuffer;
    try {
        buffer = await getContext().decodeAudioData(await file.arrayBuffer());
    } catch {
        return say('Denne fila kan ikke åpnes. Prøv en MP3- eller WAV-fil.');
    }
    const { id, saved } = await addSound(project.id, buffer);
    if (!saved) say('Lyden er her, men maskinen er full. Last ned prosjektfila.');
    const name = file.name.replace(/\.[^.]+$/, '').slice(0, 40);
    const clip: Clip = {
        ...newClip(target?.at ?? get().cursor, (buffer.duration * project.bpm) / 60, [], name),
        audio: { id, offset: 0 },
    };
    const wanted = get().project?.tracks.find((t) => t.id === target?.trackId);
    if (wanted?.kind === 'audio') putClip(wanted.id, clip);
    else {
        if (project.tracks.length >= MAX_TRACKS)
            return say(`Et prosjekt kan ha ${MAX_TRACKS} spor.`);
        const track = { ...newTrack('audio', name, '', project.tracks.length), clips: [clip] };
        edit((p) => ({ ...p, tracks: [...p.tracks, track] }));
        set({ trackId: track.id, clipId: clip.id });
    }
    set({ panel: 'rediger' });
}
