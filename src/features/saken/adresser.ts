// Adressene til bilder og sider. Egen fil, så delene bare eksporterer komponenter.
export const bildeUrl = (navn: string) => `${import.meta.env.BASE_URL}images/${navn}.webp`;
/** Prøveversjonen ligger et annet sted enn læreboken. Da må lenkene ha hele adressen. */
export const lenke = (url: string) => `${import.meta.env.VITE_LAERMEG ?? ''}${url}`;
