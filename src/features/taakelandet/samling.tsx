// Samlingen: alt det rare du har funnet. Ett trykk tar det på, og figuren viser det fram med en gang.
// Det du mangler, er skygger. Trykk på en skygge, så får du et hint.

import { useEffect, useRef, useState } from 'react';
import { Meg } from './drakt/meg';
import { Skattbilde } from './drakt/skattbilde';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { PAA, SJELDEN, SPORNAVN, type Bokside, type PaaSpor, type Spor } from './regler/skatter';
import type { Spill } from './spill';

/** Hva du kaller én ting av hvert slag når du ikke vet hva den heter. */
const UKJENT: Record<Spor, string> = {
    hatt: 'En hatt',
    kappe: 'En kappe',
    vinge: 'En vinge',
    sekk: 'En sekk',
    vaapen: 'Et våpen',
    folge: 'Noen som vil følge deg',
    hilsen: 'Et rop',
    bygg: 'Noe til hjemmet',
};
const kanTas = (spor: Spor): spor is PaaSpor => (PAA as readonly string[]).includes(spor);

const Omtale = ({ q, vinge }: { q: Bokside; vinge: boolean }) => (
    <>
        <h3>{q.har ? q.navn : UKJENT[q.spor]}</h3>
        <em className={`grad${q.sjelden}`}>{SJELDEN[q.sjelden]}</em>
        <p>{q.har ? q.om : `${q.hint}.`}</p>
        {q.har && (
            <small>
                {q.spor === 'bygg'
                    ? 'Bygg den hjemme på din egen jord, under «Ute».'
                    : !kanTas(q.spor)
                      ? 'Den ligger blant ropene dine.'
                      : q.spor === 'vinge' && !vinge
                        ? 'Du ser den når du har en glidevinge.'
                        : q.paa
                          ? 'Du har den på. Trykk igjen for å ta den av.'
                          : 'Trykk for å ta den på.'}
            </small>
        )}
    </>
);
export const Samling = ({ s }: { s: Spill }) => {
    const bok = s.skatter.bok,
        [valgt, settValgt] = useState(() => bok.find((q) => q.ny)?.id ?? ''),
        q = bok.find((x) => x.id === valgt),
        nye = useRef(bok.filter((x) => x.ny).map((x) => x.id)),
        aapen = useRef(false),
        antall = bok.filter((x) => x.har).length,
        velg = (x: Bokside) => {
            settValgt(x.id);
            if (!x.har || !kanTas(x.spor)) return lyd(x.har ? 'lur' : 'klikk', 0.5);
            // Har du den på og bare vil se på den, må du trykke én gang til før den går av.
            if (!x.paa) s.skatter.taPaa(x.id);
            else if (x.id === valgt) s.skatter.taAv(x.spor);
            lyd(x.paa && x.id !== valgt ? 'klikk' : 'plukk');
            s.tavle.endret();
        };
    // Når du lukker boka, har du sett det som var nytt. De andre får se hva du tok på deg.
    useEffect(() => {
        const l = nye.current;
        aapen.current = true;
        return () => {
            aapen.current = false;
            // React kan legge fram sida to ganger når vi utvikler. Da er den ikke lukket.
            setTimeout(() => {
                if (aapen.current) return;
                l.forEach((id) => s.skatter.sett(id));
                s.nett?.lagre();
            });
        };
    }, [s]);
    return (
        <div className="taake-samling">
            <div className="taake-meg">
                <Meg s={s} vis={q?.har && q.paa && kanTas(q.spor) ? q.spor : undefined} />
                <div className="omtale">
                    {q ? (
                        <Omtale q={q} vinge={!!s.sp.gjort.vinge} />
                    ) : (
                        <>
                            <h3>
                                {antall} av {bok.length}
                            </h3>
                            <p>Alt er gjemt ute i landet. Trykk på en skygge, så får du et hint.</p>
                        </>
                    )}
                    <button type="button" onClick={() => s.vindu('speil')}>
                        Hår og klær
                    </button>
                </div>
            </div>
            <div className="taake-hylle">
                {(Object.keys(SPORNAVN) as Spor[]).map((spor) => {
                    const l = bok.filter((x) => x.spor === spor);
                    return (
                        l.length > 0 && (
                            <section key={spor}>
                                <h3>
                                    {SPORNAVN[spor]}{' '}
                                    <small>
                                        {l.filter((x) => x.har).length} av {l.length}
                                    </small>
                                </h3>
                                <div>
                                    {l.map((x) => (
                                        <button
                                            key={x.id}
                                            type="button"
                                            aria-label={x.har ? x.navn : `Ikke funnet: ${x.hint}`}
                                            aria-pressed={x.paa}
                                            className={`taake-rute ${x.har ? `grad${x.sjelden}` : 'mangler'} ${x.paa ? 'bruker' : ''} ${valgt === x.id ? 'valgt' : ''}`}
                                            onClick={() => velg(x)}
                                        >
                                            <Skattbilde s={s} q={x} har={x.har} />
                                            {x.paa && <Tegn n="hake" />}
                                            {x.ny && <b>Ny</b>}
                                        </button>
                                    ))}
                                </div>
                            </section>
                        )
                    );
                })}
            </div>
        </div>
    );
};
