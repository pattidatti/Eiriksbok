// Eleven som en papirdukke: figuren stor i midten, og plassene til utstyret rundt. En tom plass viser skyggen av
// det neste du kan få. Trykker du, står det hvor du lager det.

import { useState } from 'react';
import { Meg, Utstyrsbilde } from './drakt/meg';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { hvor, laast, navnPaa, veien } from './oppskrift';
import { PLASSER, gevinsten, neste, settnavn, verdien, type Utstyrsplass } from './regler/neste';
import { maksLiv, niva } from './regler/spiller';
import {
    SEKKSALG,
    SEKKENE,
    TING,
    UTSTYRNAVN,
    antall,
    harTil,
    skadeAv,
    vernAv,
    type Oppskrift,
    type Sekk,
} from './regler/ting';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };

/** Det en oppskrift trenger, med hvor mye du har. */
export const Trengs = ({
    sekk,
    bank,
    op,
    ikon,
}: {
    sekk: Sekk;
    bank?: Sekk;
    op: Oppskrift;
    ikon: Record<string, string>;
}) => (
    <span className="trengs">
        {op.inn.map(([t, k]) => {
            const har = antall(sekk, t) + (bank ? antall(bank, t) : 0);
            return (
                <span key={t} className={har >= k ? 'har' : 'mangler'} data-ting={t}>
                    <img src={ikon[t]} alt={TING[t].navn} />
                    {Math.min(har, 99)}/{k}
                </span>
            );
        })}
    </span>
);
// Til venstre det du har på deg, til høyre det du holder i hånda.
const VENSTRE = PLASSER.slice(0, 4),
    HOYRE = PLASSER.slice(4);
const PLASSNAVN: Record<Utstyrsplass, string> = {
    hjelm: 'Hjelm',
    klaer: 'Klær',
    skjold: 'Skjold',
    sekk: 'Sekk',
    vaapen: 'Våpen',
    oks: 'Øks',
    hakke: 'Hakke',
};
/** Figuren med plassene rundt. `kan` er plassene der du har alt som trengs til det neste. */
const Dukken = ({
    s,
    ikon,
    valgt,
    velg,
    kan,
}: Felles & {
    valgt: Utstyrsplass | null;
    velg: (k: Utstyrsplass) => void;
    kan: Utstyrsplass[];
}) => {
    const [bak, settBak] = useState(false),
        u = s.sp.utstyr,
        rad = (l: Utstyrsplass[]) => (
            <ul>
                {l.map((k) => {
                    const tom = !u[k] && k !== 'klaer' && k !== 'sekk',
                        hva = tom ? `${PLASSNAVN[k]}: tom` : UTSTYRNAVN(k, u[k]);
                    return (
                        <li key={k}>
                            <button
                                type="button"
                                className={`taake-rute trinn${u[k]} ${tom ? 'skygge' : ''} ${valgt === k ? 'valgt' : ''}`}
                                aria-label={hva}
                                aria-pressed={valgt === k}
                                data-navn={hva}
                                onClick={() => {
                                    velg(k);
                                    settBak(k === 'sekk' && valgt !== k);
                                }}
                            >
                                <Utstyrsbilde
                                    s={s}
                                    k={k}
                                    n={tom ? 1 : u[k]}
                                    utseende={s.sp.utseende}
                                    ikon={ikon}
                                />
                                {kan.includes(k) && <i className="kan" />}
                            </button>
                        </li>
                    );
                })}
            </ul>
        );
    return (
        <div className="taake-dukke">
            {rad(VENSTRE)}
            <button
                type="button"
                className="naken taake-figur"
                aria-label={bak ? 'Se forfra' : 'Se bakfra'}
                onClick={() => {
                    settBak(!bak);
                    lyd('klikk');
                }}
            >
                <Meg s={s} vis={bak ? 'rygg' : undefined} />
                <Tegn n="vri" />
            </button>
            {rad(HOYRE)}
        </div>
    );
};
/** Det neste du kan få på en plass: hva det gir, hvor du lager det, og hva du trenger. */
const Neste = ({ s, ikon, k }: Felles & { k: Utstyrsplass }) => {
    const { sp, bankVed } = s,
        op = neste(sp.utstyr, k);
    if (!op) return <p>Bedre finnes ikke.</p>;
    const n = sp.utstyr[k] + 1,
        stengt = laast(sp, op),
        pris = k === 'sekk' && SEKKSALG.find((q) => q.plasser === SEKKENE[n].plasser)?.pris;
    return (
        <div className="neste">
            <Utstyrsbilde s={s} k={k} n={n} utseende={sp.utseende} ikon={ikon} />
            <div>
                <strong>{navnPaa(op)}</strong>
                <span className="gir">{gevinsten(sp.utstyr, k, n, niva(sp, 'slaas'))}</span>
                <span>
                    Lages {hvor(sp, op.benk)}
                    {pris && s.sp.gjort.iland ? `, eller kjøp den på markedet for ${pris}` : ''}.
                </span>
                {stengt ? (
                    <span className="laast">
                        <Tegn n="laas" /> {veien(sp, op)}
                    </span>
                ) : (
                    <Trengs sekk={sp.sekk} bank={bankVed} op={op} ikon={ikon} />
                )}
            </div>
        </div>
    );
};
/** Deg selv, og det du har på deg. */
export const Dukke = ({ s, ikon }: Felles) => {
    const [valgt, settValgt] = useState<Utstyrsplass | null>(null),
        { sp } = s,
        u = sp.utstyr,
        kamp = niva(sp, 'slaas'),
        kan = PLASSER.filter((k) => {
            const op = neste(u, k);
            return op && !laast(sp, op) && harTil(sp.sekk, op, s.bankVed);
        }),
        sett = settnavn(u);
    return (
        <div className="taake-kledd">
            <Dukken
                s={s}
                ikon={ikon}
                valgt={valgt}
                kan={kan}
                velg={(k) => {
                    settValgt(valgt === k ? null : k);
                    lyd('klikk');
                }}
            />
            <p className="taake-summen">
                <span>
                    Kampnivå <b>{kamp}</b>
                </span>
                <span>
                    Skade <b>{Math.round(skadeAv(u.vaapen, kamp))}</b>
                </span>
                <span>
                    Vern <b>{vernAv(u, kamp)}</b>
                </span>
                <span>
                    Liv <b>{maksLiv(sp)}</b>
                </span>
            </p>
            <div className="taake-om" aria-live="polite">
                {valgt ? (
                    <>
                        {(u[valgt] > 0 || valgt === 'klaer' || valgt === 'sekk') && (
                            <p className="har">
                                <strong>{UTSTYRNAVN(valgt, u[valgt])}</strong>
                                <span>{verdien(u, valgt, niva(sp, 'slaas'))}</span>
                                {valgt === 'hjelm' && (
                                    <button
                                        type="button"
                                        className="liten"
                                        onClick={() => s.skatter.gjemHjelm()}
                                    >
                                        {s.skatter.hjelmGjemt ? 'Vis hjelmen' : 'Gjem hjelmen'}
                                    </button>
                                )}
                            </p>
                        )}
                        <Neste s={s} ikon={ikon} k={valgt} />
                    </>
                ) : (
                    <p className="har">
                        {sett && <strong>{sett}</strong>}
                        <span>
                            {kan.length
                                ? 'Du kan lage noe nytt. Trykk der det lyser.'
                                : 'Trykk på en plass og se hva som er neste.'}
                        </span>
                        <span>Utstyret mister du aldri.</span>
                    </p>
                )}
            </div>
        </div>
    );
};
