import type { Hand, Kind } from './groove';
import { KIT, type PadId } from './kit';
import type { Source } from './storage';

/* Sammenligner slagene eleven slår med slagene i rytmen. Alt er regnet i slag og millisekunder,
   uten lyd og skjerm, så det kan testes alene. */

export type NoteState = 'wait' | 'perfect' | 'good' | 'miss';

export interface RoundNote {
    /** Når slaget kommer, i slag fra starten av runden. */
    at: number;
    pad: PadId;
    kind: Kind;
    hand?: Hand;
    state: NoteState;
    /** Maskinen spiller dette slaget for eleven. */
    auto?: boolean;
}

export interface Verdict {
    word: 'perfect' | 'good' | 'extra';
    /** Minus er for tidlig, pluss er for sent. */
    offMs: number;
    pad: PadId | null;
}

export interface Summary {
    score: number;
    passed: boolean;
    hit: number;
    perfect: number;
    total: number;
    extra: number;
    longest: number;
    /** Hvor langt unna slaget eleven traff, i millisekunder, per tromme. */
    offs: Partial<Record<PadId, number[]>>;
    missed: Partial<Record<PadId, number>>;
    medianMs: number;
    /** Hvor mye slagene spriker rundt midten. Lavt tall er jevnt spill. */
    spreadMs: number;
    /** Hvor harde spøkelsesslagene var mot de vanlige. 1 er like harde. Null uten nok slag. */
    ghostPower: number | null;
}

export const PERFECT_MS = 50;
export const GOOD_MS = 110;
export const PASS_SCORE = 70;

const EXTRA_COST = 25;
const GOOD_POINTS = 75;
/** Ett slag kan komme fram to ganger fra en pute som spretter. */
const BOUNCE_MS = 45;
const FLAM_MS = 90;

export function median(values: number[]): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = sorted.length >> 1;
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export class Judge {
    readonly notes: RoundNote[];
    streak = 0;
    longest = 0;
    private extra = 0;
    private offs: Partial<Record<PadId, number[]>> = {};
    private last = new Map<PadId | null, number>();
    private louds = { ghost: [] as number[], other: [] as number[] };
    private flamAt = -Infinity;
    private windowMs: number;
    private msPerBeat: number;
    /** Mikrofonen hører når eleven slår, men ikke på hva. Da teller alle trommer likt. */
    private anyPad: boolean;

    constructor(notes: RoundNote[], msPerBeat: number, anyPad = false) {
        this.notes = notes;
        this.msPerBeat = msPerBeat;
        this.anyPad = anyPad;
        this.windowMs = Math.min(GOOD_MS, this.shortestGap() * msPerBeat * 0.5);
    }

    private shortestGap(): number {
        const last = new Map<PadId | 'all', number>();
        let shortest = Infinity;
        this.notes.forEach(({ at, pad, auto }) => {
            if (auto) return;
            const lane = this.anyPad ? 'all' : pad;
            const gap = at - (last.get(lane) ?? -Infinity);
            if (gap > 0.001) shortest = Math.min(shortest, gap);
            last.set(lane, at);
        });
        return shortest;
    }

    /** Eleven slo. Null betyr at slaget ikke skal telle. */
    hit(pad: PadId | null, beat: number, loud = 1): Verdict | null {
        const now = beat * this.msPerBeat;
        const since = now - (this.last.get(pad) ?? -Infinity);
        if (since < BOUNCE_MS) return null;

        const mine = this.notes.filter((note) => !note.auto && (this.anyPad || note.pad === pad));
        const free = mine.filter(({ state }) => state === 'wait');
        let best: RoundNote | null = null;
        let off = Infinity;
        for (const note of free) {
            const diff = now - note.at * this.msPerBeat;
            if (Math.abs(diff) < Math.abs(off)) [best, off] = [note, diff];
        }
        if (!best || Math.abs(off) > this.windowMs) {
            // Det andre slaget i en flam hører til det første.
            if (now - this.flamAt < FLAM_MS) return null;
            // Maskinen spiller denne tromma nå, så eleven kan slå fritt på den.
            if (mine.length === 0 && this.notes.some((note) => note.pad === pad)) return null;
            // Mellom to runder og før første slag er det lov å slå.
            const [first] = this.notes;
            if (!first || beat < first.at - 1) return null;
            this.last.set(pad, now);
            this.extra += 1;
            this.streak = 0;
            return { word: 'extra', offMs: 0, pad };
        }
        this.last.set(pad, now);
        if (best.kind === 'flam') this.flamAt = now;
        const word = Math.abs(off) <= PERFECT_MS ? 'perfect' : 'good';
        const together = this.anyPad ? free.filter(({ at }) => at === best.at) : [best];
        together.forEach((note) => (note.state = word));
        (this.offs[best.pad] ??= []).push(off);
        if (best.pad === 'snare') {
            this.louds[best.kind === 'ghost' ? 'ghost' : 'other'].push(loud);
        }
        this.streak += 1;
        this.longest = Math.max(this.longest, this.streak);
        return { word, offMs: off, pad: best.pad };
    }

    /** Slagene som er forbi uten at eleven slo, er bom. */
    sweep(beat: number): RoundNote[] {
        const limit = beat - this.windowMs / this.msPerBeat;
        const late = this.notes.filter(
            ({ at, state, auto }) => !auto && state === 'wait' && at < limit
        );
        late.forEach((note) => (note.state = 'miss'));
        if (late.length) this.streak = 0;
        return late;
    }

    summary(): Summary {
        const mine = this.notes.filter(({ auto }) => !auto);
        const count = (state: NoteState) => mine.filter((note) => note.state === state).length;
        const [perfect, good] = [count('perfect'), count('good')];
        const total = mine.length;
        const points = perfect * 100 + good * GOOD_POINTS - this.extra * EXTRA_COST;
        const score = total ? Math.max(0, Math.round(points / total)) : 0;
        const missed: Summary['missed'] = {};
        mine.forEach(({ pad, state }) => {
            if (state === 'miss' || state === 'wait') missed[pad] = (missed[pad] ?? 0) + 1;
        });
        const all = Object.values(this.offs).flat();
        const medianMs = median(all);
        return {
            score,
            passed: total > 0 && score >= PASS_SCORE,
            hit: perfect + good,
            perfect,
            total,
            extra: this.extra,
            longest: this.longest,
            offs: this.offs,
            missed,
            medianMs,
            spreadMs: median(all.map((off) => Math.abs(off - medianMs))),
            ghostPower:
                this.louds.ghost.length >= 4 && this.louds.other.length >= 4
                    ? median(this.louds.ghost) / median(this.louds.other)
                    : null,
        };
    }
}

/** Alt er like mye for sent eller tidlig: da er det lyden som er treg, ikke eleven. */
export const looksLikeDelay = ({ hit, medianMs, spreadMs }: Summary) =>
    hit >= 8 && Math.abs(medianMs) > 40 && spreadMs < 22;

/** Ett råd etter runden: det som hjelper mest neste gang. */
export function advice(summary: Summary, source: Source): string {
    const anyPad = source === 'mik';
    const { hit, total, extra, missed, offs, medianMs, spreadMs, score, ghostPower } = summary;
    if (hit === 0)
        return 'Vi hørte ingen slag som traff. Hør rytmen først, og slå når skivene lander på tromma.';
    if (hit < total * 0.5) {
        return 'Det gikk litt fort. Senk farten, eller ta «Steg for steg» til hendene husker rekkefølgen.';
    }
    if (extra > total * 0.15) {
        return `Du hadde ${extra} slag for mye. Slå bare når en skive lander.`;
    }
    const lost = Object.entries(missed).sort((a, b) => b[1] - a[1])[0] as
        [PadId, number] | undefined;
    if (lost && lost[1] >= 3 && !anyPad) {
        return `Du mistet mest på ${KIT[lost[0]].the}. La maskinen spille resten, og øv på bare den.`;
    }
    const uneven = anyPad
        ? undefined
        : (Object.entries(offs) as [PadId, number[]][]).find(
              ([, list]) => list.length >= 4 && Math.abs(median(list)) > 35
          );
    if (uneven && Math.abs(medianMs) < 30) {
        const [pad, list] = uneven;
        const name = KIT[pad].the;
        return `${name[0].toUpperCase()}${name.slice(1)} kommer litt for ${median(list) < 0 ? 'tidlig' : 'sent'}. Resten sitter.`;
    }
    if (Math.abs(medianMs) > 30) {
        return medianMs < 0
            ? 'Du ligger litt foran bandet. Pust ut, og vent på slaget.'
            : 'Du ligger litt bak bandet. Tenk på slaget før det kommer.';
    }
    // Bare el-trommer vet hvor hardt eleven slår.
    if (source === 'midi' && (ghostPower ?? 0) > 0.6) {
        return 'Rytmen sitter! Men spøkelsesslagene dine er for harde. Løft stikka bare noen centimeter.';
    }
    if (score >= 95) return 'Helt midt i takten. Bandet kan stole på deg.';
    if (spreadMs > 28)
        return 'Du treffer, men ikke like jevnt hver gang. Tell høyt mens du spiller.';
    return 'Jevnt og fint. Øk farten når du er klar.';
}

/** Ordet eleven ser i det samme slaget lander. */
export function hitWord({ word, offMs }: Verdict): string {
    if (word === 'perfect') return 'Midt på!';
    if (word === 'extra') return 'Ikke nå';
    return offMs < 0 ? 'Litt tidlig' : 'Litt sent';
}
