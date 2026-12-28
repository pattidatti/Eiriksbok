import { stepToMidi, type Key } from '../../latverksted/theory';
import { newId, type Note } from '../model';

/* Språket byggeklossene er skrevet i. En takt er 16 tegn, og takter skilles med /.
   Er det færre takter i klossen enn i akkordrekka, begynner den på nytt.

   Trommer: x er et slag, X er hardt, o er svakt.
   Toner:   tallet er et trinn i skalaen, strek holder tonen, punktum er stille. */

const BAR = 4;
const SIXTEENTH = 0.25;

const note = (at: number, len: number, pitch: number, vel: number, pulse?: number): Note => ({
    id: newId(),
    at,
    len,
    pitch,
    vel: Math.min(1, Math.max(0.1, vel)),
    ...(pulse !== undefined && { pulse }),
});

/** Fast «tilfeldighet», så en kloss alltid låter likt. */
const chance = (n: number) => {
    const x = Math.sin(n * 91.7 + 4.1) * 43758.5453;
    return x - Math.floor(x);
};

const bars = (text: string) => text.split('/').map((bar) => bar.trim());

interface Hit {
    at: number;
    len: number;
    sign: string;
}
/** Tegnene i en takt, og hvor lenge hver tone varer. */
function hitsIn(bar: string): Hit[] {
    return [...bar].flatMap((sign, i) => {
        if (sign === '.' || sign === '-') return [];
        const held = /^-*/.exec(bar.slice(i + 1))![0].length;
        return [{ at: i * SIXTEENTH, len: (1 + held) * SIXTEENTH, sign }];
    });
}

const FORCE: Record<string, number> = { x: 0.82, o: 0.42, X: 1 };
const DRUM_NAMES: Record<string, number> = {
    bd: 0,
    sd: 1,
    kl: 2,
    kant: 3,
    hh: 4,
    oh: 5,
    tl: 6,
    cr: 7,
    td: 8,
    ri: 9,
    sh: 10,
    tb: 11,
    cl: 12,
    cd: 13,
    bj: 14,
    kn: 15,
};

/** «bd:x...x... sd:....x...» blir til toner over fire takter. Et fyll tar over på slutten. */
export function drumNotes(text: string, fill = ''): { notes: Note[]; src: number } {
    const rows = (source: string) =>
        source
            .split(' ')
            .filter(Boolean)
            .map((row) => {
                const [name, pattern] = row.split(':');
                return { drum: DRUM_NAMES[name], pattern };
            });
    const src = 4 * BAR;
    const steps = src / SIXTEENTH;
    const fills = rows(fill);
    const from = fills.length > 0 ? steps - fills[0].pattern.length : steps;
    const read = (list: ReturnType<typeof rows>, start: number, end: number) =>
        list.flatMap(({ drum, pattern }) => {
            const line = pattern.replaceAll('/', '');
            return Array.from({ length: end - start }, (_, i) => {
                const step = start + i;
                const sign = line[(list === fills ? i : step) % line.length];
                const force = FORCE[sign];
                if (!force) return [];
                // Små ulikheter i styrke, så det ikke høres ut som en maskin.
                const vel = force * (1 - 0.12 * chance(step * 3 + drum * 17));
                return [note(step * SIXTEENTH, SIXTEENTH, drum, vel)];
            }).flat();
        });
    const beat = rows(text);
    // Basstromma går videre under et fyll som ikke har sin egen.
    const own = new Set(fills.map(({ drum }) => drum));
    const under = beat.filter(({ drum }) => drum === 0 && !own.has(0));
    return {
        src,
        notes: [
            ...read(beat, 0, from),
            ...(from < steps
                ? [
                      ...read(under, from, steps),
                      ...read(fills, 0, steps - from).map((n) => ({
                          ...n,
                          at: n.at + from * SIXTEENTH,
                      })),
                  ]
                : []),
        ],
    };
}

/** Grunntonen dypt nede, mellom E og D#. */
function bassRoot(key: Key, chord: number): number {
    const root = stepToMidi(key, chord) % 12;
    return root + (root < 4 ? 36 : 24);
}

const PULSES = '012345678';

/** Bass: 1 er grunntonen, 2-7 trinnene over, 8 og 9 oktaven over, 0 kvinten under.
    Etter # kommer farten på pulsen for hver tone, til lyder som wobler. */
export function bassNotes(key: Key, chords: number[], text: string) {
    const lines = bars(text);
    return {
        src: chords.length * BAR,
        notes: chords.flatMap((chord, i) => {
            const [line, pulses = ''] = lines[i % lines.length].split('#');
            const root = bassRoot(key, chord);
            return hitsIn(line).map(({ at, len, sign }) => {
                const step = sign === '0' ? -3 : Number(sign) - 1;
                const up = stepToMidi(key, chord + step) - stepToMidi(key, chord);
                const pulse = PULSES.indexOf(pulses[at / SIXTEENTH] ?? '');
                const vel = at % 1 === 0 ? 0.92 : at % 0.5 === 0 ? 0.82 : 0.74;
                return note(
                    i * BAR + at,
                    len * 0.96,
                    root + up < 24 ? root + up + 12 : root + up,
                    vel,
                    pulse === -1 ? undefined : pulse
                );
            });
        }),
    };
}

/** Hvilke trinn over grunntonen akkorden består av. */
const CHORDS: Record<string, number[]> = {
    tri: [0, 2, 4],
    '7': [0, 2, 4, 6],
    '9': [2, 4, 6, 8],
    add9: [0, 1, 2, 4],
    sus: [0, 3, 4],
    makt: [0, 4, 7],
    apen: [0, 4, 9],
};

/** Akkorder: x er alle tonene, o er svakt, og tallene er én og én tone nedenfra.
    `low` er den laveste tonen akkorden får bruke. Da ligger alle akkordene i samme leie. */
export function chordNotes(key: Key, chords: number[], text: string, kind: string, low: number) {
    const lines = bars(text);
    const steps = CHORDS[kind];
    return {
        src: chords.length * BAR,
        notes: chords.flatMap((chord, i) => {
            const fold = (pitch: number) => low + ((((pitch - low) % 12) + 12) % 12);
            const stacked = kind === 'makt' || kind === 'apen';
            const root = fold(stepToMidi(key, chord));
            const tones = steps
                .map((step) => {
                    const pitch = stepToMidi(key, chord + step);
                    return stacked ? root + pitch - stepToMidi(key, chord) : fold(pitch);
                })
                .sort((a, b) => a - b);
            const ladder = [...tones, ...tones.map((p) => p + 12)];
            return hitsIn(lines[i % lines.length]).flatMap(({ at, len, sign }) => {
                const accent = at % 1 === 0 ? 0.06 : 0;
                if (sign === 'x' || sign === 'X' || sign === 'o') {
                    const vel = { x: 0.66, X: 0.82, o: 0.44 }[sign] + accent;
                    return tones.map((p) => note(i * BAR + at, len * 0.95, p, vel));
                }
                const pitch = ladder[Number(sign) - 1];
                return pitch === undefined
                    ? []
                    : [note(i * BAR + at, len * 0.98, pitch, 0.6 + accent)];
            });
        }),
    };
}

/** Fem toner som alltid passer sammen. */
const FIVE = { major: [0, 1, 2, 4, 5], minor: [0, 2, 3, 4, 6] };

/** Melodi: tallene er trinn i femtoneskalaen, 1 til 9, og a-c er enda høyere. En lang tone på
    et tungt slag glir til nærmeste tone i akkorden, så melodien passer til alle rekkene.
    Med ! først er tallene trinn over grunntonen i akkorden i stedet. */
export function tuneNotes(key: Key, chords: number[], text: string, low: number) {
    const byChord = text.startsWith('!');
    const lines = bars(text.replace('!', ''));
    const five = key.minor ? FIVE.minor : FIVE.major;
    const base = low + ((((key.tonic - low) % 12) + 12) % 12) - key.tonic;
    return {
        src: chords.length * BAR,
        notes: chords.flatMap((chord, i) =>
            hitsIn(lines[i % lines.length]).map(({ at, len, sign }) => {
                const n = /[a-c]/.test(sign) ? sign.charCodeAt(0) - 87 : Number(sign);
                let step = byChord
                    ? ((chord + 3) % 7) - 3 + n - 1
                    : five[(n - 1) % 5] + 7 * Math.floor((n - 1) / 5);
                if (!byChord && at % 1 === 0 && len >= 0.75) {
                    const inChord = (s: number) => [0, 2, 4].includes((((s - chord) % 7) + 7) % 7);
                    step += [0, -1, 1].find((by) => inChord(step + by)) ?? 0;
                }
                const vel = at % 1 === 0 ? 0.88 : at % 0.5 === 0 ? 0.8 : 0.72;
                return note(i * BAR + at, len * 0.94, base + stepToMidi(key, step), vel);
            })
        ),
    };
}
