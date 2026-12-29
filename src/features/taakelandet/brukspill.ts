// Det vinduene og skjermbildet trenger fra spillet.

import { useEffect, useState, useSyncExternalStore } from 'react';
import { HJELM, KLAER, SEKKENE, SKJOLD, skadeAv, type Ferdighet, type Utstyr } from './regler/ting';
import type { Spill } from './spill';

export const useSpill = (s: Spill) => {
    useSyncExternalStore(s.tavle.lytt, s.tavle.les);
    return s.tavle.s;
};
/**
 * Følger bare én ting i spillet, så resten av skjermen slipper å tegnes på nytt. Svaret må være
 * et tall, en tekst eller noe som er det samme til det endrer seg.
 */
export const useVelg = <T>(s: Spill, velg: (s: Spill) => T) =>
    useSyncExternalStore(s.tavle.lytt, () => velg(s));
/** Er det noe farlig i nærheten? Da skal det du trenger, være framme. */
export const urolig = (s: Spill) => s.fiender.fare > 0.12 || !!s.tavle.s.sjef;
/**
 * Holder en del av skjermen borte til den betyr noe. Den kommer fram når `verdi` endrer seg,
 * og så lenge `viktig` sier det, og trekker seg rolig tilbake etterpå.
 */
export const useFramme = (
    s: Spill,
    verdi: (s: Spill) => string | number,
    viktig: (s: Spill) => boolean,
    ms = 5000
) => {
    const [framme, sett] = useState(false);
    useEffect(() => {
        let sist = verdi(s),
            til = 0;
        const n = setInterval(() => {
            const naa = performance.now(),
                v = verdi(s);
            if (v !== sist) til = naa + ms;
            sist = v;
            sett(naa < til || viktig(s));
        }, 200);
        return () => clearInterval(n);
        // Spørsmålene er de samme hele tida, selv om funksjonene lages på nytt.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [s, ms]);
    return framme;
};
/** «ny» en liten stund etter at eleven fikk en ny del av skjermen, så hen ser at den kom. */
export const useNy = (s: Spill, faatt: (s: Spill) => boolean, ms = 9000) => {
    const [ny, sett] = useState(false);
    useEffect(() => {
        let for_ = faatt(s),
            t = 0;
        const av = s.tavle.lytt(() => {
            const naa = faatt(s);
            if (naa && !for_) {
                sett(true);
                clearTimeout(t);
                t = window.setTimeout(() => sett(false), ms);
            }
            for_ = naa;
        });
        return () => {
            av();
            clearTimeout(t);
        };
        // Spørsmålet er det samme hele tida, selv om funksjonen lages på nytt.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [s, ms]);
    return ny ? 'ny' : '';
};
/** Om natta og nede i huler er øynene vant til mørket. Da er papiret mørkere. */
export const dempet = ({ himmel: h }: Spill) => {
    const k = h.klokke,
        natt = k < 12 ? (7 - k) / 2 : (k - 18.5) / 2;
    return Math.max(0, Math.min(1, Math.max(natt, h.under)));
};
const vernet = (v: number, klaer: boolean) =>
    v
        ? `Stopper ${Math.round(v * 100)} av 100 skade`
        : klaer
          ? 'Varm, men stopper ingen slag'
          : 'Stopper ingenting ennå';
/** Hva utstyret gjør for deg, i én linje. */
export const verdien = (u: Utstyr, k: keyof Utstyr, slaas: number) =>
    k === 'vaapen'
        ? `Gjør rundt ${Math.round(skadeAv(u.vaapen, slaas))} skade`
        : k === 'klaer' || k === 'hjelm' || k === 'skjold'
          ? vernet({ klaer: KLAER, hjelm: HJELM, skjold: SKJOLD }[k][u[k]].vern, k === 'klaer')
          : k === 'sekk'
            ? `Plass til ${SEKKENE[u.sekk].plasser} slags ting`
            : [
                  'Du trenger en for å komme i gang',
                  'Treg, men den virker',
                  'Halvannen gang så rask',
                  'Over dobbelt så rask',
                  'Tre ganger så rask',
                  'Raskere enn noen annen',
              ][u[k]];
export const FERDIKON: Record<Ferdighet, string> = {
    hogge: 'oks1',
    grave: 'hakke1',
    fiske: 'fisk',
    dyrke: 'urt',
    smi: 'barre',
    snekre: 'kloss:vegg',
    koke: 'stek',
    brygge: 'krukke',
    sy: 'skinn',
    slaas: 'vaapen2',
    klatre: 'vinge',
};
