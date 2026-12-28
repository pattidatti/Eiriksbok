/* Én felles klokke for alt som viser hva lyden gjør: målere, streker og hva som spiller. */

/** 25 ganger i sekundet er jevnt for øyet, og langt billigere enn hvert eneste bilde. */
const PULSE_MS = 40;

const watchers = new Set<() => void>();
let timer = 0;

/** Kaller `look` i takt med alle de andre, så nettleseren bare må tegne én gang. Svaret stopper. */
export function onPulse(look: () => void): () => void {
    // Egen funksjon, så den samme kan være med to ganger.
    const mine = () => look();
    watchers.add(mine);
    timer ||= window.setInterval(() => {
        if (!document.hidden) watchers.forEach((each) => each());
    }, PULSE_MS);
    return () => {
        watchers.delete(mine);
        if (watchers.size > 0) return;
        window.clearInterval(timer);
        timer = 0;
    };
}
