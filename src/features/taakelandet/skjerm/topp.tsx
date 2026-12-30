// Oppe til venstre: livet, pengene, klokka og det du holder på med.

import { useEffect, useRef, useState } from 'react';
import { urolig, useFramme, useNy, useVelg } from '../brukspill';
import { Tegn } from '../drakt/tegn';
import { Livstrek } from '../drakt/blekk';
import { Oppdragsbilde } from '../drakt/oppdragsbilde';
import { Provebilde } from '../drakt/provebilde';
import { gjoremaal } from '../maalene';
import { EVENTYRET, VINGEN, type Mester } from '../regler/prover';
import { harFaatt, maksLiv, niva } from '../regler/spiller';
import { ANNET, stortFra } from '../regler/logg';
import type { Oppdrag } from '../regler/verden';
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
                    <span title={`Uthvilt i ${hvile} minutter`}>
                        <Tegn n="seng" />
                        {hvile}
                    </span>
                )}
                {folk > 0 && (
                    <button
                        type="button"
                        className="hvor-mange"
                        aria-label="Hvem er her?"
                        title="Hvem er her?"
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
    o?: Oppdrag;
    /** Mesteren prøven hører til. */
    hos?: Mester;
    ikon: string;
    tekst: string;
    om: string;
    lonn: number;
    har: number;
    av: number;
};
/** Alt du holder på med. Det pila viser vei til, står først. */
const sakene = (s: Spill): Sak[] => {
    const S = s.samfunn,
        resten = gjoremaal(s).map((m): Sak => ({ ...m, lonn: 0 })),
        oppdrag = S.mine.map((q): Sak => {
            const har = Math.min(q.o.n, S.framdrift(q));
            return {
                id: `o${q.o.id}`,
                o: q.o,
                ikon: '',
                tekst: q.o.tekst,
                om:
                    q.o.slag === 'lever' && har >= q.o.n
                        ? 'Du har nok. Lever på oppslagstavla i byen.'
                        : q.o.om,
                lonn: q.o.lonn,
                har,
                av: q.o.n,
            };
        });
    // Flere enn fire om gangen er det ingen som har oversikt over.
    return (S.fulgt ? [...oppdrag, ...resten] : [...resten, ...oppdrag]).slice(0, 5);
};
const nokkel = (s: Spill) => {
    const [q] = sakene(s);
    return q ? `${q.id} ${q.har} ${q.om}` : '';
};
const resten = (s: Spill) =>
    sakene(s)
        .slice(1)
        .map((q) => `${q.id} ${q.har}`)
        .join();
/** Så lenge står teksten før målet folder seg sammen til bare bildet. */
const LESETID = 4000;
/**
 * Målet folder seg ut når det endrer seg, når du trykker, og når du holder musa over det. Har du flere
 * oppdrag, er de prikker under bildet. Trykker du, ser du hva de er og kan velge et av dem.
 */
export const Maal = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const naa = useVelg(s, nokkel),
        [apen, settApen] = useState({ naa, ute: true, alle: false }),
        vindu = useVelg(s, (q) => q.tavle.s.vindu === 'speil'),
        over = useRef(false),
        [q, ...flere] = sakene(s),
        // Står det noe stort midt på skjermen, venter målet til du har lest det.
        stort = useVelg(s, (t) => !!t.tavle.s.sted || !!t.tavle.s.niva),
        ute = !stort && (apen.ute || apen.naa !== naa),
        alle = ute && !vindu && apen.alle && flere.length > 0,
        settUte = (u: boolean) => settApen({ naa, ute: u, alle: u });
    useVelg(s, resten);
    // Noe er nytt, så teksten kommer fram igjen.
    if (apen.naa !== naa) settApen({ naa, ute: true, alle: false });
    useEffect(() => {
        // Bak et vindu ser du det ikke. Da venter teksten til du er ute igjen.
        if (!ute || vindu) return;
        const lukk = () => {
            if (over.current) n = setTimeout(lukk, 800);
            else settApen({ naa, ute: false, alle: false });
        };
        let n = setTimeout(lukk, alle ? LESETID * 2 : LESETID);
        return () => clearTimeout(n);
    }, [ute, alle, naa, vindu]);
    if (!q) return null;
    const holder = (paa: boolean) => (e: React.PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            over.current = paa;
            if (paa) settUte(true);
        },
        bildet = (x: Sak) =>
            x.o ? <Oppdragsbilde o={x.o} ikon={ikon} /> : <Provebilde ikon={ikon} navn={x.ikon} />;
    return (
        <section
            className={`taake-maal ${ute ? 'ute' : ''} ${q.lonn ? 'oppdrag' : ''}`}
            key={q.id}
            onPointerEnter={holder(true)}
            onPointerLeave={holder(false)}
        >
            <button
                type="button"
                className="rundel"
                aria-expanded={ute}
                aria-label={q.tekst}
                onClick={(e) => {
                    settUte(!ute || over.current || (!alle && flere.length > 0));
                    e.currentTarget.blur();
                }}
            >
                {bildet(q)}
                {q.av > 1 && (
                    <b>
                        {q.har}/{q.av}
                    </b>
                )}
                {flere.length > 0 && !alle && (
                    <span className="prikker">
                        {flere.map((x) => (
                            <i key={x.id} className={x.har >= x.av ? 'klar' : ''} />
                        ))}
                    </span>
                )}
            </button>
            <div className="tekst" aria-hidden={!ute}>
                <strong>{q.tekst}</strong>
                {q.om && <p>{q.om}</p>}
                {q.lonn > 0 && (
                    <small>
                        <Tegn n="mynt" /> {q.lonn}
                    </small>
                )}
            </div>
            {alle && (
                <div className="flere">
                    {flere.map((x) => (
                        <button
                            key={x.id}
                            type="button"
                            onClick={() => {
                                s.sp.gjort['folger:stor'] = stortFra(x.id) ?? ANNET;
                                if (x.o) return s.samfunn.taOppdrag(x.o);
                                if (stortFra(x.id)) return s.samfunn.folgEventyret();
                                if (x.hos) return s.mestrene.folg(x.hos);
                                s.sp.gjort.folger = x.id === 'vinge' ? VINGEN : EVENTYRET;
                                s.samfunn.folgEventyret();
                            }}
                        >
                            {bildet(x)}
                            <span>{x.tekst}</span>
                            {x.av > 1 && (
                                <b>
                                    {x.har}/{x.av}
                                </b>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
};
