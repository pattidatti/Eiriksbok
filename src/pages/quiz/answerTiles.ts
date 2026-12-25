/**
 * Fargene på svarene i Quiz Battle. Eleven finner svaret på storskjermen igjen på
 * sin egen skjerm ved hjelp av fargen, så verten og spilleren må bruke de samme.
 */
export const ANSWER_COLORS = [
    'bg-red-600 text-white',
    'bg-aksent text-white',
    'bg-gul text-blekk',
    'bg-green-700 text-white',
];

export const TRUE_FALSE_COLORS: Record<string, string> = {
    Sant: 'bg-green-700 text-white',
    Usant: 'bg-red-600 text-white',
};
