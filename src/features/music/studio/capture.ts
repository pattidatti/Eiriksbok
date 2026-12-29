import { gridOf, curveOf, spliceCurve, thin, type Turn } from './curves';
import { findDevice } from './devices';
import {
    followCurves,
    getContext,
    heardBeat,
    isRunning,
    letGo,
    liveTracks,
    patchOf,
    prismeOf,
    type Launch,
} from './engine';
import {
    allClips,
    barCeil,
    barFloor,
    BEATS_PER_BAR,
    clamp,
    clipEnd,
    layNotes,
    mapTrack,
    MAX_BPM,
    MIN_BPM,
    newClip,
    newId,
    setSlot,
    setTempo,
    type CurvePoint,
    type Note,
    type Project,
    type Track,
} from './model';
import { edit, get, set, watchEdits } from './store';

/* «Fang»: Studio husker det eleven spilte og skrudde på uten opptak, så ingenting blir borte. */

/* --- Det eleven spilte -------------------------------------------------------------------- */

interface Played {
    trackId: string;
    pitch: number;
    vel: number;
    /** Tid i sekunder. `end` settes når tasten slippes. */
    time: number;
    end: number | null;
    /** Stedet i låta, om den gikk. */
    beat: number | null;
    endBeat: number | null;
}

const MAX_PLAYED = 2000;
/** En pause så lang betyr at eleven begynte på noe nytt. */
const NEW_IDEA = 3;
let played: Played[] = [];

export function hearNote(trackId: string, pitch: number, vel: number): () => void {
    const running = isRunning();
    const note: Played = {
        trackId,
        pitch,
        vel,
        time: getContext().currentTime,
        end: null,
        beat: running ? heardBeat() : null,
        endBeat: null,
    };
    played = [...played.slice(-MAX_PLAYED), note];
    if (!get().canCatch) set({ canCatch: true });
    return () => {
        note.end = getContext().currentTime;
        note.endBeat = note.beat !== null && isRunning() ? heardBeat() : null;
    };
}

/** Den siste ideen eleven spilte på sporet: alt etter siste lange pause, eller etter et hopp i låta. */
function lastIdea(trackId: string): Played[] {
    const mine = played.filter((n) => n.trackId === trackId);
    let from = mine.length - 1;
    while (from > 0) {
        const [a, b] = [mine[from - 1], mine[from]];
        const jumped = (a.beat === null) !== (b.beat === null) || (a.beat ?? 0) > (b.beat ?? 0);
        if (jumped || b.time - Math.max(a.time, a.end ?? a.time) > NEW_IDEA) break;
        from -= 1;
    }
    return mine.slice(Math.max(0, from));
}

/** Tempoet eleven spilte i. Leter etter det der flest toner treffer hele og halve slag. */
export function guessBpm(times: number[], low: number, high: number, near: number): number | null {
    const onsets = times.filter((t, i) => i === 0 || t - times[i - 1] > 0.06);
    if (onsets.length < 4) return null;
    let best = { bpm: near, cost: Infinity };
    for (let bpm = low; bpm <= high; bpm += 0.5) {
        const cost =
            onsets.reduce((sum, t) => {
                const beat = ((t - onsets[0]) * bpm) / 60;
                const off = Math.abs(beat * 4 - Math.round(beat * 4)) * 2;
                const step = ((Math.round(beat * 4) % 4) + 4) % 4;
                return sum + off + (step === 0 ? 0 : step === 2 ? 0.12 : 0.3);
            }, 0) /
                onsets.length +
            Math.abs(Math.log2(bpm / near)) * 0.15;
        if (cost < best.cost) best = { bpm, cost };
    }
    return best.bpm;
}

const LENGTHS = [1, 2, 4, 8, 16];
const lengthFor = (beats: number) =>
    (LENGTHS.find((bars) => bars * BEATS_PER_BAR >= beats - 0.3) ?? 16) * BEATS_PER_BAR;

/** Tonene med plass i slag, og hvor i låta de begynte. */
function phraseOf(notes: Played[], project: Project) {
    const fromSong = notes[0].beat !== null;
    let bpm = project.bpm;
    if (!fromSong) {
        const empty = project.tracks.every((t) => allClips(t).length === 0);
        // Spiller eleven i et litt annet tempo enn låta, strekkes tonene så de passer.
        const [low, high] = empty ? [80, 160] : [project.bpm * 0.75, project.bpm * 1.35];
        const near = empty ? 110 : project.bpm;
        const found = guessBpm(
            notes.map((n) => n.time),
            low,
            high,
            near
        );
        bpm = found ?? project.bpm;
        if (empty && found) bpm = Math.round(clamp(found, MIN_BPM, MAX_BPM));
        const spb = 60 / bpm;
        const zero = notes[0].time;
        const now = getContext().currentTime;
        return {
            start: 0,
            bpm: empty ? bpm : project.bpm,
            notes: notes.map((n) => ({
                at: (n.time - zero) / spb,
                len: Math.max(0.1, ((n.end ?? now) - n.time) / spb),
                pitch: n.pitch,
                vel: n.vel,
            })),
        };
    }
    // En tone rett før eneren hører til takten som kommer.
    const start = Math.max(0, barFloor(notes[0].beat! + 0.2));
    return {
        start,
        bpm,
        notes: notes.map((n) => ({
            at: Math.max(0, n.beat! - start),
            len: Math.max(0.1, (n.endBeat ?? n.beat! + 0.25) - n.beat!),
            pitch: n.pitch,
            vel: n.vel,
        })),
    };
}

/* --- Det eleven skrudde på ------------------------------------------------------------------ */

interface Turned extends Turn {
    trackId: string;
    id: string;
    /** Verdien før eleven tok i knotten. */
    before: number;
    /** Klippet som gikk i rutenettet. null når sporet fulgte tidslinja. */
    grid: Launch | null;
}
let turned: Turned[] = [];
const MAX_TURNED = 20_000;

type Change = { id: string; from: number; to: number };

function between(
    type: string,
    prefix: string,
    a: Record<string, number>,
    b: Record<string, number>
): Change[] {
    const spec = findDevice(type);
    if (!spec || spec.group !== 'Lyd') return [];
    return spec.params.flatMap(({ id, min, max }) =>
        a[id] === b[id] || a[id] === undefined
            ? []
            : [
                  {
                      id: `${prefix}.${id}`,
                      from: (a[id] - min) / (max - min),
                      to: (b[id] - min) / (max - min),
                  },
              ]
    );
}

/** Hva som er skrudd på mellom to utgaver av et spor. */
function changesOn(a: Track, b: Track): Change[] {
    if (a.curves !== b.curves || a.slots !== b.slots || a.clips !== b.clips) return [];
    if (a.sound !== b.sound) return [];
    const out: Change[] = [];
    if (a.volume !== b.volume) out.push({ id: 'volum', from: a.volume, to: b.volume });
    if (a.pan !== b.pan) out.push({ id: 'side', from: (a.pan + 1) / 2, to: (b.pan + 1) / 2 });
    b.devices.forEach((device) => {
        const old = a.devices.find(({ id }) => id === device.id);
        if (old && old !== device && old.type === device.type)
            out.push(...between(device.type, device.id, old.values, device.values));
    });
    const synth = [patchOf(a), patchOf(b)];
    if (a.synth !== b.synth && synth[0] && synth[1])
        out.push(...between('synth', 'synth', synth[0].values, synth[1].values));
    const prisme = [prismeOf(a), prismeOf(b)];
    if (a.prisme !== b.prisme && prisme[0] && prisme[1])
        out.push(...between('prisme', 'prisme', prisme[0].values, prisme[1].values));
    return out;
}

watchEdits((before, after) => {
    if (get().mode !== 'spiller' && get().mode !== 'opptak') return;
    if (before.tracks === after.tracks || before.tracks.length !== after.tracks.length) return;
    after.tracks.forEach((track, i) => {
        const old = before.tracks[i];
        if (old === track || old.id !== track.id) return;
        const changes = changesOn(old, track);
        // Skifter mange verdier på en gang, er det en ferdig lyd som er valgt, ikke en bevegelse.
        if (changes.length === 0 || changes.length > 3) return;
        const live = liveTracks().get(track.id)?.now ?? null;
        const beat = heardBeat();
        changes.forEach(({ id, from, to }) => {
            const first = turned.find((t) => t.trackId === track.id && t.id === id);
            if (id !== 'volum') letGo(track.id, id);
            turned.push({
                trackId: track.id,
                id,
                beat,
                v: to,
                before: first ? first.before : from,
                grid: live && { ...live },
            });
        });
        if (turned.length > MAX_TURNED) turned = turned.slice(-MAX_TURNED / 2);
        if (!get().canCatch) set({ canCatch: true });
    });
});

/** Setter en verdi på sporet tilbake, så resten av låta låter som før. */
function restore(track: Track, id: string, v: number): Track {
    if (id === 'side') return { ...track, pan: v * 2 - 1 };
    const [home, name] = id.split('.');
    const put = (type: string, values: Record<string, number>) => {
        const param = findDevice(type)?.params.find((p) => p.id === name);
        return param ? { ...values, [name]: param.min + v * (param.max - param.min) } : values;
    };
    if (home === 'synth' && track.synth) {
        return { ...track, synth: { ...track.synth, values: put('synth', track.synth.values) } };
    }
    if (home === 'prisme' && track.prisme) {
        const values = put('prisme', track.prisme.values);
        return { ...track, prisme: { ...track.prisme, values } };
    }
    return {
        ...track,
        devices: track.devices.map((d) =>
            d.id === home ? { ...d, values: put(d.type, d.values) } : d
        ),
    };
}

/** Volumet har en egen kurve som bare kan dempe, så sporet settes til det sterkeste eleven brukte. */
const asVolume = (points: CurvePoint[], top: number) =>
    points.map((p) => ({ ...p, v: top > 0 ? (p.v / top) ** 2 : 0 }));

function writeTurns(project: Project, turns: Turned[]): Project {
    const keys = [...new Set(turns.map((t) => `${t.trackId}/${t.id}`))];
    return keys.reduce((p, key) => {
        const mine = turns.filter((t) => `${t.trackId}/${t.id}` === key);
        const { trackId, id, before } = mine[0];
        // Det siste klippet eleven skrudde til. Skrudde eleven på tidslinja, gjelder den.
        const { grid } = mine[mine.length - 1];
        const same = mine.filter((t) => t.grid?.clipId === grid?.clipId);
        const volume = id === 'volum';
        const top = Math.max(before, ...same.map((t) => t.v));
        return mapTrack(p, trackId, (t) => {
            const clip = grid && t.slots.find((slot) => slot?.id === grid.clipId);
            if (grid && !clip) return t;
            const place = (beat: number) =>
                clip ? (((beat - grid.start) % clip.src) + clip.src) % clip.src : beat;
            const points = curveOf(gridOf(same, place), before);
            const fresh = volume ? asVolume(points, top) : points;
            const back = volume ? { ...t, volume: top } : restore(t, id, before);
            if (clip) {
                const curves = {
                    ...clip.curves,
                    // Uten første punkt ville slutten av runden farget starten.
                    [id]: fresh[0]?.at > 0 ? [{ at: 0, v: fresh[0].v }, ...fresh] : fresh,
                };
                return {
                    ...back,
                    slots: back.slots.map((s) => (s?.id === clip.id ? { ...s, curves } : s)),
                };
            }
            if (fresh.length === 0) return t;
            const [from, to] = [fresh[0].at, fresh[fresh.length - 1].at];
            const old = t.curves[id] ?? [];
            return {
                ...back,
                curves: { ...back.curves, [id]: thin(spliceCurve(old, fresh)) },
                // Et klipp med sin egen kurve ville ellers overstyrt det eleven nettopp gjorde.
                clips: back.clips.map((c) => {
                    if (!c.curves?.[id] || c.at >= to || clipEnd(c) <= from) return c;
                    const curves = { ...c.curves };
                    delete curves[id];
                    return { ...c, curves: Object.keys(curves).length ? curves : undefined };
                }),
            };
        });
    }, project);
}

/** Viser kurvene som nettopp ble til på tidslinja. */
function showCurves(turns: Turned[]) {
    const mine = turns.filter((t) => t.grid === null);
    if (mine.length === 0) return;
    const curveOf = { ...get().curveOf };
    mine.forEach((t) => (curveOf[t.trackId] = t.id));
    set({ showCurves: true, curveOf });
}

/** Etter et opptak: det eleven skrudde på, blir kurver på tidslinja. Gir antall kurver. */
export function keepTurns(): number {
    const mine = turned.map((t) => ({ ...t, grid: null }));
    forget();
    if (mine.length === 0) return 0;
    edit((p) => writeTurns(p, mine));
    showCurves(mine);
    return new Set(mine.map((t) => t.trackId + t.id)).size;
}

/* --- Fang ------------------------------------------------------------------------------------- */

export function forget(): void {
    played = [];
    turned = [];
    followCurves();
    if (get().canCatch) set({ canCatch: false });
}

export function forgetTurns(): void {
    turned = [];
    if (get().canCatch && played.length === 0) set({ canCatch: false });
}

export interface Caught {
    /** Klippet tonene havnet i, og ruta det ligger i. null på tidslinja. */
    clipId: string | null;
    trackId: string | null;
    scene: number | null;
    /** Tonene la seg oppå et klipp som alt gikk. */
    onTop: boolean;
    bars: number;
    turns: number;
}

/** Gjør det eleven nettopp spilte og skrudde på, om til klipp og kurver. */
export function catchIt(): Caught | null {
    const { project, trackId, view, scene, cursor } = get();
    if (!project) return null;
    const track = project.tracks.find(({ id }) => id === trackId);
    const idea = track ? lastIdea(track.id) : [];
    const turns = turned;
    if (idea.length === 0 && turns.length === 0) return null;
    const out: Caught = {
        clipId: null,
        trackId: idea.length > 0 ? track!.id : turns[turns.length - 1].trackId,
        scene: null,
        onTop: false,
        bars: 0,
        turns: new Set(turns.map((t) => t.trackId + t.id)).size,
    };
    const phrase = idea.length > 0 ? phraseOf(idea, project) : null;
    const live = track ? (liveTracks().get(track.id)?.now ?? null) : null;
    edit((p) => {
        let next = phrase && phrase.bpm !== p.bpm ? setTempo(p, phrase.bpm) : p;
        if (turns.length > 0) next = writeTurns(next, turns);
        if (!phrase || !track) return next;
        const under = live && track.slots.find((s) => s?.id === live.clipId);
        const make = (n: Omit<Note, 'id'>): Note => ({ ...n, id: newId() });
        if (under && phrase.notes.length > 0 && isRunning()) {
            out.onTop = true;
            out.clipId = under.id;
            out.scene = track.slots.indexOf(under);
            const shift = phrase.start - live.start;
            const extra = phrase.notes.map((n) => {
                const at = (((n.at + shift) % under.src) + under.src) % under.src;
                return make({ ...n, at, len: Math.min(n.len, under.src - at) });
            });
            return mapTrack(next, track.id, (t) => ({
                ...t,
                slots: t.slots.map((s) =>
                    s?.id === under.id ? { ...s, notes: [...s.notes, ...extra] } : s
                ),
            }));
        }
        const last = Math.max(...phrase.notes.map((n) => n.at));
        const end = Math.max(...phrase.notes.map((n) => n.at + n.len));
        const whole = lengthFor(Math.max(last + 0.3, Math.min(end, barCeil(last + 0.1))));
        // Har eleven spilt lenge, er det de siste taktene som gjelder.
        const skip = Math.max(0, barCeil(last + 0.1) - whole);
        const notes = phrase.notes
            .filter((n) => n.at >= skip - 0.05 && n.at - skip < whole)
            .map((n) => {
                const at = Math.max(0, n.at - skip);
                return make({ ...n, at, len: Math.min(n.len, whole - at) });
            });
        out.bars = whole / BEATS_PER_BAR;
        const clip = newClip(0, whole, notes, track.name);
        out.clipId = clip.id;
        if (view === 'rute') {
            const free = track.slots.findIndex((s, i) => i >= scene && !s);
            out.scene = free === -1 ? Math.max(scene, track.slots.length) : free;
            const scenes = [...next.scenes];
            while (scenes.length <= out.scene) scenes.push('');
            return mapTrack({ ...next, scenes }, track.id, (t) => setSlot(t, out.scene!, clip));
        }
        const at = idea[0].beat === null ? barFloor(cursor) : phrase.start + skip;
        return mapTrack(next, track.id, (t) => layNotes(t, { ...clip, at }, p.bpm));
    });
    forget();
    showCurves(turns);
    return out;
}
