// Alle scenene hendelseslederen kan velge mellom. Hva som skjer i dem, står i hendelser/.
import type { Kort } from './regissor';
import { JOBBKORT } from './jobbkamper';
import { klem } from './tall';

// prettier-ignore
export const KORT: Kort[] = [
    // Rolige: bare vakkert å se på.
    { id: 'flokken',    stemning: 'rolig',     tid: 'alltid',   vekt: 1,   hvile: 420 },
    { id: 'staerene',   stemning: 'rolig',     tid: 'skumring', vekt: 2,   hvile: 700 },
    { id: 'hjortekamp', stemning: 'rolig',     tid: 'alltid',   vekt: 1,   hvile: 600 },
    // Lokkende: noe å undersøke.
    { id: 'treet',      stemning: 'lokkende',  tid: 'alltid',   vekt: 1,   hvile: 600 },
    { id: 'baalet',     stemning: 'lokkende',  tid: 'alltid',   vekt: 1.1, hvile: 500 },
    { id: 'kraakene',   stemning: 'lokkende',  tid: 'dag',      vekt: 1.1, hvile: 500 },
    { id: 'ungen',      stemning: 'lokkende',  tid: 'alltid',   vekt: 0.6, hvile: 1200, utetid: 200, monstre: true },
    { id: 'tyvene',     stemning: 'lokkende',  tid: 'alltid',   vekt: 1.1, hvile: 600, utetid: 260, monstre: true },
    { id: 'sporene',    stemning: 'lokkende',  tid: 'alltid',   vekt: 1,   hvile: 700, utetid: 420, monstre: true },
    { id: 'lyktetog',   stemning: 'lokkende',  tid: 'natt',     vekt: 1.5, hvile: 700 },
    // Skumle: du blir redd før du vet hvorfor.
    { id: 'raset',      stemning: 'skummel',   tid: 'alltid',   vekt: 0.9, hvile: 700, utetid: 600, monstre: true },
    { id: 'folgeren',   stemning: 'skummel',   tid: 'natt',     vekt: 1.7, hvile: 420, utetid: 200, monstre: true },
    { id: 'gjenganger', stemning: 'skummel',   tid: 'natt',     vekt: 1.2, hvile: 800 },
    // Kamp: noen trenger deg, eller vil deg vondt.
    { id: 'jakten',     stemning: 'kamp',      tid: 'alltid',   vekt: 1.1, hvile: 500, utetid: 240, monstre: true },
    { id: 'overfallet', stemning: 'kamp',      tid: 'alltid',   vekt: 1.2, hvile: 600, utetid: 300, monstre: true, vei: 'ved' },
    { id: 'sauetroll',  stemning: 'kamp',      tid: 'alltid',   vekt: 1,   hvile: 700, utetid: 780, monstre: true },
    { id: 'krigen',     stemning: 'kamp',      tid: 'alltid',   vekt: 0.9, hvile: 600, utetid: 420, monstre: true, vei: 'borte' },
    // Belønning: flaks, og folk som er snille.
    { id: 'skattetusse', stemning: 'belonning', tid: 'alltid',  vekt: 1.1, hvile: 500, utetid: 150, monstre: true },
    { id: 'kramkaren',  stemning: 'belonning', tid: 'alltid',   vekt: 1,   hvile: 700 },
    { id: 'vandreren',  stemning: 'belonning', tid: 'dag',      vekt: 1,   hvile: 700 },
];
/** De som hører til historien. Regissøren velger dem aldri, men har de monstre, kjenner tjeneren dem, så dere kan
 * være sammen om dem. */
export const ENGTYVER: Kort = {
    id: 'engtyvene',
    stemning: 'lokkende',
    tid: 'alltid',
    vekt: 0,
    hvile: 0,
    monstre: true,
    historie: true,
};
/** Edderkoppene som passer på Vetle i skogen ved Skogkanten. De kommer når du brenner den første tråden. */
export const VEVVAKT: Kort = { ...ENGTYVER, id: 'vevvakt' };
/** Kampene i historien i Åsene, i den rekkefølgen de kommer. Se aasfolk.ts. */
const strid = (id: string, niva: number): Kort => ({ ...ENGTYVER, id, niva, stemning: 'kamp' });
/** Så mange nivåer over det vanlige kan en kamp i en historie bli, når den som kommer er sterk. */
const OPP = 4,
    SJEFOPP = 1;
export const kampniva = (k: Kort, niva: number) =>
    klem(niva, k.niva ?? 1, (k.niva ?? 1) + (k.sjef ? SJEFOPP : OPP));
export const AASVOGN = strid('aasvogn', 4),
    AASVARDE = strid('aasvarde', 5),
    AASSPEIL = strid('aasspeil', 5),
    AASLOKK = strid('aaslokk', 6),
    AASLEIR = strid('aasleir', 6),
    AASGRIND = strid('aasgrind', 6),
    GNEISTEN: Kort = { ...strid('gneisten', 7), sjef: true },
    AASULVER = strid('aasulver', 7),
    AASTROLL = strid('aastroll', 7);
/** Kampene ved Elva. Se elvfolk.ts. */
export const ELVBRYGGE = strid('elvbrygge', 8),
    ELVULVER = strid('elvulver', 8),
    ELVLEIR = strid('elvleir', 9),
    ELVTROLL = strid('elvtroll', 9),
    ELVBAAT = strid('elvbaat', 9),
    ANDERS: Kort = { ...strid('anders', 10), sjef: true };
/** Kampene om Svartboka. Se trollfolk.ts. */
export const BOKBAAL = strid('bokbaal', 12),
    BOKGRAV = strid('bokgrav', 12),
    BOKHAAND = strid('bokhaand', 13),
    BOKRING = strid('bokring', 13),
    BOKSKRIVER: Kort = { ...strid('bokskriver', 13), sjef: true };
/** Kampene om huset til Rusk. Se husfolk.ts. */
export const HUSPORT = strid('husport', 16),
    HUSHULL = strid('hushull', 16),
    HUSSTI = strid('hussti', 17),
    HUSSNELLE = strid('hussnelle', 17),
    NOSTEMOR: Kort = { ...strid('nostemor', 18), sjef: true };
/** Kort som ikke ligger i bunken, men som tjeneren må kjenne. */
export const EGNE_KORT = [
    ENGTYVER,
    VEVVAKT,
    AASVOGN,
    AASVARDE,
    AASSPEIL,
    AASLOKK,
    AASLEIR,
    AASGRIND,
    GNEISTEN,
    AASULVER,
    AASTROLL,
    ELVBRYGGE,
    ELVULVER,
    ELVLEIR,
    ELVTROLL,
    ELVBAAT,
    ANDERS,
    BOKBAAL,
    BOKGRAV,
    BOKHAAND,
    BOKRING,
    BOKSKRIVER,
    HUSPORT,
    HUSHULL,
    HUSSTI,
    HUSSNELLE,
    NOSTEMOR,
    ...JOBBKORT,
];
