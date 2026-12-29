/** Sier fra når tegningen har kommet på skjermen. Først da skal landet få maskinen for seg selv. */
export const tegnet = () =>
    new Promise<void>((klar) => {
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(klar)));
        // Ligger fanen i bakgrunnen, tegnes ingenting. Da venter vi ikke.
        setTimeout(klar, 500);
    });
