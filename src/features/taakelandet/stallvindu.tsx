// Stallen hos Ragna: alle ridedyrene på rekke og rad. Dem du har, ser du som de er. De andre er skygger, og ved
// siden av står det hvordan du får dem. Her lager du også salen, som alle dyrene dine bruker.

import { useState } from 'react';
import { Dyrebilde } from './drakt/dyrebilde';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { Ramme } from './ramme';
import {
    REKKA,
    RIDEDYR,
    SALER,
    harDyr,
    harTilSal,
    kravFor,
    mineDyr,
    nesteSal,
    salen,
    statusFor,
    valgtDyr,
    type Ridedyrid,
} from './regler/ridedyr';
import { SJELDEN } from './regler/skatter';
import { naaMaal, niva } from './regler/spiller';
import { TING, antall } from './regler/ting';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };
/** Farten som hestesko, 1-5. */
const sko = (fart: number) => Math.max(1, Math.min(5, Math.round((fart - 1.2) * 5.2)));

const Dyret = ({ s, ikon, id }: Felles & { id: Ridedyrid }) => {
    const { sp } = s,
        d = RIDEDYR[id],
        st = statusFor(sp, id),
        har = st === 'har',
        valgt = valgtDyr(sp) === id,
        krav = har ? [] : kravFor(sp, id);
    return (
        <div className={`taake-dyret grad${d.sjelden}`}>
            <figure key={id} role="img" aria-label={har ? d.navn : `Skyggen av ${d.den}`}>
                <Dyrebilde s={s} id={id} sal={salen(sp)} har={har} stor />
            </figure>
            <div className="omtale">
                <h3>{d.navn}</h3>
                <em>{SJELDEN[d.sjelden]}</em>
                <p>{d.om}</p>
                <p className="fart" aria-label={`Fart ${sko(d.fart)} av 5`}>
                    Fart
                    {[1, 2, 3, 4, 5].map((n) => (
                        <Tegn key={n} n="dyr" className={n > sko(d.fart) ? 'av' : ''} />
                    ))}
                </p>
                {d.kan && <p className="kan">{d.kan}</p>}
                {krav.length > 0 && (
                    <ul>
                        {/* Et krav sier alt selv hva du skal gjøre. */}
                        {!d.krav && <li className="hint">{d.hint}</li>}
                        {krav.map((k) => (
                            <li key={k.tekst} className={k.har >= k.n ? 'har' : ''}>
                                {k.ikon === 'tegn:mynt' ? (
                                    <Tegn n="mynt" />
                                ) : (
                                    <img src={ikon[k.ikon]} alt="" />
                                )}
                                <span>{k.tekst}</span>
                                {k.har >= k.n ? (
                                    <Tegn n="hake" />
                                ) : (
                                    <b>{k.n > 1 ? `${k.har}/${k.n}` : ''}</b>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
                {har ? (
                    <button
                        type="button"
                        className={valgt ? '' : 'hoved'}
                        onClick={() => s.velgRidedyr(id)}
                    >
                        {valgt ? 'Kom, så rir vi' : `Ta med ${d.den}`}
                    </button>
                ) : d.tem ? (
                    <button type="button" className="hoved" onClick={() => s.visDyret(id)}>
                        Vis meg veien
                    </button>
                ) : (
                    <button
                        type="button"
                        className="hoved"
                        disabled={st !== 'klar'}
                        onClick={() => s.hentRidedyr(id)}
                    >
                        {d.pris ? `Kjøp for ${d.pris} kobber` : `Hent ${d.den}`}
                    </button>
                )}
            </div>
        </div>
    );
};
/** De fem salene på rad. Dem du ikke har laget ennå, er skygger. */
const Trinnene = ({ ikon, har }: { ikon: Record<string, string>; har: number }) => (
    <ol>
        {[1, 2, 3, 4, 5].map((n) => (
            <li key={n} className={n <= har ? 'har' : ''} title={SALER[n].navn}>
                <img src={ikon[`sal${n}`]} alt={SALER[n].navn} />
            </li>
        ))}
    </ol>
);
const Salen = ({ s, ikon }: Felles) => {
    const { sp } = s,
        har = salen(sp),
        neste = nesteSal(sp),
        bank = s.bankVed ?? [];
    if (!neste)
        return (
            <section className="taake-salen">
                <h3>
                    Salen din <small>{SALER[5].navn}</small>
                </h3>
                <Trinnene ikon={ikon} har={5} />
                <p>{SALER[5].om}</p>
            </section>
        );
    const q = SALER[neste],
        n = niva(sp, 'sy'),
        laast = n < q.niva;
    return (
        <section className="taake-salen">
            <h3>
                Salen din <small>{har ? SALER[har].navn : 'Du har ingen ennå'}</small>
            </h3>
            <Trinnene ikon={ikon} har={har} />
            <div>
                <p>
                    <strong>{q.navn}</strong>
                    {laast ? (
                        <span>
                            Kommer når du syr på nivå {q.niva}. Du er på {n}.
                        </span>
                    ) : (
                        <span className="trengs">
                            {q.trengs.map(([t, k]) => {
                                const h = antall(sp.sekk, t) + antall(bank, t);
                                return (
                                    <span
                                        key={t}
                                        className={h >= k ? 'har' : 'mangler'}
                                        title={TING[t].navn}
                                    >
                                        <img src={ikon[t]} alt={TING[t].navn} />
                                        {Math.min(h, 99)}/{k}
                                    </span>
                                );
                            })}
                        </span>
                    )}
                </p>
                {laast ? (
                    <Tegn n="laas" className="laast" />
                ) : (
                    <button
                        type="button"
                        className="hoved"
                        disabled={!harTilSal(sp.sekk, bank, neste)}
                        onClick={() => s.lagSal()}
                    >
                        Sy
                    </button>
                )}
            </div>
        </section>
    );
};
/** Det første du ser på: et nytt dyr du kan hente, ellers ditt eget, ellers det enkleste du mangler. */
const forste = (s: Spill): Ridedyrid =>
    REKKA.find((id) => statusFor(s.sp, id) === 'klar') ??
    valgtDyr(s.sp) ??
    REKKA.find((id) => !harDyr(s.sp, id))!;

export const Stallvindu = ({ s, ikon }: Felles) => {
    const { sp } = s,
        // De gamle ville dyrene er bare med hos dem som har dem.
        rekka = [...REKKA, ...mineDyr(sp).filter((id) => !REKKA.includes(id))],
        [id, settId] = useState(() => forste(s)),
        ny = naaMaal(sp)?.id === 'ridedyr' && !salen(sp);
    return (
        <Ramme s={s} tittel="Stallen" hvem="stall" under="Her bor dyrene du kan ri på." bred>
            <div className="taake-stall">
                <Dyret s={s} ikon={ikon} id={id} />
                <div className="taake-hylle">
                    <section>
                        <h3>
                            Ridedyrene{' '}
                            <small>
                                {mineDyr(sp).length} av {rekka.length}
                            </small>
                        </h3>
                        <div>
                            {rekka.map((q) => {
                                const st = statusFor(sp, q),
                                    d = RIDEDYR[q];
                                return (
                                    <button
                                        key={q}
                                        type="button"
                                        aria-label={d.navn}
                                        aria-pressed={q === id}
                                        className={`taake-rute ${st === 'har' ? `grad${d.sjelden}` : 'mangler'} ${valgtDyr(sp) === q ? 'bruker' : ''} ${q === id ? 'valgt' : ''}`}
                                        onClick={() => {
                                            settId(q);
                                            lyd('klikk');
                                        }}
                                    >
                                        <Dyrebilde s={s} id={q} sal={null} har={st === 'har'} />
                                        {valgtDyr(sp) === q && <Tegn n="hake" />}
                                        {st === 'klar' && (
                                            <b>{d.tem ? 'Tem' : d.pris ? 'Kjøp' : 'Hent'}</b>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                    <Salen s={s} ikon={ikon} />
                    {ny && <p className="fot">Sy en sal først. Så får du ditt første dyr.</p>}
                </div>
            </div>
        </Ramme>
    );
};
