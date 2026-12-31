// Det som gjør spillet bedre på telefon og nettbrett: full skjerm, en skjerm som ikke slukker, og små rist i hånda.

import { hentLydvalg } from './lagring';

/* ---------- rist ---------- */
/** Hvor lenge telefonen rister når en lyd spilles, i millisekunder. Lister er rist, pause, rist. */
const RIST: Record<string, number | number[]> = {
    au: 45,
    treff: 14,
    hardt: 28,
    hugg: 12,
    stein: 14,
    smi: 18,
    fall: 40,
    knus: 24,
    dunk: 32,
    bygg: 14,
    kiste: [14, 40, 24],
    skatt: [16, 50, 16, 50, 40],
    niva: [18, 45, 18, 45, 36],
    seier: [30, 60, 30, 60, 90],
    fro: [14, 40, 30],
    brol: [60, 40, 110],
    tap: [70, 50, 130],
    lande: 14,
};
let uten = hentLydvalg().utenRist;
export const kanRiste = () => 'vibrate' in navigator && matchMedia('(pointer: coarse)').matches;
export const settRist = (paa: boolean) => {
    uten = !paa;
    if (paa) rist('niva');
};
/** Kalles sammen med lyden. `v` er styrken, så det som skjer langt unna, ikke kjennes. */
export const rist = (navn: string, v = 1) => {
    const m = RIST[navn];
    if (!m || uten || v < 0.6 || !kanRiste()) return;
    navigator.vibrate(m);
};

/* ---------- full skjerm ---------- */
const VALG = 'taakelandet:skjerm';
const husket = () => {
    try {
        return localStorage.getItem(VALG);
    } catch {
        return null;
    }
};
export const kanFylle = () => !!document.fullscreenEnabled;
export const erFull = () => !!document.fullscreenElement;
const fyll = () =>
    document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined);
/** Fra menyen. Valget huskes til neste gang. */
export const byttSkjerm = () => {
    try {
        localStorage.setItem(VALG, erFull() ? 'vanlig' : 'full');
    } catch {
        // Sperret. Da gjelder valget bare nå.
    }
    return erFull() ? document.exitFullscreen().catch(() => undefined) : fyll();
};
/** Er skjermen liten, fyller spillet den ved første trykk. Har du sagt nei, lar vi være. */
export const fyllVedForsteTrykk = (el: HTMLElement) => {
    const valg = husket(),
        liten = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 820;
    if (!kanFylle() || valg === 'vanlig' || (!liten && valg !== 'full')) return () => undefined;
    const trykk = () => {
        el.removeEventListener('pointerup', trykk, true);
        if (!erFull()) void fyll();
    };
    el.addEventListener('pointerup', trykk, true);
    return () => {
        el.removeEventListener('pointerup', trykk, true);
        if (erFull()) void document.exitFullscreen().catch(() => undefined);
    };
};

/* ---------- farger rundt spillet ---------- */
const NATT = '#21183a';
/** Rundt hakket på telefonen og bak adresselinja synes selve siden. Den skal være mørk mens du spiller. */
export const morkRamme = () => {
    const h = document.documentElement,
        for_ = [h.style.background, document.body.style.background],
        m = document.createElement('meta');
    m.name = 'theme-color';
    m.content = NATT;
    document.head.append(m);
    h.style.background = document.body.style.background = NATT;
    // To fingre bortover ser seg rundt i spillet. De skal ikke bla tilbake til forrige side.
    h.style.overscrollBehavior = 'none';
    return () => {
        m.remove();
        h.style.overscrollBehavior = '';
        [h.style.background, document.body.style.background] = for_;
    };
};

/* ---------- våken skjerm ---------- */
/** Skjermen slukker ikke mens du spiller, men får sove når ingen har rørt den på fire minutter. */
export const holdVaaken = () => {
    if (!('wakeLock' in navigator)) return () => undefined;
    let laas: WakeLockSentinel | null = null,
        sist = Date.now(),
        ber = false;
    const be = async () => {
            if (laas || ber || document.hidden) return;
            ber = true;
            try {
                laas = await navigator.wakeLock.request('screen');
                laas.addEventListener('release', () => (laas = null));
            } catch {
                // Lite strøm, eller ikke lov. Da er det som før.
            }
            ber = false;
        },
        rort = () => {
            sist = Date.now();
            void be();
        },
        n = setInterval(() => Date.now() - sist > 240_000 && void laas?.release(), 30_000);
    window.addEventListener('pointerdown', rort);
    window.addEventListener('keydown', rort);
    document.addEventListener('visibilitychange', rort);
    void be();
    return () => {
        clearInterval(n);
        window.removeEventListener('pointerdown', rort);
        window.removeEventListener('keydown', rort);
        document.removeEventListener('visibilitychange', rort);
        void laas?.release();
    };
};
