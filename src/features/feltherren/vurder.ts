// Hva slags møte blir dette? Vises over fienden mens eleven drar streken dit, så hen
// ser følgen av valget før det er tatt.

import { treffVinkel, type Slag } from './sim';
import { erBru, erMyr, hoydeI } from './terreng';
import type { Enhet, Punkt } from './typer';

export interface Vurdering {
    tekst: string;
    /** null: ingen har noen fordel. */
    bra: boolean | null;
}

const bra = (tekst: string): Vurdering => ({ tekst, bra: true });
const ille = (tekst: string): Vurdering => ({ tekst, bra: false });

/** `fra` er stedet de kommer fra rett før de treffer. */
export const vurder = (slag: Slag, mine: Enhet[], t: Enhet, fra: Punkt): Vurdering => {
    const har = (type: Enhet['type']) => mine.filter((e) => e.type === type).length;
    const type = [...mine].sort((a, b) => har(b.type) - har(a.type))[0].type;
    const { kart } = slag;
    if (type === 'bue') return bra('Skyt på dem!');
    // Bare en fiende som er opptatt, lar seg overraske. De andre rekker å snu seg.
    if (t.tilstand === 'kamp') {
        const vinkel = treffVinkel(fra, t);
        if (vinkel === 'bak') return bra('Bakfra!');
        if (vinkel === 'flanke') return bra('Fra siden!');
    }
    if (type === 'rytter' && t.type === 'spyd') return ille('Farlig! Spyd!');
    const dh = hoydeI(kart, t.x, t.y) - hoydeI(kart, fra.x, fra.y);
    if (dh > 3) return ille('Tungt! Oppover');
    if (type === 'rytter' && erMyr(kart, t.x, t.y))
        return ille(kart.elv?.grunn ? 'Dypt vann!' : 'Gjørme!');
    if (erBru(kart, t.x, t.y)) return ille('Trangt på brua');
    if (type === 'spyd' && t.type === 'rytter') return bra('Spyd stopper hester');
    if (t.type === 'bue') return bra('Lett bytte!');
    if (type === 'sverd') return t.type === 'spyd' ? bra('Dere er sterkest') : jevnt;
    if (type === 'spyd' && t.type === 'sverd') return ille('De er sterkere');
    return jevnt;
};
const jevnt: Vurdering = { tekst: 'Jevnt', bra: null };
