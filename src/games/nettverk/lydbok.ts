// Lyden i Kjøpmannen. Motoren er felles (src/lib/spillyd), her står bare det som hører til spillet.
// Filene lages av scripts/spill-lyd/kjopmannen_musikk.py og lag.py.
import { Lydbok as Felles } from '../../lib/spillyd/lydbok';
import LYDER from './lydplan.json';
import MUSIKK from './musikkplan.json';

export type Lydnavn = keyof typeof LYDER;
export type Stykke = keyof typeof MUSIKK;
export type Sted = 'hav' | 'by' | 'vind' | 'storm';

export class Lydbok extends Felles<Lydnavn, Stykke, Sted> {
    constructor() {
        super({
            mappe: '/audio/kjopmannen/',
            effekter: LYDER,
            steder: ['hav', 'by', 'vind', 'storm'],
            musikk: {
                plan: MUSIKK,
                mappe: '/audio/kjopmannen/musikk/',
                utenHvile: ['kongen', 'rovere', 'storm', 'fest'],
                treg: 2,
            },
            musikkstyrke: 0.4,
            luft: { laget: 0.35, last: 1.2, pil: 0.5, plask: 0.5 },
            musikknokkel: 'nettverk-musikk',
            // Samme nøkkel som mikrospillene (arcade/synth.ts), så lydvalget følger eleven mellom spill
            lydnokkel: { navn: 'learning_path_sound_muted', av: 'true', paa: 'false' },
            knapp: 'trykk',
        });
    }
    mynt(styrke: number, side = 0) {
        this.enAv(['mynt1', 'mynt2', 'mynt3'], styrke, side);
    }
}
