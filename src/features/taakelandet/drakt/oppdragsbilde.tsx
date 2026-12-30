// Bildet til et oppdrag: tingen de vil ha, eller et lite tegn for det du skal gjøre.

import type { Oppdrag } from '../regler/verden';
import { Tegn, type Tegnet } from './tegn';

const TEGNET: Record<Oppdrag['slag'], Tegnet> = {
    lever: 'torg',
    sted: 'flagg',
    jakt: 'sverd',
    gard: 'hus',
    reis: 'kart',
};
export const Oppdragsbilde = ({ o, ikon }: { o: Oppdrag; ikon: Record<string, string> }) =>
    o.ting ? <img src={ikon[o.ting]} alt="" /> : <Tegn n={TEGNET[o.slag]} />;
