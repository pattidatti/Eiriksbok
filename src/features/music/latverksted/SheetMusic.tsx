import { useEffect, useRef } from 'react';
import {
    Barline,
    Beam,
    Dot,
    Formatter,
    Renderer,
    Stave,
    StaveNote,
    StaveTie,
    Voice,
} from 'vexflow';
import { BAR_STEPS, BARS, type Part } from './song';
import { chordName, stepToMidi, type Key } from './theory';

interface SheetMusicProps {
    part: Part;
    songKey: Key;
}

const WIDTH = 1180;
const HEIGHT = 190;
const FIRST_EXTRA = 90;

/** Notelengder i åttedeler, lengste først. */
const LENGTHS: [number, string, boolean][] = [
    [8, 'w', false],
    [6, 'h', true],
    [4, 'h', false],
    [3, 'q', true],
    [2, 'q', false],
    [1, '8', false],
];

interface Piece {
    length: number;
    row: number | null;
    /** Fortsetter tonen foran, og bindes sammen med den. */
    tied: boolean;
}

/** Deler opp i lengder som finnes. En pause deles også på slagene, så den er lett å telle. */
function split(at: number, length: number, row: number | null): Piece[] {
    const pieces: Piece[] = [];
    let start = at;
    let left = length;
    while (left > 0) {
        const room = row === null && start % 2 === 1 ? 1 : left;
        const fits = LENGTHS.find(([l, , dotted]) => l <= room && !(row === null && dotted))![0];
        pieces.push({ length: fits, row, tied: row !== null && pieces.length > 0 });
        start += fits;
        left -= fits;
    }
    return pieces;
}

function barPieces(part: Part, bar: number): Piece[] {
    const from = bar * BAR_STEPS;
    const pieces: Piece[] = [];
    let at = 0;
    part.melody
        .filter((note) => Math.floor(note.at / BAR_STEPS) === bar)
        .forEach((note) => {
            const start = note.at - from;
            if (start > at) pieces.push(...split(at, start - at, null));
            pieces.push(...split(start, note.length, note.row));
            at = start + note.length;
        });
    if (at < BAR_STEPS) pieces.push(...split(at, BAR_STEPS - at, null));
    return pieces;
}

const LETTERS: Record<string, string> = { H: 'b', Bb: 'bb' };

function pitch(key: Key, row: number): string {
    const letter = LETTERS[key.notes[row % 7]] ?? key.notes[row % 7].toLowerCase();
    return `${letter}/${Math.floor(stepToMidi(key, row) / 12) - 1}`;
}

function draw(target: HTMLDivElement, part: Part, key: Key) {
    target.innerHTML = '';
    const renderer = new Renderer(target, Renderer.Backends.SVG);
    renderer.resize(WIDTH, HEIGHT);
    const context = renderer.getContext();
    const barWidth = (WIDTH - 20 - FIRST_EXTRA) / BARS;

    for (let bar = 0; bar < BARS; bar++) {
        const x = 10 + bar * barWidth + (bar ? FIRST_EXTRA : 0);
        const stave = new Stave(x, 40, barWidth + (bar ? 0 : FIRST_EXTRA));
        if (bar === 0) {
            stave.addClef('treble').addKeySignature(key.signature).addTimeSignature('4/4');
        }
        if (bar === BARS - 1) stave.setEndBarType(Barline.type.END);
        stave.setContext(context).draw();

        const pieces = barPieces(part, bar);
        const notes = pieces.map(({ length, row }) => {
            const [, duration, dotted] = LENGTHS.find(([l]) => l === length)!;
            const note = new StaveNote({
                keys: [row === null ? 'b/4' : pitch(key, row)],
                duration: row === null ? `${duration}r` : duration,
                dots: dotted ? 1 : 0,
                autoStem: true,
            });
            if (dotted) Dot.buildAndAttach([note], { all: true });
            return note;
        });
        const voice = new Voice({ numBeats: 4, beatValue: 4 }).addTickables(notes);
        const beams = Beam.generateBeams(notes, { maintainStemDirections: false });
        new Formatter().joinVoices([voice]).formatToStave([voice], stave);
        voice.draw(context, stave);
        beams.forEach((beam) => beam.setContext(context).draw());
        pieces.forEach(({ tied }, i) => {
            if (!tied) return;
            new StaveTie({ firstNote: notes[i - 1], lastNote: notes[i] })
                .setContext(context)
                .draw();
        });

        const chord = part.chords[bar];
        const left = bar === 0 ? stave.getNoteStartX() : x + 14;
        context.setFont('Schibsted Grotesk Variable, sans-serif', 15, 'bold');
        if (chord !== null) context.fillText(chordName(key, chord), left, 38);
        context.setFont('Schibsted Grotesk Variable, sans-serif', 12, 'normal');
        context.fillText(part.lyrics[bar], left, HEIGHT - 12);
    }

    const svg = target.querySelector('svg')!;
    svg.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
    svg.removeAttribute('style');
    svg.setAttribute('width', '100%');
    svg.removeAttribute('height');
}

/** Delen som vanlige noter, skrevet av seg selv. */
export default function SheetMusic({ part, songKey }: SheetMusicProps) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (ref.current) draw(ref.current, part, songKey);
    }, [part, songKey]);
    return (
        <div className="overflow-x-auto">
            <div ref={ref} role="img" aria-label="Melodien som noter" className="min-w-[44rem]" />
        </div>
    );
}
