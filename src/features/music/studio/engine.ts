import { getSound } from './audioBank';
import { loadPiano, playDrum, playTone, type Release } from './instruments';
import {
    barCeil,
    clipEnd,
    curveAt,
    projectEnd,
    soundingNotes,
    type Clip,
    type Project,
    type Track,
} from './model';

/* Lydmotoren. Den samme koden spiller låta i nettleseren og lager lydfila, så de låter likt. */

interface Strip {
    input: GainNode;
    low: BiquadFilterNode;
    mid: BiquadFilterNode;
    high: BiquadFilterNode;
    drive: WaveShaperNode;
    punch: DynamicsCompressorNode;
    curve: GainNode;
    curveUsed: boolean;
    volume: GainNode;
    pan: StereoPannerNode;
    meter: AnalyserNode;
    echo: GainNode;
    room: GainNode;
    driveAmount: number;
    ends: AudioNode[];
}

interface Graph {
    ctx: BaseAudioContext;
    bus: GainNode;
    out: GainNode;
    meter: AnalyserNode;
    echoIn: GainNode;
    echoDelay: DelayNode;
    roomIn: ConvolverNode;
    strips: Map<string, Strip>;
    /** Opptak som spiller nå. Nøkkelen er klippet. */
    playing: Map<string, { source: AudioBufferSourceNode; mark: string }>;
}

/** De to kompressorene lyden går gjennom, bruker 6 ms hver på å se framover. */
const MIX_DELAY = 0.012;

const roomSounds = new Map<number, AudioBuffer>();

/** Etterklangen i et stort rom: støy som dør ut. */
function roomSound(rate: number): AudioBuffer {
    const ready = roomSounds.get(rate);
    if (ready) return ready;
    const length = Math.floor(rate * 2.2);
    const buffer = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: rate });
    let state = 11;
    for (let c = 0; c < 2; c++) {
        const data = buffer.getChannelData(c);
        let soft = 0;
        for (let i = 0; i < length; i++) {
            state = (state * 1664525 + 1013904223) >>> 0;
            const t = i / rate;
            // Rommet blir mørkere jo lenger klangen varer.
            soft += (0.6 - 0.2 * t) * (state / 2147483648 - 1 - soft);
            data[i] = soft * Math.exp(-t * 3) * Math.min(1, t / 0.012);
        }
    }
    roomSounds.set(rate, buffer);
    return buffer;
}

function buildGraph(ctx: BaseAudioContext): Graph {
    const bus = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.15;
    const out = ctx.createGain();
    const meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    bus.connect(limiter).connect(out).connect(ctx.destination);
    out.connect(meter);

    const echoIn = ctx.createGain();
    const echoDelay = ctx.createDelay(2);
    const again = ctx.createGain();
    again.gain.value = 0.38;
    const dull = ctx.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = 3200;
    echoIn.connect(echoDelay).connect(dull).connect(bus);
    dull.connect(again).connect(echoDelay);

    const roomIn = ctx.createConvolver();
    roomIn.buffer = roomSound(ctx.sampleRate);
    const roomLevel = ctx.createGain();
    roomLevel.gain.value = 1.4;
    roomIn.connect(roomLevel).connect(bus);

    return {
        ctx,
        bus,
        out,
        meter,
        echoIn,
        echoDelay,
        roomIn,
        strips: new Map(),
        playing: new Map(),
    };
}

function buildStrip(graph: Graph): Strip {
    const { ctx } = graph;
    const filter = (type: BiquadFilterType, frequency: number) => {
        const node = ctx.createBiquadFilter();
        node.type = type;
        node.frequency.value = frequency;
        return node;
    };
    const input = ctx.createGain();
    const low = filter('lowshelf', 180);
    const mid = filter('peaking', 1000);
    mid.Q.value = 0.8;
    const high = filter('highshelf', 4500);
    const drive = ctx.createWaveShaper();
    drive.oversample = '2x';
    const punch = ctx.createDynamicsCompressor();
    const curve = ctx.createGain();
    const volume = ctx.createGain();
    volume.gain.value = 0;
    const pan = ctx.createStereoPanner();
    const meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    const echo = ctx.createGain();
    const room = ctx.createGain();
    input
        .connect(low)
        .connect(mid)
        .connect(high)
        .connect(drive)
        .connect(punch)
        .connect(curve)
        .connect(volume)
        .connect(pan)
        .connect(graph.bus);
    pan.connect(meter);
    pan.connect(echo).connect(graph.echoIn);
    pan.connect(room).connect(graph.roomIn);
    return {
        input,
        low,
        mid,
        high,
        drive,
        punch,
        curve,
        curveUsed: false,
        volume,
        pan,
        meter,
        echo,
        room,
        driveAmount: 0,
        ends: [pan, echo, room],
    };
}

function driveCurve(amount: number): Float32Array<ArrayBuffer> {
    const curve = new Float32Array(1025);
    const push = 1 + amount * 18;
    for (let i = 0; i < curve.length; i++) {
        const x = i / 512 - 1;
        curve[i] = (Math.tanh(push * x) / Math.tanh(push)) * (1 - 0.55 * amount);
    }
    return curve;
}

const toGain = (volume: number) => (volume / 0.8) ** 2;

function applyTrack(graph: Graph, strip: Strip, track: Track, audible: boolean) {
    const now = graph.ctx.currentTime;
    const set = (param: AudioParam, value: number) =>
        // Myk overgang i nettleseren, ellers knepper det når eleven drar i en glider.
        now > 0 ? param.setTargetAtTime(value, now, 0.015) : (param.value = value);
    const { fx } = track;
    set(strip.volume.gain, audible ? toGain(track.volume) : 0);
    set(strip.pan.pan, track.pan);
    set(strip.low.gain, fx.low);
    set(strip.mid.gain, fx.mid);
    set(strip.high.gain, fx.high);
    set(strip.punch.threshold, -36 * fx.punch);
    set(strip.punch.ratio, 1 + 5 * fx.punch);
    set(strip.echo.gain, fx.echo * 0.7);
    set(strip.room.gain, fx.room ** 1.5 * 0.9);
    if (fx.drive !== strip.driveAmount) {
        strip.drive.curve = fx.drive > 0 ? driveCurve(fx.drive) : null;
        strip.driveAmount = fx.drive;
    }
}

function syncGraph(graph: Graph, project: Project) {
    const solo = project.tracks.some((track) => track.solo);
    const now = graph.ctx.currentTime;
    graph.bus.gain.setTargetAtTime(toGain(project.volume) * 0.62, now, 0.015);
    graph.echoDelay.delayTime.setTargetAtTime((0.75 * 60) / project.bpm, now, 0.05);
    const ids = new Set(project.tracks.map(({ id }) => id));
    graph.strips.forEach((strip, id) => {
        if (ids.has(id)) return;
        strip.ends.forEach((node) => node.disconnect());
        graph.strips.delete(id);
    });
    project.tracks.forEach((track) => {
        let strip = graph.strips.get(track.id);
        if (!strip) {
            strip = buildStrip(graph);
            graph.strips.set(track.id, strip);
        }
        applyTrack(graph, strip, track, !track.mute && (!solo || track.solo));
    });
}

/** Swing: hver andre sekstendedel kommer litt sent. */
function swung(beat: number, swing: number): number {
    if (swing === 0) return beat;
    const step = Math.round(beat * 4);
    return Math.abs(beat * 4 - step) < 0.05 && step % 2 !== 0 ? beat + swing * 0.12 : beat;
}

const audioMark = (clip: Clip) =>
    [clip.at, clip.len, clip.audio?.offset, clip.fadeIn, clip.fadeOut, clip.gain].join();

function startAudio(
    graph: Graph,
    strip: Strip,
    clip: Clip,
    from: number,
    to: number,
    at: number,
    spb: number
) {
    const sound = clip.audio && getSound(clip.audio.id);
    if (!clip.audio || !sound) return;
    const { ctx } = graph;
    const into = (from - clip.at) * spb;
    const total = clip.len * spb;
    const seconds = Math.min(to - from, clipEnd(clip) - from) * spb;
    const offset = clip.audio.offset + into;
    if (offset >= sound.buffer.duration || seconds <= 0.005) return;

    const source = ctx.createBufferSource();
    source.buffer = sound.buffer;
    const amp = ctx.createGain();
    const fadeIn = Math.max(0.004, clip.fadeIn);
    const fadeOut = Math.max(0.004, clip.fadeOut);
    const level = (t: number) =>
        clip.gain * Math.max(0, Math.min(1, t / fadeIn, (total - t) / fadeOut));
    const stops = [into, fadeIn, total - fadeOut, into + seconds]
        .filter((t) => t >= into && t <= into + seconds)
        .sort((a, b) => a - b);
    amp.gain.setValueAtTime(level(into), at);
    stops.slice(1).forEach((t) => amp.gain.linearRampToValueAtTime(level(t), at + t - into));
    source.connect(amp).connect(strip.input);
    source.start(at, offset, seconds);
    graph.playing.set(clip.id, { source, mark: audioMark(clip) });
    source.onended = () => {
        amp.disconnect();
        if (graph.playing.get(clip.id)?.source === source) graph.playing.delete(clip.id);
    };
}

interface Range {
    from: number;
    to: number;
    /** Lyder skal ikke vare lenger enn hit (slutten av en løkke). */
    limit: number;
    /** Første bit etter start eller hopp. */
    first: boolean;
    timeAt: (beat: number) => number;
}

/** Bestiller alt som skal høres mellom to steder i låta. */
function schedule(graph: Graph, project: Project, { from, to, limit, first, timeAt }: Range) {
    const spb = 60 / project.bpm;
    project.tracks.forEach((track) => {
        const strip = graph.strips.get(track.id);
        if (!strip) return;

        if (track.curve.length > 0 || strip.curveUsed) {
            const { gain } = strip.curve;
            if (first || !strip.curveUsed) {
                gain.cancelScheduledValues(timeAt(from));
                gain.setValueAtTime(curveAt(track.curve, from), timeAt(from));
            }
            track.curve
                .filter((point) => point.at > from && point.at < to)
                .forEach((point) => gain.linearRampToValueAtTime(point.v, timeAt(point.at)));
            gain.linearRampToValueAtTime(curveAt(track.curve, to), timeAt(to));
            strip.curveUsed = track.curve.length > 0;
        }

        track.clips.forEach((clip) => {
            const sameAudio = graph.playing.get(clip.id)?.mark === audioMark(clip);
            if (clip.at >= to - 1e-6 || clipEnd(clip) <= from + 1e-6) return;
            if (clip.audio) {
                const start = Math.max(clip.at, from);
                if (!sameAudio) {
                    startAudio(graph, strip, clip, start, limit, timeAt(start), spb);
                }
                return;
            }
            soundingNotes(clip).forEach((note) => {
                const beat = clip.at + note.at;
                if (beat < from - 1e-6 || beat >= to - 1e-6) return;
                const when = timeAt(swung(beat, project.swing));
                if (track.kind === 'drums') {
                    playDrum(strip.input, track.sound, note.pitch, note.vel, when);
                } else {
                    const len = Math.min(note.len, limit - beat);
                    playTone(
                        strip.input,
                        track.sound,
                        track.tone,
                        note.pitch,
                        note.vel,
                        when
                    )(when + Math.max(0.03, len * spb * 0.98));
                }
            });
        });
    });
}

/* --- Avspilling ------------------------------------------------------------------- */

const TICK_MS = 40;
const LOOK_AHEAD = 0.18;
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
    endless: boolean;
    onEnd: () => void;
}

let ctx: AudioContext | null = null;
let graph: Graph | null = null;
let segments: Segment[] = [];
let timer = 0;

export function getContext(): AudioContext {
    ctx ??= new AudioContext({ latencyHint: 'interactive' });
    return ctx;
}

function getGraph(): Graph {
    graph ??= buildGraph(getContext());
    return graph;
}

export async function wake(): Promise<void> {
    const context = getContext();
    if (context.state !== 'running') await context.resume();
}

export function sync(project: Project): void {
    syncGraph(getGraph(), project);
}

const segmentAt = (time: number) => {
    let found = segments[0];
    for (const segment of segments) if (segment.time <= time) found = segment;
    return found;
};

/** Hvor lang tid lyden bruker gjennom miksen og ut til høyttaleren. */
export const outputDelay = () =>
    MIX_DELAY + (getContext().outputLatency || getContext().baseLatency || 0);

/** Stedet i låta eleven hører nå, i slag. Mindre enn startstedet mens det telles inn. */
export function heardBeat(): number {
    const heard = getContext().currentTime - outputDelay();
    const segment = segmentAt(heard);
    return segment ? segment.beat + (heard - segment.time) / segment.spb : 0;
}

/** Når et opptak som starter her, begynner på lydklokka. */
export const startTime = () => segments[0]?.time ?? 0;

function click(beatTime: number, strong: boolean) {
    // Går utenom miksen, så metronomen aldri blir med i lydfila. Da må den vente like lenge.
    const when = beatTime + MIX_DELAY;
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
    const { getProject, from, countIn, metronome, endless, onEnd } = options;
    let spb = 60 / getProject().bpm;
    let next = from;
    let first = true;
    const begin = context.currentTime + 0.08 + (countIn ? 4 * spb : 0);
    let anchor: Segment = { time: begin, beat: from, spb };
    segments = [anchor];
    if (countIn) for (let i = 0; i < 4; i++) click(begin - (4 - i) * spb, i === 0);
    const beyondEnd = from >= projectEnd(getProject()) - 1e-6;

    const tick = () => {
        const project = getProject();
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
        // Et opptak som er flyttet eller slettet, skal slutte med en gang.
        g.playing.forEach(({ source, mark }, id) => {
            const clip = project.tracks.flatMap((t) => t.clips).find((c) => c.id === id);
            if (clip && audioMark(clip) === mark) return;
            source.stop();
            g.playing.delete(id);
        });

        for (let guard = 0; guard < 50; guard++) {
            const loop =
                !endless && project.loop.on && next < project.loop.to ? project.loop : null;
            const until = Math.min(
                anchor.beat + (horizon - anchor.time) / anchor.spb,
                loop ? loop.to : Infinity
            );
            if (until > next + 1e-6) {
                const limit = loop ? loop.to : Infinity;
                schedule(g, project, { from: next, to: until, limit, first, timeAt });
                if (metronome()) {
                    for (let b = Math.ceil(next - 1e-6); b < until - 1e-6; b++) {
                        click(timeAt(b), b % 4 === 0);
                    }
                }
                next = until;
                first = false;
            }
            if (!loop || next < loop.to - 1e-6) break;
            move(loop.from);
            next = loop.from;
            first = true;
            g.playing.forEach(({ source }) => source.stop(anchor.time));
            g.playing.clear();
        }

        const end = barCeil(projectEnd(project));
        if (!endless && !project.loop.on && !beyondEnd && heardBeat() >= end) onEnd();
    };
    tick();
    timer = window.setInterval(tick, TICK_MS);
}

/** Stopper avspillingen. Med `ring` får de siste tonene klinge ut. */
export function stopPlayback(project: Project | null, ring = false): void {
    window.clearInterval(timer);
    timer = 0;
    segments = [];
    if (!graph || ring) return;
    const old = graph;
    const now = getContext().currentTime;
    old.out.gain.setTargetAtTime(0, now, 0.008);
    old.playing.forEach(({ source }) => source.stop(now + 0.05));
    window.setTimeout(() => old.out.disconnect(), 60);
    // Ny miksepult, så ingenting som alt er bestilt kan høres etterpå.
    graph = buildGraph(getContext());
    if (project) syncGraph(graph, project);
}

/* --- Spille selv og smakebiter ------------------------------------------------------ */

/** Spiller en tone med en gang. Kall funksjonen du får tilbake når tasten slippes. */
export function noteOn(track: Track, pitch: number, vel = 0.8): () => void {
    void wake();
    const strip = getGraph().strips.get(track.id);
    if (!strip) return () => undefined;
    const now = getContext().currentTime + 0.003;
    if (track.kind === 'drums') {
        playDrum(strip.input, track.sound, pitch, vel, now);
        return () => undefined;
    }
    const release: Release = playTone(strip.input, track.sound, track.tone, pitch, vel, now);
    return () => release(getContext().currentTime);
}

let stopSample: (() => void) | null = null;

/** Spiller et klipp alene, uten at det ligger i låta. */
export function audition(track: Track, clip: Clip, bpm: number, onEnd: () => void): () => void {
    stopSample?.();
    void wake();
    const g = getGraph();
    const strip = buildStrip(g);
    applyTrack(g, strip, track, true);
    const spb = 60 / bpm;
    const begin = getContext().currentTime + 0.06;
    soundingNotes(clip).forEach((note) => {
        const when = begin + note.at * spb;
        if (track.kind === 'drums') playDrum(strip.input, track.sound, note.pitch, note.vel, when);
        else
            playTone(
                strip.input,
                track.sound,
                track.tone,
                note.pitch,
                note.vel,
                when
            )(when + note.len * spb * 0.98);
    });
    const stop = () => {
        if (stopSample !== stop) return;
        stopSample = null;
        window.clearTimeout(wait);
        strip.ends.forEach((node) => node.disconnect());
        onEnd();
    };
    const wait = window.setTimeout(stop, (clip.len * spb + 0.4) * 1000);
    stopSample = stop;
    return stop;
}

/* --- Målere ------------------------------------------------------------------------- */

const samples = new Float32Array(1024);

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
    await loadPiano();
    const spb = 60 / project.bpm;
    const from = onlyLoop ? project.loop.from : 0;
    const to = onlyLoop ? project.loop.to : barCeil(projectEnd(project));
    const seconds = (to - from) * spb + TAIL;
    const offline = new OfflineAudioContext(2, Math.ceil(seconds * FILE_RATE), FILE_RATE);
    const g = buildGraph(offline);
    g.bus.gain.value = toGain(project.volume) * 0.62;
    g.echoDelay.delayTime.value = 0.75 * spb;
    syncGraph(g, project);
    const timeAt = (beat: number) => (beat - from) * spb;
    const part = (start: number, end: number) =>
        schedule(g, project, { from: start, to: end, limit: to, first: start === from, timeAt });
    if (!('suspend' in offline)) {
        part(from, to);
        return (offline as OfflineAudioContext).startRendering();
    }
    // Bestiller noen slag om gangen. Alt på én gang gjør det mange ganger tregere.
    part(from, Math.min(to, from + FILE_PART));
    for (let start = from + FILE_PART; start < to - 1e-6; start += FILE_PART) {
        void offline.suspend(timeAt(start) - 0.05).then(() => {
            part(start, Math.min(to, start + FILE_PART));
            void offline.resume();
        });
    }
    return offline.startRendering();
}
