// Tida i spillet. Ligger for seg selv, så Spill-siden kan vise året uten å laste hele spillet.

/** Året en ny verden begynner. */
export const VERDENSAAR = 1340;
/** Så mange sekunder varer et år. */
export const AARSLENGDE = 84;
/** Året det er når spillet har vart i `tid` sekunder. */
export const aarstall = (tid: number) => VERDENSAAR + Math.floor(tid / AARSLENGDE);
