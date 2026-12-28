/* Slik beskrives en stil med byggeklosser. Hver kloss er én linje, delt med |.

   Trommer og perkusjon: navn | kraft | slag
   Bass:                 navn | kraft | lyd | toner
   Akkorder:             navn | kraft | lyd | akkordtype | rytme
   Melodi:               navn | kraft | lyd | toner

   Kraft er 1 (rolig), 2 (vanlig) eller 3 (full fart). */

export interface StyleSpec {
    id: string;
    name: string;
    text: string;
    /** Fargene på flisa på startsiden. */
    tile: string;
    bpm: number;
    key: string;
    swing?: number;
    progression: string;
    kit: string;
    /** Hvor mye resten av låta dukker for basstromma. */
    pump?: number;
    fills: string[];
    drums: string[];
    perc: string[];
    bass: string[];
    chords: string[];
    melody: string[];
}
