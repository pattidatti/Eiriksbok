import type { Filmvideo } from './filmvideo';

// Egen fil, så artikkelsidene slipper å laste data om alle filmene bare for å vise en filmknapp.
const FILER = import.meta.glob<Filmvideo>('./video/**/*.json', { eager: true, import: 'default' });

/** Alle videoene, med artikkelstien uten skråstrek foran som nøkkel. */
export const VIDEOER: Record<string, Filmvideo> = Object.fromEntries(
    Object.entries(FILER).map(([k, v]) => [k.slice('./video/'.length, -'.json'.length), v])
);
