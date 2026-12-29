import { warmDrums } from './drumSounds';
import { getSound } from './audioBank';
import { curveAt } from './curves';
import { newDevice, findDevice, RATES, type Device } from './devices';
import { feel } from './groove';
import { buildUnit, glide, type RoomInput, type Unit, type Window } from './effects';
import { kitFile, loadPiano, playDrum, playTone, type Release } from './instruments';
import {
    allClips,
    barCeil,
    clipEnd,
    mapTrack,
    clamp,
    MASTER,
    projectEnd,
    type Clip,
    type Note,
    type Project,
    type Track,
} from './model';
import { arpOf, arpPitch, chordFor, readyNotes } from './notes';
import {
    buildPrisme,
    canPrisme,
    isPrismeReady,
    loadPrisme,
    type Look,
    type PrismeNode,
} from './prisme/prisme';
import type { PrismePatch } from './prisme/spec';
import { isReady, isRecorded, loadRecording } from './samples';
import { findInstrument } from './sounds';
import { playable, stretchAll } from './stretch';
import { PULSE_RATES, type Patch } from './synth';
import { buildRack, playWave, type Rack } from './synthVoice';

/* Lydmotoren. Den samme koden spiller låta i nettleseren og lager lydfila, så de låter likt. */

interface Strip {
    input: GainNode;
    /** Bølgesynthen, når sporet bruker en slik lyd. */
    rack?: Rack;
    prisme?: PrismeNode;
    units: { device: Device; unit: Unit }[];
    /** Hvilke enheter kjeden er bygget av. Endres den, bygges kjeden på nytt. */
    shape: string;
    tail: GainNode;
    /** Holder sporet igjen, så spor uten kompressor er like sene som dem med. */
    wait: DelayNode;
    curve: GainNode;
    curveUsed: boolean;
    volume: GainNode;
    pan: StereoPannerNode;
    meter: AnalyserNode;
}

interface Playing {
    source: AudioBufferSourceNode;
    trackId: string;
    clipId: string;
    mark: string;
}

/** Et klipp fra rutenettet som går i ring på et spor. `clipId` null er stopp. */
export interface Launch {
    clipId: string | null;
    start: number;
}

interface Graph {
    ctx: BaseAudioContext;
    bus: GainNode;
    out: GainNode;
    meter: AnalyserNode;
    rooms: Map<number, ConvolverNode>;
    /** Effektene på hele låta, og volumet etter dem. */
    master: { units: Strip['units']; shape: string };
    fader: GainNode;
    limiter: DynamicsCompressorNode;
    strips: Map<string, Strip>;
    /** Opptak som spiller nå. */
    playing: Map<string, Playing>;
}

/** Den siste begrenseren ser 6 ms framover. Kompressorer på sporene kommer i tillegg. */
const LIMIT_DELAY = 0.006;
let mixDelay = LIMIT_DELAY;

const roomSounds = new Map<string, AudioBuffer>();
/** Lengde, hvor fort klangen dør ut, hvor lys den er, og hvor lenge den venter. */
const ROOMS = [
    [0.7, 9, 0.75, 0.006],
    [2.2, 3, 0.6, 0.02],
    [4.5, 1.4, 0.42, 0.035],
];
/** De første ekkoene fra veggene, i sekunder. Ulike på hver side, så rommet blir bredt. */
const WALLS = [
    [0.004, 0.011, 0.019, 0.029],
    [0.007, 0.014, 0.023, 0.034],
];

/** Etterklangen i et rom: støy som dør ut. */
function roomSound(rate: number, size: number): AudioBuffer {
    const key = `${rate}/${size}`;
    const ready = roomSounds.get(key);
    if (ready) return ready;
    const [seconds, fall, light, early] = ROOMS[size];
    const start = Math.floor(early * rate);
    // Alt under 250 Hz kuttes. Bass i klangen gjør hele miksen grøtete.
    const thin = 1 - Math.exp((-2 * Math.PI * 250) / rate);
    const length = Math.floor(rate * seconds);
    const buffer = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: rate });
    let state = 11;
    for (let c = 0; c < 2; c++) {
        const data = buffer.getChannelData(c);
        let soft = 0;
        let deep = 0;
        let deeper = 0;
        for (let i = 0; i < length - start; i++) {
            state = (state * 1664525 + 1013904223) >>> 0;
            const t = i / rate;
            // Rommet blir mørkere jo lenger klangen varer.
            soft += light * (1 - (0.4 * t) / seconds) * (state / 2147483648 - 1 - soft);
            deep += thin * (soft - deep);
            deeper += thin * (soft - deep - deeper);
            const clean = soft - deep - deeper;
            data[start + i] =
                clean * Math.exp(-t * fall) * Math.min(1, t / 0.008) * (1 - i / length);
        }
        WALLS[c].forEach((wall, i) => {
            const at = start + Math.floor(wall * (1 + size * 0.6) * rate);
            data[at] += [0.9, -0.7, 0.55, -0.4][i] * light;
            data[at + 1] -= [0.9, -0.7, 0.55, -0.4][i] * light * 0.7;
        });
    }
    roomSounds.set(key, buffer);
    return buffer;
}

/** Rom igjen til toppene når mange spor blandes. */
const HEADROOM = 0.62;

function buildGraph(ctx: BaseAudioContext): Graph {
    const bus = ctx.createGain();
    bus.gain.value = HEADROOM;
    const fader = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.15;
    const out = ctx.createGain();
    // Litt luft over, for de aller raskeste toppene slipper forbi begrenseren.
    out.gain.value = 0.92;
    const meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    bus.connect(fader).connect(limiter).connect(out).connect(ctx.destination);
    out.connect(meter);
    const master = { units: [], shape: '' };
    const [rooms, strips, playing] = [new Map(), new Map(), new Map()];
    return { ctx, bus, master, fader, limiter, out, meter, rooms, strips, playing };
}

/** Rommene deles av alle sporene, for de krever mye av maskinen. */
const roomInput =
    (graph: Graph): RoomInput =>
    (size) => {
        const ready = graph.rooms.get(size);
        if (ready) return ready;
        const node = graph.ctx.createConvolver();
        node.buffer = roomSound(graph.ctx.sampleRate, size);
        const level = graph.ctx.createGain();
        level.gain.value = 1.5;
        node.connect(level).connect(graph.bus);
        graph.rooms.set(size, node);
        return node;
    };

function buildStrip(graph: Graph): Strip {
    const { ctx } = graph;
    const input = ctx.createGain();
    const tail = ctx.createGain();
    const wait = ctx.createDelay(0.2);
    const curve = ctx.createGain();
    const volume = ctx.createGain();
    volume.gain.value = 0;
    const pan = ctx.createStereoPanner();
    const meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    input.connect(tail);
    // Volum og side ligger før effektene med rom, så et dempet spor blir helt stille.
    tail.connect(wait).connect(graph.bus);
    wait.connect(meter);
    curve.connect(volume).connect(pan);
    return {
        input,
        units: [],
        shape: '',
        tail,
        wait,
        curve,
        curveUsed: false,
        volume,
        pan,
        meter,
    };
}

const isSound = ({ type, on }: Device) => on && type !== 'arp' && type !== 'akkord';
/** Disse virker etter volumet, så klangen følger med når sporet skrus ned. */
const LAST = ['ekko', 'rom'];

const buildUnits = (graph: Graph, devices: Device[]): Strip['units'] =>
    devices.flatMap((device) => {
        const unit = buildUnit(graph.ctx, device, roomInput(graph));
        return unit ? [{ device, unit }] : [];
    });

function link(start: AudioNode, units: Strip['units'], end: AudioNode) {
    let node = start;
    units.forEach(({ unit }) => {
        node.connect(unit.input);
        node = unit.output;
    });
    node.connect(end);
}

/** Effektene på hele låta. Rommene ligger i samme bane, så klang på masteren hører ikke til her. */
const onMaster = (d: Device) => isSound(d) && d.type !== 'rom';

function applyMaster(graph: Graph, project: Project, time: number) {
    const devices = project.master.filter(onMaster);
    // Har låta sin egen limiter, er den siste bare et sikkerhetsnett.
    graph.limiter.threshold.value = devices.some(({ type }) => type === 'maks') ? -0.5 : -6;
    const shape = devices.map(({ id }) => id).join() || '-';
    const { master, bus, fader } = graph;
    const fresh = shape !== master.shape;
    if (fresh) {
        bus.disconnect();
        master.units.forEach(({ unit }) => {
            unit.output.disconnect();
            unit.stop?.();
        });
        master.units = buildUnits(graph, devices);
        master.shape = shape;
        link(bus, master.units, fader);
    }
    master.units.forEach((entry) => {
        entry.device = devices.find(({ id }) => id === entry.device.id) ?? entry.device;
        entry.unit.set(entry.device.values, project.bpm, fresh ? 0 : time);
    });
}

function buildChain(graph: Graph, strip: Strip, devices: Device[], shape: string) {
    strip.input.disconnect();
    strip.pan.disconnect();
    strip.units.forEach(({ unit }) => {
        unit.output.disconnect();
        unit.stop?.();
    });
    const before = buildUnits(
        graph,
        devices.filter((d) => !LAST.includes(d.type))
    );
    const after = buildUnits(
        graph,
        devices.filter((d) => LAST.includes(d.type))
    );
    link(strip.input, before, strip.curve);
    link(strip.pan, after, strip.tail);
    strip.units = [...before, ...after];
    strip.shape = shape;
}

/** Toner ned på et øyeblikk, så det ikke smeller når et spor blir borte midt i en tone. */
const dropStrip = (strip: Strip) => {
    strip.tail.gain.setTargetAtTime(0, strip.tail.context.currentTime, 0.008);
    window.setTimeout(() => {
        strip.tail.disconnect();
        strip.wait.disconnect();
        strip.units.forEach(({ unit }) => {
            unit.output.disconnect();
            unit.stop?.();
        });
        strip.rack?.stop();
        strip.prisme?.stop();
    }, 60);
};

const toGain = (volume: number) => (volume / 0.8) ** 2;

/** Verdien en kurve gir akkurat her, eller den faste når det ikke finnes noen kurve. */
const along = (
    curves: Track['curves'],
    id: string,
    beat: number | null,
    fixed: number,
    min = 0,
    max = 1
) => (beat !== null && curves[id]?.length ? min + curveAt(curves[id], beat) * (max - min) : fixed);

const LATE = ['komp', 'ott', 'lim', 'maks'];
const compDelay = (devices: Device[]) =>
    devices.filter((d) => isSound(d) && LATE.includes(d.type)).length * LIMIT_DELAY;
/** Alle sporene venter på det seneste, så de treffer likt. */
const slowestOf = (project: Project) =>
    Math.max(0, ...project.tracks.map((t) => compDelay(t.devices)));

/** Lyden på et spor med bølgesynth: elevens egen, eller slik den er laget. */
export function patchOf(track: Track): Patch | null {
    if (track.kind !== 'synth') return null;
    const { recipe } = findInstrument(track.sound);
    return recipe.kind === 'wt' ? (track.synth ?? recipe.patch) : null;
}

/** Det samme for Prisme. */
export function prismeOf(track: Track): PrismePatch | null {
    if (track.kind !== 'synth') return null;
    const { recipe } = findInstrument(track.sound);
    return recipe.kind === 'prisme' ? (track.prisme ?? recipe.patch) : null;
}

/** Sporet synthen er åpen på, og det som tegner bevegelsene. */
let watched: { trackId: string; look: (look: Look) => void } | null = null;
export function watchPrisme(trackId: string, look: (look: Look) => void): () => void {
    const mine = { trackId, look };
    watched = mine;
    const show = (on: boolean) => graph?.strips.get(trackId)?.prisme?.watch(on ? look : null);
    show(true);
    return () => {
        if (watched === mine) watched = null;
        show(false);
    };
}

function setPrisme(strip: Strip, track: Track, bpm: number, beat: number | null, time: number) {
    const patch = prismeOf(track);
    if (!patch || !strip.prisme) return;
    const curved = Object.keys(track.curves).some((id) => id.startsWith('prisme.'));
    const device: Device = { id: 'prisme', type: 'prisme', on: true, values: patch.values };
    const values = curved ? valuesAt(track, device, beat) : patch.values;
    strip.prisme.set(curved ? { ...patch, values } : patch, bpm, time);
}

const asDevice = ({ values }: Patch): Device => ({ id: 'synth', type: 'synth', on: true, values });

function setRack(strip: Strip, track: Track, bpm: number, beat: number | null, time: number) {
    const patch = patchOf(track);
    if (!patch || !strip.rack) return;
    const values = valuesAt(track, asDevice(patch), beat);
    strip.rack.free = Boolean(track.curves['synth.form']);
    strip.rack.set({ ...patch, values }, track.tone, bpm, time);
}

/** Starter en tone på riktig slags instrument. */
function startNote(
    strip: Strip,
    track: Track,
    note: Pick<Note, 'pitch' | 'vel' | 'pulse'>,
    when: number
): Release {
    const { recipe } = findInstrument(track.sound);
    if (recipe.kind === 'wt' && strip.rack) {
        return playWave(strip.rack, recipe, { ...note, when });
    }
    if (strip.prisme) {
        const pulse = note.pulse === undefined ? undefined : PULSE_RATES[note.pulse];
        return strip.prisme.play({ pitch: note.pitch, vel: note.vel, when, pulse });
    }
    return playTone(strip.input, track, note.pitch, note.vel, when);
}

/** Knottene eleven har tatt i mens låta går. De følger hånda, ikke kurven, til låta stopper. */
const touched = new Set<string>();
export const letGo = (trackId: string, id: string) => void touched.add(`${trackId}/${id}`);
export const followCurves = () => touched.clear();

const isFile = (graph: Graph) => graph.ctx instanceof OfflineAudioContext;

/** Verdiene kurvene gir akkurat nå. Kurver i klippet går foran dem på tidslinja. */
function curvesNow(track: Track, beat: number, grid: Launch | null, graph: Graph): Track['curves'] {
    const byHand = !isFile(graph);
    const clip = grid
        ? track.slots.find((slot) => slot?.id === grid.clipId)
        : track.clips.find((c) => c.curves && beat >= c.at - 1e-6 && beat < clipEnd(c) - 1e-6);
    const all = grid ? { ...clip?.curves } : { ...track.curves, ...clip?.curves };
    const inside = clip ? Math.max(0, beat - (grid?.start ?? clip.at)) % clip.src : 0;
    return Object.fromEntries(
        Object.entries(all)
            .filter(([id]) => !byHand || !touched.has(`${track.id}/${id}`))
            .map(([id, points]) => {
                const v = curveAt(points, clip?.curves?.[id] ? inside : beat);
                return [id, [{ at: 0, v }]];
            })
    );
}

/** Om noe på sporet beveger seg av seg selv, i låta eller i et klipp. */
const isMoving = (track: Track) =>
    Object.keys(track.curves).length > 0 || allClips(track).some((clip) => clip.curves);

interface ApplyOptions {
    audible: boolean;
    bpm: number;
    time: number;
    beat: number | null;
    slowest: number;
}

function applyTrack(graph: Graph, strip: Strip, track: Track, options: ApplyOptions) {
    const { audible, bpm, time, slowest } = options;
    const grid = isFile(graph) ? null : (live.get(track.id)?.now ?? null);
    const beat = options.beat !== null && isMoving(track) ? options.beat : null;
    if (beat !== null) track = { ...track, curves: curvesNow(track, beat, grid, graph) };
    const sounds = track.devices.filter(isSound);
    const shape = sounds.map(({ id }) => id).join();
    const fresh = shape !== strip.shape || strip.units.length === 0;
    if (fresh) buildChain(graph, strip, sounds, shape || '-');
    glide(strip.volume.gain, audible ? toGain(track.volume) : 0, time);
    glide(strip.pan.pan, along(track.curves, 'side', beat, track.pan, -1, 1), time);
    strip.wait.delayTime.value = slowest - compDelay(track.devices);
    if (!patchOf(track)) {
        strip.rack?.stop();
        strip.rack = undefined;
    } else {
        const added = !strip.rack;
        strip.rack ??= buildRack(graph.ctx, strip.input);
        setRack(strip, track, bpm, beat, added ? 0 : time);
    }
    if (!prismeOf(track)) {
        strip.prisme?.stop();
        strip.prisme = undefined;
    } else if (isPrismeReady(graph.ctx)) {
        const added = !strip.prisme;
        strip.prisme ??= buildPrisme(graph.ctx, strip.input);
        setPrisme(strip, track, bpm, beat, added ? 0 : time);
        if (watched?.trackId === track.id) strip.prisme.watch(watched.look);
    }
    strip.units.forEach((entry) => {
        const device = sounds.find(({ id }) => id === entry.device.id);
        if (!device) return;
        entry.device = device;
        entry.unit.set(valuesAt(track, device, beat), bpm, fresh ? 0 : time);
    });
}

/** Kurver går fra 0 til 1. Her blir de til verdien enheten bruker. */
export function curveValue(type: string, id: string, v: number): number {
    const param = findDevice(type)?.params.find((p) => p.id === id);
    if (!param) return v;
    const value = param.min + v * (param.max - param.min);
    return param.choices ? Math.round(value) : value;
}

function valuesAt(track: Track, device: Device, beat: number | null): Record<string, number> {
    if (beat === null) return device.values;
    const out = { ...device.values };
    Object.keys(out).forEach((id) => {
        const curve = track.curves[`${device.id}.${id}`];
        if (curve?.length) out[id] = curveValue(device.type, id, curveAt(curve, beat));
    });
    return out;
}

/** Lydfila et spor trenger, om det spilles av ekte opptak. */
const fileFor = (track: Track): string | null => {
    if (track.kind === 'drums') return kitFile(track);
    return track.kind === 'synth' && isRecorded(track.sound) ? track.sound : null;
};

const loadFor = (tracks: Track[]) =>
    Promise.all(
        [...new Set(tracks.map(fileFor))].map((id) => (id ? loadRecording(id) : undefined))
    );

function syncGraph(graph: Graph, project: Project, beat: number | null = null) {
    const solo = project.tracks.some((track) => track.solo);
    const time = graph.ctx.currentTime;
    graph.fader.gain.setTargetAtTime(toGain(project.volume), time, 0.015);
    applyMaster(graph, project, time);
    const slowest = slowestOf(project);
    if (!(graph.ctx instanceof OfflineAudioContext)) {
        mixDelay = LIMIT_DELAY + slowest + compDelay(project.master);
    }
    const ids = new Set(project.tracks.map(({ id }) => id));
    graph.strips.forEach((strip, id) => {
        if (ids.has(id)) return;
        dropStrip(strip);
        graph.strips.delete(id);
    });
    void loadFor(project.tracks);
    project.tracks.forEach((track) => {
        if (track.kind === 'drums' && !(graph.ctx instanceof OfflineAudioContext)) {
            warmDrums(track.sound);
            Object.values(track.pads ?? {}).forEach(({ kit }) => warmDrums(kit));
        }
        let strip = graph.strips.get(track.id);
        if (!strip) {
            strip = buildStrip(graph);
            graph.strips.set(track.id, strip);
        }
        const audible = !track.mute && (!solo || track.solo);
        applyTrack(graph, strip, track, { audible, bpm: project.bpm, time, beat, slowest });
    });
}

const audioMark = (clip: Clip, bpm: number) => {
    const { audio, at, len, src, fadeIn, fadeOut, gain, off } = clip;
    return JSON.stringify([audio, at, len, src, fadeIn, fadeOut, gain, off, audio?.warp && bpm]);
};

interface Range {
    from: number;
    to: number;
    /** Lyder skal ikke vare lenger enn hit (slutten av en løkke). */
    limit: number;
    /** Første bit etter start eller hopp. */
    first: boolean;
    timeAt: (beat: number) => number;
    hits?: Window['hits'];
}

interface Placed {
    track: Track;
    clip: Clip;
    /** Der klippet starter og slutter i låta. */
    start: number;
    end: number;
}

/** Starter én runde av et opptak, fra midten om det trengs. */
function startAudio(
    graph: Graph,
    strip: Strip,
    project: Project,
    placed: Placed,
    round: number,
    range: Range
) {
    const { clip, track, start, end } = placed;
    const { bpm } = project;
    const sound = clip.audio && playable(clip.audio, bpm);
    if (!clip.audio || !sound) return;
    const { ctx } = graph;
    const spb = 60 / bpm;
    const roundStart = start + round * clip.src;
    const from = Math.max(roundStart, range.from);
    const total = Math.min(clip.src, end - roundStart) * spb;
    const into = (from - roundStart) * spb;
    const until = Math.min(range.limit, end, roundStart + clip.src);
    const seconds = (until - from) * spb;
    const original = getSound(clip.audio.id)!.buffer.duration;
    const used = clip.audio.warp ? (clip.src * 60) / clip.audio.bpm : clip.src * spb;
    const begin = clip.audio.reverse
        ? Math.max(0, original - clip.audio.offset - used)
        : clip.audio.offset;
    const offset = begin * sound.scale + into * sound.rate;
    if (offset >= sound.buffer.duration || seconds <= 0.005) return;

    const at = range.timeAt(from);
    const source = ctx.createBufferSource();
    source.buffer = sound.buffer;
    source.playbackRate.value = sound.rate;
    const amp = ctx.createGain();
    const fadeIn = Math.max(0.004, clip.fadeIn);
    const fadeOut = Math.max(0.004, clip.fadeOut);
    const loud = (t: number) =>
        clip.gain * Math.max(0, Math.min(1, t / fadeIn, (total - t) / fadeOut));
    const stops = [into, fadeIn, total - fadeOut, into + seconds]
        .filter((t) => t >= into && t <= into + seconds)
        .sort((a, b) => a - b);
    amp.gain.setValueAtTime(loud(into), at);
    stops.slice(1).forEach((t) => amp.gain.linearRampToValueAtTime(loud(t), at + t - into));
    source.connect(amp).connect(strip.input);
    source.start(at, offset);
    source.stop(at + seconds);
    const key = `${clip.id}/${round}`;
    const mark = audioMark(clip, bpm) + sound.exact;
    graph.playing.set(key, { source, trackId: track.id, clipId: clip.id, mark });
    source.onended = () => {
        amp.disconnect();
        if (graph.playing.get(key)?.source === source) graph.playing.delete(key);
    };
}

function scheduleClip(graph: Graph, strip: Strip, project: Project, placed: Placed, range: Range) {
    const { track, clip, start, end } = placed;
    const { from, to, limit, timeAt } = range;
    const last = Math.min(to, end);
    if (clip.off || start >= to - 1e-6 || end <= from + 1e-6) return;
    const spb = 60 / project.bpm;
    const notes = clip.audio ? [] : readyNotes(clip, track, project.key);
    const firstRound = Math.max(0, Math.floor((from - start) / clip.src - 1e-6));
    for (let round = firstRound; start + round * clip.src < last - 1e-6; round++) {
        const began = start + round * clip.src;
        if (clip.audio) {
            if (began + clip.src <= from + 1e-6) continue;
            if (!graph.playing.has(`${clip.id}/${round}`)) {
                startAudio(graph, strip, project, placed, round, range);
            }
            continue;
        }
        notes.forEach((note) => {
            const beat = began + note.at;
            if (beat < from - 1e-6 || beat >= last - 1e-6) return;
            const felt = feel(note, clip, began, project.swing);
            if (!felt) return;
            const when = timeAt(felt.beat);
            if (track.kind === 'drums') {
                playDrum(strip.input, track, note.pitch, felt.vel, when);
                return;
            }
            const len = Math.min(note.len, limit - beat, end - beat);
            startNote(
                strip,
                track,
                { ...note, vel: felt.vel },
                when
            )(when + Math.max(0.03, len * spb * 0.98));
        });
    }
}

type Launches = (
    track: Track,
    from: number,
    to: number
) => (Launch & { from: number; to: number })[] | null;

/** Slagene på basstromma og skarptromma i vinduet. Sidechain følger dem. */
function drumHits(
    project: Project,
    range: Range,
    parts: Map<string, ReturnType<Launches>>
): ReturnType<NonNullable<Window['hits']>> {
    const out: ReturnType<NonNullable<Window['hits']>> = [];
    const { swing, key } = project;
    project.tracks.forEach((track) => {
        if (track.kind !== 'drums' || track.mute) return;
        const add = (clip: Clip, start: number, end: number, from: number, to: number) => {
            if (clip.off || start >= to || end <= from) return;
            const notes = readyNotes(clip, track, key).filter((n) => n.pitch < 2 && n.vel > 0.35);
            const last = Math.min(to, end);
            const round = Math.max(0, Math.floor((from - start) / clip.src - 1e-6));
            for (let at = start + round * clip.src; at < last - 1e-6; at += clip.src) {
                notes.forEach((note) => {
                    const beat = at + note.at;
                    if (beat < from - 1e-6 || beat >= last - 1e-6) return;
                    const felt = feel(note, clip, at, swing);
                    if (!felt) return;
                    out.push({
                        drum: note.pitch,
                        vel: felt.vel,
                        when: range.timeAt(felt.beat),
                    });
                });
            }
        };
        const live = parts.get(track.id);
        if (!live) {
            track.clips.forEach((c) => add(c, c.at, clipEnd(c), range.from, range.to));
            return;
        }
        live.forEach((part) => {
            const clip = track.slots.find((slot) => slot?.id === part.clipId);
            if (clip) add(clip, part.start, Infinity, part.from, part.to);
        });
    });
    return out.sort((a, b) => a.when - b.when);
}

/** Bestiller alt som skal høres mellom to steder i låta. */
function schedule(graph: Graph, project: Project, range: Range, launches: Launches) {
    const { from, to, first, timeAt } = range;
    const parts = new Map(project.tracks.map((t) => [t.id, launches(t, from, to)]));
    let hits: ReturnType<typeof drumHits> | null = null;
    const window = { ...range, hits: () => (hits ??= drumHits(project, range, parts)) };
    graph.master.units.forEach(({ device, unit }) => unit.move?.(device.values, window));
    project.tracks.forEach((track) => {
        const strip = graph.strips.get(track.id);
        if (!strip) return;

        const live = parts.get(track.id) ?? null;
        // Kurvene på tidslinja gjelder ikke klipp fra rutenettet. De har sine egne.
        const moves = isMoving(track);
        const grid = live?.[0] ?? null;
        const curves = moves ? curvesNow(track, from, grid, graph) : {};
        const now = moves ? { ...track, curves } : track;
        const inClip = track.clips.some(
            (c) => c.curves?.volum && c.at < to - 1e-6 && clipEnd(c) > from + 1e-6
        );
        const volume =
            curves.volum && (live || inClip)
                ? [
                      { at: from, v: curves.volum[0].v },
                      { at: to, v: curvesNow(track, to - 1e-4, grid, graph).volum?.[0].v ?? 1 },
                  ]
                : live
                  ? []
                  : (track.curves.volum ?? []);
        if (volume.length > 0 || strip.curveUsed) {
            const { gain } = strip.curve;
            if (first || !strip.curveUsed) {
                gain.cancelScheduledValues(timeAt(from));
                gain.setValueAtTime(curveAt(volume, from), timeAt(from));
            }
            volume
                .filter((point) => point.at > from && point.at < to)
                .forEach((point) => gain.linearRampToValueAtTime(point.v, timeAt(point.at)));
            gain.linearRampToValueAtTime(curveAt(volume, to), timeAt(to));
            strip.curveUsed = volume.length > 0;
        }
        const time = Math.max(0.0001, timeAt(from));
        if (curves.side?.length) {
            glide(strip.pan.pan, along(curves, 'side', from, 0, -1, 1), time);
        }
        if (moves && patchOf(track)) setRack(strip, now, project.bpm, from, time);
        if (moves && prismeOf(track)) setPrisme(strip, now, project.bpm, from, time);
        strip.units.forEach(({ device, unit }) => {
            const curved = Object.keys(curves).some((id) => id.startsWith(device.id));
            const values = curved ? valuesAt(now, device, from) : device.values;
            if (moves) unit.set(values, project.bpm, time);
            unit.move?.(values, window);
        });

        if (!live) {
            track.clips.forEach((clip) =>
                scheduleClip(
                    graph,
                    strip,
                    project,
                    { track, clip, start: clip.at, end: clipEnd(clip) },
                    range
                )
            );
            return;
        }
        live.forEach((part) => {
            const clip = track.slots.find((slot) => slot?.id === part.clipId);
            if (!clip) return;
            const placed = { track, clip, start: part.start, end: Infinity };
            scheduleClip(graph, strip, project, placed, { ...range, from: part.from, to: part.to });
        });
    });
}

/* --- Avspilling ------------------------------------------------------------------- */

const TICK_MS = 40;
const LOOK_AHEAD = 0.3;
/** Nettleseren lar skjulte faner jobbe bare én gang i sekundet. */
const LOOK_AHEAD_HIDDEN = 1.6;

interface Segment {
    time: number;
    beat: number;
    spb: number;
}

interface PlayOptions {
    getProject: () => Project;
    from: number;
    countIn: boolean;
    metronome: () => boolean;
    /** Opptak fortsetter forbi slutten av låta. */
    endless: () => boolean;
    onEnd: () => void;
    /** Rett før lyden fram til dette slaget bestilles. Her kan nye klipp settes i kø. */
    onTick?: (until: number) => void;
}

let ctx: AudioContext | null = null;
let graph: Graph | null = null;
let segments: Segment[] = [];
let timer = 0;

export function getContext(): AudioContext {
    // Små maskiner får litt lengre buffer. Det merkes ikke på tangentene, men lyden hakker mindre.
    const slow = (navigator.hardwareConcurrency || 4) <= 4;
    ctx ??= new AudioContext({ latencyHint: slow ? 0.025 : 'interactive' });
    return ctx;
}

function getGraph(): Graph {
    if (graph) return graph;
    graph = buildGraph(getContext());
    // Hent Prisme med en gang, så den er klar når eleven velger en slik lyd.
    void loadPrisme(getContext()).then((ok) => {
        if (ok && latest) sync(latest);
    });
    return graph;
}

export async function wake(): Promise<void> {
    const context = getContext();
    if (context.state !== 'running') await context.resume();
}

/** Det eleven prøver akkurat nå: en annen lyd på et spor, eller spor som er stille imens. */
interface Trial {
    trackId?: string;
    part?: Partial<Track>;
    /** Andre effekter på hele låta. */
    master?: Device[];
    /** En annen utgave av hele låta. */
    song?: Project;
    onEnd: () => void;
}
let trial: Trial | null = null;
let hushed: string[] = [];
let latest: Project | null = null;

function withTrial(real: Project): Project {
    if (!trial && hushed.length === 0) return real;
    const project = trial?.song ?? real;
    const quiet = {
        ...project,
        tracks: project.tracks.map((t) => (hushed.includes(t.id) ? { ...t, mute: true } : t)),
    };
    const { trackId = '', part = {}, master = project.master } = trial ?? {};
    return mapTrack({ ...quiet, master }, trackId, (t) => ({ ...t, ...part }));
}

export function sync(project: Project): void {
    latest = project;
    syncGraph(getGraph(), withTrial(project), timer ? heardBeat() : null);
}

function hush(ids: string[]) {
    if (ids.join() === hushed.join()) return;
    hushed = ids;
    if (latest) sync(latest);
}

/** Bytter lyden på et spor mens låta går, uten å endre prosjektet. Kall `stopAudition` for å angre. */
export async function tryOn(
    trackId: string,
    part: Partial<Track>,
    onEnd: () => void
): Promise<void> {
    stopAudition();
    const mine = { trackId, part, onEnd };
    trial = mine;
    const track = latest?.tracks.find(({ id }) => id === trackId);
    if (track) await loadFor([{ ...track, ...part }]);
    if (trial === mine && latest) sync(latest);
}

/** Hele låta slik den var før, til `stopAudition` kalles. */
export function hearSong(song: Project, onEnd: () => void): void {
    stopAudition();
    trial = { song, onEnd };
    if (latest) sync(latest);
}

const MEASURE_MS = 600;
const loudness = (tap: AnalyserNode, data: Float32Array<ArrayBuffer>) => {
    tap.getFloatTimeDomainData(data);
    return data.reduce((sum, v) => sum + v * v, 0);
};

/** Hvor mange desibel en enhet gjør lyden sterkere. null når det er stille. */
async function liftOf(ownerId: string, deviceId: string): Promise<number | null> {
    const g = getGraph();
    const strip = g.strips.get(ownerId);
    const units = ownerId === MASTER ? g.master.units : (strip?.units ?? []);
    const i = units.findIndex(({ device }) => device.id === deviceId);
    if (i === -1) return null;
    const late = (k: number) => LAST.includes(units[k].device.type);
    const start = ownerId === MASTER ? g.bus : late(i) ? strip!.pan : strip!.input;
    const from = i > 0 && late(i) === late(i - 1) ? units[i - 1].unit.output : start;
    const to = units[i].unit.output;
    const taps = [from, to].map((node) => {
        const tap = getContext().createAnalyser();
        tap.fftSize = 2048;
        node.connect(tap);
        return { node, tap, sum: 0 };
    });
    const data = new Float32Array(2048);
    const end = performance.now() + MEASURE_MS;
    while (performance.now() < end) {
        await new Promise((done) => window.setTimeout(done, 25));
        taps.forEach((t) => (t.sum += loudness(t.tap, data)));
    }
    taps.forEach(({ node, tap }) => {
        try {
            node.disconnect(tap);
        } catch {
            // Kjeden kan være bygget om mens vi målte. Da er koblingen alt borte.
        }
    });
    const [a, b] = taps.map((t) => t.sum);
    return a > 1e-4 && b > 1e-4 ? 10 * Math.log10(b / a) : null;
}

/**
 * Låta uten én effekt, men like høyt. Det som er sterkest, høres nesten alltid best ut, så uten
 * dette ville eleven bare hørt forskjell på høyt og lavt.
 */
export async function hearWithout(
    ownerId: string,
    devices: Device[],
    deviceId: string,
    onEnd: () => void
): Promise<void> {
    stopAudition();
    const mine: Trial = { onEnd };
    trial = mine;
    const gone = devices.find(({ id }) => id === deviceId);
    const lift = gone?.type === 'styrke' ? 0 : ((await liftOf(ownerId, deviceId)) ?? 0);
    if (trial !== mine) return;
    const level = {
        ...newDevice('styrke', { volum: clamp(lift, -24, 24) }),
        id: `uten-${deviceId}`,
    };
    const rest = devices.map((d) => (d.id === deviceId ? level : d));
    if (ownerId === MASTER) mine.master = rest;
    else Object.assign(mine, { trackId: ownerId, part: { devices: rest } });
    if (latest) sync(latest);
}

const segmentAt = (time: number) => {
    let found = segments[0];
    for (const segment of segments) if (segment.time <= time) found = segment;
    return found;
};

/* --- Rutenettet -------------------------------------------------------------------- */

interface Live {
    now: Launch | null;
    next: Launch | null;
}

/** Hva som går, og hva som venter, på hvert spor. Spor som ikke er her, følger tidslinja. */
const live = new Map<string, Live>();
let scheduledTo = 0;
let quantum = 4;
/** Alt som er startet fra rutenettet, til opptak på tidslinja. */
let log: { trackId: string; launch: Launch }[] = [];

export const launchLog = () => log;
/** Alt før dette slaget er allerede sendt til høyttaleren. */
export const bookedTo = () => scheduledTo;
export const liveTracks = (): ReadonlyMap<string, Live> => live;

/** Neste sted et klipp kan starte, i slag. */
export function nextStart(): number {
    if (!timer) return 0;
    const now = heardBeat();
    if (quantum <= 0) return scheduledTo;
    let at = Math.ceil(now / quantum - 1e-6) * quantum;
    while (at < scheduledTo - 1e-6) at += quantum;
    return at;
}

/** Starter et klipp fra rutenettet på neste takt. null stopper sporet. */
export function launch(trackId: string, clipId: string | null, start = nextStart()): void {
    const now = live.get(trackId)?.now ?? null;
    if (timer) live.set(trackId, { now, next: { clipId, start } });
    else live.set(trackId, { now: { clipId, start: 0 }, next: null });
}

/** Alle spor følger tidslinja igjen. */
export function backToArrangement(): void {
    live.clear();
}

/** Klippet som går på sporet nå. Avspillingen deler alltid opp der et nytt klipp skal ta over. */
function liveParts(track: Track, from: number, to: number) {
    const entry = live.get(track.id);
    if (!entry) return null;
    if (entry.next && entry.next.start <= from + 1e-6) {
        graph?.playing.forEach(({ source, trackId }, key) => {
            if (trackId !== track.id) return;
            source.stop(timeOf(from));
            graph?.playing.delete(key);
        });
        entry.now = entry.next;
        entry.next = null;
        log.push({ trackId: track.id, launch: { ...entry.now, start: from } });
    }
    // Til det første klippet starter, følger sporet tidslinja.
    return entry.now ? [{ ...entry.now, from, to }] : null;
}

let timeOf: (beat: number) => number = () => 0;

/** Hvor lang tid lyden bruker gjennom miksen og ut til høyttaleren. */
export const outputDelay = () =>
    mixDelay + (getContext().outputLatency || getContext().baseLatency || 0);

/** Stedet i låta eleven hører nå, i slag. Mindre enn startstedet mens det telles inn. */
export function heardBeat(): number {
    const heard = getContext().currentTime - outputDelay();
    const segment = segmentAt(heard);
    return segment ? segment.beat + (heard - segment.time) / segment.spb : 0;
}

/** Når et opptak som starter her, begynner på lydklokka. */
export const startTime = () => segments[0]?.time ?? 0;

/** Når et sted i låta spilles, på lydklokka. */
export const timeOfBeat = (beat: number) => timeOf(beat);
export const isRunning = () => timer !== 0;

function click(beatTime: number, strong: boolean) {
    // Går utenom miksen, så metronomen aldri blir med i lydfila. Da må den vente like lenge.
    const when = beatTime + mixDelay;
    const context = getContext();
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.frequency.value = strong ? 1600 : 1100;
    amp.gain.setValueAtTime(0.3, when);
    amp.gain.setTargetAtTime(0, when + 0.01, 0.012);
    osc.connect(amp).connect(getGraph().out);
    osc.start(when);
    osc.stop(when + 0.12);
}

export function startPlayback(options: PlayOptions): void {
    const context = getContext();
    const g = getGraph();
    const { from, countIn, metronome, endless, onEnd, onTick } = options;
    const getProject = () => withTrial(options.getProject());
    let spb = 60 / getProject().bpm;
    let next = from;
    let first = true;
    const begin = context.currentTime + 0.08 + (countIn ? 4 * spb : 0);
    let anchor: Segment = { time: begin, beat: from, spb };
    segments = [anchor];
    if (countIn) for (let i = 0; i < 4; i++) click(begin - (4 - i) * spb, i === 0);
    const beyondEnd = from >= projectEnd(getProject()) - 1e-6;

    timeOf = (beat) => anchor.time + (beat - anchor.beat) * anchor.spb;
    // Klippene som gikk da avspillingen stoppet, starter sammen igjen.
    live.forEach((entry, id) => {
        const kept = entry.next ?? entry.now;
        live.set(id, { now: kept && { ...kept, start: from }, next: null });
    });
    log = [...live].flatMap(([trackId, { now }]) => (now ? [{ trackId, launch: now }] : []));
    const parts = (track: Track, a: number, b: number) => liveParts(track, a, b);

    const tick = () => {
        const project = getProject();
        quantum = project.quantum;
        const horizon = context.currentTime + (document.hidden ? LOOK_AHEAD_HIDDEN : LOOK_AHEAD);
        const timeAt = (beat: number) => anchor.time + (beat - anchor.beat) * anchor.spb;
        const move = (beat: number) => {
            anchor = { time: timeAt(next), beat, spb };
            segments.push(anchor);
            if (segments.length > 40) segments.splice(1, 1);
        };
        if (60 / project.bpm !== spb) {
            spb = 60 / project.bpm;
            move(next);
        }
        // Et opptak som er flyttet, endret eller slettet, skal slutte med en gang.
        g.playing.forEach(({ source, mark, clipId }, key) => {
            const clip = project.tracks.flatMap(allClips).find((c) => c.id === clipId);
            const exact = !clip?.audio || (playable(clip.audio, project.bpm)?.exact ?? false);
            if (clip && !clip.off && audioMark(clip, project.bpm) + exact === mark) return;
            source.stop();
            g.playing.delete(key);
        });

        onTick?.(anchor.beat + (horizon - anchor.time) / anchor.spb);
        for (let guard = 0; guard < 50; guard++) {
            const { loop: ring } = project;
            const loop = !endless() && live.size === 0 && ring.on && next < ring.to ? ring : null;
            const change = Math.min(
                ...[...live.values()].flatMap((entry) =>
                    entry.next && entry.next.start > next + 1e-6 ? [entry.next.start] : []
                )
            );
            const until = Math.min(
                anchor.beat + (horizon - anchor.time) / anchor.spb,
                loop ? loop.to : Infinity,
                change
            );
            if (until > next + 1e-6) {
                const limit = loop ? loop.to : Infinity;
                schedule(g, project, { from: next, to: until, limit, first, timeAt }, parts);
                if (metronome()) {
                    for (let b = Math.ceil(next - 1e-6); b < until - 1e-6; b++) {
                        click(timeAt(b), b % 4 === 0);
                    }
                }
                next = until;
                scheduledTo = until;
                first = false;
            }
            if (until === change) continue;
            if (!loop || next < loop.to - 1e-6) break;
            move(loop.from);
            next = loop.from;
            first = true;
            g.playing.forEach(({ source }) => source.stop(anchor.time));
            g.playing.clear();
        }

        const end = barCeil(projectEnd(project));
        if (!endless() && live.size === 0 && !project.loop.on && !beyondEnd && heardBeat() >= end)
            onEnd();
    };
    scheduledTo = from;
    timer = window.setInterval(tick, TICK_MS);
    tick();
}

/** Stopper avspillingen. Med `ring` får de siste tonene klinge ut. */
export function stopPlayback(project: Project | null, ring = false): void {
    window.clearInterval(timer);
    timer = 0;
    segments = [];
    touched.clear();
    if (!graph || ring) return;
    const old = graph;
    const now = getContext().currentTime;
    old.out.gain.setTargetAtTime(0, now, 0.008);
    old.playing.forEach(({ source }) => source.stop(now + 0.05));
    window.setTimeout(() => {
        old.out.disconnect();
        old.strips.forEach(({ prisme }) => prisme?.stop());
    }, 60);
    // Ny miksepult, så ingenting som alt er bestilt kan høres etterpå.
    graph = buildGraph(getContext());
    if (project) sync(project);
}

/* --- Spille selv og smakebiter ------------------------------------------------------ */

/** Spiller én tone med en gang, uten akkord og arpeggio. */
export function sound(track: Track, pitch: number, vel: number, time = 0): () => void {
    void wake();
    const strip = getGraph().strips.get(track.id);
    if (!strip) return () => undefined;
    const now = Math.max(time, getContext().currentTime + 0.003);
    if (track.kind === 'drums') {
        playDrum(strip.input, track, pitch, vel, now);
        return () => undefined;
    }
    const release = startNote(strip, track, { pitch, vel }, now);
    return () => release(getContext().currentTime);
}

const arps = new Map<string, { held: number[]; stop: () => void }>();

/** Arpeggio mens tangentene holdes nede, i takt med låta når den går. */
function arpOn(getTrack: () => Track | undefined, id: string, pitches: number[], bpm: number) {
    const running = arps.get(id);
    if (running) {
        running.held.push(...pitches);
        return;
    }
    const held = [...pitches];
    let index = 0;
    const spb = 60 / bpm;
    const context = getContext();
    let next = context.currentTime + 0.01;
    const device = arpOf(getTrack()!)!;
    if (timer) {
        const size = RATES[Math.round(device.values.fart)];
        const beat = Math.ceil(heardBeat() / size) * size;
        next = Math.max(next, timeOf(beat));
    }
    const tick = window.setInterval(() => {
        const track = getTrack();
        const arp = track && arpOf(track);
        const strip = graph?.strips.get(id);
        if (!track || !arp || !strip) return;
        const span = RATES[Math.round(arp.values.fart)] * spb;
        while (next < context.currentTime + 0.08) {
            startNote(
                strip,
                track,
                { pitch: arpPitch(arp, held, index), vel: 0.8 },
                next
            )(next + span * Math.max(0.08, arp.values.lengde));
            index += 1;
            next += span;
        }
    }, 25);
    arps.set(id, { held, stop: () => window.clearInterval(tick) });
}

/** En tangent trykkes ned. Kall funksjonen du får tilbake når den slippes. */
export function noteOn(
    getProject: () => Project | null,
    trackId: string,
    pitch: number,
    vel = 0.8
) {
    void wake();
    const getTrack = () => getProject()?.tracks.find(({ id }) => id === trackId);
    const project = getProject();
    const track = getTrack();
    if (!track || !project) return () => undefined;
    const pitches = chordFor(track, project.key, pitch);
    if (!arpOf(track)) {
        const offs = pitches.map((p) => sound(track, p, vel));
        return () => offs.forEach((off) => off());
    }
    arpOn(getTrack, trackId, pitches, project.bpm);
    return () => {
        const arp = arps.get(trackId);
        if (!arp) return;
        pitches.forEach((p) => {
            const at = arp.held.indexOf(p);
            if (at !== -1) arp.held.splice(at, 1);
        });
        if (arp.held.length > 0) return;
        arp.stop();
        arps.delete(trackId);
    };
}

let stopSample: (() => void) | null = null;
/** Om en smakebit spilles eller er på vei. */
export const sampleSounds = () => stopSample !== null;
export function stopAudition(): void {
    stopSample?.();
    if (!trial) return;
    const { onEnd } = trial;
    trial = null;
    if (latest) sync(latest);
    onEnd();
}

/** Spiller et klipp alene. Går låta, venter smakebiten på neste slag, så den kommer i takt. */
export function audition(
    track: Track,
    clip: Clip,
    project: Project,
    onEnd: () => void
): () => void {
    stopAudition();
    void wake();
    const file = fileFor(track);
    const late = Boolean(prismeOf(track)) && canPrisme() && !isPrismeReady(getContext());
    if (late || (file && !isReady(file))) {
        // Vent på opptaket, så eleven hører den ekte lyden første gang også.
        const cancel = () => {
            if (stopSample !== cancel) return;
            stopSample = null;
            onEnd();
        };
        stopSample = cancel;
        void Promise.all([late && loadPrisme(getContext()), loadFor([track])]).then(() => {
            if (stopSample !== cancel) return;
            stopSample = null;
            playSample(track, clip, project, onEnd);
        });
        return cancel;
    }
    return playSample(track, clip, project, onEnd);
}

function playSample(track: Track, clip: Clip, project: Project, onEnd: () => void): () => void {
    const g = getGraph();
    const strip = buildStrip(g);
    const { bpm } = project;
    // Like sent som resten av låta. Ellers høres de samme slagene to ganger, noen millisekunder fra
    // hverandre, og lyden blir hul.
    const options = { audible: true, bpm, time: 0, beat: null, slowest: slowestOf(project) };
    applyTrack(g, strip, { ...track, volume: 0.75 }, options);
    const spb = 60 / bpm;
    let begin = getContext().currentTime + 0.06;
    if (timer) begin = Math.max(begin, timeOf(Math.ceil(heardBeat() + 0.1)));
    readyNotes(clip, track, project.key).forEach((note) => {
        for (let at = note.at; at < clip.len - 1e-6; at += clip.src) {
            const felt = feel(note, clip, at - note.at, project.swing);
            if (!felt) continue;
            const when = begin + felt.beat * spb;
            if (track.kind === 'drums') {
                playDrum(strip.input, track, note.pitch, felt.vel, when);
            } else {
                startNote(
                    strip,
                    track,
                    { ...note, vel: felt.vel },
                    when
                )(when + note.len * spb * 0.98);
            }
        }
    });
    // To trommesett på en gang blir bare rot. Låtas egne trommer hviler mens eleven lytter.
    const drums = track.kind === 'drums' ? project.tracks.filter((t) => t.kind === 'drums') : [];
    const quiet = window.setTimeout(
        () => hush(drums.map(({ id }) => id)),
        timer ? Math.max(0, (begin + mixDelay - getContext().currentTime) * 1000 - 30) : 0
    );
    const stop = () => {
        if (stopSample !== stop) return;
        stopSample = null;
        window.clearTimeout(quiet);
        hush([]);
        window.clearTimeout(wait);
        dropStrip(strip);
        onEnd();
    };
    const left = begin - getContext().currentTime + clip.len * spb + 0.5;
    const wait = window.setTimeout(stop, left * 1000);
    stopSample = stop;
    return stop;
}

/* --- Målere ------------------------------------------------------------------------- */

const samples = new Float32Array(1024);

const taps = new WeakMap<Unit, AnalyserNode>();
const unitOf = (trackId: string, deviceId: string) =>
    (trackId === MASTER ? graph?.master : graph?.strips.get(trackId))?.units.find(
        ({ device }) => device.id === deviceId
    )?.unit;

/** Hvor mye en kompressor demper nå, i desibel. */
export const reductionOf = (trackId: string, deviceId: string) =>
    -(unitOf(trackId, deviceId)?.reduction?.() ?? 0);

/** Lyden ut av en enhet, delt opp fra mørkt til lyst. Leses for hvert bilde mens EQ-en vises. */
export function spectrumOf(trackId: string, deviceId: string): AnalyserNode | null {
    const unit = unitOf(trackId, deviceId);
    if (!unit) return null;
    const ready = taps.get(unit);
    if (ready) return ready;
    const tap = getContext().createAnalyser();
    tap.fftSize = 4096;
    tap.smoothingTimeConstant = 0.82;
    unit.output.connect(tap);
    taps.set(unit, tap);
    return tap;
}

/** Hvor sterk lyden er nå, 0-1. Uten spor gjelder det hele miksen. */
export function level(trackId?: string): number {
    const meter = trackId ? graph?.strips.get(trackId)?.meter : graph?.meter;
    if (!meter) return 0;
    meter.getFloatTimeDomainData(samples);
    let top = 0;
    for (const v of samples) top = Math.max(top, Math.abs(v));
    return top;
}

/* --- Lydfil --------------------------------------------------------------------------- */

const FILE_RATE = 44100;
const TAIL = 2.5;
/** Slag som bestilles om gangen når lydfila lages. */
const FILE_PART = 2;

/** Lager hele låta (eller løkka) som lyd, raskere enn den spilles. */
export async function renderProject(project: Project, onlyLoop: boolean): Promise<AudioBuffer> {
    await Promise.all([loadPiano(), stretchAll(project), loadFor(project.tracks)]);
    const spb = 60 / project.bpm;
    const from = onlyLoop ? project.loop.from : 0;
    const to = onlyLoop ? project.loop.to : barCeil(projectEnd(project));
    const seconds = (to - from) * spb + TAIL;
    const offline = new OfflineAudioContext(2, Math.ceil(seconds * FILE_RATE), FILE_RATE);
    if (project.tracks.some(prismeOf)) await loadPrisme(offline);
    const g = buildGraph(offline);
    // Prisme bor på en egen tråd. Den må ha fått tonene før lydfila går videre.
    const ready = () => Promise.all([...g.strips.values()].map((s) => s.prisme?.settled()));
    g.fader.gain.value = toGain(project.volume);
    syncGraph(g, project, from);
    // Kurver på effektene følges i små steg. Uten kurver holder det med større biter.
    const moving = project.tracks.some(
        (t) => Object.keys(t.curves).some((id) => id !== 'volum') || t.clips.some((c) => c.curves)
    );
    const size = moving ? 0.125 : FILE_PART;
    const timeAt = (beat: number) => (beat - from) * spb;
    const part = (start: number, end: number) =>
        schedule(
            g,
            project,
            { from: start, to: end, limit: to, first: start === from, timeAt },
            () => null
        );
    if (!('suspend' in offline)) {
        part(from, to);
        await ready();
        return (offline as OfflineAudioContext).startRendering();
    }
    // Bestiller noen slag om gangen. Alt på én gang gjør det mange ganger tregere.
    part(from, Math.min(to, from + size));
    for (let start = from + size; start < to - 1e-6; start += size) {
        void offline.suspend(Math.max(0.001, timeAt(start) - 0.03)).then(async () => {
            part(start, Math.min(to, start + size));
            await ready();
            void offline.resume();
        });
    }
    await ready();
    return offline.startRendering();
}

/** Ett spor som lyd, uten forsinkelsen og dempingen fra resten av miksen. */
export async function renderAlone(project: Project) {
    // Stille gjennom begrenseren, så den ikke rører lyden. Styrken hentes inn igjen etterpå.
    const volume = 0.25;
    const buffer = await renderProject({ ...project, volume, master: [] }, true);
    const lost = 1 / (toGain(volume) * HEADROOM * 0.92);
    const sides = [0, 1].map((c) => buffer.getChannelData(c));
    let top = 0;
    sides.forEach((data) => data.forEach((v) => (top = Math.max(top, Math.abs(v)))));
    const gain = Math.min(lost, 0.98 / (top || 1));
    sides.forEach((data) => data.forEach((v, i) => (data[i] = v * gain)));
    const delay = LIMIT_DELAY + compDelay(project.tracks[0].devices);
    return { buffer, delay, gain: Math.min(3, lost / gain) };
}
