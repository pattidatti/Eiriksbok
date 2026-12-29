import { countWord, padsIn, repeat, stepsPerBar, type Groove } from './groove';
import { showHit } from './hits';
import { hitWord, Judge, type RoundNote, type Summary } from './judge';
import { KIT, type PadId, type Struck } from './kit';
import { starSpeeds, starsAt, type Lesson } from './lessons';
import {
    applause,
    heardNow,
    prepare,
    startRound,
    strike,
    strikeNote,
    wake,
    type Round,
} from './sound';

/* Én øvelse mens eleven holder på med den. Ligger utenfor React, fordi alt som har med tid å
   gjøre må skje på lydklokka og ikke når skjermen har tid. */

export type Phase = 'idle' | 'demo' | 'steps' | 'play' | 'done';

export interface PracticeState {
    phase: Phase;
    loading: boolean;
    /** Lydene lot seg ikke hente. */
    failed: boolean;
    bpm: number;
    /** Nedtellingen: 1, 2, 3, 4. */
    count: number | null;
    /** Riktige slag på rad. */
    streak: number;
    /** Delen av låta som spilles nå. */
    part: string | null;
    summary: Summary | null;
    /** «Steg for steg» er gjennomført. */
    stepsDone: boolean;
    /** Trommene maskinen spiller for eleven. */
    helped: PadId[];
}

export interface PracticeSettings {
    click: boolean;
    band: boolean;
    delayMs: number;
    /** Mikrofonen hører ikke hvilken tromme eleven slår på. */
    anyPad: boolean;
    /** Eleven hører sine egne slag fra maskinen. */
    ownSound: boolean;
    /** Taster og skjerm kjenner ikke forskjell på harde, svake og åpne slag. Da velger rytmen. */
    shape: boolean;
}

export interface Stroke {
    struck: Struck | null;
    loud: number;
    /** Tidspunktet på nettleserens klokke. */
    atMs: number;
}

/** Ordet som flyter opp fra tromma etter et slag. Scenen tegner det. */
export interface Flash {
    pad: PadId | null;
    text: string;
    good: boolean;
    atMs: number;
    /** Vises stort midt på scenen: «25 på rad!» */
    big?: boolean;
}

/** Rekker som feires. */
const MILESTONES = [10, 25, 50, 100, 200, 300];

/** Runden er ferdig. `helped` er sant når maskinen spilte noe av den. */
type RoundDone = (summary: Summary, bpm: number, helped: boolean) => void;

/** Så nær et slag må eleven være for at lyden skal formes etter det. */
const MEANT_MS = 150;
const FLASH_KEEP_MS = 1200;
const ROUND_BARS = 8;
const STEP_BARS = 2;
/** Så langt foran første slag vi står når ingenting spiller. */
const REST_BEAT = -0.35;

export class Practice {
    readonly lesson: Lesson;
    readonly pads: PadId[];
    notes: RoundNote[] = [];
    flashes: Flash[] = [];

    private state: PracticeState;
    private settings: PracticeSettings;
    private watchers = new Set<() => void>();
    private round: Round | null = null;
    private judge: Judge | null = null;
    private frame = 0;
    private shown = 0;
    private stepBeat = 0;
    private session = 0;
    private onDone: RoundDone | null = null;

    constructor(lesson: Lesson, best: number, settings: PracticeSettings) {
        this.lesson = lesson;
        this.pads = padsIn(lesson.groove);
        this.settings = settings;
        const speeds = starSpeeds(lesson);
        this.state = {
            phase: 'idle',
            loading: false,
            failed: false,
            bpm: speeds[Math.min(2, starsAt(lesson, best))],
            count: null,
            streak: 0,
            part: null,
            summary: null,
            stepsDone: false,
            helped: [],
        };
        this.notes = this.build(this.rhythm(STEP_BARS));
    }

    /* --- Til React ---------------------------------------------------------------------- */

    subscribe = (watcher: () => void) => {
        this.watchers.add(watcher);
        return () => void this.watchers.delete(watcher);
    };
    getState = () => this.state;

    private set(change: Partial<PracticeState>) {
        this.state = { ...this.state, ...change };
        this.watchers.forEach((watcher) => watcher());
    }

    configure(settings: PracticeSettings) {
        this.settings = settings;
    }

    whenDone(onDone: RoundDone) {
        this.onDone = onDone;
    }

    get running() {
        return ['demo', 'steps', 'play'].includes(this.state.phase);
    }

    /* --- Klokka --------------------------------------------------------------------------- */

    /** Hvor i rytmen eleven er nå, i slag. Minus er nedtellingen. */
    beat(atMs?: number): number {
        if (this.state.phase === 'steps') return this.stepBeat;
        if (!this.round) return REST_BEAT;
        return (heardNow(atMs) - this.round.startTime) / this.round.secPerBeat;
    }

    /** Hvor langt runden er kommet, fra 0 til 1. */
    progress(): number {
        const { phase } = this.state;
        if (phase === 'steps') {
            return Math.max(0, this.stepBeat) / (this.lesson.groove.beats * STEP_BARS);
        }
        if (!this.round) return 0;
        return Math.min(1, Math.max(0, this.beat() / this.round.beats));
    }

    private rhythm(bars: number): Groove {
        return this.lesson.concert ? this.lesson.groove : repeat(this.lesson.groove, bars);
    }

    get bars(): number {
        const bars = this.state.phase === 'demo' ? 4 : (this.lesson.bars ?? ROUND_BARS);
        return this.rhythm(bars).bars;
    }

    private build(rhythm: Groove): RoundNote[] {
        return rhythm.notes.map(({ step, pad, kind, hand }) => ({
            at: step / rhythm.perBeat,
            pad,
            kind,
            hand,
            state: 'wait',
            auto: this.state.helped.includes(pad),
        }));
    }

    /** Teller for hver rute: «1 e og a». */
    countAt(step: number): string {
        const { groove } = this.lesson;
        const size = stepsPerBar(groove);
        return countWord(groove, ((step % size) + size) % size);
    }

    /* --- Valgene eleven gjør ---------------------------------------------------------------- */

    setBpm(bpm: number) {
        this.set({ bpm: Math.min(240, Math.max(30, Math.round(bpm))) });
    }

    toggleHelp(pad: PadId) {
        const { helped } = this.state;
        const next = helped.includes(pad) ? helped.filter((p) => p !== pad) : [...helped, pad];
        // Eleven må ha minst én tromme selv.
        if (next.length >= this.pads.length) return;
        this.set({ helped: next });
        this.notes = this.build(this.rhythm(STEP_BARS));
    }

    async start(phase: 'demo' | 'play') {
        this.halt();
        const session = (this.session += 1);
        this.set({ loading: true, failed: false, summary: null, stepsDone: false });
        await wake();
        const ready = await prepare(this.lesson.band);
        if (session !== this.session) return;
        if (!ready) {
            this.set({ loading: false, failed: true, phase: 'idle' });
            return;
        }
        this.set({ loading: false, phase, streak: 0, part: null, count: null });
        const rhythm = this.rhythm(this.bars);
        this.notes = this.build(rhythm);
        this.flashes = [];
        this.shown = 0;
        const msPerBeat = 60000 / this.state.bpm;
        this.judge =
            phase === 'play' ? new Judge(this.notes, msPerBeat, this.settings.anyPad) : null;
        this.round = startRound({
            time: rhythm,
            bpm: this.state.bpm,
            bars: rhythm.bars,
            notes: this.notes,
            band: this.lesson.band,
            getSettings: () => this.settings,
            demo: phase === 'demo',
            ending: this.lesson.concert,
        });
        this.look();
    }

    /** Alt står stille og venter til eleven har slått riktig. */
    async startSteps() {
        this.halt();
        const session = (this.session += 1);
        this.set({ loading: true, failed: false, summary: null, stepsDone: false });
        await wake();
        const ready = await prepare();
        if (session !== this.session) return;
        if (!ready) {
            this.set({ loading: false, failed: true, phase: 'idle' });
            return;
        }
        this.notes = this.build(repeat(this.lesson.groove, STEP_BARS));
        this.flashes = [];
        this.stepBeat = REST_BEAT;
        this.set({ loading: false, phase: 'steps', streak: 0, count: null, part: null });
        this.look();
    }

    stop() {
        this.session += 1;
        this.halt();
        this.notes = this.build(this.rhythm(STEP_BARS));
        this.set({ phase: 'idle', loading: false, summary: null, count: null, part: null });
    }

    private halt() {
        cancelAnimationFrame(this.frame);
        this.round?.stop();
        this.round = null;
        this.judge = null;
    }

    /* --- Mens det spilles --------------------------------------------------------------------- */

    private look = () => {
        cancelAnimationFrame(this.frame);
        if (this.state.phase === 'steps') this.lookSteps();
        else this.lookRound();
        if (this.running) this.frame = requestAnimationFrame(this.look);
    };

    private lookRound() {
        const { round, judge } = this;
        if (!round) return;
        const beat = this.beat();
        const { groove } = this.lesson;

        // Slagene maskinen spiller, lyser opp idet eleven hører dem.
        while (this.shown < this.notes.length && this.notes[this.shown].at <= beat) {
            const note = this.notes[this.shown];
            if (note.auto || !judge) {
                note.state = 'perfect';
                showHit({ pad: note.pad, loud: note.kind === 'ghost' ? 0.4 : 1 });
            }
            this.shown += 1;
        }
        if (judge) {
            judge.sweep(beat - this.settings.delayMs / 1000 / round.secPerBeat);
            if (judge.streak !== this.state.streak) this.set({ streak: judge.streak });
        }
        const count = beat < 0 ? Math.max(1, Math.floor(beat + round.countIn) + 1) : null;
        if (count !== this.state.count) this.set({ count });
        const bar = Math.floor(Math.max(0, beat) / groove.beats);
        const part = groove.parts?.[Math.min(bar, groove.bars - 1)] ?? null;
        if (part !== this.state.part) this.set({ part });

        if (beat < round.beats + 0.4) return;
        const { bpm, helped } = this.state;
        const summary = judge?.summary() ?? null;
        this.halt();
        this.set({ phase: summary ? 'done' : 'idle', summary, part: null });
        if (summary?.passed && this.lesson.concert) applause();
        if (summary) this.onDone?.(summary, bpm, helped.length > 0);
        else this.notes = this.build(this.rhythm(STEP_BARS));
    }

    private waiting(): RoundNote[] {
        const next = this.notes.find(({ state, auto }) => state === 'wait' && !auto);
        return next
            ? this.notes.filter(
                  ({ at, state, auto }) => at === next.at && state === 'wait' && !auto
              )
            : [];
    }

    private lookSteps() {
        const [next] = this.waiting();
        const target = next?.at ?? this.lesson.groove.beats * STEP_BARS;
        this.stepBeat += (target - this.stepBeat) * 0.22;
        if (next || Math.abs(target - this.stepBeat) > 0.05) return;
        this.halt();
        this.set({ phase: 'idle', stepsDone: true });
        this.notes = this.build(this.rhythm(STEP_BARS));
    }

    /** Slaget eleven mener ved å slå på denne tromma nå. */
    private meant(struck: Struck, atMs: number): RoundNote | undefined {
        if (struck.open || !this.running) return undefined;
        if (this.state.phase === 'steps') {
            return this.waiting().find(({ pad }) => pad === struck.pad);
        }
        const beat = this.beat(atMs);
        const near = (MEANT_MS / 60000) * this.state.bpm;
        return this.notes
            .filter(({ pad, state, auto }) => pad === struck.pad && state === 'wait' && !auto)
            .find(({ at }) => Math.abs(at - beat) < near);
    }

    /** Eleven slo, uansett om det var med tast, finger, stikke eller el-trommer. */
    stroke({ struck, loud, atMs }: Stroke) {
        if (struck) {
            const note = this.settings.shape ? this.meant(struck, atMs) : undefined;
            if (this.settings.ownSound) {
                void wake().then(() => (note ? strikeNote(note) : strike(struck, loud)));
            }
            showHit({ pad: struck.pad, loud });
        }
        if (this.state.phase === 'steps') this.strokeStep(struck, atMs);
        if (this.state.phase !== 'play' || !this.judge || !this.round) return;
        const beat = this.beat(atMs) - this.settings.delayMs / 1000 / this.round.secPerBeat;
        const verdict = this.judge.hit(struck?.pad ?? null, beat, loud);
        if (!verdict) return;
        if (!struck && verdict.pad) showHit({ pad: verdict.pad, loud });
        this.flash(verdict.pad, hitWord(verdict), verdict.word === 'perfect', atMs);
        const { streak } = this.judge;
        if (streak !== this.state.streak && MILESTONES.includes(streak)) {
            this.flash(null, `${streak} på rad!`, true, atMs, true);
        }
        this.set({ streak });
    }

    private strokeStep(struck: Struck | null, atMs: number) {
        const waiting = this.waiting();
        const hits = this.settings.anyPad
            ? waiting
            : waiting.filter(({ pad }) => pad === struck?.pad);
        if (hits.length === 0) {
            const wanted = waiting.map(({ pad }) => KIT[pad].the).join(' og ');
            if (wanted) this.flash(struck?.pad ?? null, `Slå på ${wanted}`, false, atMs);
            return;
        }
        hits.forEach((note) => (note.state = 'perfect'));
        const [{ at }] = hits;
        this.notes
            .filter((note) => note.auto && note.at <= at && note.state === 'wait')
            .forEach((note) => {
                note.state = 'perfect';
                if (note.at === at) strikeNote(note);
            });
        this.flash(hits[0].pad, waiting.length > hits.length ? 'Og én til' : 'Riktig!', true, atMs);
    }

    private flash(pad: PadId | null, text: string, good: boolean, atMs: number, big = false) {
        const fresh = this.flashes.filter((old) => atMs - old.atMs < FLASH_KEEP_MS);
        this.flashes = [...fresh, { pad, text, good, atMs, big }];
    }
}
