// Eleven i spillet: det som lagres, og de første målene.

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
    /** Rutene på kartet du har sett, som tall. */
    sett: number[];
    /** Stedene du har vært på. */
    steder: number[];
    teig: {
        x: number;
        z: number;
        navn: string;
        benker: string[];
        hvem: 'meg' | 'klan' | 'alle' | 'betaling';
        pris: number;
        kasse: number;
    } | null;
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
        sett: [],
        steder: [0],
        teig: null,
        skjote: false,
        x: 2,
        z: 15,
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
    sted?: 'port' | 'leire' | 'ovn' | 'benk' | 'grotte' | 'gryte' | 'marked';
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
        'kjempe',
        'Slå Haugkallen',
        'Han bor i det tolvte rommet. Is gjør ham ustø.',
        'kjempe:dal',
        1,
        'grotte'
    ),
];
export const naaMaal = (s: Spiller) => MAAL.find((m) => !m.ferdig(s)) ?? null;
