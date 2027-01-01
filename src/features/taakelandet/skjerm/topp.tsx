// Oppe til venstre: livet, pengene, klokka og det du holder på med.

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { urolig, useFramme, useNy, useVelg } from '../brukspill';
import { Tegn } from '../drakt/tegn';
import { Livstrek } from '../drakt/blekk';
import { Utstyrsbilde } from '../drakt/meg';
import { Provebilde } from '../drakt/provebilde';
import { fulgt, visVei } from '../veivalg';
import { lyd } from '../lyd';
import { gjoremaal, skyssVei } from '../maalene';
import { loggen } from '../regler/logg';
import type { Mester } from '../regler/prover';
import { harFaatt, maksLiv } from '../regler/spiller';
import { SLITEDELER, SLITT, helhet, utslitt, type Slitedel } from '../regler/slitasje';
import { MAKSNIVA, UTSTYRNAVN, kampnivaFor, kampxpFor } from '../regler/ting';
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
/** Nivået ditt og hvor langt det er til det neste. Står alltid framme. */
const XpLinje = ({ s }: { s: Spill }) => {
    const xp = useVelg(s, (q) => q.sp.xp.slaas),
        n = kampnivaFor(xp),
        har = xp - kampxpFor(n),
        trengs = kampxpFor(n + 1) - kampxpFor(n),
        andel = n >= MAKSNIVA ? 1 : har / trengs;
    return (
        <div className="taake-kampniva">
            <span>
                Nivå <b>{n}</b>
            </span>
            <i role="meter" aria-label="XP" aria-valuenow={har} aria-valuemax={trengs}>
                {/* Ny nøkkel for hver gang, så linja blinker. */}
                <b key={xp} style={{ width: `${andel * 100}%` }} />
            </i>
            {n < MAKSNIVA && (
                <small>
                    {har.toLocaleString('nb-NO')} / {trengs.toLocaleString('nb-NO')} XP
                </small>
            )}
        </div>
    );
};
/** Det du har på deg og snart må til smeden med. Svarer med det verste først. */
const slitne = (s: Spill) =>
    SLITEDELER.filter((k) => s.sp.utstyr[k] >= 2 && helhet(s.sp, k) <= SLITT)
        .sort((a, b) => helhet(s.sp, a) - helhet(s.sp, b))
        .map((k) => `${k} ${s.sp.utstyr[k]} ${utslitt(s.sp, k) ? 1 : 0}`);
const Slitt = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const verst = useVelg(s, (q) => slitne(q)[0]);
    if (!verst) return null;
    const [k, n, borte] = verst.split(' ') as [Slitedel, string, string],
        navn = UTSTYRNAVN(k, Number(n)),
        tekst = borte === '1' ? 'Utslitt' : 'Slitt';
    return (
        <button
            type="button"
            className={`taake-slitt ${borte === '1' ? 'utslitt' : ''}`}
            aria-label={`${navn}: ${tekst.toLowerCase()}. Vis veien til smia`}
            onClick={() => s.visSmia()}
        >
            <Utstyrsbilde s={s} k={k} n={Number(n)} utseende={s.sp.utseende} ikon={ikon} />
            {tekst}
        </button>
    );
};
/** Et slag: kanten gløder rødt på siden det kom fra, og livstreken rister. */
export const Kanten = ({ s }: { s: Spill }) => {
    const traff = useVelg(s, (q) => q.tavle.s.traff),
        liv = useVelg(s, livet),
        lavt = useVelg(s, (q) => harFaatt(q.sp, 'liv') && liv > 0 && liv / maksLiv(q.sp) < 0.3);
    return (
        <>
            <div className={`taake-rand ${lavt ? 'lavt' : ''}`} />
            {traff && <Glo key={traff.id} {...traff} />}
        </>
    );
};
const Glo = ({ side }: { side: number | null }) => {
    const stil =
        side === null
            ? undefined
            : ({
                  '--x': `${50 + Math.sin(side) * 50}%`,
                  '--y': `${50 - Math.cos(side) * 50}%`,
              } as CSSProperties);
    return <div className={`taake-traff ${side === null ? 'rundt' : ''}`} style={stil} />;
};
/** Livet er borte når du er hel og trygg. Det kommer fram når du blir slått eller noe farlig er nær. */
export const Liv = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const liv = useVelg(s, livet),
        maks = useVelg(s, (q) => maksLiv(q.sp)),
        framme = useFramme(s, livet, (q) => livet(q) < maksLiv(q.sp) || urolig(q), 3500),
        lavt = liv > 0 && liv / maks < 0.3,
        faatt = useVelg(s, (q) => harFaatt(q.sp, 'liv')),
        ny = useNy(s, (q) => harFaatt(q.sp, 'liv')),
        boks = useRef<HTMLElement>(null),
        traff = useVelg(s, (q) => q.tavle.s.traff);
    // Livstreken rister når du blir slått.
    useEffect(() => {
        if (!traff) return;
        boks.current?.animate(
            [0, -9, 8, -6, 5, -3, 0].map((x) => ({ translate: `${x}px 0` })),
            { duration: 420 }
        );
    }, [traff]);
    if (!faatt) return null;
    return (
        <>
            <section
                ref={boks}
                className={`taake-fold taake-liv ${framme ? 'framme' : ''} ${lavt ? 'lavt' : ''} ${ny}`}
            >
                <div role="meter" aria-label="Liv" aria-valuenow={liv} aria-valuemax={maks}>
                    <Tegn n="hjerte" />
                    <Livstrek andel={liv / maks} />
                    <b>{liv}</b>
                </div>
            </section>
            <XpLinje s={s} />
            <Slitt s={s} ikon={ikon} />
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
/** Oppdragene du holder på med, så du kan bytte hvilket pila viser vei til. */
const pagaende = (s: Spill) => loggen(s.sp).filter((p) => p.status === 'paagaar' && p.vei);
const Bytte = ({ s, ikon, lukk }: { s: Spill; ikon: Record<string, string>; lukk: () => void }) => {
    const sider = pagaende(s),
        naa = fulgt(s, sider, gjoremaal(s));
    return (
        <ul className="taake-bytt" onClick={(e) => e.stopPropagation()}>
            {sider.map((p) => (
                <li key={p.id}>
                    <button
                        type="button"
                        className={p.id === naa ? 'paa' : ''}
                        aria-pressed={p.id === naa}
                        onClick={(e) => {
                            visVei(s, p);
                            e.currentTarget.blur();
                            lukk();
                        }}
                    >
                        <Provebilde ikon={ikon} navn={p.ikon} />
                        <span>{p.tittel}</span>
                        {p.id === naa && <Tegn n="naal" />}
                    </button>
                </li>
            ))}
        </ul>
    );
};
/**
 * Målet og hintet står framme hele tida, så ingen må trykke for å lese dem. Holder du på med flere
 * ting, kan du trykke her og bytte.
 */
export const Maal = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    // Teksten tegnes på nytt når målet endrer seg.
    useVelg(s, nokkel);
    // Står det noe stort midt på skjermen, venter målet til du har lest det.
    const stort = useVelg(s, (t) => !!t.tavle.s.sted || !!t.tavle.s.niva),
        q = saken(s),
        vindu = useVelg(s, (t) => !!t.tavle.s.vindu),
        flere = useVelg(s, (t) => pagaende(t).length > 1),
        [aapen, settAapen] = useState(false),
        boks = useRef<HTMLElement>(null);
    // Et trykk et annet sted, eller et vindu, legger lista bort.
    useEffect(() => {
        if (!aapen) return;
        const utenfor = (e: PointerEvent) =>
            !boks.current?.contains(e.target as Node) && settAapen(false);
        addEventListener('pointerdown', utenfor, true);
        return () => removeEventListener('pointerdown', utenfor, true);
    }, [aapen]);
    if (!q) return null;
    const trykk = () => {
        if (!flere) return;
        lyd('klikk');
        settAapen((a) => !a);
    };
    return (
        <section
            ref={boks}
            className={`taake-maal ${stort ? '' : 'ute'} ${flere ? 'flere-valg' : ''}`}
            onClick={trykk}
        >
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
                {flere && (
                    <button type="button" className="bytt" aria-expanded={aapen}>
                        <Tegn n="tilbake" /> Bytt oppdrag
                    </button>
                )}
            </div>
            {aapen && !vindu && <Bytte s={s} ikon={ikon} lukk={() => settAapen(false)} />}
        </section>
    );
};
