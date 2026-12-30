// De bitte små funnene: en varde, en støvel med mynter, et fuglereir. De trenger ikke et
// eget sted, og kan plukkes på et øyeblikk. Hvor de ligger, er likt for alle. Hva du har tatt, er ditt.

import { UTKIKKEN, bakke, elvVed, hoyde, landIPunkt, vannflate, veiVed, type Land } from './kart';
import { funnRundt, opptatt } from './funn';
import { vedOya } from './oya';
import { lagTilfeldig, rutetall } from './tall';

export type Bitslag =
    | 'gjerde'
    | 'varde'
    | 'gravhaug'
    | 'stovel'
    | 'reir'
    | 'bikube'
    | 'rune'
    | 'garn'
    | 'hjul'
    | 'soppring'
    | 'flaske'
    | 'skremsel'
    | 'oksestubbe'
    | 'snare'
    | 'alter'
    | 'lossekk'
    | 'baalplass';
type Info = {
    navn: string;
    /** Det som står på knappen. Uten tekst skjer det av seg selv når du kommer nær. */
    tekst?: string;
    /** Det du får høre den første gangen. Noen av dem har noe eget å si, og da står det ingenting her. */
    svar?: string;
    /** Hvor nær du må være, og hvor mye plass den tar. */
    rad: number;
    vekt: number;
    /** Noen hører til ved vann, og noen bare i noen land. */
    vann?: boolean;
    land?: Land[];
};
// prettier-ignore
export const BITSLAG: Record<Bitslag, Info> = {
    gjerde:     { navn: 'Et gammelt gjerde', svar: 'Skjerfet er varmt ennå. Hvem hadde det på seg?',      tekst: 'Ta skjerfet',         rad: 2.8, vekt: 1,   land: ['dal', 'skog', 'kyst'] },
    varde:      { navn: 'En varde', svar: 'Steinen din ligger øverst nå. Ikke nys.',               tekst: 'Legg på en stein',    rad: 1,   vekt: 1.1 },
    gravhaug:   { navn: 'En gravhaug', svar: 'Han der inne trenger ikke pengene lenger.',            tekst: 'Kikk inn i haugen',   rad: 3.4, vekt: 0.8 },
    stovel:     { navn: 'En støvel', svar: 'Mynter i støvelen. Det må ha gnagd.',              tekst: 'Tøm støvelen',        rad: 0.5, vekt: 1.1 },
    reir:       { navn: 'Et fuglereir', svar: 'Skjæra stjal mynter. Nå stjal du dem fra skjæra.',           tekst: 'Se i reiret',         rad: 0.7, vekt: 1,   land: ['dal', 'skog', 'kyst', 'taake'] },
    bikube:     { navn: 'En bikube',              tekst: 'Ta honning',          rad: 1,   vekt: 0.8, land: ['dal', 'skog'] },
    rune:       { navn: 'En runestein',           tekst: 'Legg øret inntil',    rad: 0.9, vekt: 0.9 },
    garn:       { navn: 'Et fiskegarn', svar: 'Tre fisker. Den som eier garnet, får bare lukta.',           tekst: 'Plukk ut fisken',     rad: 2,   vekt: 5,   vann: true },
    hjul:       { navn: 'Et ødelagt hjul', svar: 'Vogna skulle rundt trollet. Nesten.',        tekst: 'Let i vraket',        rad: 1.4, vekt: 0.9 },
    soppring:   { navn: 'En soppring', svar: 'Sopper spretter. Nå vet du det.',                                          rad: 1.9, vekt: 0.9, land: ['dal', 'skog', 'taake'] },
    flaske:     { navn: 'En flaske med brev',     tekst: 'Les brevet',          rad: 0.4, vekt: 4,   vann: true },
    skremsel:   { navn: 'Et fugleskremsel', svar: 'Mynter under hatten. Kråkene visste det hele tida.',       tekst: 'Løft på hatten',      rad: 0.9, vekt: 0.8, land: ['dal', 'kyst', 'skog'] },
    oksestubbe: { navn: 'En øks i en stubbe', svar: 'Øksa satt fast i ti år. Så kom du.',     tekst: 'Dra løs øksa',        rad: 1.2, vekt: 0.9, land: ['dal', 'skog', 'kyst'] },
    snare:      { navn: 'En snare', svar: 'Kaninen så seg ikke tilbake. Ikke et takk engang.',               tekst: 'Slipp kaninen fri',   rad: 0.8, vekt: 0.8, land: ['dal', 'skog'] },
    alter:      { navn: 'Et lite alter', svar: 'Lysene brenner. Ingen husker hvem de er for.',          tekst: 'Tenn lysene',         rad: 1,   vekt: 0.8 },
    baalplass:  { navn: 'En gammel bålplass',     tekst: 'Tenn bålet',          rad: 1.1, vekt: 1.1 },
    lossekk:    { navn: 'En glemt sekk', svar: 'Noen løp så fort at sekken ble igjen.',          tekst: 'Åpne sekken',         rad: 0.5, vekt: 0.9 },
};
export type Bit = { id: string; slag: Bitslag; x: number; z: number; r: number; fro: number };
export const BITRUTE = 34;
/** Disse gjør noe: viser vei, gir varme, hopper eller løper. De andre ga bare noen mynter, så dem er det få av. */
const GJOR_NOE: Bitslag[] = ['rune', 'flaske', 'baalplass', 'snare', 'bikube', 'soppring'];
/** Bare ett av så mange av de andre er igjen. */
const SJELDEN = 8;
const SLAG = Object.keys(BITSLAG) as Bitslag[],
    LANDENE: Land[] = ['dal', 'skog', 'kyst', 'fjell', 'ild', 'taake'],
    V = new Float32Array(6),
    kjent = new Map<string, Bit | null>();

/** Det lille funnet i en rute, eller null. */
export const bitI = (i: number, j: number): Bit | null => {
    const id = `${i},${j}`,
        har = kjent.get(id);
    if (har !== undefined) return har;
    if (kjent.size > 4000) kjent.clear();
    const b = lagBit(i, j, id);
    kjent.set(id, b);
    return b;
};
const lagBit = (i: number, j: number, id: string): Bit | null => {
    // På øya der alle begynner, står alt akkurat der det er satt.
    if (vedOya((i + 0.5) * BITRUTE, (j + 0.5) * BITRUTE)) return null;
    const r = lagTilfeldig(Math.floor(rutetall(i, j, 211) * 1e9)),
        // Tettest rundt der alle begynner.
        naer = Math.hypot((i + 0.5) * BITRUTE + 60, (j + 0.5) * BITRUTE - 170) < 420;
    if (r() > (naer ? 0.74 : 0.54)) return null;
    for (let n = 0; n < 5; n++) {
        const x = (i + 0.1 + r() * 0.8) * BITRUTE,
            z = (j + 0.1 + r() * 0.8) * BITRUTE,
            h = hoyde(x, z);
        if (h < 1.2 || vannflate(x, z) > h - 0.25 || opptatt(x, z, 0)) continue;
        if (Math.hypot(x - UTKIKKEN.x, z - UTKIKKEN.z) < 60) continue;
        // Enga der alle lander, er for kista med skjøtet.
        if (Math.hypot(x + 128, z - 152) < 24) continue;
        if (veiVed(x, z).d < 5.5) continue;
        let bratt = 0;
        for (const [a, c] of [
            [2, 0],
            [-2, 0],
            [0, 2],
            [0, -2],
        ])
            bratt = Math.max(bratt, Math.abs(bakke(x + a, z + c) - h));
        if (bratt > 0.75) continue;
        if (funnRundt(x, z, 26).length) continue;
        const e = elvVed(x, z),
            vaatt =
                e.d < e.bred + 9 ||
                [0, 1, 2, 3, 4, 5].some((k) => {
                    const a = x + Math.sin(k * 1.047) * 9,
                        c = z + Math.cos(k * 1.047) * 9;
                    return vannflate(a, c) > hoyde(a, c);
                }),
            w = landIPunkt(x, z, V);
        let land = 0;
        for (let k = 1; k < 6; k++) if (w[k] > w[land]) land = k;
        const kan = SLAG.filter(
                (s) =>
                    (!BITSLAG[s].vann || vaatt) &&
                    (!BITSLAG[s].land || BITSLAG[s].land!.includes(LANDENE[land]))
            ),
            sum = kan.reduce((a, s) => a + BITSLAG[s].vekt, 0);
        let q = r() * sum;
        const slag = kan.find((s) => (q -= BITSLAG[s].vekt) < 0) ?? 'varde',
            v = r() * 6.283,
            fro = Math.floor(r() * 1e6);
        if (!GJOR_NOE.includes(slag) && fro % SJELDEN) return null;
        return { id, slag, x, z, r: v, fro };
    }
    return null;
};
export const biterRundt = (x: number, z: number, d: number): Bit[] => {
    const ut: Bit[] = [];
    for (let i = Math.floor((x - d) / BITRUTE); i <= Math.floor((x + d) / BITRUTE); i++)
        for (let j = Math.floor((z - d) / BITRUTE); j <= Math.floor((z + d) / BITRUTE); j++) {
            const b = bitI(i, j);
            if (b && Math.hypot(b.x - x, b.z - z) <= d) ut.push(b);
        }
    return ut;
};
