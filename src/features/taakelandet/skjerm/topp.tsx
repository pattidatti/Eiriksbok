// Oppe til venstre: livet, pengene, klokka og det du holder på med.

import { useEffect, useRef } from 'react';
import { urolig, useFramme, useNy, useVelg } from '../brukspill';
import { Tegn } from '../drakt/tegn';
import { Livstrek } from '../drakt/blekk';
import { Provebilde } from '../drakt/provebilde';
import { gjoremaal, skyssVei } from '../maalene';
import type { Mester } from '../regler/prover';
import { harFaatt, maksLiv, niva } from '../regler/spiller';
import type { Spill } from '../spill';

const klokka = (s: Spill) => {
    const k = s.himmel.klokke;
    return `${String(Math.floor(k)).padStart(2, '0')}.${String(Math.floor((k % 1) * 6) * 10).padStart(2, '0')}`;
};
const natta = (s: Spill) => s.himmel.klokke < 6 || s.himmel.klokke >= 21;
const Klokke = ({ s }: { s: Spill }) => {
    const el = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const l = () => {
            if (el.current) el.current.textContent = klokka(s);
        };
        l();
        const n = setInterval(l, 500);
        return () => clearInterval(n);
    }, [s]);
    return <span ref={el} className="klokke" />;
};
const livet = (s: Spill) => Math.max(0, Math.ceil(s.sp.liv));
const hvilen = (s: Spill) => Math.ceil((s.sp.gjort.hvile ?? 0) / 60);
/** Livet er borte når du er hel og trygg. Det kommer fram når du blir slått eller noe farlig er nær. */
export const Liv = ({ s }: { s: Spill }) => {
    const liv = useVelg(s, livet),
        maks = useVelg(s, (q) => maksLiv(q.sp)),
        framme = useFramme(s, livet, (q) => livet(q) < maksLiv(q.sp) || urolig(q), 3500),
        lavt = liv > 0 && liv / maks < 0.3,
        kamp = useVelg(s, (q) => niva(q.sp, 'slaas')),
        faatt = useVelg(s, (q) => harFaatt(q.sp, 'liv')),
        ny = useNy(s, (q) => harFaatt(q.sp, 'liv'));
    if (!faatt) return null;
    return (
        <>
            <div className={`taake-rand ${lavt ? 'lavt' : ''}`} />
            <section
                className={`taake-fold taake-liv ${framme ? 'framme' : ''} ${lavt ? 'lavt' : ''} ${ny}`}
            >
                <div role="meter" aria-label="Liv" aria-valuenow={liv} aria-valuemax={maks}>
                    <Tegn n="hjerte" />
                    <Livstrek andel={liv / maks} />
                    <b>{liv}</b>
                </div>
            </section>
            <p className="taake-kampniva">
                Nivå <b>{kamp}</b>
            </p>
        </>
    );
};
/** Penger og klokke. Vises når de endrer seg, og når du ser i sekken eller handler. */
export const Skilt = ({ s }: { s: Spill }) => {
    const penger = useVelg(s, (q) => q.sp.penger),
        hvile = useVelg(s, hvilen),
        folk = useVelg(s, (q) => (q.nett?.oppe ? q.nett.antall : 0)),
        framme = useFramme(
            s,
            (q) => `${q.sp.penger} ${natta(q)} ${hvilen(q) > 0}`,
            (q) => !!q.tavle.s.vindu
        ),
        ute = useVelg(s, (q) => harFaatt(q.sp, 'penger'));
    if (!ute) return null;
    return (
        <div className={`taake-fold taake-skilt ${framme ? 'framme' : ''}`}>
            <div>
                <span key={penger} className="mynter">
                    <Tegn n="mynt" />
                    {penger}
                </span>
                <Tegn n={natta(s) ? 'maane' : 'sol'} />
                <Klokke s={s} />
                {hvile > 0 && (
                    <span data-navn={`Uthvilt i ${hvile} minutter`} data-mus>
                        <Tegn n="seng" />
                        {hvile}
                    </span>
                )}
                {folk > 0 && (
                    <button
                        type="button"
                        className="hvor-mange"
                        aria-label="Hvem er her?"
                        data-navn="Hvem er her?"
                        data-mus
                        onClick={(e) => {
                            s.vindu('folk');
                            e.currentTarget.blur();
                        }}
                    >
                        <Tegn n="folk" />
                        {folk}
                    </button>
                )}
            </div>
        </div>
    );
};

type Sak = {
    id: string;
    /** Mesteren prøven hører til. */
    hos?: Mester;
    ikon: string;
    tekst: string;
    om: string;
    har: number;
    av: number;
};
/** Det pila viser vei til. Resten står i oppdragsboka. */
const saken = (s: Spill): Sak | undefined => {
    const [m] = gjoremaal(s),
        vogn = skyssVei(s, m);
    return vogn ? { ...m, om: vogn.tekst } : m;
};
const nokkel = (s: Spill) => {
    const q = saken(s);
    return q ? `${q.id} ${q.har} ${q.om}` : '';
};
/**
 * Målet og hintet står framme hele tida, så ingen må trykke for å lese dem. Alt annet du holder på
 * med, står i oppdragsboka.
 */
export const Maal = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    // Teksten tegnes på nytt når målet endrer seg.
    useVelg(s, nokkel);
    // Står det noe stort midt på skjermen, venter målet til du har lest det.
    const stort = useVelg(s, (t) => !!t.tavle.s.sted || !!t.tavle.s.niva),
        q = saken(s);
    if (!q) return null;
    return (
        <section className={`taake-maal ${stort ? '' : 'ute'}`} key={q.id}>
            <div className="rundel">
                <Provebilde ikon={ikon} navn={q.ikon} />
                {q.av > 1 && (
                    <b>
                        {q.har}/{q.av}
                    </b>
                )}
            </div>
            <div className="tekst" aria-hidden={stort}>
                <strong>{q.tekst}</strong>
                {q.om && <p>{q.om}</p>}
            </div>
        </section>
    );
};
