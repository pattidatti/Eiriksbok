import type { Stil } from './felles';
import { KARTET } from './kartet';
import { LINOSNITT } from './linosnitt';
import { MAANENATT } from './maanenatt';
import { NOIR } from './noir';
import { PAPIRKLIPP } from './papirklipp';
import { PIKSEL } from './piksel';
import { TEGNESERIE } from './tegneserie';
import { TREHUS } from './trehus';

export type { Stil } from './felles';

/** Eieren har ikke valgt ennå. Til da åpner spillet med et galleri. Rekkefølgen er alfabetisk. */
export const STILER: Stil[] = [
    KARTET,
    LINOSNITT,
    MAANENATT,
    PAPIRKLIPP,
    PIKSEL,
    NOIR,
    TEGNESERIE,
    TREHUS,
];
