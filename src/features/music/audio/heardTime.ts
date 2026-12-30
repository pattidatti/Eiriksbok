/**
 * Tidspunktet i lyden som eleven hører akkurat nå (eller hørte ved `atMs`), på lydklokka.
 *
 * Nettleseren vet hvor lang tid lyden bruker ut til høyttaleren, og det trekkes fra.
 */
export function heardTime(context: AudioContext, atMs: number = performance.now()): number {
    const fallback =
        context.currentTime - (context.outputLatency || 0) + (atMs - performance.now()) / 1000;

    const stamp = context.getOutputTimestamp?.();
    if (!stamp?.contextTime || !stamp.performanceTime) return fallback;
    const heard = stamp.contextTime + (atMs - stamp.performanceTime) / 1000;
    // Noen maskiner gir et tidsstempel som henger igjen. Da er reserven bedre.
    return Math.abs(heard - fallback) < 0.4 ? heard : fallback;
}
