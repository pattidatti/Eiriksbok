import { useEffect, useRef, useState } from 'react';
import { padForKey, padForMidi, type PadId } from './kit';
import type { Stroke } from './practice';
import { getContext, toPerformanceMs, wake } from './sound';
import type { Source } from './storage';

/* Fire måter å slå på: taster, skjermen, el-trommer med kabel, og ekte trommer foran mikrofonen.
   Alle ender som det samme: hvilken tromme, hvor hardt, og når. */

export type InputStatus = 'av' | 'venter' | 'klar' | 'ingen' | 'nektet' | 'mangler';

export interface InputState {
    status: InputStatus;
    /** Navnet på el-trommene. */
    name?: string;
}

const isTyping = (target: EventTarget | null) =>
    target instanceof HTMLElement && target.closest('input, textarea, select') !== null;

interface KeysOptions {
    onStroke: (stroke: Stroke) => void;
    enabled?: boolean;
}

/** Tastaturet virker alltid, også når eleven har valgt noe annet. */
export function useDrumKeys({ onStroke, enabled = true }: KeysOptions) {
    const latest = useRef(onStroke);
    useEffect(() => {
        latest.current = onStroke;
    });
    useEffect(() => {
        if (!enabled) return;
        const down = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
            const struck = padForKey(e.code);
            if (!struck) return;
            // Mellomrom er stortromma her. Ellers ville den trykket på knappen som er i fokus.
            e.preventDefault();
            if (!e.repeat) latest.current({ struck, loud: 0.8, atMs: e.timeStamp });
        };
        const up = (e: KeyboardEvent) => {
            if (e.code === 'Space' && !isTyping(e.target)) e.preventDefault();
        };
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        return () => {
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
        };
    }, [enabled]);
}

/* --- El-trommer --------------------------------------------------------------------------- */

interface MidiOptions {
    onStroke: (stroke: Stroke) => void;
    map: Record<string, PadId>;
    onUnknown: (note: number) => void;
}

async function openMidi(
    options: () => MidiOptions,
    report: (state: InputState) => void
): Promise<() => void> {
    if (!('requestMIDIAccess' in navigator)) {
        report({ status: 'mangler' });
        return () => undefined;
    }
    let access: MIDIAccess;
    try {
        access = await navigator.requestMIDIAccess();
    } catch {
        report({ status: 'nektet' });
        return () => undefined;
    }
    const listen = ({ data, timeStamp }: MIDIMessageEvent) => {
        if (!data || (data[0] & 0xf0) !== 0x90 || data[2] === 0) return;
        const { onStroke, map, onUnknown } = options();
        const struck = padForMidi(data[1], map);
        if (!struck) return onUnknown(data[1]);
        onStroke({ struck, loud: Math.max(0.12, data[2] / 127), atMs: timeStamp });
    };
    const connect = () => {
        const inputs = [...access.inputs.values()].filter(({ state }) => state === 'connected');
        inputs.forEach((input) => (input.onmidimessage = listen));
        report(
            inputs.length
                ? {
                      status: 'klar',
                      name: inputs.map(({ name }) => name ?? 'El-trommer').join(', '),
                  }
                : { status: 'ingen' }
        );
    };
    access.onstatechange = connect;
    connect();
    return () => {
        access.onstatechange = null;
        access.inputs.forEach((input) => (input.onmidimessage = null));
    };
}

/* --- Mikrofonen ---------------------------------------------------------------------------- */

/* Et slag er et plutselig hopp i lydstyrken. Lytteren følger hvor høyt det er i rommet, og melder
   fra når det blir mye høyere på et øyeblikk. Lyden blir på maskinen og lagres ikke. */
const LISTENER = `
registerProcessor('trommelytter', class extends AudioWorkletProcessor {
    constructor() {
        super();
        this.room = 0; this.rest = 0; this.top = 0; this.blocks = 0; this.limit = 0.08;
        this.port.onmessage = ({ data }) => { this.limit = data; };
    }
    process([input]) {
        const data = input[0];
        if (!data) return true;
        let peak = 0;
        for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
        this.rest -= data.length / sampleRate;
        if (this.rest <= 0 && peak > this.limit && peak > this.room * 2.2) {
            const at = data.findIndex((v) => Math.abs(v) > peak * 0.5);
            this.port.postMessage({ hit: currentTime + at / sampleRate, loud: Math.min(1, peak) });
            this.rest = 0.055;
        }
        this.room += (peak - this.room) * (peak > this.room ? 0.3 : 0.05);
        this.top = Math.max(this.top, peak);
        if (++this.blocks % 16 === 0) { this.port.postMessage({ level: this.top }); this.top = 0; }
        return true;
    }
});`;

let listenerReady: Promise<void> | null = null;

function loadListener(ctx: AudioContext): Promise<void> {
    listenerReady ??= (async () => {
        const url = URL.createObjectURL(new Blob([LISTENER], { type: 'text/javascript' }));
        try {
            await ctx.audioWorklet.addModule(url);
        } catch (error) {
            listenerReady = null;
            throw error;
        } finally {
            URL.revokeObjectURL(url);
        }
    })();
    return listenerReady;
}

let level = 0;
/** Hvor høyt det er foran mikrofonen akkurat nå, 0 til 1. */
export const microphoneLevel = () => level;

/** Hvor høyt et slag må være for å telle. Høy følsomhet gir lav grense. */
export const limitFor = (sensitivity: number) => 0.4 * 0.02 ** sensitivity;

interface Microphone {
    setLimit: (limit: number) => void;
    close: () => void;
}

async function openMicrophone(onStroke: (stroke: Stroke) => void): Promise<Microphone> {
    const ctx = getContext();
    await wake();
    const stream = await navigator.mediaDevices.getUserMedia({
        // Telefonfiltrene i nettleseren tror trommer er støy, og fjerner dem.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const free = () => stream.getTracks().forEach((track) => track.stop());
    try {
        await loadListener(ctx);
    } catch (error) {
        free();
        throw error;
    }
    const settings: MediaTrackSettings & { latency?: number } =
        stream.getAudioTracks()[0]?.getSettings() ?? {};
    const lateMs = (settings.latency ?? 0.01) * 1000;
    const source = ctx.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(ctx, 'trommelytter', { numberOfOutputs: 1 });
    const silent = ctx.createGain();
    silent.gain.value = 0;
    node.port.onmessage = ({
        data,
    }: MessageEvent<{ hit?: number; loud?: number; level?: number }>) => {
        if (data.level !== undefined) level = data.level;
        if (data.hit === undefined) return;
        onStroke({ struck: null, loud: data.loud ?? 1, atMs: toPerformanceMs(data.hit) - lateMs });
    };
    source.connect(node).connect(silent).connect(ctx.destination);
    return {
        setLimit: (limit) => node.port.postMessage(limit),
        close: () => {
            free();
            level = 0;
            node.port.onmessage = null;
            source.disconnect();
            node.disconnect();
            silent.disconnect();
        },
    };
}

/* --- Samlet for siden ------------------------------------------------------------------------- */

interface DeviceOptions extends MidiOptions {
    source: Source;
    sensitivity: number;
}

/** Holder el-trommer eller mikrofon åpen så lenge siden vises. */
export function useDrumDevice(options: DeviceOptions) {
    const { source, sensitivity } = options;
    const [state, setState] = useState<InputState>({ status: 'av' });
    const latest = useRef(options);
    const microphone = useRef<Microphone | null>(null);
    useEffect(() => {
        latest.current = options;
    });

    useEffect(() => {
        if (source !== 'midi' && source !== 'mik') return;
        let active = true;
        let close: (() => void) | null = null;
        const report = (next: InputState) => {
            if (active) setState(next);
        };
        const open = async () => {
            report({ status: 'venter' });
            if (source === 'midi') return openMidi(() => latest.current, report);
            if (!navigator.mediaDevices?.getUserMedia) {
                report({ status: 'mangler' });
                return () => undefined;
            }
            try {
                const mic = await openMicrophone((stroke) => latest.current.onStroke(stroke));
                mic.setLimit(limitFor(latest.current.sensitivity));
                microphone.current = mic;
                report({ status: 'klar' });
                return mic.close;
            } catch (error) {
                const missing = error instanceof DOMException && error.name === 'NotFoundError';
                report({ status: missing ? 'ingen' : 'nektet' });
                return () => undefined;
            }
        };
        void open().then((done) => {
            if (active) close = done;
            else done();
        });
        return () => {
            active = false;
            close?.();
            microphone.current = null;
            setState({ status: 'av' });
        };
    }, [source]);

    useEffect(() => microphone.current?.setLimit(limitFor(sensitivity)), [sensitivity]);

    return state;
}
