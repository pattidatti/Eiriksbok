import { stepToMidi, type Key } from '../latverksted/theory';
import { RATES, type Param } from './devices';
import { dice } from './groove';
import { chordsOf, PROGRESSIONS } from './loops';
import { clamp, HIGH_PITCH, LOW_PITCH, newId, scaleOf, type Note } from './model';
import { DRUMS } from './sounds';

/* Verktøyene som endrer eller lager toner. Alle regner ut nye toner fra de gamle, så eleven kan
   skru fram og tilbake og høre forskjellen uten å ødelegge noe. */

export interface Work {
    /** Tonene verktøyet skal endre. */
    notes: Note[];
    /** Alle tonene i klippet. */
    all: Note[];
    src: number;
    key: Key;
    drums: boolean;
    progression: string;
    values: Record<string, number>;
    seed: number;
}
export interface NoteTool {
    id: string;
    name: string;
    text: string;
    group: 'Endre' | 'Lag';
    on: 'toner' | 'trommer' | 'alle';
    params: Param[];
    /** Har en terning som gir et nytt forslag. */
    dice?: boolean;
    run: (work: Work) => Note[];
}

const percent = (v: number) => `${Math.round(v * 100)} %`;
const part = (id: string, name: string, rest: number): Param => ({
    id,
    name,
    min: 0,
    max: 1,
    rest,
    show: percent,
});
const count = (id: string, name: string, min: number, max: number, rest: number): Param => ({
    id,
    name,
    min,
    max,
    rest,
    show: (v) => String(Math.round(v)),
});
const pick = (id: string, name: string, choices: string[], rest = 0): Param => ({
    id,
    name,
    min: 0,
    max: choices.length - 1,
    rest,
    choices,
    show: (v) => choices[Math.round(v)] ?? '',
});

/** Toner som begynner samtidig, fra mørk til lys. */
export function chordsIn(notes: Note[]): Note[][] {
    const out: Note[][] = [];
    [...notes]
        .sort((a, b) => a.at - b.at || a.pitch - b.pitch)
        .forEach((note) => {
            const last = out[out.length - 1];
            if (last && note.at - last[0].at < 0.04) last.push(note);
            else out.push([note]);
        });
    return out.map((g) => g.sort((a, b) => a.pitch - b.pitch));
}

/** Trinnet i skalaen en tone ligger på, talt fra grunntonen. Toner utenfor får det nærmeste under. */
function stepOf(key: Key, pitch: number): number {
    const scale = scaleOf(key);
    const octave = Math.floor((pitch - key.tonic) / 12);
    const inside = pitch - key.tonic - 12 * octave;
    let step = 0;
    scale.forEach((semi, i) => semi <= inside && (step = i));
    return octave * 7 + step;
}
const inside = (pitch: number) => clamp(pitch, LOW_PITCH, HIGH_PITCH);

/** Slagene fordelt så jevnt som mulig på stegene. Slik er mange rytmer fra hele verden bygget. */
export function spread(hits: number, steps: number, turn: number): number[] {
    const out: number[] = [];
    for (let i = 0; i < steps; i++) {
        const at = (((i - turn) % steps) + steps) % steps;
        if ((at * hits) % steps < hits) out.push(i);
    }
    return out;
}

const middleOf = (notes: Note[], fallback: number) => {
    if (notes.length === 0) return fallback;
    const sorted = notes.map((n) => n.pitch).sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
};

export const NOTE_TOOLS: NoteTool[] = [
    {
        id: 'slag',
        name: 'Gitarslag',
        text: 'Tonene i akkorden kommer rett etter hverandre, som når du drar over strengene',
        group: 'Endre',
        on: 'toner',
        params: [part('tid', 'Tid', 0.35), pick('vei', 'Vei', ['Opp', 'Ned', 'Annenhver'])],
        run: ({ notes, values }) =>
            chordsIn(notes).flatMap((chord, c) => {
                const down = values.vei === 1 || (values.vei === 2 && c % 2 === 1);
                const row = down ? [...chord].reverse() : chord;
                return row.map((n, i) => {
                    const by = i * values.tid * 0.16;
                    return { ...n, at: n.at + by, len: Math.max(0.1, n.len - by) };
                });
            }),
    },
    {
        id: 'arp',
        name: 'Arpeggio',
        text: 'Spiller tonene i akkorden én og én',
        group: 'Endre',
        on: 'toner',
        params: [
            pick('fart', 'Fart', ['1/8', '1/8 triol', '1/16', '1/32'], 2),
            pick('vei', 'Vei', ['Opp', 'Ned', 'Opp og ned', 'Tilfeldig']),
            part('lengde', 'Lengde', 0.8),
        ],
        dice: true,
        run: ({ notes, values, seed }) =>
            chordsIn(notes).flatMap((chord) => {
                const size = RATES[3 + Math.round(values.fart)];
                const long = Math.max(...chord.map((n) => n.len));
                const n = chord.length;
                const order = (i: number) => {
                    if (values.vei === 1) return n - 1 - (i % n);
                    if (values.vei === 2) {
                        const round = Math.max(1, 2 * n - 2);
                        return i % round < n ? i % round : round - (i % round);
                    }
                    if (values.vei === 3) return Math.floor(dice(i, chord[0].at, seed) * n);
                    return i % n;
                };
                return Array.from({ length: Math.max(1, Math.round(long / size)) }, (_, i) => ({
                    ...chord[order(i)],
                    id: newId(),
                    at: chord[0].at + i * size,
                    len: size * Math.max(0.1, values.lengde),
                    vel: clamp(chord[0].vel * (i % 4 === 0 ? 1 : 0.84), 0.05, 1),
                }));
            }),
    },
    {
        id: 'hakk',
        name: 'Hakk opp',
        text: 'Deler lange toner i korte biter',
        group: 'Endre',
        on: 'toner',
        params: [count('deler', 'Biter', 2, 16, 4), part('lengde', 'Lengde', 0.7)],
        run: ({ notes, values }) =>
            notes.flatMap((n) => {
                const parts = Math.round(values.deler);
                const len = n.len / parts;
                return Array.from({ length: parts }, (_, i) => ({
                    ...n,
                    id: i === 0 ? n.id : newId(),
                    at: n.at + i * len,
                    len: len * Math.max(0.1, values.lengde),
                    vel: i === 0 ? n.vel : n.vel * 0.85,
                }));
            }),
    },
    {
        id: 'bind',
        name: 'Bind',
        text: 'Hver tone varer til den neste begynner',
        group: 'Endre',
        on: 'toner',
        params: [part('lengde', 'Lengde', 1)],
        run: ({ notes, src, values }) => {
            const chords = chordsIn(notes);
            return chords.flatMap((chord, i) => {
                const next = chords[i + 1]?.[0].at ?? src;
                return chord.map((n) => ({
                    ...n,
                    len: Math.max(0.1, (next - n.at) * Math.max(0.1, values.lengde)),
                }));
            });
        },
    },
    {
        id: 'speil',
        name: 'Snu opp ned',
        text: 'Det som gikk opp, går ned. Tonene passer fortsatt i tonearten',
        group: 'Endre',
        on: 'toner',
        params: [],
        run: ({ notes, key }) => {
            const steps = notes.map((n) => stepOf(key, n.pitch));
            const both = Math.max(...steps) + Math.min(...steps);
            return notes.map((n, i) => ({
                ...n,
                pitch: inside(stepToMidi(key, both - steps[i])),
            }));
        },
    },
    {
        id: 'pynt',
        name: 'Pynt',
        text: 'Små ekstratoner rett før tonen, eller en trille',
        group: 'Endre',
        on: 'toner',
        params: [pick('type', 'Type', ['Forslag', 'Trille']), part('mengde', 'Hvor ofte', 0.5)],
        dice: true,
        run: ({ notes, key, values, seed }) =>
            notes.flatMap((n) => {
                if (dice(n.at, n.pitch, seed) >= values.mengde) return [n];
                const near = inside(
                    stepToMidi(key, stepOf(key, n.pitch) + (values.type === 1 ? 1 : -1))
                );
                if (values.type === 0) {
                    const len = Math.min(0.125, n.len / 3);
                    return [
                        { ...n, id: newId(), pitch: near, len, vel: n.vel * 0.7 },
                        { ...n, at: n.at + len, len: n.len - len },
                    ];
                }
                const times = Math.max(2, Math.min(8, Math.round(n.len / 0.125)));
                return Array.from({ length: times }, (_, i) => ({
                    ...n,
                    id: i === 0 ? n.id : newId(),
                    pitch: i % 2 === 0 ? n.pitch : near,
                    at: n.at + i * 0.125,
                    len: i === times - 1 ? Math.max(0.12, n.len - i * 0.125) : 0.12,
                    vel: n.vel * (i === 0 ? 1 : 0.8),
                }));
            }),
    },
    {
        id: 'levende',
        name: 'Levende',
        text: 'Små feil i tid og styrke, som når et menneske spiller',
        group: 'Endre',
        on: 'alle',
        params: [part('tid', 'Tid', 0.3), part('styrke', 'Styrke', 0.4)],
        dice: true,
        run: ({ notes, src, values, seed }) =>
            notes.map((n) => {
                const by = (dice(n.at, n.pitch, seed) - 0.5) * values.tid * 0.2;
                const loud = 1 + (dice(n.at, n.pitch, seed + 1) - 0.6) * values.styrke;
                return {
                    ...n,
                    at: clamp(n.at + by, 0, src - 0.05),
                    vel: clamp(n.vel * loud, 0.1, 1),
                };
            }),
    },
    {
        id: 'form',
        name: 'Styrke',
        text: 'Lar tonene vokse, dø ut eller gå i bølger',
        group: 'Endre',
        on: 'alle',
        params: [
            pick('form', 'Form', ['Vokser', 'Dør ut', 'Bue', 'Bølger']),
            part('mengde', 'Mengde', 0.7),
        ],
        run: ({ notes, src, values }) => {
            const from = Math.min(...notes.map((n) => n.at));
            const wide = Math.max(1, Math.max(...notes.map((n) => n.at)) - from);
            const high = Math.max(...notes.map((n) => n.vel));
            return notes.map((n) => {
                const x = (n.at - from) / wide;
                const shape = [
                    x,
                    1 - x,
                    Math.sin(Math.PI * x),
                    0.5 + 0.5 * Math.cos((2 * Math.PI * n.at) / Math.min(4, src)),
                ][Math.round(values.form)];
                const goal = high * (0.2 + 0.8 * shape);
                return { ...n, vel: clamp(n.vel + (goal - n.vel) * values.mengde, 0.05, 1) };
            });
        },
    },
    {
        id: 'rytme',
        name: 'Rytme',
        text: 'Fordeler slagene så jevnt som mulig. Tre på åtte er en rytme du kjenner fra pop',
        group: 'Lag',
        on: 'trommer',
        params: [
            pick('tromme', 'Tromme', DRUMS, 4),
            count('slag', 'Slag', 1, 16, 3),
            count('steg', 'Steg', 3, 16, 8),
            count('drei', 'Drei', 0, 15, 0),
        ],
        run: ({ all, src, values }) => {
            const [drum, steps] = [Math.round(values.tromme), Math.round(values.steg)];
            const hits = spread(
                Math.min(steps, Math.round(values.slag)),
                steps,
                Math.round(values.drei)
            );
            const fresh: Note[] = [];
            for (let i = 0; i < src * 4 - 1e-6; i++) {
                if (!hits.includes(i % steps)) continue;
                const first = i % steps === hits[0];
                fresh.push({
                    id: newId(),
                    at: i / 4,
                    len: 0.25,
                    pitch: drum,
                    vel: first ? 0.9 : 0.72,
                });
            }
            return [...all.filter((n) => n.pitch !== drum), ...fresh];
        },
    },
    {
        id: 'komp',
        name: 'Rytme',
        text: 'Beholder akkordene, men spiller dem i en ny rytme',
        group: 'Lag',
        on: 'toner',
        params: [
            count('slag', 'Slag', 1, 16, 3),
            count('steg', 'Steg', 3, 16, 8),
            count('drei', 'Drei', 0, 15, 0),
            part('lengde', 'Lengde', 0.6),
        ],
        run: ({ all, src, values }) => {
            const steps = Math.round(values.steg);
            const hits = spread(
                Math.min(steps, Math.round(values.slag)),
                steps,
                Math.round(values.drei)
            );
            const chords = chordsIn(all);
            const starts: number[] = [];
            for (let i = 0; i < src * 4 - 1e-6; i++)
                if (hits.includes(i % steps)) starts.push(i / 4);
            return starts.flatMap((at, i) => {
                // Akkorden som gjelder her: den siste som har begynt.
                const chord = chords.filter((c) => c[0].at <= at + 0.05).at(-1) ?? chords[0] ?? [];
                const room = (starts[i + 1] ?? src) - at;
                return chord.map((n) => ({
                    ...n,
                    id: newId(),
                    at,
                    len: Math.max(0.1, room * Math.max(0.1, values.lengde)),
                }));
            });
        },
    },
    {
        id: 'melodi',
        name: 'Melodi',
        text: 'Lager en melodi som følger akkordene i låta. Bytter ut tonene i klippet',
        group: 'Lag',
        on: 'toner',
        params: [part('tett', 'Mange toner', 0.45), part('hopp', 'Store hopp', 0.3)],
        dice: true,
        run: ({ all, src, key, progression, values, seed }) => {
            const chords = chordsOf(progression, key);
            const home = stepOf(key, middleOf(all, 72));
            // Én takt rytme og bevegelse som kommer igjen. Det er det som gjør at en melodi sitter.
            const motif = (which: number) => {
                const slots = Array.from({ length: 8 }, (_, i) => i / 2);
                const need = [0, 0.5, 0.2, 0.6, 0.15, 0.55, 0.3, 0.7];
                const score = slots.map((at, i) => dice(at, which, seed) * (1.1 - need[i]));
                // Minst tre toner, ellers blir det ingen melodi.
                const third = [...score.slice(1)].sort((x, y) => y - x)[1];
                const enough = Math.min(third, 0.78 - values.tett);
                const kept = slots.filter((_, i) => i === 0 || score[i] >= enough);
                let step = 0;
                return kept.map((at, i) => {
                    if (i > 0) {
                        const wide = 1 + Math.round(dice(at, which + 3, seed) * values.hopp * 4);
                        step += dice(at, which + 7, seed) > 0.5 ? wide : -wide;
                    }
                    step = clamp(step, -4, 5);
                    return { at, step };
                });
            };
            const [a, b] = [motif(1), motif(2)];
            const bars = Math.max(1, Math.ceil(src / 4));
            const out: Note[] = [];
            for (let bar = 0; bar < bars; bar++) {
                const chord = chords[bar % chords.length];
                const line = bar % 4 === 2 ? b : a;
                const root = home + ((((chord - home) % 7) + 7) % 7);
                const low = root - home > 3 ? root - 7 : root;
                line.forEach(({ at, step }, i) => {
                    const strong = at % 2 === 0;
                    // På de tunge slagene skal tonen høre til akkorden.
                    const tone = strong
                        ? low + [0, 2, 4, 7][((Math.round(step / 2) % 4) + 4) % 4]
                        : low + step;
                    const last = bar % 4 === 3 && i === line.length - 1;
                    const start = bar * 4 + at;
                    const until = line[i + 1]?.at ?? 4;
                    if (start >= src) return;
                    out.push({
                        id: newId(),
                        at: start,
                        len: Math.max(0.2, Math.min(until - at, src - start) * 0.92),
                        pitch: inside(stepToMidi(key, last ? low + 2 : tone)),
                        vel: strong ? 0.85 : 0.7,
                    });
                });
            }
            return out;
        },
    },
    {
        id: 'akkorder',
        name: 'Akkorder',
        text: 'Legger inn en akkordrekke. Bytter ut tonene i klippet',
        group: 'Lag',
        on: 'toner',
        params: [
            pick(
                'rekke',
                'Rekke',
                PROGRESSIONS.map((p) => p.name)
            ),
            pick('type', 'Type', ['Vanlig', 'Fyldig', 'Åpen', 'Kraft']),
            count('leie', 'Leie', -1, 1, 0),
        ],
        run: ({ src, key, values }) => {
            const chords = chordsOf(PROGRESSIONS[Math.round(values.rekke)].id, key);
            const shape = [
                [0, 2, 4],
                [0, 2, 4, 6],
                [0, 4, 9],
                [0, 4, 7],
            ][Math.round(values.type)];
            const out: Note[] = [];
            for (let bar = 0; bar * 4 < src; bar++) {
                const chord = chords[bar % chords.length];
                shape.forEach((add) => {
                    let pitch = stepToMidi(key, chord + add);
                    // Samles rundt midten av pianoet, så akkordene glir i stedet for å hoppe.
                    const top = add >= 7 ? 79 : 67;
                    while (pitch > top) pitch -= 12;
                    out.push({
                        id: newId(),
                        at: bar * 4,
                        len: Math.min(4, src - bar * 4) - 0.05,
                        pitch: inside(pitch + 12 * Math.round(values.leie)),
                        vel: 0.75,
                    });
                });
            }
            return out;
        },
    },
];

export const toolsFor = (drums: boolean) =>
    NOTE_TOOLS.filter((t) => t.on === 'alle' || t.on === (drums ? 'trommer' : 'toner'));

/** Hele klippet etter at verktøyet er brukt. Uten valgte toner gjelder det alle. */
export function applyTool(tool: NoteTool, work: Omit<Work, 'notes'>, picked: string[]): Note[] {
    const mine = work.all.filter((n) => picked.includes(n.id));
    const some = tool.group === 'Endre' && mine.length > 0;
    const notes = some ? mine : work.all;
    if (tool.group === 'Endre' && notes.length === 0) return work.all;
    const made = tool.run({ ...work, notes }).filter((n) => n.at < work.src - 0.01);
    return some ? [...work.all.filter((n) => !picked.includes(n.id)), ...made] : made;
}
