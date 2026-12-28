import type { EnhetType } from './typer';

/** Tegnet i en rute på 24 x 24. */
export const IKON: Record<EnhetType, string> = {
    spyd: 'M4 20 L16 8 M20 4 L13 7.5 L16.5 11 Z',
    sverd: 'M8.5 15.5 L20 4 M6 12 L12 18 M4 20 L8.5 15.5',
    bue: 'M8 3 C19 7 19 17 8 21 M8 3 L8 21 M3 12 L21 12 M18 9 L21 12 L18 15',
    rytter: 'M7 21 L18 21 C19 13 17 6 11.5 4.5 L10.5 2 L8.5 5.5 L3.5 12 L6 14.5 L11 12 C11 15.5 7 16.5 7 21 Z',
};
