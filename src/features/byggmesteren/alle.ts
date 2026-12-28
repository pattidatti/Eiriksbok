import { PROVEN, type Brett } from './brett';
import { SKOLEN } from './skolen';

/** Alle brettene i rekkefølge: byggeskolen først, så de store byggene. */
export const ALLE: Brett[] = [...SKOLEN, ...PROVEN];
