import type { PhraseResult, Tap } from '../../lib/rhythmTypes';

/** Det ene ordet eleven ser i det samme trykket treffer. */
export function tapWord({ note, rating, deviationMs }: Tap): string {
    if (note === null) return 'Ingen note her';
    if (rating === 'perfect') return 'Midt på!';
    const size = rating === 'good' ? 'Litt' : 'For';
    return `${size} ${deviationMs < 0 ? 'tidlig' : 'sent'}`;
}

/** Ett råd etter rytmen: det som hjelper mest neste gang. */
export function advice(result: PhraseResult): string {
    const { ratings, extraTaps, medianMs, spreadMs, stars } = result;
    const missed = ratings.filter((r) => r === 'miss').length;

    if (missed === ratings.length) {
        return 'Hør rytmen først. Trykk så når kula lander på en note.';
    }
    if (extraTaps >= 2) {
        return `Du trykket ${extraTaps} ganger for mye. Trykk bare én gang for hver note.`;
    }
    if (missed * 2 >= ratings.length) {
        return 'Du mistet mange noter. Senk tempoet og prøv samme rytme en gang til.';
    }
    if (Math.abs(medianMs) > 35 && spreadMs < 45) {
        return medianMs < 0
            ? 'Du er jevnt litt tidlig. Vent til kula lander.'
            : 'Du er jevnt litt sen. Tenk på slaget før det kommer.';
    }
    if (stars === 3) return 'Du satt midt i rytmen!';
    if (missed > 0) {
        return missed === 1
            ? 'Du mistet én note. Se etter den røde.'
            : `Du mistet ${missed} noter. Se etter de røde.`;
    }
    return 'Du traff alle notene. Gå for enda jevnere trykk.';
}
