// Noen få lyder laget i nettleseren. Stille til eleven har trykket første gang.

let kontekst: AudioContext | null = null;
let paa = true;

export const settLyd = (ny: boolean) => {
    paa = ny;
};

const tone = (fra: number, til: number, lengde: number, styrke: number, form: OscillatorType) => {
    if (!paa) return;
    try {
        kontekst ??= new AudioContext();
        if (kontekst.state === 'suspended') void kontekst.resume();
        const t = kontekst.currentTime;
        const o = kontekst.createOscillator();
        const g = kontekst.createGain();
        o.type = form;
        o.frequency.setValueAtTime(fra, t);
        o.frequency.exponentialRampToValueAtTime(til, t + lengde);
        g.gain.setValueAtTime(styrke, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + lengde);
        o.connect(g).connect(kontekst.destination);
        o.start(t);
        o.stop(t + lengde);
    } catch {
        // Uten lyd går spillet som før.
    }
};

export const lyder = {
    loepesteg: () => tone(110, 55, 0.09, 0.16, 'triangle'),
    stein: () => tone(1500, 500, 0.12, 0.14, 'square'),
    hm: () => tone(300, 420, 0.2, 0.12, 'triangle'),
    oppdaget: () => tone(880, 1250, 0.5, 0.14, 'sawtooth'),
    hjerte: () => tone(75, 40, 0.16, 0.4, 'sine'),
    hentet: () => tone(420, 640, 0.25, 0.14, 'sine'),
    levert: () => tone(520, 1040, 0.5, 0.16, 'sine'),
    fanget: () => tone(200, 60, 0.7, 0.2, 'sawtooth'),
};
