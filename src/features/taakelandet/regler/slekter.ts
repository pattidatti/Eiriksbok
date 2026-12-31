// Slektene: hver familie av monstre har flere varianter. En variant hører til i ett eller flere land, har sin egen
// farge og størrelse, og slåss på sin egen måte (`knep.ts`). Vil du ha en ny, er det én linje her.
// Hvor ofte en familie finnes i et land, står i `HVEM` i `streif.ts` og `BOR` i `reir.ts`.

import type { Dyr, Kryp, Verv } from './kryp';
import type { Land } from './kart';
import type { Knep } from './knep';
import { rutetall } from './tall';

export type Slekt = {
    navn: string;
    /** Navnet på den store som leder dem. */
    leder: string;
    dyr: Dyr;
    /** Landene den bor i, og nivåene den finnes på. */
    land: Land[];
    fra: number;
    til: number;
    /** Hvor vanlig den er ved siden av de andre i familien. */
    vekt: number;
    /** Ganger livet, skaden, farten og størrelsen til familien. */
    liv: number;
    skade: number;
    fart: number;
    stor: number;
    farge: [number, number, number];
    oye?: string;
    /** `storm` er løpet til glosoa. */
    knep: Knep | 'storm';
    /** Sekunder mellom hver gang, og hvor langt unna du må være. */
    hvert: number;
    naer: [number, number];
    verv?: Verv;
};
const S = (
    dyr: Dyr,
    navn: string,
    leder: string,
    land: Land[],
    [fra, til, vekt]: [number, number, number],
    [liv, skade, fart, stor]: [number, number, number, number],
    farge: [number, number, number],
    knep: Slekt['knep'],
    hvert: number,
    naer: [number, number],
    mer: Pick<Slekt, 'oye' | 'verv'> = {}
): Slekt => ({
    navn,
    leder,
    dyr,
    land,
    fra,
    til,
    vekt,
    liv,
    skade,
    fart,
    stor,
    farge,
    knep,
    hvert,
    naer,
    ...mer,
});
/** Rekkefølgen går over nettet. Nye legges til sist. */
// prettier-ignore
export const SLEKTER = {
    /* tussene: små, frekke og mange */
    lurtusse:     S('tusse', 'Lurtusse', 'Lurekongen', ['dal', 'skog'], [4, 30, 1], [0.85, 0.9, 1.15, 0.95], [0.62, 1.1, 0.6], 'byks', 5, [0, 9]),
    fakkeltusse:  S('tusse', 'Fakkeltusse', 'Brannhøvding', ['dal', 'kyst'], [8, 40, 1], [0.9, 0.9, 0.95, 1], [1.35, 0.8, 0.5], 'fakkel', 5, [0, 13], { oye: '#ff7a24' }),
    myrtusse:     S('tusse', 'Myrtusse', 'Myrhøvding', ['skog', 'kyst'], [13, 40, 1], [1.1, 0.8, 0.9, 1.08], [0.55, 0.85, 0.45], 'gift', 5.5, [0, 12], { oye: '#b4ff4a' }),
    frosttusse:   S('tusse', 'Frosttusse', 'Frosthøvding', ['fjell'], [30, 62, 1], [1.05, 0.9, 1, 1.05], [0.6, 1, 1.45], 'rimaande', 5.5, [0, 6], { oye: '#8ff0ff' }),
    glotusse:     S('tusse', 'Glotusse', 'Glohøvding', ['ild'], [55, 82, 1], [1, 1, 1.05, 1.05], [1.6, 0.55, 0.35], 'fakkel', 4, [0, 13], { oye: '#ffd23a' }),
    skyggetusse:  S('tusse', 'Skyggetusse', 'Skyggehøvding', ['taake'], [76, 99, 1], [0.95, 1, 1.1, 1], [0.34, 0.28, 0.6], 'spok', 5, [0, 14], { oye: '#c08aff' }),
    /* ulvene */
    graabein:     S('ulv', 'Gråbein', 'Gammel-Gråbein', ['dal', 'skog'], [6, 30, 0.8], [1.25, 0.95, 0.95, 1.14], [1.9, 1.85, 1.8], 'tromme', 9, [0, 16]),
    nattulv:      S('ulv', 'Nattulv', 'Nattmor', ['skog', 'kyst'], [13, 40, 1], [0.9, 1, 1.1, 1.02], [0.45, 0.4, 0.7], 'byks', 5, [0, 11], { oye: '#8affc0' }),
    rimulv:       S('ulv', 'Rimulv', 'Rimmor', ['fjell'], [32, 62, 1.6], [1.05, 0.95, 1, 1.1], [1.5, 2, 2.6], 'rimaande', 5.5, [0, 6], { oye: '#8ff0ff' }),
    taakeulv:     S('ulv', 'Tåkeulv', 'Tåkemor', ['taake'], [76, 99, 2], [0.95, 1, 1.1, 1.15], [1.1, 0.75, 1.9], 'spok', 5, [0, 14], { oye: '#c08aff' }),
    /* edderkoppene */
    hoppespinner: S('edderkopp', 'Hoppespinner', 'Hoppemor', ['skog', 'taake'], [13, 99, 1], [0.75, 0.9, 1.25, 0.8], [2.4, 1.2, 0.5], 'byks', 4, [0, 11]),
    garnspinner:  S('edderkopp', 'Garnspinner', 'Garnmor', ['skog', 'taake'], [15, 99, 1], [1.05, 0.9, 0.85, 1.1], [2.3, 2.3, 2.2], 'nett', 6, [0, 10]),
    giftspinner:  S('edderkopp', 'Giftspinner', 'Giftmor', ['skog', 'taake'], [18, 99, 0.9], [0.95, 0.9, 0.95, 1], [0.8, 2.3, 0.5], 'gift', 5, [0, 12], { oye: '#b4ff4a' }),
    /* trollene */
    skogtroll:    S('troll', 'Skogtroll', 'Skogkongen', ['dal', 'skog'], [8, 32, 1.5], [0.95, 0.95, 1, 0.95], [0.72, 1.1, 0.6], 'rotslag', 6.5, [0, 11]),
    havtroll:     S('troll', 'Havtroll', 'Havkongen', ['kyst'], [20, 40, 2], [1, 0.95, 1, 1], [0.45, 0.95, 1.05], 'bolgen', 6.5, [0, 13], { oye: '#7dffd0' }),
    bergtroll:    S('troll', 'Bergtroll', 'Dovregubben', ['fjell'], [32, 62, 1.4], [1.1, 0.95, 0.9, 1.05], [1, 0.98, 1.05], 'steinkast', 6, [0, 16]),
    istroll:      S('troll', 'Istroll', 'Iskongen', ['fjell'], [44, 62, 1.4], [1, 1, 1, 1.02], [0.6, 1.05, 1.5], 'rimaande', 6, [0, 6.5], { oye: '#8ff0ff' }),
    glotroll:     S('troll', 'Glotroll', 'Glokongen', ['ild'], [55, 82, 2.5], [1, 1, 1, 1.03], [1.5, 0.55, 0.38], 'sprekker', 6, [0, 9], { oye: '#ffd23a' }),
    taaketroll:   S('troll', 'Tåketroll', 'Tåkekongen', ['taake'], [76, 99, 2.5], [1, 1, 1, 1.05], [0.5, 0.42, 0.85], 'skrik', 6.5, [0, 8], { oye: '#c08aff' }),
    /* glosoene */
    rotgalt:      S('gloso', 'Rotgalt', 'Gammelgalten', ['dal', 'skog'], [6, 30, 0.7], [1.25, 0.9, 0.85, 1.14], [1.15, 0.85, 0.62], 'bakkesmell', 5.5, [0, 4]),
    ildgalt:      S('gloso', 'Ildgalt', 'Særimne', ['ild'], [55, 82, 1.3], [1, 1, 1, 1.1], [1.7, 0.5, 0.3], 'ildstripe', 5, [0, 10], { oye: '#ffd23a' }),
    /* draugene */
    tangdraug:    S('draug', 'Tangdraug', 'Tangherren', ['kyst'], [18, 40, 1], [1, 0.8, 1, 1.05], [0.45, 1.05, 0.7], 'bolgen', 6, [0, 12]),
    lenkedraug:   S('draug', 'Lenkedraug', 'Skipperen', ['kyst', 'taake'], [22, 99, 0.8], [1.15, 0.8, 0.9, 1.15], [0.85, 0.78, 0.7], 'feiing', 6, [0, 6.5]),
    askedraug:    S('draug', 'Askedraug', 'Askeherren', ['ild'], [55, 82, 2.5], [1, 0.8, 1, 1.05], [0.5, 0.42, 0.42], 'ildstripe', 5.5, [0, 10], { oye: '#ff7a24' }),
    /* orkene: i flokk, med hver sin oppgave */
    orkehogger:   S('ork', 'Orkehogger', 'Orkehøvding', ['dal', 'skog', 'kyst'], [7, 40, 1.4], [1, 1, 1, 1], [1, 1, 1], 'klov', 4.5, [0, 5]),
    orkespyd:     S('ork', 'Spydork', 'Spydhøvding', ['dal', 'skog', 'kyst', 'fjell'], [7, 62, 1], [0.8, 0.9, 1.05, 0.95], [0.85, 1.05, 0.72], 'spydkast', 4.5, [0, 15]),
    orketromme:   S('ork', 'Trommeork', 'Trommehøvding', ['skog', 'kyst', 'fjell', 'ild', 'taake'], [13, 99, 0.45], [1.1, 0.7, 0.9, 1.05], [1.2, 1, 0.7], 'tromme', 8, [0, 18]),
    orkeraser:    S('ork', 'Raseork', 'Rasehøvding', ['skog', 'kyst', 'fjell', 'ild'], [16, 82, 0.8], [0.9, 1.1, 1.2, 1.05], [1.4, 0.72, 0.6], 'snurr', 4.5, [0, 3.6], { oye: '#ff3a24' }),
    fjellork:     S('ork', 'Fjellork', 'Fjellhøvding', ['fjell'], [32, 62, 1.2], [1.15, 1, 0.9, 1.1], [0.8, 0.92, 1.15], 'bakkesmell', 5.5, [0, 4], { verv: 'skjold' }),
    gloork:       S('ork', 'Gloork', 'Glohersker', ['ild'], [55, 82, 1.4], [1, 1.05, 1, 1.08], [1.5, 0.5, 0.35], 'ildstripe', 5, [0, 10], { oye: '#ffd23a' }),
    skyggeork:    S('ork', 'Skyggeork', 'Skyggehersker', ['taake'], [76, 99, 1.5], [1.05, 1.05, 1.05, 1.1], [0.42, 0.36, 0.66], 'klov', 3.2, [0, 5], { oye: '#c08aff' }),
    /* gastene: gjennomsiktige, og vanskelige å treffe før de angriper */
    lyktemann:    S('gast', 'Lyktemann', 'Lyktefar', ['dal', 'skog'], [5, 32, 1], [0.85, 0.85, 1, 0.92], [1.35, 1.15, 0.62], 'lykter', 5, [0, 13], { oye: '#ffd23a' }),
    myrgast:      S('gast', 'Myrgast', 'Myrmora', ['skog', 'kyst'], [13, 40, 1], [1, 1, 1, 1], [0.6, 1.2, 0.85], 'spok', 5, [0, 14], { oye: '#b4ff4a' }),
    skrikegast:   S('gast', 'Skrikegast', 'Skrikemor', ['skog', 'kyst', 'taake'], [18, 99, 0.9], [1.05, 0.9, 0.95, 1.08], [0.95, 1.05, 1.4], 'skrik', 6, [0, 8]),
    snogast:      S('gast', 'Snøgast', 'Snødronninga', ['fjell'], [32, 62, 1], [1, 1, 1, 1.05], [0.75, 1.15, 1.6], 'rimaande', 5, [0, 6], { oye: '#8ff0ff' }),
    askegast:     S('gast', 'Askegast', 'Askemora', ['ild'], [55, 82, 1], [1, 1, 1, 1.05], [1.4, 0.55, 0.42], 'fakkel', 4.5, [0, 13], { oye: '#ff7a24' }),
    taakegast:    S('gast', 'Tåkegast', 'Tåkedronninga', ['taake'], [76, 99, 1.2], [1.05, 1, 1.1, 1.12], [0.7, 0.55, 1.35], 'spok', 4, [0, 15], { oye: '#c08aff' }),
    /* ormene */
    huggorm:      S('orm', 'Huggorm', 'Ormemor', ['dal', 'skog'], [2, 32, 1.3], [0.85, 0.95, 1.05, 0.85], [0.95, 0.9, 0.7], 'hugg', 3.2, [0, 4.3]),
    etterorm:     S('orm', 'Etterorm', 'Giftmora', ['skog'], [13, 32, 1], [1, 0.9, 0.95, 1], [0.55, 1.25, 0.42], 'gift', 4.5, [0, 12], { oye: '#b4ff4a' }),
    sjoorm:       S('orm', 'Sjøorm', 'Draugormen', ['kyst'], [18, 40, 1], [1.1, 1, 1, 1.15], [0.42, 0.95, 1.2], 'bolgen', 5.5, [0, 12]),
    frostorm:     S('orm', 'Frostorm', 'Isormen', ['fjell'], [32, 62, 1], [1.1, 1, 1, 1.12], [0.65, 1.15, 1.6], 'hugg', 2.8, [0, 4.3], { oye: '#8ff0ff' }),
    ildorm:       S('orm', 'Ildorm', 'Glolindormen', ['ild'], [55, 82, 1], [1.1, 1, 1, 1.2], [1.6, 0.6, 0.3], 'ildstripe', 5, [0, 10], { oye: '#ffd23a' }),
    lindorm:      S('orm', 'Lindorm', 'Storlindormen', ['fjell', 'ild', 'taake'], [40, 99, 0.8], [1.3, 1.05, 0.95, 1.4], [0.6, 0.8, 0.75], 'haleslag', 4.5, [0, 5], { oye: '#ff3a24' }),
    /* steinfolket: ser ut som en stein til noen løper forbi */
    steinkall:    S('stein', 'Steinkall', 'Gråsteinen', ['dal', 'skog', 'fjell'], [7, 62, 1.2], [1, 1, 1, 1], [1, 1, 1], 'bakkesmell', 5, [0, 4]),
    rullestein:   S('stein', 'Rullestein', 'Storrulla', ['dal', 'fjell'], [9, 62, 0.8], [0.85, 0.9, 1.05, 0.88], [1.15, 1, 0.82], 'storm', 5, [0, 13]),
    mosestein:    S('stein', 'Mosekall', 'Mosegubben', ['skog'], [13, 32, 1], [1.1, 0.9, 0.95, 1.08], [0.6, 1.05, 0.5], 'rotslag', 6, [0, 10], { oye: '#b4ff4a' }),
    splintstein:  S('stein', 'Splintkall', 'Krystallkongen', ['fjell', 'taake'], [38, 99, 1], [0.95, 1, 1, 1.05], [0.7, 0.85, 1.5], 'splint', 5, [0, 9], { oye: '#8ff0ff' }),
    slaggkall:    S('stein', 'Slaggkall', 'Smelteren', ['ild'], [55, 82, 1.6], [1.1, 1, 1, 1.1], [1.1, 0.5, 0.4], 'sprekker', 5, [0, 9], { oye: '#ffd23a' }),
    runekall:     S('stein', 'Runekall', 'Runekongen', ['taake'], [76, 99, 1.2], [1.1, 1, 1, 1.12], [0.55, 0.5, 0.8], 'lykter', 5, [0, 13], { oye: '#c08aff' }),
} satisfies Record<string, Slekt>;
export type Slektsnavn = keyof typeof SLEKTER;
export const SLEKTENE = Object.keys(SLEKTER) as Slektsnavn[];
export const slekten = (k: Pick<Kryp, 'slekt'>): Slekt | null =>
    k.slekt ? SLEKTER[k.slekt] : null;

/** De som kaster noe, trekker seg litt unna igjen etterpå. Kom deg inntil dem, eller bruk buen. */
export const KASTERE = new Set<Slekt['knep']>(['spydkast', 'lykter', 'gift', 'fakkel']);
/** Så lenge går den bakover, i sekunder, og så langt unna vil den være. */
export const VIKER = { tid: 1.5, til: 6.5, fart: 0.8 };

/** Så vanlig er den helt vanlige, uten eget knep. De nye familiene har bare varianter. */
const VANLIG: Partial<Record<Dyr, number>> = {
    ulv: 1,
    tusse: 1,
    edderkopp: 0.9,
    troll: 0.6,
    gloso: 1,
    draug: 0.9,
};
/** Hvem i familien som bor her. `u` er et fast tall mellom 0 og 1 for stedet. */
export const velgSlekt = (dyr: Dyr, land: Land, niva: number, u: number): Slektsnavn | null => {
    const her = SLEKTENE.filter((n) => {
        const s = SLEKTER[n];
        return s.dyr === dyr && (s.land as Land[]).includes(land) && niva >= s.fra && niva <= s.til;
    });
    let sum = VANLIG[dyr] ?? 0;
    for (const n of her) sum += SLEKTER[n].vekt;
    let v = u * sum;
    for (const n of her) if ((v -= SLEKTER[n].vekt) < 0) return n;
    if (dyr in VANLIG) return null;
    // Et sted for lett eller for tungt: den som passer nærmest i nivå.
    const avstand = (n: Slektsnavn) => Math.max(SLEKTER[n].fra - niva, niva - SLEKTER[n].til, 0);
    const alle = SLEKTENE.filter((n) => SLEKTER[n].dyr === dyr);
    const naere = alle.filter((n) => (SLEKTER[n].land as Land[]).includes(land));
    return (naere.length ? naere : alle).sort((a, b) => avstand(a) - avstand(b))[0] ?? null;
};
/** Hvem nummer `nr` i en flokk er. De fleste er like, og hver tredje er en annen fra den samme familien. */
export const slektIFlokk = (dyr: Dyr, land: Land, niva: number, x: number, z: number, nr: number) =>
    velgSlekt(dyr, land, niva, rutetall(Math.round(x), Math.round(z), nr % 3 === 1 ? 72 : 71));
