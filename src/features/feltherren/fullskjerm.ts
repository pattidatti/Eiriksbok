/** Må kalles fra et trykk. Sier nettleseren nei, går spillet videre i vinduet. */
export const fullskjerm = async (paa: boolean) => {
    try {
        if (paa) await document.documentElement.requestFullscreen?.();
        else if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
        // Nektet, for eksempel inne i en ramme.
    }
};
