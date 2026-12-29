import { describe, expect, it } from 'vitest';
import { BANDS, bandNotes, type BandStyle } from './band';
import { countWord, groove, meter, repeat, stepsPerBar } from './groove';
import { advice, Judge, looksLikeDelay, type RoundNote } from './judge';
import { kitLayout, slotAt } from './kitLayout';
import { padForKey, padForMidi, PADS, KIT } from './kit';
import { LESSONS, starsAt, starSpeeds } from './lessons';
import { beamsOf, layoutBar } from './notation';

const notes = (list: [number, RoundNote['pad']][], kind: RoundNote['kind'] = 'normal') =>
    list.map(([at, pad]): RoundNote => ({ at, pad, kind, state: 'wait' }));

describe('øvelsene', () => {
    it('har egne navn og id-er', () => {
        expect(new Set(LESSONS.map(({ id }) => id)).size).toBe(LESSONS.length);
        expect(new Set(LESSONS.map(({ name }) => name)).size).toBe(LESSONS.length);
    });
    it('spiller med et band som har samme takt', () => {
        LESSONS.forEach(({ id, band, groove: { beats } }) =>
            expect(BANDS[band].beats, id).toBe(beats)
        );
    });
    it('har aldri mer enn to hender på en gang', () => {
        LESSONS.forEach(({ id, groove: { notes: all } }) => {
            const hands = new Map<number, number>();
            all.filter(({ pad, kind }) => pad !== 'kick' && kind !== 'pedal').forEach(({ step }) =>
                hands.set(step, (hands.get(step) ?? 0) + 1)
            );
            expect(Math.max(0, ...hands.values()), id).toBeLessThanOrEqual(2);
        });
    });
    it('gir stjerner etter fart', () => {
        const lesson = LESSONS[0];
        const [slow, middle, full] = starSpeeds(lesson);
        expect(slow).toBeLessThan(middle);
        expect([0, slow, middle, full].map((bpm) => starsAt(lesson, bpm))).toEqual([0, 1, 2, 3]);
    });
    it('har akkorder og toner som ligger inni takten', () => {
        Object.entries(BANDS).forEach(([id, style]: [string, BandStyle]) => {
            bandNotes(id as keyof typeof BANDS, 1).forEach(({ at }) =>
                expect(at, id).toBeLessThan(style.beats)
            );
        });
    });
});

describe('bandet', () => {
    it('spiller liten ters i moll og stor ters i dur', () => {
        const bass = bandNotes('jazz', 2).filter(({ instrument }) => instrument === 'kontrabass');
        expect(bass[1].pitch - bass[0].pitch).toBe(3);
        expect(bass[5].pitch - bass[4].pitch).toBe(4);
    });
    it('lander på én lang akkord når låta slutter', () => {
        const last = bandNotes('rock', 4, true).filter(({ at }) => at >= 12);
        expect(new Set(last.map(({ at }) => at))).toEqual(new Set([12]));
    });
});

describe('rytmer', () => {
    it('gjentas i hele takter', () => {
        const beat = groove(meter(4, 2), { k: 'x---x---' });
        expect(repeat(beat, 4).bars).toBe(4);
        expect(repeat(beat, 4).notes.map(({ step }) => step)).toEqual([
            0, 4, 8, 12, 16, 20, 24, 28,
        ]);
    });
    it('sier fra om linjer som ikke er like lange', () => {
        expect(() => groove(meter(4, 2), { k: 'x---x---', s: 'x--' })).toThrow();
    });
    it('teller som en trommeslager', () => {
        const time = meter(4, 4);
        expect([0, 1, 2, 3, 4].map((step) => countWord(time, step))).toEqual([
            '1',
            'e',
            'og',
            'a',
            '2',
        ]);
    });
});

describe('retting av slag', () => {
    const beat = () =>
        notes([
            [0, 'kick'],
            [1, 'snare'],
            [2, 'kick'],
            [3, 'snare'],
        ]);
    it('gir full pott for slag midt på', () => {
        const judge = new Judge(beat(), 600);
        judge.notes.forEach(({ at, pad }) => judge.hit(pad, at));
        expect(judge.summary()).toMatchObject({ score: 100, passed: true, longest: 4, extra: 0 });
    });
    it('skiller tidlig og sent', () => {
        const judge = new Judge(beat(), 600);
        expect(judge.hit('kick', -80 / 600)).toMatchObject({ word: 'good' });
        expect(judge.hit('snare', 1 + 80 / 600)?.offMs).toBeCloseTo(80);
    });
    it('trekker for slag på feil tromme, og teller bom', () => {
        const judge = new Judge(beat(), 600);
        expect(judge.hit('snare', 0)?.word).toBe('extra');
        judge.sweep(5);
        const summary = judge.summary();
        expect(summary).toMatchObject({ hit: 0, passed: false, missed: { kick: 2, snare: 2 } });
        expect(advice(summary, 'tast')).toContain('ingen slag');
    });
    it('teller ikke et slag som spretter to ganger', () => {
        const judge = new Judge(beat(), 600);
        judge.hit('kick', 0);
        expect(judge.hit('kick', 30 / 600)).toBeNull();
        expect(judge.summary().extra).toBe(0);
    });
    it('lar ett slag foran mikrofonen dekke alt som skal treffes samtidig', () => {
        const judge = new Judge(
            notes([
                [0, 'hat'],
                [0, 'kick'],
                [1, 'hat'],
                [1, 'snare'],
            ]),
            600,
            true
        );
        judge.hit(null, 0);
        judge.hit(null, 1);
        expect(judge.summary().score).toBe(100);
    });
    it('godtar to slag i en flam', () => {
        const judge = new Judge(
            notes(
                [
                    [0, 'snare'],
                    [2, 'snare'],
                ],
                'flam'
            ),
            600
        );
        expect(judge.hit('snare', 0)?.word).toBe('perfect');
        expect(judge.hit('snare', 60 / 600)).toBeNull();
    });
    it('lar maskinen spille trommer uten at det teller', () => {
        const all = beat();
        all.filter(({ pad }) => pad === 'kick').forEach((note) => (note.auto = true));
        const judge = new Judge(all, 600);
        expect(judge.hit('kick', 0)).toBeNull();
        judge.hit('snare', 1);
        judge.hit('snare', 3);
        expect(judge.summary()).toMatchObject({ score: 100, total: 2 });
    });
    it('hører om spøkelsesslagene er for harde, men bare på el-trommer', () => {
        const all = notes(Array.from({ length: 16 }, (_, i) => [i, 'snare']));
        all.forEach((note, i) => (note.kind = i % 2 ? 'ghost' : 'accent'));
        const judge = new Judge(all, 600);
        all.forEach(({ at }) => judge.hit('snare', at, 0.9));
        expect(advice(judge.summary(), 'midi')).toContain('for harde');
        expect(advice(judge.summary(), 'tast')).not.toContain('for harde');
    });
    it('kjenner igjen treg lyd', () => {
        const many = notes(Array.from({ length: 16 }, (_, i) => [i, 'snare']));
        const judge = new Judge(many, 600);
        many.forEach(({ at }) => judge.hit('snare', at + 70 / 600));
        expect(looksLikeDelay(judge.summary())).toBe(true);
    });
    it('gir ikke stjerner til den som bare hamrer løs', () => {
        for (const { id, groove: g, bpm } of LESSONS) {
            const list = repeat(g, 4).notes.map(({ step, pad, kind }): RoundNote => ({
                at: step / g.perBeat,
                pad,
                kind,
                state: 'wait',
            }));
            const judge = new Judge(list, 60000 / bpm);
            const end = (repeat(g, 4).bars * stepsPerBar(g)) / g.perBeat;
            // Alle trommene samtidig, åtte ganger i sekundet, uten å bry seg om takten.
            for (let ms = 13; ms < (end * 60000) / bpm; ms += 127) {
                PADS.forEach((pad) => judge.hit(pad, (ms * bpm) / 60000));
            }
            expect(judge.summary().passed, id).toBe(false);
        }
    });
});

describe('tastene', () => {
    it('har ingen tast på to trommer', () => {
        const keys = PADS.flatMap((id) => KIT[id].keys);
        expect(new Set(keys).size).toBe(keys.length);
        expect(padForKey('Space')).toEqual({ pad: 'kick' });
        expect(padForKey('KeyE')).toEqual({ pad: 'hat', open: true });
        expect(padForKey('KeyQ')).toBeNull();
    });
    it('kjenner el-trommer, og lar egne valg gå foran', () => {
        expect(padForMidi(38)).toEqual({ pad: 'snare' });
        expect(padForMidi(38, { 38: 'floor' })).toEqual({ pad: 'floor' });
        expect(padForMidi(99)).toBeNull();
    });
});

describe('trommenotene', () => {
    const rows = (perBeat: number, line: string) =>
        layoutBar(groove(meter(4, perBeat), { s: line }), 0);
    it('skriver fjerdedeler og pauser', () => {
        const [one, two] = rows(2, 'x---x---');
        expect(one.chords).toMatchObject([{ step: 0, beams: 0, dotted: false }]);
        expect(two).toMatchObject({ chords: [], rest: { beams: 0 } });
    });
    it('binder en åttedel og to sekstendeler', () => {
        const [group] = rows(4, 'x-xx------------');
        expect(group.chords.map(({ beams }) => beams)).toEqual([1, 2, 2]);
        expect(beamsOf(group.chords)).toEqual([
            { level: 1, from: 0, to: 3 },
            { level: 2, from: 2, to: 3 },
        ]);
    });
    it('gir en punktert åttedel og en kort bjelke bakover', () => {
        const [group] = rows(4, 'x--x------------');
        expect(group.chords[0]).toMatchObject({ beams: 1, dotted: true });
        expect(beamsOf(group.chords)[1]).toEqual({ level: 2, from: 3, to: 3, side: -1 });
    });
    it('setter tretall over trioler, men ikke over rene fjerdedeler', () => {
        const [first, second] = rows(3, 'xxxx--------');
        expect(first.tuplet).toBe(3);
        expect(second.tuplet).toBeNull();
    });
    it('klarer alle øvelsene', () => {
        LESSONS.forEach(({ id, groove: g }) => {
            for (let bar = 0; bar < g.bars; bar++) {
                const count = layoutBar(g, bar).flatMap(({ chords }) =>
                    chords.flatMap((chord) => chord.notes)
                ).length;
                const size = stepsPerBar(g);
                expect(count, id).toBe(
                    g.notes.filter(({ step }) => Math.floor(step / size) === bar).length
                );
            }
        });
    });
});

describe('scenen', () => {
    it('gir hver tromme sin egen stripe, og alle får plass', () => {
        for (const [width, height] of [
            [1366, 580],
            [780, 300],
            [390, 720],
        ]) {
            const { slots } = kitLayout([...PADS], width, height, true);
            expect(slots).toHaveLength(PADS.length);
            slots.forEach(({ x, y, r, left, right }, i) => {
                expect(left).toBeGreaterThanOrEqual(i ? slots[i - 1].right - 0.01 : 0);
                expect(right).toBeLessThanOrEqual(width);
                expect(x - r).toBeGreaterThanOrEqual(left);
                expect(y).toBeLessThan(height);
            });
        }
    });
    it('viser bare trommene i øvelsen på telefon', () => {
        const { slots, top } = kitLayout(['snare', 'kick'], 390, 720, true);
        expect(slots.map(({ pad }) => pad)).toEqual(['snare', 'kick']);
        expect(slotAt({ slots, top }, slots[1].x, slots[1].y)?.pad).toBe('kick');
        expect(slotAt({ slots, top }, slots[1].x, 20)).toBeNull();
    });
});
