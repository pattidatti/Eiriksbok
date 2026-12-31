// Oppskriftene som hører til et oppdrag. Du ser dem først når oppdraget trenger dem.

import { FOR_AASENE } from './aasfolk';
import { FOR_BRUA } from './brutroll';
import { FOR_BRYLLUPET } from './bryllup';
import { FOR_ELVA } from './elvfolk';
import { FOR_HAUGEN } from './haug';
import { FOR_SKOGEN } from './skogfolk';
import type { Spiller } from './spiller';

const ALLE = {
    ...FOR_HAUGEN,
    ...FOR_BRYLLUPET,
    ...FOR_BRUA,
    ...FOR_SKOGEN,
    ...FOR_AASENE,
    ...FOR_ELVA,
};
export const tilOppdrag = (id: string) => id in ALLE;
export const synligOppskrift = (s: Pick<Spiller, 'gjort'>, id: string) => ALLE[id]?.(s) ?? true;
