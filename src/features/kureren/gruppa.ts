// Regelen bak «Gruppa»: den som blir tatt, kan bare røpe dem den kjenner.
// Et gjemmested binder folk sammen uten at de vet om hverandre.

export interface Ledd {
    id: string;
    navn: string;
    gjemmested?: boolean;
    /** Plass på skjermen, i prosent. */
    x: number;
    y: number;
}

export type Strek = [string, string];

export interface Gruppebrett {
    ledd: Ledd[];
    /** Den som har avisene. */
    start: string;
    /** Så mange kan bli tatt, og eleven har likevel klart det. */
    maksTatt: number;
}

/** Høyst tre kan bruke samme gjemmested. Går det flere dit, blir det lagt merke til. */
export const PLASS = 3;

export const harStrek = (streker: Strek[], a: string, b: string) =>
    streker.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

const naboer = (streker: Strek[], id: string) =>
    streker.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));

const spredning = (streker: Strek[], start: string, stopp: (id: string) => boolean) => {
    const funnet = [start];
    for (const id of funnet) {
        if (stopp(id)) continue;
        for (const n of naboer(streker, id)) if (!funnet.includes(n)) funnet.push(n);
    }
    return funnet;
};

const erGjemmested = (b: Gruppebrett, id: string) => !!b.ledd.find((l) => l.id === id)?.gjemmested;

/** De som får avisa. */
export const faarAvis = (b: Gruppebrett, streker: Strek[]) =>
    spredning(streker, b.start, () => false).filter((id) => !erGjemmested(b, id));

export const alleFaar = (b: Gruppebrett, streker: Strek[]) =>
    faarAvis(b, streker).length === b.ledd.filter((l) => !l.gjemmested).length;

/** Alle som ryker når `id` blir tatt, i rekkefølge. Politiet finner gjemmestedet, men ikke dem som brukte det. */
export const tattMed = (b: Gruppebrett, streker: Strek[], id: string) =>
    spredning(streker, id, (n) => erGjemmested(b, n)).filter((n) => !erGjemmested(b, n));

/** Ingen vet hvem som blir tatt. Derfor prøver vi alltid det verste. */
export const verst = (b: Gruppebrett, streker: Strek[]) =>
    b.ledd
        .filter((l) => !l.gjemmested)
        .map((l) => tattMed(b, streker, l.id))
        .reduce((a, c) => (c.length > a.length ? c : a));

/** Kan de to kobles? Gir en kort grunn hvis ikke. */
export const hvorforIkke = (b: Gruppebrett, streker: Strek[], fra: string, til: string) => {
    if (erGjemmested(b, fra) && erGjemmested(b, til)) return 'Et gjemmested trenger folk';
    for (const id of [fra, til])
        if (erGjemmested(b, id) && naboer(streker, id).length >= PLASS)
            return 'Fullt. Høyst tre på hvert sted';
    return null;
};

const gjem = { navn: 'Gjemmested', gjemmested: true };

export const LITEN: Gruppebrett = {
    start: 'trykker',
    maksTatt: 2,
    ledd: [
        { id: 'trykker', navn: 'Trykkeren', x: 50, y: 14 },
        { id: 'gjem', ...gjem, x: 50, y: 48 },
        { id: 'kari', navn: 'Kari', x: 16, y: 40 },
        { id: 'nils', navn: 'Nils', x: 22, y: 82 },
        { id: 'aud', navn: 'Aud', x: 84, y: 40 },
        { id: 'olav', navn: 'Olav', x: 78, y: 82 },
    ],
};

export const STOR: Gruppebrett = {
    start: 'trykker',
    maksTatt: 2,
    ledd: [
        { id: 'trykker', navn: 'Trykkeren', x: 50, y: 10 },
        { id: 'gjem1', ...gjem, x: 34, y: 38 },
        { id: 'gjem2', ...gjem, x: 66, y: 62 },
        { id: 'kari', navn: 'Kari', x: 13, y: 20 },
        { id: 'aud', navn: 'Aud', x: 87, y: 20 },
        { id: 'nils', navn: 'Nils', x: 12, y: 56 },
        { id: 'olav', navn: 'Olav', x: 88, y: 46 },
        { id: 'liv', navn: 'Liv', x: 20, y: 88 },
        { id: 'arne', navn: 'Arne', x: 52, y: 88 },
        { id: 'ruth', navn: 'Ruth', x: 86, y: 86 },
    ],
};
