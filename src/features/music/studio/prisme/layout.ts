/* Slik ligger bølgetabellene i minnet. Lydtråden og tables.ts må være enige om dette. */

export const FRAMES = 32;
export const SIZE = 2048;
/** Lengden på hver utgave. Den første har alle overtonene. */
export const MIP_SIZES = [2048, 2048, 1024, 512, 256, 256, 256, 256, 256, 256];
/** Så mange overtoner den første utgaven har. Hver neste har halvparten. */
export const TOP_HARMONIC = 1000;
/** Plassen til hver utgave i bufferen for én bølge. Hver har én ekstra prøve, lik den første. */
export const MIP_AT = MIP_SIZES.map((_, i) =>
    MIP_SIZES.slice(0, i).reduce((all, size) => all + size + 1, 0)
);
export const FRAME_LENGTH = MIP_SIZES.reduce((all, size) => all + size + 1, 0);
