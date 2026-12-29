// Stilene eieren kan velge mellom. Spillet bruker den vanlige til en av dem er valgt.

import type { Stil } from './felles';
import { blekk } from './blekk';
import { brikke } from './brikke';
import { helt } from './helt';
import { hogd, hogdprikk } from './hogd';
import { kloss } from './kloss';
import { rank } from './rank';

export const STILER: Record<string, Stil> = { hogd, hogdprikk, helt, rank, kloss, brikke, blekk };
