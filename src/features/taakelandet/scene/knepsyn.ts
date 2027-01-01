// Hvordan knepene ser ut og høres ut når de treffer: hva som spretter opp av bakken, og fargen på det som spruter.

import type { lyd } from '../lyd';
import type { Knep } from '../regler/knep';
import type { Sone } from '../regler/kryp';

type Syn = {
    slag?: 'is' | 'glo' | 'rot' | 'stein';
    /** Meter mellom hver ting, og hvor store de er. */
    tett?: number;
    s?: number;
    farger: string[];
    glo?: boolean;
    opp?: number;
};
const STOV = ['#d8c8a8', '#b8a68a', '#8f8296'],
    ILD = ['#ff7a24', '#ffd25a', '#ffefb0'],
    IS = ['#e8fbff', '#8fe6ff', '#ffffff'],
    GIFT = ['#9ade3a', '#5f8f24', '#d8ff7a'],
    VANN = ['#e4f2f4', '#7fb4c4', '#4f8ea6'],
    SPOK = ['#dffcff', '#9ad8e8', '#6fa6c8'];
export const KNEPSYN: Record<Knep, Syn> = {
    byks: { farger: STOV },
    fakkel: { slag: 'glo', tett: 1.5, s: 0.6, farger: ILD, glo: true, opp: 6 },
    gift: { farger: GIFT, opp: 5 },
    rimaande: { slag: 'is', tett: 2, s: 0.5, farger: IS },
    tromme: { farger: STOV },
    nett: { farger: ['#ffffff', '#efeaf6', '#cfc8dc'], opp: 2 },
    rotslag: { slag: 'rot', tett: 2, s: 0.6, farger: ['#6b4a30', '#8a6a48', '#6f8f45'] },
    bolgen: { farger: VANN, opp: 7 },
    steinkast: { slag: 'stein', tett: 2, s: 0.8, farger: STOV, opp: 6 },
    sprekker: { slag: 'glo', tett: 1.9, s: 0.6, farger: ILD, glo: true, opp: 6 },
    skrik: { farger: SPOK, glo: true, opp: 3 },
    feiing: { farger: STOV },
    ildstripe: { slag: 'glo', tett: 1.6, s: 0.6, farger: ILD, glo: true, opp: 5 },
    bakkesmell: { farger: STOV, opp: 6 },
    klov: { farger: STOV },
    spydkast: { farger: STOV, opp: 2 },
    snurr: { farger: ['#fff2c4', '#d8c8a8'], opp: 2 },
    spok: { farger: SPOK, glo: true, opp: 7 },
    lykter: { farger: ['#fff0b0', '#ffd25a', '#ffffff'], glo: true, opp: 7 },
    hugg: { farger: STOV, opp: 2 },
    haleslag: { farger: STOV },
    splint: { slag: 'is', tett: 2.3, s: 0.45, farger: IS },
};
export const KNEPLYD: Record<Knep, Parameters<typeof lyd>[0]> = {
    byks: 'dunk',
    fakkel: 'brann',
    gift: 'skvulp',
    rimaande: 'knak',
    tromme: 'horn',
    nett: 'sving',
    rotslag: 'knak',
    bolgen: 'skvulp',
    steinkast: 'hardt',
    sprekker: 'knak',
    skrik: 'hvin',
    feiing: 'sving',
    ildstripe: 'brann',
    bakkesmell: 'hardt',
    klov: 'hardt',
    spydkast: 'sving',
    snurr: 'sving',
    spok: 'puff',
    lykter: 'puff',
    hugg: 'sving',
    haleslag: 'sving',
    splint: 'knak',
};
/** Noen få steder i sonen, til det som spruter. */
export const langsSonen = (q: Sone): [number, number][] => {
    if (q.form === 'ring') {
        const r = q.hull ? (q.r + q.hull) / 2 : q.r * 0.6;
        return [0, 1, 2, 3, 4].map((i) => [
            q.x + Math.sin(i * 1.257) * r,
            q.z + Math.cos(i * 1.257) * r,
        ]);
    }
    const n = Math.max(2, Math.round(q.l / 2.2));
    return Array.from({ length: n }, (_, i) => {
        const v = q.v + (q.form === 'vifte' ? (((i * 7) % 5) / 2 - 1) * q.halv * 0.7 : 0),
            d = ((i + 0.6) / n) * q.l;
        return [q.x + Math.sin(v) * d, q.z + Math.cos(v) * d];
    });
};
