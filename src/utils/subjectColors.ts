// Fargene bor i src/styles/tema.css (--color-fag-*). Her står bare hvilke klasser
// hvert fag bruker, skrevet helt ut så Tailwind finner dem.
export interface SubjectColor {
    label: string;
    /** Prikk eller liten markering. */
    dot: string;
    /** Farget tekst på lys bakgrunn. */
    text: string;
    /** Hel flate i fagfargen. Bruk `onBg` til teksten oppå. */
    bg: string;
    onBg: string;
    bgSoft: string;
    border: string;
    ring: string;
    /** Fargen som CSS-verdi, til style og SVG. Virker ikke i canvas. */
    css: string;
}

export const SUBJECT_COLORS: Record<string, SubjectColor> = {
    historie: {
        label: 'Historie',
        dot: 'bg-fag-historie-sterk',
        text: 'text-fag-historie-tekst',
        bg: 'bg-fag-historie',
        onBg: 'text-fag-historie-paa',
        bgSoft: 'bg-fag-historie-svak',
        border: 'border-fag-historie-sterk',
        ring: 'ring-fag-historie-svak',
        css: 'var(--color-fag-historie-sterk)',
    },
    norsk: {
        label: 'Norsk',
        dot: 'bg-fag-norsk-sterk',
        text: 'text-fag-norsk-tekst',
        bg: 'bg-fag-norsk',
        onBg: 'text-fag-norsk-paa',
        bgSoft: 'bg-fag-norsk-svak',
        border: 'border-fag-norsk-sterk',
        ring: 'ring-fag-norsk-svak',
        css: 'var(--color-fag-norsk-sterk)',
    },
    krle: {
        label: 'KRLE',
        dot: 'bg-fag-krle-sterk',
        text: 'text-fag-krle-tekst',
        bg: 'bg-fag-krle',
        onBg: 'text-fag-krle-paa',
        bgSoft: 'bg-fag-krle-svak',
        border: 'border-fag-krle-sterk',
        ring: 'ring-fag-krle-svak',
        css: 'var(--color-fag-krle-sterk)',
    },
    samfunnskunnskap: {
        label: 'Samfunnskunnskap',
        dot: 'bg-fag-samfunn-sterk',
        text: 'text-fag-samfunn-tekst',
        bg: 'bg-fag-samfunn',
        onBg: 'text-fag-samfunn-paa',
        bgSoft: 'bg-fag-samfunn-svak',
        border: 'border-fag-samfunn-sterk',
        ring: 'ring-fag-samfunn-svak',
        css: 'var(--color-fag-samfunn-sterk)',
    },
    samfunnsfag: {
        label: 'Samfunnsfag',
        dot: 'bg-fag-samfunn-sterk',
        text: 'text-fag-samfunn-tekst',
        bg: 'bg-fag-samfunn',
        onBg: 'text-fag-samfunn-paa',
        bgSoft: 'bg-fag-samfunn-svak',
        border: 'border-fag-samfunn-sterk',
        ring: 'ring-fag-samfunn-svak',
        css: 'var(--color-fag-samfunn-sterk)',
    },
    musikk: {
        label: 'Musikk',
        dot: 'bg-fag-musikk-sterk',
        text: 'text-fag-musikk-tekst',
        bg: 'bg-fag-musikk',
        onBg: 'text-fag-musikk-paa',
        bgSoft: 'bg-fag-musikk-svak',
        border: 'border-fag-musikk-sterk',
        ring: 'ring-fag-musikk-svak',
        css: 'var(--color-fag-musikk-sterk)',
    },
};

const FALLBACK: SubjectColor = {
    label: 'Annet',
    dot: 'bg-slate-500',
    text: 'text-slate-700',
    bg: 'bg-slate-500',
    onBg: 'text-white',
    bgSoft: 'bg-slate-50',
    border: 'border-slate-300',
    ring: 'ring-slate-200',
    css: 'var(--color-slate-500)',
};

export function getSubjectColor(subjectId: string | null | undefined): SubjectColor {
    if (!subjectId) return FALLBACK;
    return SUBJECT_COLORS[subjectId] ?? FALLBACK;
}

export function getSubjectLabel(subjectId: string | null | undefined): string {
    return getSubjectColor(subjectId).label;
}
