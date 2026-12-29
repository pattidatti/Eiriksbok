// En kort prøve av maskinen før noe er bygd, så en svak maskin får det enkle bildet fra første stund.

import { hoyde } from '../regler/kart';

/** Millisekunder på et fast stykke av landet. Høyere er tregere. Tar rundt en tjuendedels sekund. */
export const fartsprove = () => {
    const l: number[] = [];
    let sum = 0;
    // De første rundene går tregt på alle maskiner, for da oversettes koden.
    for (let k = 0; k < 9; k++) {
        const fra = performance.now();
        for (let i = 0; i < 400; i++) sum += hoyde(-300 + (i % 20) * 37 + k, 40 + (i / 20) * 31);
        l.push(performance.now() - fra);
    }
    const siste = l.slice(4).sort((a, b) => a - b)[2];
    return Number.isFinite(sum) ? siste : 0;
};
