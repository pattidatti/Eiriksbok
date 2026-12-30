// Gårdene i Dalen som tussene, ulvene og trollene har tatt. De ligger et par minutter fra byen, og hver
// elev jager dem vekk for seg selv: det som er fritt hos deg, kan være tatt hos en annen. Hvem du har
// hjulpet, står i `gjort` som «gard:navn». Monstrene kommer fra reir.ts, så tjeneren kjenner dem også.

import type { Dyr } from './kryp';

export type Gard = {
    id: string;
    navn: string;
    x: number;
    z: number;
    dyr: Dyr;
    n: number;
    niva: number;
    /** Hvem som har tatt gården. */
    hvem: string;
    /** Det du skal gjøre, og hva som skjer der. Det står i oppdragsboka. */
    tekst: string;
    om: string;
    /** Det den som rømte derfra, forteller deg på veien. */
    bud: string;
    /** Det folkene gir deg når de er hjemme igjen. */
    lonn: number;
};
// prettier-ignore
export const GARDER: Gard[] = [
    // Den første ligger på veien fra byen til Dalgrotta, så turen videre er kort.
    { id: 'solbakken', navn: 'Solbakken', x: 416, z: 104, dyr: 'tusse', n: 5, niva: 2, hvem: 'Tussene på Solbakken', tekst: 'Jag tussene bort fra Solbakken', om: 'De tok gården i går kveld. Folkene gjemmer seg i skogen og venter på deg.', bud: 'Fem tusser! Den største ligger i senga mi.', lonn: 60 },
    { id: 'eikeli', navn: 'Eikeli', x: -432, z: -104, dyr: 'ulv', n: 5, niva: 5, hvem: 'Ulvene på Eikeli', tekst: 'Få ulvene vekk fra Eikeli', om: 'Flokken sover i fjøset og har spist opp alle ostene.', bud: 'Ulvene har spist alle ostene. Alle!', lonn: 85 },
    { id: 'furumo', navn: 'Furumo', x: 120, z: -608, dyr: 'troll', n: 2, niva: 8, hvem: 'Trollene på Furumo', tekst: 'Kast trollene ut av Furumo', om: 'To troll har flyttet inn. De sier at de skal bli til jul.', bud: 'To troll! Det ene bruker låven som lue.', lonn: 130 },
];
/** Så stor plass gården tar. Ingen kan bygge her, og andre monstre bor et annet sted. */
export const GARDSRAD = 30;
export const gardVed = (x: number, z: number, d: number) =>
    GARDER.find((g) => Math.hypot(g.x - x, g.z - z) < d) ?? null;
/** Gården i denne ruta av reirkartet. */
export const gardI = (i: number, j: number, rute: number) =>
    GARDER.find((g) => Math.floor(g.x / rute) === i && Math.floor(g.z / rute) === j) ?? null;
export const erFri = (gjort: Record<string, number>, g: Gard) => !!gjort[`gard:${g.id}`];
