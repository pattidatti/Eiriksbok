// Hva eleven skal høre akkurat nå: hvilken musikk, hvor mye orkester og hvilke lyder fra marka.
import type MUSIKK from './musikkplan.json';
import { kampklar, kampkraft, type Slag } from './sim';
import { klem } from './terreng';
import type { Kart } from './typer';

export type Stykke = keyof typeof MUSIKK;
export type Miljo = 'mark' | 'vind' | 'leir' | 'kamp' | 'marsj' | 'hest';
export interface Stemning {
    stykker: Stykke[];
    /** Hvor mye som skjer, fra 0 til 1. Bestemmer hvor stort orkesteret er. */
    styrke: number;
    /** Eleven har satt på pause. */
    dempet: boolean;
    miljo: Partial<Record<Miljo, number>>;
    /** Tida står nesten stille mens eleven tegner. Da høres marka langt unna. */
    dump: boolean;
}

export const MENYEN: Stemning = {
    stykker: ['leir'],
    styrke: 0.35,
    dempet: false,
    miljo: { leir: 0.3, mark: 0.15 },
    dump: false,
};
export const felttogStemning = (gaar: boolean, ferdig: boolean): Stemning => ({
    stykker: [ferdig ? 'seier' : 'kart'],
    styrke: gaar ? 0.85 : 0.35,
    dempet: false,
    miljo: { mark: 0.15, marsj: gaar ? 0.3 : 0 },
    dump: false,
});

export interface Situasjon {
    fase: 'oppstilling' | 'kamp' | 'ferdig';
    vant: boolean;
    pause: boolean;
    tegner: boolean;
    skole: boolean;
    oldtid: boolean;
    vaer?: Kart['vaer'];
}

/** Så lenge varer kampmusikken etter at det siste sverdet er stilnet, i sekunder. Ellers hopper den fram og tilbake. */
const KAMPRO = 7;
/** Under dette er eleven i knipe, og over det andre har hæren reist seg igjen. */
const KNIPE = { inn: 0.62, ut: 0.78 };

/** Husker litt om slaget, så musikken følger de store linjene og ikke hver lille trefning. */
export class Stemningsmaaler {
    private kampTil = -Infinity;
    private knipe = false;

    les(slag: Slag, s: Situasjon, naa: number): Stemning {
        const klare = slag.enheter.filter(kampklar);
        const andel = (hva: (e: (typeof klare)[number]) => boolean) =>
            klare.filter(hva).length / Math.max(1, klare.length);
        const slaass = andel((e) => e.tilstand === 'kamp');
        const gaar = andel((e) => e.tilstand === 'marsj' && e.type !== 'rytter');
        const rir = andel((e) => e.tilstand === 'marsj' && e.type === 'rytter');
        const iGang = s.fase === 'kamp';
        if (!iGang) this.kampTil = -Infinity;
        else if (slaass) this.kampTil = naa + KAMPRO;

        const egen = kampkraft(slag, 0);
        const forhold = egen / Math.max(0.01, kampkraft(slag, 1));
        // I knipe når eleven har mistet mye, og fienden står bedre
        const verdi = Math.max(egen, Math.min(1, forhold));
        this.knipe = iGang && verdi < (this.knipe ? KNIPE.ut : KNIPE.inn);

        let stykke: Stykke = s.vaer === 'snoe' ? 'frost' : s.oldtid ? 'legion' : 'marsj';
        let styrke = 0.3 + Math.min(1, (gaar + rir) * 1.6) * 0.45;
        if (s.skole) {
            stykke = 'skole';
            styrke = 0.3 + (slaass ? 0.4 : 0);
        } else if (s.fase === 'oppstilling') {
            stykke = 'leir';
            styrke = 0.45;
        } else if (s.fase === 'ferdig') {
            stykke = s.vant ? 'seier' : 'tap';
            styrke = s.vant ? 0.7 : 0.3;
        } else if (naa < this.kampTil) {
            stykke = this.knipe ? 'knipe' : 'kamp';
            styrke = 0.45 + Math.min(1, slaass * 1.5) * 0.55;
        }

        const ute = s.vaer === 'snoe' ? 'vind' : 'mark';
        const lever = iGang && !s.pause;
        const rop = Math.min(1, slaass * 1.6);
        return {
            stykker: [stykke],
            styrke,
            dempet: s.pause,
            dump: s.tegner,
            miljo: {
                [ute]: 0.25,
                leir: s.fase === 'oppstilling' ? 0.28 : 0,
                kamp: lever && slaass ? 0.12 + rop * 0.26 : 0,
                marsj: lever ? klem(gaar * 1.4, 0, 1) * 0.38 : 0,
                hest: lever ? klem(rir * 2.5, 0, 1) * 0.4 : 0,
            },
        };
    }
}
