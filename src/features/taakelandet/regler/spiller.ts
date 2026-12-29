// Eleven i spillet: det som lagres, og de første målene.

import type { Teig } from './teig';
import type { Oppdrag } from './verden';
import {
    livAv,
    nivaFor,
    nullXp,
    tomSekk,
    type Ferdighet,
    type Sekk,
    type Utstyr,
    type Xp,
} from './ting';

export type Spiller = {
    v: 1;
    navn: string;
    /** Frøet som bestemmer klær og hår. */
    utseende: number;
    liv: number;
    penger: number;
    sekk: Sekk;
    bank: Sekk;
    xp: Xp;
    utstyr: Utstyr;
    /** Hvor mange ganger du har gjort noe. Målene og tavla leser dette. */
    gjort: Record<string, number>;
    /** Rutene på kartet du har sett, én bit per rute. */
    kart: string;
    /** Stedene du har vært på. */
    steder: number[];
    teig: Teig | null;
    /** Oppdraget du har tatt fra tavla, og hvor langt du var da du tok det. */
    oppdrag: { o: Oppdrag; fra: number } | null;
    skjote: boolean;
    x: number;
    z: number;
};
export const nySpiller = (navn: string, utseende: number): Spiller => {
    const s: Spiller = {
        v: 1,
        navn,
        utseende,
        liv: 0,
        penger: 5,
        sekk: tomSekk(),
        bank: tomSekk(40),
        xp: nullXp(),
        utstyr: { vaapen: 0, oks: 0, hakke: 0, klaer: 0 },
        gjort: {},
        kart: '',
        steder: [0],
        teig: null,
        oppdrag: null,
        skjote: false,
        // På Utkikken med byen foran seg, men ikke oppå hverandre når en hel klasse begynner samtidig.
        x: 26 + ((utseende * 0.618) % 1) * 8 - 4,
        z: 322 + ((utseende * 0.755) % 1) * 7,
    };
    s.liv = maksLiv(s);
    return s;
};
export const niva = (s: Spiller, f: Ferdighet) => nivaFor(s.xp[f]);
export const maksLiv = (s: Spiller) => livAv(niva(s, 'slaas'));
/** Gir trening. Svarer med det nye nivået hvis du gikk opp. */
export const tren = (s: Spiller, f: Ferdighet, xp: number) => {
    const for_ = niva(s, f);
    s.xp[f] += Math.max(1, Math.round(xp));
    const na = niva(s, f);
    return na > for_ ? na : 0;
};
export const gjor = (s: Spiller, hva: string, n = 1) => (s.gjort[hva] = (s.gjort[hva] ?? 0) + n);

export type Maal = {
    id: string;
    tekst: string;
    hint: string;
    ferdig: (s: Spiller) => boolean;
    n?: [string, number];
    sted?: 'port' | 'leire' | 'ovn' | 'benk' | 'grotte' | 'gryte' | 'marked' | 'tomt' | 'teig';
};
const til = (
    id: string,
    tekst: string,
    hint: string,
    hva: string,
    n: number,
    sted?: Maal['sted']
): Maal => ({ id, tekst, hint, n: [hva, n], sted, ferdig: (s) => (s.gjort[hva] ?? 0) >= n });
/** De første målene viser fram kroppen i spillet. Etter det er det tavla og kartet som lokker. */
export const MAAL: Maal[] = [
    til(
        'hogg',
        'Hogg to trær',
        'Gå ut av byen. Hold inne J eller museknappen foran et tre.',
        'hogd',
        2,
        'port'
    ),
    til('leire', 'Grav leire ved elva', 'Leirtaket ligger vest for byen.', 'leire', 4, 'leire'),
    til(
        'krukke',
        'Brenn krukker i ovnen',
        'Ovnen står i verkstedet i byen. Du trenger leire og tre.',
        'lagd:krukke',
        1,
        'ovn'
    ),
    til('ild', 'Lag en ildkrukke', 'Arbeidsbenken står rett ved ovnen.', 'lagd:ild', 1, 'benk'),
    til(
        'kast',
        'Kast krukka på et monster',
        'Hold inne 1 for å sikte. Slipp for å kaste.',
        'kast',
        1
    ),
    til(
        'jakt',
        'Slå tre monstre',
        'De holder til ute i Dalen. Rull unna med mellomrom når bakken blir rød.',
        'drept',
        3
    ),
    til(
        'hule',
        'Gå ned i Dalgrotta',
        'Hula ligger nordøst for byen. Ta med krukker og mat.',
        'hule',
        1,
        'grotte'
    ),
    til(
        'rom',
        'Kom deg til det sjette rommet',
        'Snu når sekken er full. Du kan alltid prøve igjen.',
        'rom',
        6,
        'grotte'
    ),
    til(
        'skjote',
        'Kjøp et skjøte',
        'Et skjøte gir deg en egen teig. Tomtekontoret har det grønne taket.',
        'skjote',
        1,
        'tomt'
    ),
    til(
        'teig',
        'Finn et sted du vil bo',
        'Gå dit du vil ha teigen din, og trykk E. Langs en vei kommer det folk forbi.',
        'teig',
        1
    ),
    til(
        'bygg',
        'Bygg en benk på teigen',
        'Trykk E ved skiltet ditt. Andre kan bruke benkene dine hvis du vil.',
        'benkbygd',
        1,
        'teig'
    ),
    til(
        'kjempe',
        'Slå Haugkallen',
        'Han bor i det tolvte rommet. Is gjør ham ustø.',
        'kjempe:dal',
        1,
        'grotte'
    ),
];
export const naaMaal = (s: Spiller) => MAAL.find((m) => !m.ferdig(s)) ?? null;
