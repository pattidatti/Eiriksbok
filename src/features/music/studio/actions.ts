import { addSound } from './audioBank';
import { buildFrom, partsFromScenes, type Part } from './arrange';
import { followOn, rowsBegin, rowStarted } from './follow';
import { catchIt, forget, forgetTurns, hearNote, keepTurns } from './capture';
import { newDevice, type Device } from './devices';
import {
    backToArrangement,
    getContext,
    heardBeat,
    isRunning,
    launch,
    launchLog,
    liveTracks,
    nextStart,
    noteOn,
    outputDelay,
    renderAlone,
    sound as playSound,
    startPlayback,
    startTime,
    stopAudition,
    stopPlayback,
    timeOfBeat,
    wake,
} from './engine';
import { blockTrack, findBlock } from './blocks/blocks';
import { CHAINS, loopClip, loopTrack, oneRound, type Loop } from './loops';
import { openMicrophone, type Recording } from './microphone';
import {
    BEATS_PER_BAR,
    barCeil,
    barFloor,
    clamp,
    clipEnd,
    findClip,
    layNotes,
    mapClip,
    mapDevices,
    mapTrack,
    MASTER,
    MAX_TRACKS,
    newClip,
    newId,
    newTrack,
    placeClip,
    projectEnd,
    setSlot,
    snapTo,
    type Clip,
    type Note,
    type Project,
    type Track,
    type TrackKind,
} from './model';
import {
    clearRange,
    copyRange,
    joinRange,
    moveRange,
    pasteAt,
    splitAt,
    type Copied,
    type Range,
} from './range';
import { findInstrument, findKit } from './sounds';
import { edit, get, say, set } from './store';

/* --- Avspilling og opptak ---------------------------------------------------------- */

let microphone: Recording | null = null;
let recordFrom = 0;
let recordTrack: string | null = null;
let recorded: Note[] = [];
/** Opptak rett inn i rutenettet. `to` settes når eleven avslutter. */
let slot: {
    trackId: string;
    scene: number;
    from: number;
    to: number | null;
    clipId: string;
} | null = null;
/** Toner som holdes nede. Nøkkelen er tasten. */
const held = new Map<string, { off: () => void; note: Note | null; end?: () => void }>();
let countTimer = 0;
let slotTimer = 0;
/** Et opptak som ikke stoppes av eleven, stopper seg selv. */
const MAX_RECORD_MINUTES = 10;

export const micLevel = () => microphone?.level() ?? 0;
export const trackOf = (id: string | null): Track | undefined =>
    get().project?.tracks.find((track) => track.id === id);
const selected = () => trackOf(get().trackId);

function begin(countIn: boolean) {
    const { cursor, project } = get();
    // Uten noe å spille til trengs metronomen under opptaket.
    const emptySong = projectEnd(project!) === 0 && liveTracks().size === 0;
    stopAudition();
    // Det eleven spilte før låta startet, kan fortsatt fanges. Bevegelsene hører til runden som var.
    if (get().mode === 'spiller') forgetTurns();
    else forget();
    rowsBegin(cursor);
    startPlayback({
        getProject: () => get().project!,
        from: cursor,
        countIn,
        metronome: () =>
            get().metronome || (emptySong && (get().mode !== 'spiller' || slot !== null)),
        endless: () => get().mode !== 'spiller' || slot !== null,
        onEnd: () => stop(true),
        onTick: (until) => {
            if (followOn(get().project!, until)) window.setTimeout(() => stop(true));
        },
    });
}

/** Om rutenettet har noe som høres. Spor som bare er stoppet, teller ikke. */
export const gridPlays = () =>
    [...liveTracks().values()].some(({ now, next }) => (next ? next.clipId : now?.clipId));

let told = '';
/** Avspillingsknappen skal alltid gi lyd. Sier fra i stedet for å spille stillhet. */
function readyToPlay(project: Project, launched: boolean): boolean {
    const { view, scene, metronome } = get();
    const filled = (row: number) => project.tracks.some((t) => t.slots[row]);
    const row = filled(scene) ? scene : project.scenes.findIndex((_, i) => filled(i));
    // Det eleven ser på, er det som spilles - bortsett fra når en rad nettopp er startet.
    if (!launched && liveTracks().size > 0 && (view === 'tid' || !gridPlays())) {
        backToArrangement();
        redraw();
    }
    if (gridPlays()) return true;
    if (projectEnd(project) > 0) {
        if (view === 'rute' && told !== project.id) {
            told = project.id;
            say('Du hører låta på tidslinja. Start en rad til høyre for å styre selv.');
        }
        return true;
    }
    if (metronome) return true;
    if (view === 'rute' && row !== -1) {
        launchScene(row);
        return false;
    }
    say(
        row === -1
            ? 'Låta er tom ennå. Hent en beat i biblioteket.'
            : 'Tidslinja er tom ennå. Trykk på «Lag låt av scenene».'
    );
    return false;
}

export async function play(launched = false): Promise<void> {
    const { mode: before, project: song } = get();
    if (before !== 'stopp' || !song || !readyToPlay(song, launched)) return;
    set({ mode: 'spiller', follow: true });
    await wake();
    if (get().mode !== 'spiller') return;
    const { project, cursor } = get();
    // Står markøren etter slutten, begynner låta forfra.
    if (project && projectEnd(project) > 0 && cursor >= projectEnd(project)) set({ cursor: 0 });
    begin(false);
}

async function openMic(): Promise<boolean> {
    try {
        await wake();
        microphone = await openMicrophone();
        return true;
    } catch {
        say('Studio får ikke bruke mikrofonen. Gi tilgang i nettleseren og prøv igjen.');
        return false;
    }
}

/** I rutenettet tas alt eleven starter og stopper, opp til tidslinja. Ellers tas ett spor opp. */
export async function record(): Promise<void> {
    const { mode, project, view } = get();
    if (!project) return;
    if (mode === 'opptak' || mode === 'teller') return stop();
    if (mode === 'spiller') stop();
    const track = selected();
    const performing = view === 'rute';
    if (!performing && !track) return say('Velg sporet du vil spille inn på først.');
    set({ mode: 'teller' });
    const needsMic = !performing && track?.kind === 'audio';
    if (needsMic && !(await openMic())) return set({ mode: 'stopp' });
    if (!needsMic) await wake();
    if (get().mode !== 'teller') {
        microphone?.stop();
        microphone = null;
        return;
    }
    recordFrom = needsMic ? get().cursor : barFloor(get().cursor);
    recordTrack = track?.id ?? null;
    recorded = [];
    set({ cursor: recordFrom, ...(!needsMic && !performing && { keys: true }) });
    begin(!performing);
    if (performing) say('Opptaket går. Alt du starter nå, havner på tidslinja.');
    const wait = (startTime() - getContext().currentTime + outputDelay()) * 1000;
    countTimer = window.setTimeout(() => {
        if (get().mode === 'teller') set({ mode: 'opptak' });
        countTimer = window.setTimeout(() => stop(), MAX_RECORD_MINUTES * 60_000);
    }, wait);
}

export function stop(ring = false): void {
    const { mode, project, view } = get();
    if (mode === 'stopp') return;
    window.clearTimeout(countTimer);
    const end = heardBeat();
    const began = startTime();
    const stopped = getContext().currentTime;
    if (slot) commitSlot(Math.max(slot.from + BEATS_PER_BAR, barCeil(end)), true);
    if (mode === 'opptak') held.forEach((_, code) => release(code));
    const log = launchLog();
    stopAudition();
    stopPlayback(project, ring);
    set({ mode: 'stopp' });
    const mic = microphone?.stop() ?? null;
    microphone = null;
    if (mode !== 'opptak') return;
    const turns = keepTurns();
    if (mic) return void keepSound(mic, began, stopped);
    if (view === 'rute' && log.length > 0) keepPerformance(log, barCeil(end));
    else if (view === 'rute' && turns > 0)
        say('Det du skrudde på, ligger som kurver på tidslinja.');
    else if (view === 'rute' && recorded.length === 0)
        say('Du startet ingen klipp, så det ble ikke noe opptak.');
    keepNotes(end);
}

/** Legger det eleven startet i rutenettet, på tidslinja der det skjedde. */
function keepPerformance(log: ReturnType<typeof launchLog>, end: number) {
    edit((p) => ({
        ...p,
        tracks: p.tracks.map((track) => {
            const mine = log.filter(({ trackId }) => trackId === track.id);
            let clips = track.clips;
            mine.forEach(({ launch: { clipId, start } }, i) => {
                const from = Math.max(recordFrom, start);
                const to = mine[i + 1]?.launch.start ?? end;
                const clip = track.slots.find((s) => s?.id === clipId);
                if (to - from < 0.01) return;
                const range = { from, to, tracks: [track.id] };
                clips = clearRange({ ...p, tracks: [{ ...track, clips }] }, range).tracks[0].clips;
                if (clip) {
                    const placed = { ...clip, id: newId(), at: from, len: to - from };
                    clips = placeClip(clips, placed, p.bpm);
                }
            });
            return clips === track.clips ? track : { ...track, clips };
        }),
    }));
    backToArrangement();
    set({ view: 'tid', cursor: recordFrom });
    say('Alt du spilte, ligger på tidslinja.');
}

const soundClip = (
    at: number,
    len: number,
    name: string,
    id: string,
    offset: number,
    bpm: number
) => ({
    ...newClip(at, len, [], name),
    audio: { id, offset, bpm, warp: true, semi: 0, reverse: false },
});

async function saveRecording(
    mic: NonNullable<ReturnType<Recording['stop']>>,
    began: number
): Promise<{ id: string; offset: number } | null> {
    const { project } = get();
    if (!project) return null;
    // Eleven synger til det som høres, og lyden bruker litt tid både ut og inn igjen.
    const offset = Math.max(0, began - mic.time + outputDelay() + mic.inputDelay);
    if (mic.buffer.duration - offset < 0.1) return null;
    const { id, saved } = await addSound(project.id, mic.buffer);
    if (!saved) {
        say('Opptaket er her, men maskinen er full. Last ned prosjektfila for å ta vare på det.');
    }
    return { id, offset };
}

async function keepSound(
    mic: NonNullable<ReturnType<Recording['stop']>>,
    began: number,
    stopped: number
) {
    const trackId = recordTrack;
    const kept = trackId ? await saveRecording(mic, began) : null;
    const { project } = get();
    if (!kept || !trackId || !project) return;
    const seconds = Math.min(stopped - began, mic.buffer.duration - kept.offset);
    const len = (seconds * project.bpm) / 60;
    const clip = soundClip(recordFrom, len, 'Opptak', kept.id, kept.offset, project.bpm);
    edit((p) => mapTrack(p, trackId, (t) => ({ ...t, clips: placeClip(t.clips, clip, p.bpm) })));
    set({ clipId: clip.id, panel: 'klipp' });
}

/** Legger det eleven spilte sammen med det som alt lå på sporet. */
function keepNotes(end: number) {
    const trackId = recordTrack;
    if (!trackId || recorded.length === 0) return;
    const taken = recorded;
    recorded = [];
    const last = barCeil(Math.max(...taken.map((n) => n.at + n.len)));
    const to = Math.max(recordFrom + BEATS_PER_BAR, Math.min(barCeil(end), last));
    const id = newId();
    edit((p) =>
        mapTrack(p, trackId, (t) => {
            const notes = taken.map((n) => ({ ...n, at: n.at - recordFrom }));
            const made = { ...newClip(recordFrom, to - recordFrom, notes, t.name), id };
            return layNotes(t, made, p.bpm);
        })
    );
    set({ clipId: id, panel: 'klipp', keys: false });
}

let stoppedAt = 0;
/** Mellomrom. Med `resume` fortsetter låta der den stoppet, ellers der streken står. */
export function toggle(resume = false): void {
    if (get().mode !== 'stopp') {
        stoppedAt = heardBeat();
        stop();
        return;
    }
    if (resume) set({ cursor: stoppedAt });
    void play();
}

/** Flytter startstedet. Spiller låta, fortsetter den derfra. */
export function seek(beat: number): void {
    const { mode, project } = get();
    if (mode === 'opptak' || mode === 'teller') return;
    set({ cursor: Math.max(0, beat) });
    if (mode !== 'spiller') return;
    stopPlayback(project);
    begin(false);
}

/* --- Rutenettet ------------------------------------------------------------------------ */

const redraw = () => set({ launches: get().launches + 1 });

export function launchClip(trackId: string, scene: number): void {
    const clip = trackOf(trackId)?.slots[scene];
    set({ trackId, scene, clipId: clip?.id ?? null });
    if (get().mode === 'opptak' && get().view === 'tid') return;
    launch(trackId, clip?.id ?? null);
    if (clip && get().mode === 'stopp') void play(true);
    redraw();
}

export function launchScene(scene: number): void {
    const { project, mode } = get();
    if (!project) return;
    const at = nextStart();
    project.tracks.forEach((track) => launch(track.id, track.slots[scene]?.id ?? null, at));
    rowStarted(scene, at);
    set({ scene });
    if (mode === 'stopp' && project.tracks.some((t) => t.slots[scene])) void play(true);
    redraw();
}

export function stopTrack(trackId: string): void {
    launch(trackId, null);
    redraw();
}

export function followTimeline(): void {
    const { mode, project } = get();
    backToArrangement();
    redraw();
    // Uten omstart ville lyder som alt er i gang fra rutenettet, fortsatt litt til.
    if (mode === 'spiller' && project) {
        const at = heardBeat();
        stopPlayback(project);
        set({ cursor: snapTo(at, 1) });
        begin(false);
    }
}

/** Spiller inn rett i en rute. Første trykk starter på neste takt, neste trykk avslutter. */
export async function recordSlot(trackId: string, scene: number): Promise<void> {
    if (slot) {
        if (slot.to === null) finishSlot();
        return;
    }
    const track = trackOf(trackId);
    if (!track || get().mode === 'opptak' || get().mode === 'teller') return;
    set({ trackId, scene, clipId: null });
    if (track.kind === 'audio' && !(await openMic())) return;
    await wake();
    recorded = [];
    recordTrack = trackId;
    const running = isRunning();
    slot = { trackId, scene, from: 0, to: null, clipId: newId() };
    slot.from = running ? Math.max(barCeil(heardBeat() - 0.3), 0) : barFloor(get().cursor);
    set({
        slotRecording: { trackId, scene },
        ...(track.kind !== 'audio' && { keys: true, panel: 'tangenter' as const }),
    });
    if (running) return;
    set({ mode: 'spiller', cursor: slot.from });
    begin(true);
}

function finishSlot() {
    if (!slot) return;
    const now = heardBeat();
    // Trykker eleven litt for sent, gjelder takten som nettopp var ferdig.
    const late = now - barFloor(now) < 0.8;
    const to = Math.max(slot.from + BEATS_PER_BAR, late ? barFloor(now) : barCeil(now));
    slot.to = to;
    const wait = ((to - now) * 60_000) / get().project!.bpm;
    if (trackOf(slot.trackId)?.kind !== 'audio') {
        // Klippet må være på plass litt før, ellers mangler starten av første runde.
        window.setTimeout(() => commitSlot(to, false), Math.max(0, wait - 450));
    }
    slotTimer = window.setTimeout(() => commitSlot(to, true), Math.max(0, wait));
}

function commitSlot(to: number, last: boolean) {
    if (!slot) return;
    const { trackId, scene, from, clipId } = slot;
    const track = trackOf(trackId);
    const put = (clip: Clip) => {
        edit((p) => mapTrack(p, trackId, (t) => setSlot(t, scene, clip)), `rute${clipId}`);
        if (get().mode !== 'stopp' && isRunning()) launch(trackId, clip.id, to);
        redraw();
    };
    if (last) {
        window.clearTimeout(slotTimer);
        slot = null;
        set({ slotRecording: null });
    }
    if (!track) return;
    if (track.kind === 'audio') {
        const mic = microphone?.stop();
        microphone = null;
        const began = timeOfBeat(from);
        const bpm = get().project!.bpm;
        if (!mic) return;
        void saveRecording(mic, began).then((kept) => {
            if (!kept) return;
            put({ ...soundClip(0, to - from, 'Opptak', kept.id, kept.offset, bpm), id: clipId });
            set({ clipId, panel: 'klipp' });
        });
        return;
    }
    const notes = recorded
        .filter((n) => n.at >= from - 0.25 && n.at < to - 0.02)
        .map((n) => {
            const at = Math.max(0, n.at - from);
            return { ...n, at, len: Math.min(n.len, to - from - at) };
        });
    if (notes.length === 0) return;
    const old = track.slots[scene];
    const same = old?.id === clipId;
    put({ ...newClip(0, to - from, notes, track.name), id: clipId });
    if (last || !same) set({ clipId, ...(last && { panel: 'klipp' as const, keys: false }) });
}

/** Alt i rutenettet blir stille på neste takt. */
export function stopAll(): void {
    rowStarted(null);
    get().project?.tracks.forEach(({ id }) => launch(id, null));
    redraw();
}

export function addScene(copy = false): void {
    const { scene } = get();
    edit((p) => ({
        ...p,
        scenes: [...p.scenes.slice(0, scene + 1), '', ...p.scenes.slice(scene + 1)],
        ...(p.follows && {
            follows: [...p.follows.slice(0, scene + 1), null, ...p.follows.slice(scene + 1)],
        }),
        tracks: p.tracks.map((track) => {
            const slots = [...track.slots];
            while (slots.length <= scene) slots.push(null);
            // «Fang» tar med det som spiller akkurat nå.
            const live = liveTracks().get(track.id)?.now?.clipId;
            const found = copy ? slots.find((s) => s && s.id === live) : null;
            slots.splice(scene + 1, 0, found ? { ...found, id: newId() } : null);
            return { ...track, slots };
        }),
    }));
    set({ scene: scene + 1 });
}

/** Legger delene etter hverandre på tidslinja. */
export function arrangeSong(parts: Part[]): void {
    const had = projectEnd(get().project!) > 0;
    edit((p) => buildFrom(p, parts));
    backToArrangement();
    set({ view: 'tid', cursor: 0, range: null, clipId: null });
    redraw();
    say(
        had
            ? 'Låta er lagt på tidslinja i stedet for det som lå der. Angre om du vil ha det tilbake.'
            : 'Hele låta ligger på tidslinja. Trykk på spill for å høre den.'
    );
}

/** Radene rett etter hverandre, uten å spørre om formen. */
export const scenesToTimeline = (): void => arrangeSong(partsFromScenes(get().project!));

/* --- Spille selv --------------------------------------------------------------------- */

/** En tast er trykket ned. Tas det opp, huskes tonen. */
export function press(code: string, pitch: number, vel = get().velocity): void {
    const track = selected();
    if (!track || track.kind === 'audio' || held.has(code)) return;
    const off = noteOn(() => get().project, track.id, pitch, vel);
    let note: Note | null = null;
    const taping = get().mode === 'opptak' && get().view === 'tid';
    if (
        (taping || (slot && slot.to === null) || get().mode === 'opptak') &&
        track.id === recordTrack
    ) {
        const from = slot ? slot.from - 0.25 : recordFrom;
        note = { id: newId(), at: Math.max(from, heardBeat()), len: 0.25, pitch, vel };
        recorded.push(note);
    }
    const end = note ? undefined : hearNote(track.id, pitch, vel);
    held.set(code, { off, note, end });
}

export function release(code: string): void {
    const key = held.get(code);
    if (!key) return;
    held.delete(code);
    key.off();
    key.end?.();
    if (key.note) key.note.len = Math.max(0.1, heardBeat() - key.note.at);
}

export const releaseAll = () => [...held.keys()].forEach(release);

/** N: tar vare på det eleven nettopp spilte og skrudde på, uten at opptaket var på. */
export function capture(): void {
    const { mode } = get();
    if (mode === 'opptak' || mode === 'teller') return say('Alt blir tatt opp allerede.');
    held.forEach((_, code) => release(code));
    const caught = catchIt();
    if (!caught)
        return say(
            'Spill på tangentene, eller skru på en knott mens låta går. Så kan du fange det.'
        );
    const { clipId, trackId, scene, onTop, bars, turns } = caught;
    const name = trackOf(trackId)?.name ?? '';
    const moved = turns === 1 ? 'én bevegelse' : `${turns} bevegelser`;
    if (clipId) {
        set({ trackId, clipId, range: null, panel: 'klipp', ...(scene !== null && { scene }) });
        if (scene !== null && trackId && !onTop) {
            launch(trackId, clipId);
            redraw();
        }
        if (mode === 'stopp') void play();
        const what = onTop
            ? 'Tonene ligger oppå klippet nå'
            : `${bars === 1 ? '1 takt' : `${bars} takter`} på ${name}`;
        return say(`Fanget! ${what}${turns ? `, med ${moved}` : ''}.`);
    }
    say(`Fanget! ${moved[0].toUpperCase()}${moved.slice(1)} på ${name} går av seg selv nå.`);
}

/** Kort smakebit av én tone. */
export function touch(track: Track, pitch: number, vel = 0.8): void {
    const off = playSound(track, pitch, vel);
    window.setTimeout(off, 260);
}

/* --- Spor ------------------------------------------------------------------------------- */

export const isFull = (project: Project) => {
    if (project.tracks.length < MAX_TRACKS) return false;
    say(`Et prosjekt kan ha ${MAX_TRACKS} spor.`);
    return true;
};

export function insertTrack(track: Track): void {
    edit((p) => ({ ...p, tracks: [...p.tracks, track] }));
    set({ trackId: track.id, clipId: null, range: null });
}

export function addTrack(kind: TrackKind, sound: string): void {
    const { project } = get();
    if (!project || isFull(project)) return;
    const names = {
        drums: () => findKit(sound).name,
        audio: () => 'Mikrofon',
        synth: () => findInstrument(sound).name,
    };
    insertTrack(newTrack(kind, names[kind](), sound, project.tracks.length));
    set({ octave: kind === 'synth' ? findInstrument(sound).octave : get().octave });
}

export function deleteTrack(id: string): void {
    edit((p) => ({ ...p, tracks: p.tracks.filter((track) => track.id !== id) }));
    const { project, trackId, clipId } = get();
    set({
        trackId: trackId === id ? (project?.tracks[0]?.id ?? null) : trackId,
        clipId: findClip(project, clipId) ? clipId : null,
        range: null,
    });
}

export function duplicateTrack(id: string): void {
    const { project } = get();
    const track = trackOf(id);
    if (!project || !track || isFull(project)) return;
    const fresh = <T extends Clip | null>(clip: T): T => clip && { ...clip, id: newId() };
    const copy: Track = {
        ...track,
        id: newId(),
        clips: track.clips.map(fresh),
        slots: track.slots.map(fresh),
    };
    edit((p) => {
        const at = p.tracks.findIndex((t) => t.id === id) + 1;
        return { ...p, tracks: [...p.tracks.slice(0, at), copy, ...p.tracks.slice(at)] };
    });
    set({ trackId: copy.id, clipId: null, range: null });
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

export function selectTrack(by: number): void {
    const { project, trackId } = get();
    if (!project?.tracks.length) return;
    const at = project.tracks.findIndex(({ id }) => id === trackId);
    const track = project.tracks[clamp(at + by, 0, project.tracks.length - 1)];
    set({
        trackId: track.id,
        clipId: get().view === 'rute' ? (track.slots[get().scene]?.id ?? null) : null,
        range: null,
    });
}

export const flipTrack = (id: string | null, what: 'mute' | 'solo') =>
    id && edit((p) => mapTrack(p, id, (t) => ({ ...t, [what]: !t[what] })));

/* --- Klipp --------------------------------------------------------------------------------- */

/** Velger et klipp. På tidslinja merkes også tiden det dekker, så alt kan gjøres med det. */
export function selectClip(track: Track, clip: Clip, scene: number | null): void {
    set({
        trackId: track.id,
        clipId: clip.id,
        ...(scene === null
            ? { range: { from: clip.at, to: clipEnd(clip), tracks: [track.id] } }
            : { scene, range: null }),
    });
}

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
    set({
        trackId,
        clipId: clip.id,
        range: { from: clip.at, to: clipEnd(clip), tracks: [trackId] },
    });
}

export function putSlot(trackId: string, scene: number, clip: Clip | null): void {
    edit((p) => mapTrack(p, trackId, (t) => setSlot(t, scene, clip)));
    set({ trackId, scene, clipId: clip?.id ?? null, range: null });
}

/** Nytt tomt klipp der eleven står. */
export function emptyClip(trackId: string, at?: number): void {
    const track = trackOf(trackId);
    if (!track || track.kind === 'audio') return;
    const { view, scene, range, cursor } = get();
    if (view === 'rute' && at === undefined) {
        putSlot(trackId, scene, newClip(0, BEATS_PER_BAR, [], track.name));
    } else {
        const wide = at === undefined && range && range.to - range.from >= 1 ? range : null;
        const from = wide?.from ?? barFloor(at ?? cursor);
        putClip(trackId, newClip(from, (wide?.to ?? from + 8) - from, [], track.name));
    }
    set({ panel: 'klipp' });
}

/** Området eleven jobber med: det merkede, eller klippet som er valgt. */
function workRange(): Range | null {
    const { range, project, clipId } = get();
    if (range && range.to > range.from) return range;
    const found = findClip(project, clipId);
    return found && found.scene === null
        ? { from: found.clip.at, to: clipEnd(found.clip), tracks: [found.track.id] }
        : null;
}

let copied: Copied | null = null;
let copiedSlot: { clip: Clip; kind: TrackKind } | null = null;

export function copy(): void {
    const { view, clipId, project } = get();
    if (view === 'rute') {
        const found = findClip(project, clipId);
        if (found) copiedSlot = { clip: found.clip, kind: found.track.kind };
        return;
    }
    const range = workRange();
    if (range && project) copied = copyRange(project, range);
}

export function paste(): void {
    const { view, project, trackId, scene, cursor } = get();
    const track = trackOf(trackId);
    if (!project || !track) return;
    if (view === 'rute') {
        if (!copiedSlot) return;
        if (copiedSlot.kind !== track.kind) return say('Klippet passer ikke på dette sporet.');
        return putSlot(track.id, scene, { ...copiedSlot.clip, id: newId() });
    }
    if (!copied) return;
    const first = project.tracks.indexOf(track);
    const rows = copied;
    const len = Math.max(0, ...rows.flatMap((r) => r.clips.map(clipEnd)));
    edit((p) => pasteAt(p, rows, first, cursor));
    const tracks = project.tracks.slice(first, first + rows.length).map(({ id }) => id);
    set({ range: { from: cursor, to: cursor + len, tracks }, cursor: cursor + len, clipId: null });
}

export function remove(): void {
    const { view, trackId, scene, clipId } = get();
    if (view === 'rute') {
        if (trackId && clipId) putSlot(trackId, scene, null);
        return;
    }
    const range = workRange();
    if (!range) return;
    edit((p) => clearRange(p, range));
    set({ clipId: null });
}

export function cut(): void {
    copy();
    remove();
}

/** Ctrl + D: en kopi rett etter, eller i neste scene. */
export function duplicate(): void {
    const { view, project, clipId, trackId } = get();
    if (!project) return;
    if (view === 'rute') {
        const found = findClip(project, clipId);
        if (!found) return trackId ? duplicateTrack(trackId) : undefined;
        const next = (found.scene ?? 0) + 1;
        const free = found.track.slots.findIndex((s, i) => i >= next && !s);
        const scene = free === -1 ? Math.max(next, found.track.slots.length) : free;
        if (scene >= project.scenes.length) edit((p) => ({ ...p, scenes: [...p.scenes, ''] }));
        return putSlot(found.track.id, scene, { ...found.clip, id: newId() });
    }
    const range = workRange();
    if (!range) return;
    const len = range.to - range.from;
    const first = project.tracks.findIndex(({ id }) => id === range.tracks[0]);
    const rows = copyRange(project, range);
    edit((p) =>
        pasteAt(
            clearRange(p, { ...range, from: range.to, to: range.to + len }),
            rows,
            first,
            range.to
        )
    );
    const moved = { ...range, from: range.to, to: range.to + len };
    const inside = trackOf(range.tracks[0])?.clips.find((c) => Math.abs(c.at - moved.from) < 1e-6);
    set({ range: moved, clipId: inside?.id ?? null });
}

export function split(): void {
    const { cursor, trackId, mode, range } = get();
    const wide = range && range.to > range.from ? range : null;
    const place = mode === 'stopp' ? cursor : snapTo(heardBeat(), 0.25);
    const found = findClip(get().project, get().clipId);
    // Ett valgt klipp deles ved streken. Et merket område skjæres løs i begge ender.
    const whole = found && wide && wide.from === found.clip.at && wide.to === clipEnd(found.clip);
    const tracks = wide?.tracks ?? (trackId ? [trackId] : []);
    edit((p) => splitAt(p, tracks, wide && !whole ? [wide.from, wide.to] : [place]));
}

export function join(): void {
    const range = workRange();
    if (!range) return say('Merk klippene du vil slå sammen.');
    edit((p) => joinRange(p, range));
    const clip = trackOf(range.tracks[0])?.clips.find((c) => c.at === range.from);
    set({ clipId: clip?.id ?? null });
}

export function moveSelection(by: number): void {
    nudge(by, '');
}

export function nudge(by: number, tag = 'dytt'): void {
    const range = workRange();
    if (!range || range.from + by < 0) return;
    edit((p) => moveRange(p, range, by), tag);
    set({ range: { ...range, from: range.from + by, to: range.to + by } });
}

export function loopSelection(): void {
    const { range, view } = get();
    const wide = view === 'tid' && range && range.to - range.from >= 0.25 ? range : null;
    edit((p) => {
        const same = wide && p.loop.from === wide.from && p.loop.to === wide.to;
        return {
            ...p,
            loop: wide
                ? { on: same ? !p.loop.on : true, from: wide.from, to: wide.to }
                : { ...p.loop, on: !p.loop.on },
        };
    });
}

/** 0: skrur valgte klipp av og på. Uten klipp gjelder det sporet. */
export function deactivate(): void {
    const { clipId, trackId } = get();
    if (clipId) edit((p) => mapClip(p, clipId, (c) => ({ ...c, off: !c.off })));
    else flipTrack(trackId, 'mute');
}

export function selectAll(): void {
    const { project } = get();
    if (!project) return;
    const tracks = project.tracks.map(({ id }) => id);
    set({ range: { from: 0, to: Math.max(4, projectEnd(project)), tracks }, clipId: null });
}

/* --- Biblioteket ------------------------------------------------------------------------------ */

export interface Target {
    trackId?: string;
    /** På tidslinja. */
    at?: number;
    /** I rutenettet. */
    scene?: number;
}

/** Setter inn en løkke der eleven slipper den, eller på det stedet som passer best. */
export function addLoop(loop: Loop, progression: string, target?: Target): void {
    const { project, view, trackId, scene } = get();
    if (!project) return;
    const wanted = trackOf(target?.trackId ?? null);
    if (wanted && wanted.kind !== loop.kind) {
        return say(
            loop.kind === 'drums'
                ? 'Trommeløkker må ligge på et trommespor.'
                : 'Denne løkka må ligge på et instrumentspor.'
        );
    }
    // Uten et bestemt sted: sporet eleven står på hvis lyden er den samme, ellers et nytt.
    const fits = (t?: Track) =>
        t?.kind === loop.kind && (t.sound === loop.sound || loop.kind === 'drums');
    const home = target
        ? wanted
        : fits(trackOf(trackId))
          ? trackOf(trackId)
          : project.tracks.find(fits);
    if (!home && isFull(project)) return;
    // En byggekloss husker hva den er, og får et spor som er mikset for rollen.
    const block = findBlock(loop.id);
    const clip = {
        ...loopClip(loop, project.key, progression),
        ...(block && { kloss: block.id }),
    };
    const fresh = () => (block ? blockTrack(block) : loopTrack(loop, project.tracks.length));

    if (view === 'rute') {
        const row = target?.scene ?? (home?.slots[scene] ? firstFree(home, scene) : scene);
        if (row >= project.scenes.length) edit((p) => ({ ...p, scenes: [...p.scenes, ''] }));
        const placed = oneRound(clip);
        if (home) putSlot(home.id, row, placed);
        else {
            const track = setSlot(fresh(), row, placed);
            insertTrack(track);
            set({ clipId: placed.id, scene: row });
        }
        // Går musikken, blir den nye løkka med på neste takt.
        if (get().mode === 'spiller') launchClip(get().trackId!, row);
        return;
    }
    // Er det plass ved streken, havner løkka der. Ellers etter det siste klippet på sporet.
    const here = barFloor(get().cursor);
    const taken = home?.clips.some((c) => c.at < here + clip.len && clipEnd(c) > here);
    const last = home ? barCeil(Math.max(0, ...home.clips.map(clipEnd))) : 0;
    const at = target?.at ?? (taken ? last : here);
    const placed = { ...clip, at };
    if (home) return putClip(home.id, placed);
    insertTrack({ ...fresh(), clips: [placed] });
    set({ clipId: placed.id });
}

const firstFree = (track: Track, from: number) => {
    const free = track.slots.findIndex((s, i) => i > from && !s);
    return free === -1 ? Math.max(track.slots.length, from + 1) : free;
};

/** Bytter lyd på sporet eleven står på, eller lager et nytt spor med lyden. */
export function loadSound(kind: 'synth' | 'drums', sound: string, target?: Target): void {
    const track = target ? trackOf(target.trackId ?? null) : selected();
    if (!track || track.kind !== kind) return addTrack(kind, sound);
    const old = kind === 'drums' ? findKit(track.sound).name : findInstrument(track.sound).name;
    const name = kind === 'drums' ? findKit(sound).name : findInstrument(sound).name;
    edit((p) =>
        mapTrack(p, track.id, (t) => ({
            ...t,
            sound,
            synth: undefined,
            prisme: undefined,
            pads: undefined,
            // Et navn eleven har skrevet selv, blir stående.
            name: t.name === old ? name : t.name,
        }))
    );
    set({ trackId: track.id, ...(kind === 'synth' && { octave: findInstrument(sound).octave }) });
}

/** Hvor i kjeden en effekt skal ligge. Uten plass havner den til slutt. */
interface Spot {
    index?: number;
    replace?: string;
}

/** Effektene på sporet (eller hele låta) med de nye på plass, eller en beskjed om hvorfor det ikke går. */
export function devicesWith(
    project: Project,
    owner: string,
    fresh: Device[],
    { index, replace }: Spot = {}
): Device[] | string {
    const track = project.tracks.find(({ id }) => id === owner);
    if (!track && owner !== MASTER) return 'Velg et spor først, så havner effekten der.';
    const forNotes = fresh.some(({ type }) => type === 'arp' || type === 'akkord');
    if (forNotes && track?.kind !== 'synth')
        return 'Akkord og Arpeggio virker bare på instrumentspor.';
    // Rom på hele låta gjør den bare grumsete, så resten av kjeden legges inn uten.
    const added = track ? fresh : fresh.filter(({ type }) => type !== 'rom');
    if (added.length === 0) return 'Romklang legges på hvert spor, ikke på hele låta.';
    const old = track?.devices ?? project.master;
    const limiter = track ? -1 : old.findIndex(({ type }) => type === 'maks');
    const swapped = replace ? old.findIndex(({ id }) => id === replace) : -1;
    // Limiteren skal være sist.
    const end = limiter === -1 ? old.length : limiter;
    const at = swapped !== -1 ? swapped : Math.min(index ?? end, end);
    const all = [...old.slice(0, at), ...added, ...old.slice(swapped !== -1 ? at + 1 : at)];
    // Ett rom per spor holder. Et nytt tar plassen til det gamle.
    const room = added.some(({ type }) => type === 'rom');
    const kept = all.filter((d) => d.type !== 'rom' || !room || added.includes(d));
    return track ? kept.slice(-12) : kept.slice(0, 12);
}

export function addDevices(owner: string, fresh: Device[], spot?: Spot): void {
    const { project } = get();
    const all = project && devicesWith(project, owner, fresh, spot);
    if (!all) return;
    if (typeof all === 'string') return say(all);
    edit((p) => mapDevices(p, owner, () => all));
    set({ trackId: owner, panel: 'enheter' });
}

export function loadDevices(devices: Device[], target?: Target): void {
    addDevices((target ? target.trackId : get().trackId) ?? '', devices);
}

export const loadDevice = (type: string, target?: Target) => loadDevices([newDevice(type)], target);
export const loadChain = (id: string, target?: Target) =>
    loadDevices(CHAINS.find((chain) => chain.id === id)?.make() ?? [], target);

/** Ferdige løkker varer et helt antall takter i et helt tempo. Da kan de følge tempoet i låta. */
function guessTempo(seconds: number): number | null {
    for (const bars of [1, 2, 4, 8, 16]) {
        const bpm = (bars * BEATS_PER_BAR * 60) / seconds;
        if (bpm >= 70 && bpm <= 180 && Math.abs(bpm - Math.round(bpm)) < 0.04) {
            return Math.round(bpm);
        }
    }
    return null;
}

const MAX_FILE_MB = 60;

export async function addAudioFile(file: File, target?: Target): Promise<void> {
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
    const { bpm } = project;
    const own = guessTempo(buffer.duration);
    const beats = (buffer.duration * (own ?? bpm)) / 60;
    const len = own ? Math.round(beats) : beats;
    const clip = soundClip(target?.at ?? get().cursor, len, name, id, 0, own ?? bpm);
    if (own) say(`Løkka går i ${own} bpm. Studio strekker den, så den følger tempoet i låta.`);
    let home = trackOf(target?.trackId ?? null);
    if (home?.kind !== 'audio') {
        if (isFull(project)) return;
        home = newTrack('audio', name, '', project.tracks.length);
        insertTrack(home);
    }
    if (get().view === 'rute') putSlot(home.id, target?.scene ?? get().scene, clip);
    else putClip(home.id, clip);
    set({ panel: 'klipp' });
}

/** Gjør et opptak om til et instrument som kan spilles på tangentene. */
export function clipToInstrument(clip: Clip): void {
    const { project } = get();
    if (!project || !clip.audio || isFull(project)) return;
    const { id, offset } = clip.audio;
    const name = clip.name || 'Egen lyd';
    insertTrack({
        ...newTrack('synth', name, 'sample', project.tracks.length),
        sample: { id, offset },
    });
    set({ keys: true, panel: 'tangenter', octave: 4 });
    say('Lyden er et instrument nå. Spill den på tastene.');
}

let freezing = false;
/** Lager lyd av tonene, med synth og effekter. Da kan den snus, klippes og vrenges en gang til. */
export async function freezeClip(track: Track, clip: Clip, scene: number | null): Promise<void> {
    const { project } = get();
    if (!project || clip.audio || clip.notes.length === 0 || freezing || isFull(project)) return;
    freezing = true;
    say('Fryser klippet ...');
    try {
        const len = scene === null ? Math.min(clip.len, 128) : clip.src;
        // Kurvene følger tidslinja, så klippet spilles der det ligger.
        const at = scene === null ? clip.at : 0;
        const alone: Project = {
            ...project,
            loop: { on: true, from: at, to: at + len },
            tracks: [
                {
                    ...track,
                    volume: 0.8,
                    pan: 0,
                    mute: false,
                    solo: false,
                    curves: scene === null ? track.curves : {},
                    clips: [{ ...clip, at, len, off: false }],
                    slots: [],
                },
                // Trommene er med uten lyd, for sidechain på sporet følger dem.
                ...(scene === null ? project.tracks : [])
                    .filter((t) => t.kind === 'drums' && t.id !== track.id && !t.mute)
                    .map((t) => ({ ...t, volume: 0, solo: false, devices: [], curves: {} })),
            ],
        };
        const { buffer, delay, gain } = await renderAlone(alone);
        const { id, saved } = await addSound(project.id, buffer);
        if (!saved) say('Lyden er her, men maskinen er full. Last ned prosjektfila.');
        const name = `${clip.name || track.name} (lyd)`;
        const sound = {
            ...soundClip(at, len, name, id, delay, project.bpm),
            gain,
        };
        const home: Track = {
            ...newTrack('audio', `${track.name} lyd`, '', project.tracks.length),
            volume: track.volume,
            pan: track.pan,
            devices: [],
        };
        const now = get().project;
        if (now?.id !== project.id) return;
        edit((p) => {
            // Det gamle klippet blir liggende, men skrudd av, så ingenting er tapt.
            const quiet = mapClip(p, clip.id, (c) => ({ ...c, off: true }));
            const place = quiet.tracks.findIndex((t) => t.id === track.id) + 1;
            const filled =
                scene === null ? { ...home, clips: [sound] } : setSlot(home, scene, sound);
            return {
                ...quiet,
                tracks: [...quiet.tracks.slice(0, place), filled, ...quiet.tracks.slice(place)],
            };
        });
        set({ trackId: home.id, clipId: sound.id, range: null, panel: 'klipp' });
        say('Klippet er lyd nå. Prøv baklengs, ny tonehøyde eller flere effekter.');
    } finally {
        freezing = false;
    }
}

/** Fryser klippet som er valgt. */
export function freezeSelected(): void {
    const { project, clipId } = get();
    const found = project && findClip(project, clipId);
    if (found) void freezeClip(found.track, found.clip, found.scene);
    else say('Velg et klipp først.');
}
