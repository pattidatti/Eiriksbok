
export const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const CHORD_QUALITIES = {
    'Major': { label: 'Major', intervals: [0, 4, 7] },
    'Minor': { label: 'Minor', intervals: [0, 3, 7] },
    '7': { label: 'Dominant 7', intervals: [0, 4, 7, 10] },
    'Maj7': { label: 'Major 7', intervals: [0, 4, 7, 11] },
    'Min7': { label: 'Minor 7', intervals: [0, 3, 7, 10] },
    'Sus4': { label: 'Sus4', intervals: [0, 5, 7] },
    'Dim': { label: 'Diminished', intervals: [0, 3, 6] },
};

export type Note = string; // e.g., "C", "F#"

// Helper for scale generation
const MAJOR_SCALE_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_SCALE_INTERVALS = [0, 2, 3, 5, 7, 8, 10]; // Natural Minor

// Diatonic Chords Map (Scale Degree -> Quality Key)
const MAJOR_DIATONIC = ['Major', 'Minor', 'Minor', 'Major', 'Major', 'Minor', 'Dim'];
const MINOR_DIATONIC = ['Minor', 'Dim', 'Major', 'Minor', 'Minor', 'Major', 'Major']; // Natural Minor Scale Degrees

export function getDiatonicChords(root: Note, scaleType: 'Major' | 'Minor'): { root: Note, quality: string, degree: number }[] {
    const rootIndex = NOTES_SHARP.indexOf(root);
    if (rootIndex === -1) return [];

    const scaleIntervals = scaleType === 'Major' ? MAJOR_SCALE_INTERVALS : MINOR_SCALE_INTERVALS;
    const qualities = scaleType === 'Major' ? MAJOR_DIATONIC : MINOR_DIATONIC;

    return scaleIntervals.map((interval, index) => {
        const noteIndex = (rootIndex + interval) % 12;
        const noteName = NOTES_SHARP[noteIndex];
        return {
            root: noteName,
            quality: qualities[index],
            degree: index + 1
        };
    });
}

// Format a chord (root + quality) as a human-readable label like "C", "Am", "F#°"
export function formatChord(root: Note, quality: string): string {
    switch (quality) {
        case 'Major': return root;
        case 'Minor': return `${root}m`;
        case 'Dim': return `${root}°`;
        case '7': return `${root}7`;
        case 'Maj7': return `${root}maj7`;
        case 'Min7': return `${root}m7`;
        case 'Sus4': return `${root}sus4`;
        default: return `${root}${quality}`;
    }
}
