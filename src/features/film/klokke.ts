/** Sekunder som spilletid: 223 → «3:43». */
export const klokke = (s: number) =>
    `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
