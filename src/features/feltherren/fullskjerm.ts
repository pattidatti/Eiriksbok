/** Må kalles fra et trykk. Sier nettleseren nei, går spillet videre i vinduet. */
export const fullskjerm = async (paa: boolean) => {
    try {
        if (paa) await document.documentElement.requestFullscreen?.();
        else if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
        // Nektet, for eksempel inne i en ramme.
    }
    // En smal telefon legges på siden av seg selv. En åpen fold er bred nok begge veier.
    if (!paa || Math.min(screen.width, screen.height) > 600) return;
    try {
        const retning = screen.orientation as ScreenOrientation & {
            lock?: (r: string) => Promise<void>;
        };
        await retning.lock?.('landscape');
    } catch {
        // iPhone kan ikke dette. Da må eleven snu den selv.
    }
};

/** iPhone kan ikke legge skjermen på siden for eleven. Der viser vi bare beskjeden. */
export const kanSnus =
    typeof document !== 'undefined' &&
    !!document.fullscreenEnabled &&
    typeof (screen.orientation as { lock?: unknown } | undefined)?.lock === 'function';
