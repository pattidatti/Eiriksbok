// Folk i byen som går i utstyret du kan lage: vaktene ved portene i jern, lærlingen til Embla i kobber, og en
// gammel helt på torget i full stjernerustning. De viser hva som er mulig.

import { BYRADIUS } from '../regler/kart';
import { vinkel } from '../regler/tall';
import { TOMT, type Trinn, type Utstyr } from '../regler/ting';
import { drei, nyFigur, type Figur, type Folk, type Utseende } from './figur';
import { navngi } from './navnelapper';

export type Vakt = {
    f: Figur;
    utseende: Utseende;
    navn: string;
    under: string;
    /** Det du får vite når du ser nærmere på dem. */
    om: string;
    r: number;
};
const helt = (n: Trinn, mer: Partial<Utstyr> = {}): Utstyr => ({
    ...TOMT,
    vaapen: n,
    klaer: n,
    bukser: n,
    skuldre: n,
    hjelm: n,
    skjold: n,
    ...mer,
});
/** Det en vakt har på seg ute i landet: kobber i Dalen, og så det metallet folk der kan smi. */
export const vaktutstyr = (niva: number): Utstyr =>
    helt(niva < 20 ? 2 : niva < 57 ? 3 : niva < 78 ? 4 : 5);
const HELTEN: Utseende = {
        kjole: '#3d5aa8',
        bukse: '#2f3350',
        hud: '#d9a07a',
        haar: '#f1efe9',
        hode: 'skjegg',
        // De som går i rustning, er breie. Rustningen er sydd til den kroppen.
        bygning: 'hogd',
        ansikt: 1,
    },
    LAERLING: Utseende = {
        kjole: '#3f8f86',
        bukse: '#5a4636',
        hud: '#b67a52',
        haar: '#3a2620',
        hode: 'krolle',
        bygning: 'hogd',
        ansikt: 0,
    },
    VAKTNAVN = ['Ivar', 'Dagny', 'Samir', 'Hedda', 'Vegard', 'Liv', 'Trygve', 'Idun'],
    HODER = ['skjegg', 'fletter', 'kort', 'hale'] as const,
    HUD = ['#ecb98f', '#a86c48', '#f3c8a2', '#8a5638'],
    HAAR = ['#7a4a2a', '#e0b45a', '#2c2426', '#b5522e'];

export class Vakter {
    readonly liste: Vakt[] = [];
    private naer = false;
    constructor(portene: number[], y: number) {
        const til = (
            hvordan: Utseende,
            u: Utstyr,
            x: number,
            z: number,
            r: number,
            navn: string,
            under: string,
            om: string
        ) => {
            const f = nyFigur(hvordan);
            f.utstyr = u;
            f.x = x;
            f.z = z;
            f.y = y;
            f.r = f.vilR = r;
            navngi(f, { navn, rolle: under, langt: 14 });
            this.liste.push({ f, utseende: hvordan, navn, under, om, r });
            return f;
        };
        portene.forEach((a, i) => {
            for (const s of [-1, 1]) {
                const n = (i * 2 + (s + 1) / 2) % 8,
                    d = BYRADIUS - 3.4,
                    v = a + (s * 3.5) / d;
                til(
                    {
                        kjole: '#2f5dab',
                        bukse: '#3a3f55',
                        hud: HUD[n % 4],
                        haar: HAAR[(n * 3) % 4],
                        hode: HODER[n % 4],
                        bygning: 'hogd',
                        ansikt: n % 2,
                    },
                    helt(3, { klaer: n % 3 === 1 ? 2 : 3 }),
                    Math.sin(v) * d,
                    Math.cos(v) * d,
                    a,
                    VAKTNAVN[n],
                    'Vakt',
                    'Holder monstrene ute av Klokkeheim.'
                ).vakt = true;
            }
        });
        til(
            LAERLING,
            helt(2, { hakke: 2 }),
            // Mellom smia og snekkeren, ute på torget.
            Math.sin(1.4) * 28,
            Math.cos(1.4) * 28,
            1.4 + Math.PI,
            'Storm',
            'Smedlærling',
            'Embla har smidd alt sammen.'
        );
        til(
            HELTEN,
            helt(5, { oks: 5 }),
            Math.sin(-2.43) * 27,
            Math.cos(-2.43) * 27,
            -2.43 + Math.PI,
            'Torstein',
            'Gammel helt',
            'Har vært dypt inne i tåka, og kom tilbake.'
        );
    }
    steg(dt: number, jeg: { x: number; z: number }, t: number) {
        this.naer = Math.hypot(jeg.x, jeg.z) < 170;
        if (!this.naer) return;
        for (const { f, r } of this.liste) {
            const d = Math.hypot(jeg.x - f.x, jeg.z - f.z),
                mot = Math.atan2(jeg.x - f.x, jeg.z - f.z),
                ser = d < 7 && Math.abs(vinkel(r, mot)) < 1.9;
            f.vilR = ser ? mot : r + Math.sin(t * 0.27 + f.x) * 0.35;
            f.gjor = f.vakt ? null : ser && d < 4 ? 'prate' : null;
            drei(f, dt, 4);
        }
    }
    tegn(folk: Folk) {
        if (this.naer) for (const q of this.liste) folk.tegn(q.f);
    }
    /** Den du står ved. */
    ved(x: number, z: number, d: number) {
        return this.liste.find((q) => Math.hypot(q.f.x - x, q.f.z - z) < d) ?? null;
    }
}
