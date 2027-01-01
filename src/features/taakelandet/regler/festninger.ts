// Festningene: Barkeborgen av tømmer, et skipsvrak, ei ishule, en steinborg og et tårn. Hver har tre deler. Du tar
// den ytterste, så den neste og til slutt salen, der sjefen er. De er laget for to til fire elever. Samme kode i spillet og på tjeneren.

import { BORGPLASSER, fraPlan, tilPlan, type Borgplass } from './borgplan';
import type { Land } from './kart';
import {
    LEDERNIVA,
    SJEFER,
    giSlekt,
    gjorLeder,
    gjorSjef,
    nyttKryp,
    styrkeFor,
    type Dyr,
    type Kryp,
    type Sjef,
    type Verv,
} from './kryp';
import { slektIFlokk } from './slekter';
import type { Tingen } from './ting';

/** Noen som står sammen: hvor (retning og meter fra midten), og hvem. */
export type Gruppe = [v: number, d: number, hvem: [Dyr, Verv?][], leder?: 'leder'];
export type Festningsdel = {
    navn: string;
    /** Det du får vite når delen er tatt. */
    tatt: string;
    folk: Gruppe[];
};
/** En rund palisade: hvor stor den er, og hvor portene er, målt fra den ytterste. */
export type Palisade = { r: number; porter: number[] };
export type Festning = {
    /** Brukes i `gjort`, og må aldri endres. */
    id: string;
    navn: string;
    x: number;
    z: number;
    /** Retningen ut mot den som kommer. */
    vend: number;
    land: Land;
    niva: number;
    sjef: Sjef;
    /** Den ytterste først. Sjefen er i den siste. */
    deler: [Festningsdel, Festningsdel, Festningsdel];
    /** Barkeborgen er tre palisader inni hverandre. De andre har en egen grunnplan. */
    palisader?: [Palisade, Palisade, Palisade];
    borg?: Borgplass;
    penger: [number, number];
    ting: [Tingen, number][];
};
const T: [Dyr, Verv?] = ['tusse'],
    VAKT: [Dyr, Verv?] = ['tusse', 'vakt'],
    KAST: [Dyr, Verv?] = ['tusse', 'kaster'],
    SKJOLD: [Dyr, Verv?] = ['tusse', 'skjold'],
    DRAUG: [Dyr, Verv?] = ['draug'],
    ULV: [Dyr, Verv?] = ['ulv'],
    EDD: [Dyr, Verv?] = ['edderkopp'],
    TROLL: [Dyr, Verv?] = ['troll'];
const plassen = (id: string) => BORGPLASSER.find((b) => b.id === id)!,
    borg = (id: string) => {
        const b = plassen(id);
        return { id, x: b.x, z: b.z, vend: b.vend, borg: b };
    },
    /** En gruppe på et punkt i grunnplanen. */
    i = (x: number, z: number, hvem: [Dyr, Verv?][], leder?: 'leder'): Gruppe => [
        Math.atan2(x, z),
        Math.hypot(x, z),
        hvem,
        leder,
    ],
    /** De som står på hver side av sjefen i salen: vinkelen ut fra ham, og meter fra midten. */
    sal = (id: string, l: [number, number, [Dyr, Verv?]][]): Gruppe[] => {
        const h = plassen(id).plan.hall;
        return l.flatMap(([v, d, hvem]) =>
            [-1, 1].map((s) => {
                const r = h.dor + Math.PI + s * v;
                return i(h.x + Math.sin(r) * d, h.z + Math.cos(r) * d, [hvem]);
            })
        );
    };
/** Plassene er sjekket: tørre, flate og langt fra vei, elv, steder og leirer. Nye legges til sist. */
// prettier-ignore
export const FESTNINGER: Festning[] = [
    {
        id: 'skog', navn: 'Barkeborgen', x: -4190, z: -1370, vend: 0.9, land: 'skog', niva: 25, sjef: 'barke',
        palisader: [{ r: 37, porter: [0] }, { r: 25, porter: [2.4] }, { r: 14, porter: [4.5] }],
        deler: [
            {
                navn: 'Porten', tatt: 'Porten er tatt! Finn veien inn i gården.',
                folk: [[-0.1, 41, [VAKT]], [0.1, 41, [VAKT]], [0.75, 31, [SKJOLD, KAST, ULV]], [1.5, 31, [T, SKJOLD, KAST]], [-0.9, 31, [ULV, KAST, ULV]], [2.4, 28.5, [VAKT]]],
            },
            {
                navn: 'Gården', tatt: 'Gården er tatt!',
                folk: [[2.9, 19.5, [SKJOLD, KAST, SKJOLD]], [1.4, 19.5, [ULV, KAST, ULV]], [3.65, 19.5, [TROLL]], [4.35, 17.4, [VAKT]], [4.7, 19, [T], 'leder'], [5, 18.5, [KAST]]],
            },
            {
                navn: 'Hallen', tatt: '',
                folk: [[4.5 + Math.PI - 1.3, 9, [SKJOLD]], [4.5 + Math.PI + 1.3, 9, [SKJOLD]], [4.5 + Math.PI - 0.7, 10.5, [KAST]], [4.5 + Math.PI + 0.7, 10.5, [KAST]]],
            },
        ],
        penger: [380, 460], ting: [['jernbarre', 6], ['barre', 10], ['suppe', 4]],
    },
    {
        // Et kjempeskip som knakk da det gikk på land. Du går inn gjennom hullet i baugen og bakover.
        ...borg('kyst'), navn: 'Vrakborgen', land: 'kyst', niva: 37, sjef: 'draug',
        deler: [
            {
                navn: 'Baugen', tatt: 'Baugen er tatt! Klatre inn i lasterommet.',
                folk: [i(13.4, 37.2, [VAKT]), i(11.6, 42.4, [VAKT]), i(-1.5, 40, [DRAUG, KAST, DRAUG]), i(-4, 31, [KAST, SKJOLD, KAST]), i(6, 27, [DRAUG, KAST, DRAUG]), i(6, 19, [KAST, SKJOLD, KAST]), i(-9.5, 18, [VAKT])],
            },
            {
                navn: 'Lasterommet', tatt: 'Lasterommet er tatt!',
                folk: [i(4, 9.2, [SKJOLD, KAST, DRAUG]), i(7, -1.6, [DRAUG, KAST, SKJOLD]), i(-8, -1.6, [TROLL]), i(-8, -12.6, [DRAUG], 'leder'), i(3.4, -13.5, [VAKT])],
            },
            { navn: 'Kahytta', tatt: '', folk: sal('kyst', [[1.3, 9.5, SKJOLD], [0.7, 10.7, KAST]]) },
        ],
        penger: [620, 740], ting: [['jernbarre', 8], ['barre', 14], ['gullskaal', 1], ['fiskesuppe', 4]],
    },
    {
        // Ei hule inne i isbreen. Ulvene kommer mot deg i trange ganger, og det er tak over deg hele veien.
        ...borg('fjell'), navn: 'Frostgapet', land: 'fjell', niva: 46, sjef: 'fimbul',
        deler: [
            {
                navn: 'Kjeften', tatt: 'Kjeften er tatt! Gangen går lenger inn i isen.',
                folk: [i(4.6, 50, [VAKT]), i(11.4, 50, [VAKT]), i(17, 20, [ULV, ULV, ULV]), i(16, 28.5, [SKJOLD, KAST, SKJOLD]), i(3, 20, [ULV, ULV, ULV]), i(-5, 32, [ULV, ULV, ULV]), i(-9, 25.5, [TROLL]), i(0, 26, [VAKT])],
            },
            {
                navn: 'Hiet', tatt: 'Hiet er tatt!',
                folk: [i(-22, 8, [ULV, ULV, ULV]), i(-31, 1, [TROLL]), i(-19, -4, [ULV, ULV, ULV]), i(-33, -10, [TROLL]), i(-27, -15, [ULV], 'leder'), i(-14, -15.6, [VAKT])],
            },
            { navn: 'Gapet', tatt: '', folk: sal('fjell', [[1.4, 10, ULV], [0.8, 12, ULV]]) },
        ],
        penger: [820, 960], ting: [['jernbarre', 14], ['iskrystall', 10], ['skinn', 8], ['suppe', 6]],
    },
    {
        // En firkantet borg av stein. Lavaen renner tvers gjennom den, og bare ei bru går over.
        ...borg('ild'), navn: 'Slaggverket', land: 'ild', niva: 65, sjef: 'slagg',
        deler: [
            {
                navn: 'Forgården', tatt: 'Forgården er tatt! Brua over lavaen er fri.',
                folk: [i(-4.2, 38.5, [VAKT]), i(4.2, 38.5, [VAKT]), i(-20, 26, [T, SKJOLD, KAST]), i(18, 27, [T, SKJOLD, KAST]), i(-25, 17.5, [KAST, T, SKJOLD]), i(4, 18, [KAST, T, SKJOLD]), i(-8, 21, [TROLL]), i(24, 17, [TROLL]), i(29, 21, [VAKT])],
            },
            {
                navn: 'Smia', tatt: 'Smia er tatt! Rampa går opp til Ovnen.',
                folk: [i(8, 1, [SKJOLD, KAST, SKJOLD]), i(-18, -1, [T, KAST, T]), i(-24, -17, [TROLL], 'leder'), i(-17, -28, [SKJOLD, KAST, SKJOLD]), i(-6, -14.5, [VAKT])],
            },
            { navn: 'Ovnen', tatt: '', folk: sal('ild', [[1.35, 9.5, T], [0.75, 11, KAST]]) },
        ],
        penger: [1250, 1450], ting: [['varmestein', 14], ['jernbarre', 16], ['gullskaal', 2], ['suppe', 8]],
    },
    {
        // Et tårn der veien går to ganger rundt på utsiden. Vevmora venter på toppen, tjueto meter opp.
        ...borg('taake'), navn: 'Spinnerborgen', land: 'taake', niva: 85, sjef: 'vev',
        deler: [
            {
                navn: 'Første runde', tatt: 'Den første runden er tatt! Fortsett oppover.',
                folk: [[0.05, 39, [VAKT]], [0.23, 39, [VAKT]], [1.05, 30.6, [EDD, EDD, EDD]], [1.95, 30.6, [ULV, EDD, ULV]], [2.95, 30.6, [EDD, EDD, EDD]], [3.95, 30.6, [EDD, ULV, EDD]], [4.9, 30.6, [EDD, EDD, EDD]], [5.6, 30.6, [VAKT]]],
            },
            {
                navn: 'Andre runde', tatt: 'Du er nesten på toppen!',
                folk: [[0.8, 22.2, [EDD, EDD, EDD]], [1.9, 22.2, [EDD, EDD, EDD]], [3, 22.2, [ULV, ULV, ULV]], [4.1, 22.2, [EDD], 'leder'], [4.9, 22.2, [VAKT]]],
            },
            { navn: 'Toppen', tatt: '', folk: sal('taake', [[1.4, 10.5, EDD], [0.8, 12, EDD]]) },
        ],
        penger: [2100, 2500], ting: [['stjernemalm', 14], ['silke', 15], ['gullskaal', 4], ['suppe', 8]],
    },
];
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

/** Salen til sjefen: midten, hvor stor den er, og retningen bort til døra. */
export const salen = (f: Festning) => {
    if (!f.borg)
        return { x: f.x, z: f.z, r: f.palisader![2].r, dor: f.vend + f.palisader![2].porter[0] };
    const h = f.borg.plan.hall;
    return { ...fraPlan(f.borg, h.x, h.z), r: h.r, dor: f.vend + h.dor };
};
/** Portene du kommer til først, og retningen ut fra dem. */
export const ytterporter = (f: Festning) =>
    f.borg
        ? f.borg.plan.porter
              .filter((p) => !p.del)
              .map((p) => ({ ...fraPlan(f.borg!, p.x, p.z), r: f.vend + p.v }))
        : f.palisader![0].porter.map((v) => iFestning(f, v, f.palisader![0].r));
/** Så langt fra midten borgen rekker. */
export const rekkevidde = (f: Festning) => f.borg?.plan.r ?? f.palisader![0].r;
/** Hvilken del punktet er i: 0, 1 eller 2 for salen. -1 er utenfor. */
export const delVed = (f: Festning, x: number, z: number) => {
    if (f.borg) return f.borg.plan.del(...tilPlan(f.borg, x, z));
    const d = Math.hypot(x - f.x, z - f.z);
    return f.palisader!.filter((q) => d < q.r).length - 1;
};

/** Sirklene der trærne er hogd: borgen selv, og en sti inn mot porten så du ser den på lang avstand. */
export const ryddet = (f: Festning) => [
    { x: f.x, z: f.z, d: rekkevidde(f) + 7 },
    ...ytterporter(f).flatMap((p) =>
        [12, 21, 30, 38, 46].map((d, n) => ({
            x: p.x + Math.sin(p.r) * d,
            z: p.z + Math.cos(p.r) * d,
            r: p.r,
            d: 9 - n * 0.7,
        }))
    ),
];
export const erRyddet = (x: number, z: number) => {
    const f = festningNaer(x, z, 110);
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
            if (verv !== 'vakt') giSlekt(k, slektIFlokk(dyr, f.land, niva, p.x, p.z, ut.length));
            if (verv !== 'vakt') k.vaken = 0.55;
            ut.push(k);
            return k;
        };
    if (ring === 2) {
        const h = salen(f),
            k = nyttKryp(
                SJEFER[f.sjef].dyr,
                h.x - Math.sin(h.dor) * 5.5,
                h.z - Math.cos(h.dor) * 5.5,
                styrkeFor(f.niva + LEDERNIVA)
            );
        gjorSjef(k, f.sjef);
        // Han ser mot døra.
        k.r = h.dor;
        k.land = f.land;
        k.bo = ringbo(f, ring);
        k.vaken = 0.55;
        ut.push(k);
    }
    for (const [v, d, hvem, leder] of f.deler[ring].folk)
        hvem.forEach(([dyr, verv], i) => {
            // Tre sammen står i en liten bue, så du kan ta én gruppe om gangen.
            const n = (i - (hvem.length - 1) / 2) * 2.2,
                k = ny(
                    dyr,
                    v + n / d,
                    d + (hvem.length > 1 && !n ? 1.6 : 0),
                    verv,
                    f.niva + (leder ? LEDERNIVA : 0)
                );
            if (leder) gjorLeder(k);
        });
    return ut;
};
