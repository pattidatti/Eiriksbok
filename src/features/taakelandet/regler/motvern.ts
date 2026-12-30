// Vern: du løfter skjoldet rett før slaget kommer. Treffer det skjoldet, vakler monsteret, og neste slag er dobbelt.

import { vinkel } from './tall';

/** Så lenge skjoldet er oppe, og så lenge du må vente før neste gang. Treffer noe skjoldet, går det fortere. */
export const VERNTID = 0.6,
    VERNVENT = 6,
    VERNVENT_TRAFF = 3,
    /** Så lenge etter et vern at neste slag er dobbelt. */
    MOTSLAGTID = 3,
    MOTSLAG = 2;
/** Skjoldet dytter akkurat så hardt. Ingenting annet gjør det, så slik kjenner `skad` det igjen, også på tjeneren. */
export const VERNDYTT = 11.25;
/** Hvor lenge den vakler. De store kommer seg fortere. */
export const VAKLER = 1.6,
    VAKLER_STOR = 0.8;
/** Kommer slaget forfra? Skjoldet dekker ikke ryggen. */
export const dekkerVern = (r: number, x: number, z: number, fraX: number, fraZ: number) =>
    Math.hypot(fraX - x, fraZ - z) < 0.8 ||
    Math.abs(vinkel(r, Math.atan2(fraX - x, fraZ - z))) < 1.9;
