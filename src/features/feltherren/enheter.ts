// De fire avdelingene. Alle tall som styrer balansen mellom dem bor her.

import type { EnhetType } from './typer';

export interface EnhetData {
    navn: string;
    kost: number;
    fart: number;
    angrep: number;
    vern: number;
    /** Hvor mye pilene biter. */
    pilskade: number;
    /** Det viktigste, i tre ord. */
    kort: string;
}

export const ENHETER: Record<EnhetType, EnhetData> = {
    spyd: {
        navn: 'Spydmenn',
        kost: 100,
        fart: 30,
        angrep: 1.45,
        vern: 1.15,
        pilskade: 0.9,
        kort: 'Stopper hester',
    },
    sverd: {
        navn: 'Sverdmenn',
        kost: 150,
        fart: 27,
        angrep: 2.1,
        vern: 1.35,
        pilskade: 0.65,
        kort: 'Best i nærkamp',
    },
    bue: {
        navn: 'Bueskyttere',
        kost: 110,
        fart: 33,
        angrep: 0.75,
        vern: 0.75,
        pilskade: 1.1,
        kort: 'Skyter langt',
    },
    rytter: {
        navn: 'Ryttere',
        kost: 200,
        fart: 74,
        angrep: 1.9,
        vern: 1.15,
        pilskade: 1.2,
        kort: 'Slå bakfra!',
    },
};

export const ENHET_TYPER: EnhetType[] = ['spyd', 'sverd', 'bue', 'rytter'];

export const REKKEVIDDE = 200;
export const PILER = 34;

export const prisPaa = (typer: EnhetType[]) =>
    typer.reduce((sum, type) => sum + ENHETER[type].kost, 0);

export const tell = (typer: EnhetType[]) => {
    const antall: Record<EnhetType, number> = { spyd: 0, sverd: 0, bue: 0, rytter: 0 };
    for (const type of typer) antall[type]++;
    return antall;
};
