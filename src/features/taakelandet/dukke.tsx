// Eleven som en papirdukke: figuren stor i midten, og plassene til utstyret rundt. En tom plass viser skyggen av
// det neste du kan få. Trykker du, står det hvor du lager det.

import { useState, Fragment } from 'react';
import { Meg, Utstyrsbilde } from './drakt/meg';
import { Skattbilde } from './drakt/skattbilde';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { SLITEDELER, SLITT, helhet, utslitt, virkning, type Slitedel } from './regler/slitasje';
import { andreVeien, bedre, hvor, laast, navnPaa, veien } from './oppskrift';
import {
    FASTE,
    HOYRE,
    PLASSER,
    UNDER,
    VENSTRE,
    eide,
    gevinsten,
    settnavn,
    utstyrFra,
    verdien,
    type Utstyrsplass,
    stilFor,
} from './regler/neste';
import { harPaa, mine, type PaaSpor } from './regler/skatter';
import { eid } from './regler/neste';
import { maksLiv, niva, paaOya, type Spiller, medBue, medVern } from './regler/spiller';
import {
    SEKKSALG,
    SEKKENE,
    TING,
    UTSTYRNAVN,
    antall,
    harTil,
    toppen,
    grad,
    vernAv,
    type Oppskrift,
    type Sekk,
    skuddAv,
    naerAv,
} from './regler/ting';
import type { Vis } from './scene/selvbilde';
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
const PLASSNAVN: Record<Utstyrsplass, string> = {
    hjelm: 'Hjelm',
    klaer: 'Brynje',
    skjold: 'Skjold',
    sekk: 'Sekk',
    vaapen: 'Våpen',
    tohand: 'Tohånd',
    bue: 'Bue',
    oks: 'Øks',
    hakke: 'Hakke',
    skuldre: 'Skuldre',
    bukser: 'Bukse',
    stovler: 'Støvler',
    hansker: 'Hansker',
    belte: 'Belte',
    kappe: 'Kappe',
    amulett: 'Amulett',
    ring1: 'Ring',
    ring2: 'Ring',
};
/** Pynten som hører til hver plass. Den legger seg utenpå, og gir ingen styrke. */
const PYNT: Partial<Record<Utstyrsplass, [PaaSpor, string][]>> = {
    hjelm: [['hatt', 'Utseende']],
    kappe: [['kappe', 'Utseende']],
    vaapen: [['vaapen', 'Utseende']],
    sekk: [
        ['sekk', 'Utseende'],
        ['vinge', 'Glidevinge'],
    ],
};
/** Det du har å pynte deg med på en plass. Har du ingenting, står det ingenting her. */
const Pynten = ({
    s,
    spor,
    navn,
    vis,
}: {
    s: Spill;
    spor: PaaSpor;
    navn: string;
    vis: (v?: Vis) => void;
}) => {
    const l = mine(s.sp, spor);
    if (!l.length) return null;
    const paa = l.find((q) => harPaa(s.sp, q.id));
    return (
        <div className="taake-pynt">
            <p>
                {navn}
                {paa && <b>{paa.navn}</b>}
            </p>
            <div>
                {l.map((q) => (
                    <button
                        key={q.id}
                        type="button"
                        className={`taake-rute ${q === paa ? 'bruker' : ''}`}
                        aria-label={q.navn}
                        aria-pressed={q === paa}
                        title={q.om}
                        onClick={() => {
                            if (q === paa) s.skatter.taAv(spor);
                            else s.skatter.taPaa(q.id);
                            vis(spor);
                            lyd('plukk');
                        }}
                    >
                        <Skattbilde s={s} q={q} har />
                        {q === paa && <Tegn n="hake" />}
                    </button>
                ))}
            </div>
        </div>
    );
};
/** Disse sitter på ryggen, så figuren må snu seg. */
const BAK: Utstyrsplass[] = ['sekk', 'kappe'];
/** På øya har Runa bare benk til det aller første. */
const senere = (sp: Spiller, k: Utstyrsplass) => paaOya(sp) && !FASTE.includes(k);
/** Skyggen til en plass det ikke finnes noe til ennå, så det ikke er noen modell å tegne den av. */
const Omriss = ({ k }: { k: Utstyrsplass }) => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        {k === 'amulett' ? (
            <>
                <path d="M5 3 12 13 19 3" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="12" cy="16.5" r="5" fill="currentColor" />
            </>
        ) : (
            <>
                <circle cx="12" cy="15" r="6" fill="none" stroke="currentColor" strokeWidth="2.6" />
                <path d="M12 3.5 15.5 7 12 10.5 8.5 7Z" fill="currentColor" />
            </>
        )}
    </svg>
);
/** Figuren med plassene rundt. `kan` er plassene der du har alt som trengs til det neste. */
const Dukken = ({
    s,
    ikon,
    valgt,
    velg,
    kan,
    vis,
    settVis,
}: Felles & {
    valgt: Utstyrsplass | null;
    velg: (k: Utstyrsplass) => void;
    kan: Utstyrsplass[];
    /** Det du ser på. Uten noe ser du figuren forfra. */
    vis?: Vis;
    settVis: (v?: Vis) => void;
}) => {
    const u = s.sp.utstyr,
        rad = (l: Utstyrsplass[], hvor: string) => (
            <ul className={hvor}>
                {l.map((k) => {
                    // Våpenet for to hender vises også når det ligger i sekken.
                    const n = k === 'tohand' ? eid(s.sp, k) : u[k],
                        tom = !n && k !== 'klaer' && k !== 'sekk',
                        hva = tom ? `${PLASSNAVN[k]}: tom` : UTSTYRNAVN(k, n);
                    return (
                        <Fragment key={k}>
                            <li>
                                <button
                                    type="button"
                                    className={`taake-rute trinn${n} ${tom ? 'skygge' : ''} ${n !== u[k] ? 'ubrukt' : ''} ${valgt === k ? 'valgt' : ''}`}
                                    aria-label={hva}
                                    aria-pressed={valgt === k}
                                    data-navn={hva}
                                    onClick={() => {
                                        velg(k);
                                        settVis(
                                            BAK.includes(k) && valgt !== k ? 'rygg' : undefined
                                        );
                                    }}
                                >
                                    {toppen(k) ? (
                                        <Utstyrsbilde
                                            s={s}
                                            k={k}
                                            n={tom ? 1 : n}
                                            utseende={s.sp.utseende}
                                            ikon={ikon}
                                        />
                                    ) : (
                                        <Omriss k={k} />
                                    )}
                                    {kan.includes(k) && <i className="kan" />}
                                    {erSlitedel(k) && !tom && helhet(s.sp, k, n) < 1 && (
                                        <span
                                            className={`hold ${helhet(s.sp, k, n) <= SLITT ? 'lite' : ''}`}
                                        >
                                            <b style={{ width: `${helhet(s.sp, k, n) * 100}%` }} />
                                        </span>
                                    )}
                                </button>
                            </li>
                            {k === 'bue' && (
                                <li>
                                    <span
                                        className={`taake-rute trinn1 piler ${s.sp.piler ? '' : 'skygge'}`}
                                        role="img"
                                        aria-label={`Piler: ${s.sp.piler ?? 0}`}
                                        data-navn={`Piler: ${s.sp.piler ?? 0}`}
                                    >
                                        <img src={ikon.pil} alt="" />
                                        <em>{s.sp.piler ?? 0}</em>
                                    </span>
                                </li>
                            )}
                        </Fragment>
                    );
                })}
            </ul>
        );
    return (
        <div className="taake-dukke">
            {rad(VENSTRE, 'venstre')}
            <button
                type="button"
                className="naken taake-figur"
                aria-label={vis ? 'Se forfra' : 'Se bakfra'}
                onClick={() => {
                    settVis(vis ? undefined : 'rygg');
                    lyd('klikk');
                }}
            >
                <Meg s={s} vis={vis} />
                <Tegn n="vri" />
            </button>
            {rad(HOYRE, 'hoyre')}
            {rad(UNDER, 'under')}
        </div>
    );
};
const erSlitedel = (k: Utstyrsplass): k is Slitedel => (SLITEDELER as string[]).includes(k);
/** Det neste du kan få på en plass: hva det gir, hvor du lager det, og hva du trenger. */
const Neste = ({ s, ikon, k, andre }: Felles & { k: Utstyrsplass; andre?: boolean }) => {
    const { sp, bankVed } = s,
        op = andre ? andreVeien(sp, k) : bedre(sp, k);
    if (andre && !op) return null;
    if (!op)
        return (
            <p>
                {!toppen(k)
                    ? 'Ikke funnet ennå.'
                    : grad(eid(sp, k)) < grad(toppen(k))
                      ? 'Et bedre finnes, men det må du vinne.'
                      : 'Bedre finnes ikke ennå.'}
            </p>
        );
    const n = utstyrFra(op)![1],
        stengt = laast(sp, op),
        pris = k === 'sekk' && SEKKSALG.find((q) => q.plasser === SEKKENE[n].plasser)?.pris;
    return (
        <div className="neste">
            <Utstyrsbilde s={s} k={k} n={n} utseende={sp.utseende} ikon={ikon} />
            <div>
                <strong>{navnPaa(op)}</strong>
                <span className="gir">{gevinsten(sp.utstyr, k, n, niva(sp, stilFor(k)))}</span>
                <span>
                    Lages {senere(sp, k) ? 'på fastlandet' : hvor(sp, op.benk)}
                    {pris && s.sp.gjort.iland ? `, eller kjøp den på markedet for ${pris}` : ''}.
                </span>
                {senere(sp, k) ? null : stengt ? (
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
        [vis, settVis] = useState<Vis>(),
        { sp } = s,
        u = sp.utstyr,
        kamp = niva(sp, 'slaas'),
        kan = PLASSER.filter((k) => {
            const op = senere(sp, k) ? null : bedre(sp, k);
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
                vis={vis}
                settVis={settVis}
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
                    Skade{' '}
                    <b>
                        {Math.round(
                            medBue(sp)
                                ? skuddAv(u, niva(sp, 'bue')) * virkning(sp, 'bue')
                                : naerAv(u, niva(sp, 'naerkamp')) *
                                      virkning(sp, u.tohand ? 'tohand' : 'vaapen')
                        )}
                    </b>
                </span>
                <span>
                    Vern <b>{vernAv(medVern(sp), kamp)}</b>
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
                                <span>{verdien(u, valgt, niva(sp, stilFor(valgt)))}</span>
                                {erSlitedel(valgt) && helhet(sp, valgt) < 1 && (
                                    <span className={utslitt(sp, valgt) ? 'utslitt' : ''}>
                                        {utslitt(sp, valgt)
                                            ? 'Utslitt. Smeden reparerer den.'
                                            : `Holder ${Math.ceil(helhet(sp, valgt) * 100)} %`}
                                    </span>
                                )}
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
                        {eide(sp, valgt).length > 1 && valgt !== 'sekk' && (
                            <ul className="taake-garderobe" aria-label="Det du har">
                                {eide(sp, valgt).map((n) => (
                                    <li key={n}>
                                        <button
                                            type="button"
                                            className={`taake-rute trinn${n} ${n === u[valgt] ? 'valgt' : ''}`}
                                            aria-label={`Ta på ${UTSTYRNAVN(valgt, n)}`}
                                            aria-pressed={n === u[valgt]}
                                            data-navn={UTSTYRNAVN(valgt, n)}
                                            onClick={() => n !== u[valgt] && s.kleDeg(valgt, n)}
                                        >
                                            <Utstyrsbilde
                                                s={s}
                                                k={valgt}
                                                n={n}
                                                utseende={sp.utseende}
                                                ikon={ikon}
                                            />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {valgt === 'tohand' && !u.tohand && eid(sp, 'tohand') > 0 && (
                            <button
                                type="button"
                                className="liten"
                                onClick={() => s.kleDeg('tohand', eid(sp, 'tohand'))}
                            >
                                Hold den med begge hender
                            </button>
                        )}
                        {(valgt === 'tohand' || valgt === 'vaapen') && u.tohand > 0 && (
                            <button
                                type="button"
                                className="liten"
                                onClick={() => {
                                    s.kleDeg('tohand', 0);
                                }}
                            >
                                {u.vaapen ? 'Bruk sverdet og skjoldet' : 'Legg den i sekken'}
                            </button>
                        )}
                        {PYNT[valgt]?.map(([spor, navn]) => (
                            <Pynten key={spor} s={s} spor={spor} navn={navn} vis={settVis} />
                        ))}
                        <Neste s={s} ikon={ikon} k={valgt} />
                        <Neste s={s} ikon={ikon} k={valgt} andre />
                    </>
                ) : (
                    <>
                        <p className="har">
                            {sett && <strong>{sett}</strong>}
                            <span>
                                {kan.length
                                    ? 'Du kan lage noe nytt. Trykk der det lyser.'
                                    : 'Trykk på en plass og se hva som er neste.'}
                            </span>
                            <span>Utstyret mister du aldri.</span>
                        </p>
                        <Pynten s={s} spor="folge" navn="Følget ditt" vis={settVis} />
                    </>
                )}
            </div>
        </div>
    );
};
