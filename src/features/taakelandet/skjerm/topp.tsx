// Oppe til venstre: livet, pengene, klokka og det du holder på med.

import { useEffect, useRef, useState } from 'react';
import { urolig, useFramme, useVelg } from '../brukspill';
import { Tegn } from '../drakt/tegn';
import { Livstrek } from '../drakt/blekk';
import { maaletNaa } from '../maalene';
import { maksLiv, teller } from '../regler/spiller';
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
        lavt = liv > 0 && liv / maks < 0.3;
    return (
        <>
            <div className={`taake-rand ${lavt ? 'lavt' : ''}`} />
            <section
                className={`taake-fold taake-liv ${framme ? 'framme' : ''} ${lavt ? 'lavt' : ''}`}
            >
                <div role="meter" aria-label="Liv" aria-valuenow={liv} aria-valuemax={maks}>
                    <Tegn n="hjerte" />
                    <Livstrek andel={liv / maks} />
                    <b>{liv}</b>
                </div>
            </section>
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
        );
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

/** Oppdraget eller målet du har nå, og hvor langt du har kommet. */
const saken = (s: Spill) => {
    const o = s.samfunn.fulgt;
    if (o)
        return {
            id: `o${o.o.id}`,
            ikon: '',
            tekst: o.o.tekst,
            om:
                o.o.slag === 'lever' && s.samfunn.framdrift() >= o.o.n
                    ? 'Du har nok. Lever på oppslagstavla i byen.'
                    : o.o.om,
            lonn: o.o.lonn,
            har: Math.min(o.o.n, s.samfunn.framdrift()),
            av: o.o.n,
        };
    const m = maaletNaa(s);
    return m
        ? {
              id: m.id,
              ikon: m.ikon,
              tekst: m.tekst,
              om: '',
              lonn: 0,
              har: Math.min(m.n[1], teller(s.sp, m.n[0])),
              av: m.n[1],
          }
        : null;
};
const nokkel = (s: Spill) => {
    const q = saken(s);
    return q ? `${q.id} ${q.har} ${q.om}` : '';
};
/** Så lenge står teksten før målet folder seg sammen til bare bildet. */
const LESETID = 4000;
/** Målet folder seg ut når det endrer seg, når du trykker, og når du holder musa over det. */
export const Maal = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const naa = useVelg(s, nokkel),
        [apen, settApen] = useState({ naa, ute: true }),
        over = useRef(false),
        q = saken(s),
        // Står det noe stort midt på skjermen, venter målet til du har lest det.
        stort = useVelg(s, (t) => !!t.tavle.s.sted || !!t.tavle.s.niva),
        ute = !stort && (apen.ute || apen.naa !== naa),
        settUte = (u: boolean) => settApen({ naa, ute: u });
    // Noe er nytt, så teksten kommer fram igjen.
    if (apen.naa !== naa) settApen({ naa, ute: true });
    useEffect(() => {
        if (!ute) return;
        const lukk = () => {
            if (over.current) n = setTimeout(lukk, 800);
            else settApen({ naa, ute: false });
        };
        let n = setTimeout(lukk, LESETID);
        return () => clearTimeout(n);
    }, [ute, naa]);
    if (!q) return null;
    const holder = (paa: boolean) => (e: React.PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        over.current = paa;
        if (paa) settUte(true);
    };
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
                    settUte(!ute || over.current);
                    e.currentTarget.blur();
                }}
            >
                {q.ikon ? <img src={ikon[q.ikon]} alt="" /> : <Tegn n="kart" />}
                {q.av > 1 && (
                    <b>
                        {q.har}/{q.av}
                    </b>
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
        </section>
    );
};
