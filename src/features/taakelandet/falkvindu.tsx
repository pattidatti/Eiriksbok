// Falk og vingen din: tegningen av den, hva dere mangler, og knappen for det dere kan gjøre nå.

import { Tegn } from './drakt/tegn';
import { Vingetegning } from './drakt/vingetegning';
import { Ramme } from './ramme';
import { niva } from './regler/spiller';
import { TING, antall } from './regler/ting';
import {
    DELENE,
    FLYNIVA,
    VINGEDELER,
    fjaerene,
    kanBygge,
    kanGi,
    kanHoppe,
    levert,
    steget,
    type Vingedel,
} from './regler/vinge';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };
/** Det Falk sier når du kommer. Korte setninger, for dette er en samtale og ikke en oppgave. */
const sier = (s: Spill) => {
    const d = steget(s.sp);
    if (d === 'ramma')
        return s.sp.gjort['falk:tre'] || s.sp.gjort['falk:jernbarre']
            ? 'Ramma må være sterk. Finn det vi mangler.'
            : 'Hei! Jeg bygger vinger. Skal vi bygge en til deg?';
    if (d === 'duken') return 'Ramma holder! Nå trenger vi en duk.';
    if (d === 'fjaer') return 'Ørnene mister fjær i reirene sine. Hent tre.';
    return kanHoppe(s.sp)
        ? 'God vind i dag. Er du klar?'
        : 'Vingen er ferdig. Nå må du bli venn med høyden.';
};
/** Det dere trenger til delen dere er på. */
const Trengs = ({ s, ikon, d }: Felles & { d: Vingedel }) => {
    const { sp } = s,
        q = VINGEDELER[d];
    if (q.fjaer)
        return (
            <ul>
                <li className={fjaerene(sp) >= q.fjaer ? 'har' : ''}>
                    <img src={ikon.vinge} alt="" />
                    <span>Ørnefjær fra toppene i Fjellet</span>
                    <b>
                        {Math.min(q.fjaer, fjaerene(sp))}/{q.fjaer}
                    </b>
                </li>
            </ul>
        );
    return (
        <ul>
            {levert(sp, d).map((r) => {
                const med = Math.min(r.n - r.har, antall(sp.sekk, r.ting));
                return (
                    <li key={r.ting} className={r.har >= r.n ? 'har' : ''}>
                        <img src={ikon[r.ting]} alt="" />
                        <span>
                            {TING[r.ting].navn}
                            {med > 0 && <small> Du har {med} med deg</small>}
                        </span>
                        {r.har >= r.n ? (
                            <Tegn n="hake" />
                        ) : (
                            <b>
                                {r.har}/{r.n}
                            </b>
                        )}
                    </li>
                );
            })}
        </ul>
    );
};

export const Falkvindu = ({ s, ikon }: Felles) => {
    const { sp } = s,
        g = sp.gjort,
        d = steget(sp),
        del = kanBygge(sp),
        klatre = niva(sp, 'klatre'),
        har = {
            ramma: !!g['vinge:ramma'],
            duken: !!g['vinge:duken'],
            fjaer: !!g['vinge:fjaer'],
        };
    if (!d || d === 'hils') return null;
    return (
        <Ramme s={s} tittel="Glidevingen din" hvem="falk" sier={sier(s)} bred>
            <div className="taake-falk">
                <Vingetegning
                    har={har}
                    naa={d}
                    farge={(s.jeg.f.kappe ?? s.jeg.f.kjole).getStyle()}
                />
                <div className="plan">
                    <ol>
                        {[...DELENE, 'prove' as const].map((q, i) => {
                            const ferdig = q !== 'prove' && har[q],
                                naa = q === d;
                            return (
                                <li key={q} className={ferdig ? 'har' : naa ? 'naa' : ''}>
                                    <h3>
                                        <i>{ferdig ? <Tegn n="hake" /> : i + 1}</i>
                                        {q === 'prove' ? 'Prøveturen' : VINGEDELER[q].navn}
                                    </h3>
                                    {naa && q !== 'prove' && (
                                        <>
                                            <p>{VINGEDELER[q].om}</p>
                                            <Trengs s={s} ikon={ikon} d={q} />
                                        </>
                                    )}
                                    {naa && q === 'prove' && (
                                        <>
                                            <p>Falk hopper først. Du kommer etter.</p>
                                            {!kanHoppe(sp) && (
                                                <ul>
                                                    <li>
                                                        <img src={ikon.tau} alt="" />
                                                        <span>
                                                            Klatre til du er på nivå {FLYNIVA}
                                                        </span>
                                                        <b>
                                                            {klatre}/{FLYNIVA}
                                                        </b>
                                                    </li>
                                                </ul>
                                            )}
                                        </>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                    <footer>
                        {kanHoppe(sp) ? (
                            <button type="button" className="hoved" onClick={() => s.falk.prov()}>
                                Ta på vingen
                            </button>
                        ) : del ? (
                            <button
                                type="button"
                                className="hoved"
                                onClick={() => s.falk.byggDel()}
                            >
                                Bygg {VINGEDELER[del].navn.toLowerCase()} sammen
                            </button>
                        ) : kanGi(sp).length ? (
                            <button type="button" className="hoved" onClick={() => s.falk.gi()}>
                                Gi Falk det du har
                            </button>
                        ) : (
                            <button type="button" className="hoved" onClick={() => s.falk.folg()}>
                                Vis meg veien
                            </button>
                        )}
                    </footer>
                </div>
            </div>
        </Ramme>
    );
};
