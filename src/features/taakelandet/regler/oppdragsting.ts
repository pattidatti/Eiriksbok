// Oppskriftene som hører til et oppdrag. Du ser dem først når oppdraget trenger dem.

import { FOR_AASENE } from './aasfolk';
import { FOR_BRUA } from './brutroll';
import { FOR_BRYLLUPET } from './bryllup';
import { FOR_ELVA } from './elvfolk';
import { FOR_HAUGEN } from './haug';
import { FOR_HUSET } from './husfolk';
import { FOR_SKOGEN } from './skogfolk';
import type { Spiller } from './spiller';
import { OPPSKRIFTER, type Tingen } from './ting';

const ALLE: Record<string, (s: Pick<Spiller, 'gjort'>) => boolean> = {
    ...FOR_HAUGEN,
    ...FOR_BRYLLUPET,
    ...FOR_BRUA,
    ...FOR_SKOGEN,
    ...FOR_AASENE,
    ...FOR_ELVA,
    ...FOR_HUSET,
    // Brua på øya. Planker sager du bare mens den er ødelagt.
    planke: (s: Pick<Spiller, 'gjort'>) => !s.gjort.iland && !s.gjort['oy:bru'],
};
export const tilOppdrag = (id: string) => id in ALLE;
/** Tingen lages i et oppdrag du holder på med, eller går med til å lage noe der. */
export const iOppdrag = (s: Pick<Spiller, 'gjort'>, t: Tingen) =>
    OPPSKRIFTER.some(
        (o) =>
            tilOppdrag(o.id) &&
            synligOppskrift(s, o.id) &&
            (('ting' in o.ut && o.ut.ting === t) || o.inn.some(([q]) => q === t))
    );
export const synligOppskrift = (s: Pick<Spiller, 'gjort'>, id: string) => ALLE[id]?.(s) ?? true;
