// Festningene: tre ringer av palisader inni hverandre, med én port i hver. Du tar porten, så gården og til
// slutt hallen, der sjefen sitter. De er laget for to til fire elever. Samme kode i spillet og på tjeneren.

import type { Land } from './kart';
import {
    LEDERNIVA,
    gjorLeder,
    gjorSjef,
    nyttKryp,
    styrkeFor,
    type Dyr,
    type Kryp,
    type Sjef,
    type Verv,
} from './kryp';
import type { Tingen } from './ting';

export type Festning = {
    /** Brukes i `gjort`, og må aldri endres. */
    id: string;
    navn: string;
    x: number;
    z: number;
    /** Retningen ut til den ytterste porten. */
    vend: number;
    land: Land;
    niva: number;
    sjef: Sjef;
    /** Dyrene tussene har med seg, og de store som står i gården. */
    dyr: Dyr;
    store: Dyr;
    penger: [number, number];
    ting: [Tingen, number][];
};
/** Plassen er sjekket: tørr, flat og langt fra vei, elv, steder og leirer. Nye legges til sist. */
export const FESTNINGER: Festning[] = [
    {
        id: 'skog',
        navn: 'Barkeborgen',
        x: -4190,
        z: -1370,
        vend: 0.9,
        land: 'skog',
        niva: 25,
        sjef: 'barke',
        dyr: 'ulv',
        store: 'troll',
        penger: [380, 460],
        ting: [
            ['jernbarre', 6],
            ['barre', 10],
            ['suppe', 4],
        ],
    },
];
export const RINGNAVN = ['Porten', 'Gården', 'Hallen'] as const;
/** Radien på hver ring, og hvor porten er, målt fra den ytterste. Du må gå et stykke rundt mellom hver port. */
export const RINGER = [
    { r: 37, port: 0 },
    { r: 25, port: 2.4 },
    { r: 14, port: 4.5 },
] as const;
/** Halve bredden på en port, i meter. */
export const PORT = 2.7;
/** Så lenge en ring holder seg tom etter at du har gått ut igjen eller sjefen er slått, i sekunder. */
export const RINGTID = 600;

export const festningNaer = (x: number, z: number, d: number) =>
    FESTNINGER.find((f) => Math.hypot(f.x - x, f.z - z) < d) ?? null;
/** Navnet på flokken i en ring, som `F0:2` for hallen i den første festningen. */
export const ringbo = (f: Festning, ring: number) => `F${FESTNINGER.indexOf(f)}:${ring}`;
/** Punktet `d` meter fra midten, i retningen `v` målt fra den ytterste porten. */
export const iFestning = (f: Festning, v: number, d: number) => ({
    x: f.x + Math.sin(f.vend + v) * d,
    z: f.z + Math.cos(f.vend + v) * d,
    r: f.vend + v,
});

/** Sirklene der trærne er hogd: borgen selv, og en sti inn mot porten så du ser den på lang avstand. */
export const ryddet = (f: Festning) => [
    { x: f.x, z: f.z, d: RINGER[0].r + 7 },
    ...[49, 58, 67].map((d, i) => ({ ...iFestning(f, RINGER[0].port, d), d: 9 - i })),
];
export const erRyddet = (x: number, z: number) => {
    const f = festningNaer(x, z, 90);
    return !!f && ryddet(f).some((q) => Math.hypot(q.x - x, q.z - z) < q.d);
};

/* ---------- én gang om dagen ---------- */
/** Dagnummeret hos eleven. En ny dag begynner ved midnatt, norsk tid. */
export const dagnummer = (naa = Date.now()) => {
    const d = new Date(naa).toLocaleDateString('sv-SE', { timeZone: 'Europe/Oslo' });
    return Math.round(Date.parse(`${d}T00:00:00Z`) / 86400000);
};
type Gjort = Record<string, number>;
export const tattIDag = (gjort: Gjort, f: Festning, dag = dagnummer()) =>
    gjort[`festdag:${f.id}`] === dag;

/* ---------- de som bor der ---------- */
/** Alle i én ring, på plass. I hallen er sjefen den første. */
export const fyllRing = (f: Festning, ring: number): Kryp[] => {
    const ut: Kryp[] = [],
        ny = (dyr: Dyr, v: number, d: number, verv?: Verv, niva = f.niva) => {
            const p = iFestning(f, v, d),
                k = nyttKryp(dyr, p.x, p.z, styrkeFor(niva));
            k.r = p.r;
            k.land = f.land;
            k.bo = ringbo(f, ring);
            if (verv) k.verv = verv;
            if (verv !== 'vakt') k.vaken = 0.55;
            ut.push(k);
            return k;
        },
        /** Tre sammen, så du kan ta en gruppe om gangen. */
        gruppe = (v: number, d: number, l: [Dyr, Verv?][]) =>
            l.forEach(([dyr, verv], i) =>
                ny(dyr, v + ((i - 1) * 2.2) / d, d + (i === 1 ? 1.6 : 0), verv)
            );
    if (ring === 0) {
        for (const s of [-1, 1]) ny('tusse', s * 0.1, RINGER[0].r + 4, 'vakt');
        gruppe(0.75, 31, [['tusse', 'skjold'], ['tusse', 'kaster'], [f.dyr]]);
        gruppe(1.5, 31, [['tusse'], ['tusse', 'skjold'], ['tusse', 'kaster']]);
        gruppe(-0.9, 31, [[f.dyr], ['tusse', 'kaster'], [f.dyr]]);
        ny('tusse', RINGER[1].port, 28.5, 'vakt');
    } else if (ring === 1) {
        gruppe(2.9, 19.5, [
            ['tusse', 'skjold'],
            ['tusse', 'kaster'],
            ['tusse', 'skjold'],
        ]);
        gruppe(1.4, 19.5, [[f.dyr], ['tusse', 'kaster'], [f.dyr]]);
        ny(f.store, 3.65, 19.5);
        ny('tusse', 4.35, 17.4, 'vakt');
        gjorLeder(ny('tusse', 4.7, 19, undefined, f.niva + LEDERNIVA));
        ny('tusse', 5, 18.5, 'kaster');
    } else {
        const inn = RINGER[2].port + Math.PI;
        gjorSjef(ny(f.store, inn, 5.5, undefined, f.niva + LEDERNIVA), f.sjef);
        // Han ser mot døra.
        ut[0].r = f.vend + RINGER[2].port;
        for (const s of [-1, 1]) {
            ny('tusse', inn + s * 1.3, 9, 'skjold');
            ny('tusse', inn + s * 0.7, 10.5, 'kaster');
        }
    }
    return ut;
};
