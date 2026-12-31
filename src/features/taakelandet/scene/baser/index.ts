// Basene som har fått sin egen tegning. Resten bruker ringen i ../basetegning.ts til de får sin.

import type { Modell, Tegner } from './deler';
import * as aasene from './aasene';
import * as elva from './elva';
import * as havna from './havna';
import * as passet from './passet';
import * as rotdypet from './rotdypet';
import * as skogkanten from './skogkanten';
import * as taarnskogen from './taarnskogen';

type Base = { modeller: Record<string, Modell>; tegn: (t: Tegner) => void };
/** Etter nummeret i `STED`. */
export const EGNE: Partial<Record<number, Base>> = {
    1: elva,
    2: aasene,
    3: skogkanten,
    4: taarnskogen,
    5: rotdypet,
    6: havna,
    8: passet,
};
export const BASEMODELLER = Object.fromEntries(
    Object.values(EGNE).flatMap((b) => Object.entries(b!.modeller).map(([k, m]) => [k, m.lag]))
);
