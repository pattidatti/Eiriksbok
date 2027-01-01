// Ferdighetene: en tegning for hver, alt du kan lære i hver av dem, og et søk som leter i alle på én gang.
// Trykker du på en ting, står det hva du trenger for å lage den, og hvor du får tak i det.

import { useEffect, useRef, useState } from 'react';
import { FERDIKON } from './brukspill';
import { Ferdbilde } from './drakt/ferdbilde';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { eies, hvor, laast, veien } from './oppskrift';
import { LITT, belonninger, type Belonning } from './regler/evner';
import { sok, trengsTil } from './regler/ferdsok';
import { gevinsten, utstyrFra, stilFor } from './regler/neste';
import { laeresAv } from './regler/prover';
import { niva } from './regler/spiller';
import {
    FERDIGHET,
    OPPSKRIFTER,
    TING,
    UTSTYRNAVN,
    antall,
    xpTil,
    type Ferdighet,
    type Tingen,
} from './regler/ting';
import { kanTrolle } from './regler/trolldom';
import { kilden } from './regler/veien';
import type { Spill } from './spill';
import { medTastatur } from './tastatur';

type Felles = { s: Spill; ikon: Record<string, string> };

const FERDIGHETER = Object.keys(FERDIGHET) as Ferdighet[];
const framgangen = (f: Ferdighet, xp: number, n: number) =>
    Math.max(0, Math.min(1, (xp - xpTil(f, n)) / (xpTil(f, n + 1) - xpTil(f, n))));

export const Oving = ({ s, f, n }: { s: Spill; f: Ferdighet; n: number }) => (
    <i className="oving">
        <b style={{ transform: `scaleX(${framgangen(f, s.sp.xp[f], n)})` }} />
    </i>
);
/** Kan du dette nå? En oppskrift må du også ha lært av mesteren. */
const kanDu = (s: Spill, f: Ferdighet, b: Belonning) =>
    b.op ? !laast(s.sp, b.op) : b.niva <= niva(s.sp, f);
/** Hvordan du får tak i noe du mangler: «Hakk ut jern», eller hva det lages av. */
const skaffes = (s: Spill, t: Tingen) => {
    const op = OPPSKRIFTER.find((o) => 'ting' in o.ut && o.ut.ting === t);
    if (kilden(t) || !op) return kilden(t);
    const av = op.inn.map(([q, n]) => `${n} ${TING[q].navn.toLowerCase()}`).join(' og ');
    return `Lages ${hvor(s.sp, op.benk)} av ${av}`;
};
/** Det som trengs for å lage, bygge eller hente noe. */
const Oppskriften = ({ s, ikon, f, b }: Felles & { f: Ferdighet; b: Belonning }) => {
    const { sp, bankVed } = s,
        { op, hent } = b,
        n = niva(sp, f),
        paa = op && utstyrFra(op),
        eier = !!op && eies(sp, op),
        trinn = hent?.redskap === 'hakke' ? (hent.trinn ?? 1) : 0,
        mester = op && laeresAv(sp, op),
        trengs = trengsTil(b);
    return (
        <div className="taake-oppskrift">
            {paa && !eier && (
                <p className="gir">{gevinsten(sp.utstyr, ...paa, niva(sp, stilFor(paa[0])))}</p>
            )}
            {op && 'ting' in op.ut && op.ut.n > 1 && (
                <p className="gir">Du får {op.ut.n} hver gang.</p>
            )}
            {(trengs.length > 0 || trinn > 0) && (
                <ul aria-label="Det du trenger">
                    {trengs.map(([t, k]) => {
                        const har = antall(sp.sekk, t) + (bankVed ? antall(bankVed, t) : 0),
                            iBanken = bankVed ? 0 : antall(sp.bank, t);
                        return (
                            <li key={t} className={har >= k ? 'har' : ''}>
                                <img src={ikon[t]} alt="" />
                                <span>
                                    <strong>{TING[t].navn}</strong>
                                    {har < k && (
                                        <small>
                                            {iBanken ? `Du har ${iBanken} i banken` : skaffes(s, t)}
                                        </small>
                                    )}
                                </span>
                                <b>
                                    {har} av {k}
                                </b>
                            </li>
                        );
                    })}
                    {trinn > 0 && (
                        <li className={sp.utstyr.hakke >= trinn ? 'har' : ''}>
                            <img src={ikon[`hakke${trinn}`]} alt="" />
                            <span>
                                <strong>{UTSTYRNAVN('hakke', trinn)}</strong>
                                <small>eller en bedre hakke</small>
                            </span>
                            <b>{sp.utstyr.hakke >= trinn ? 'Har' : 'Mangler'}</b>
                        </li>
                    )}
                </ul>
            )}
            {op && (
                <p className="hvor">
                    <Tegn n="hammer" />
                    <span>Lages {hvor(sp, op.benk)}.</span>
                </p>
            )}
            {b.koster && (
                <p className="hvor">
                    <Tegn n="hus" />
                    <span>Bygges på {sp.teig ? 'tomta di' : 'din egen tomt'}.</span>
                </p>
            )}
            {n < b.niva && (
                <p className="hvor">
                    <Tegn n="laas" />
                    <span>
                        Nivå {b.niva} i {FERDIGHET[f]}. Du er på nivå {n}.
                    </span>
                </p>
            )}
            {op && !eier && laast(sp, op) && (
                <p className="hvor">
                    <Tegn n={mester ? 'folk' : 'naal'} />
                    <span>{veien(sp, op).replace(/\.?$/, '.')}</span>
                </p>
            )}
            {eier && (
                <p className="hvor">
                    <Tegn n="hake" />
                    <span>Du har denne eller en bedre.</span>
                </p>
            )}
            {!op && !b.koster && !hent && n >= b.niva && (
                <p className="hvor">
                    <Tegn n="hake" />
                    <span>Dette kan du.</span>
                </p>
            )}
        </div>
    );
};
/** Åpner du den nederste raden, ruller lista så du ser det som kom fram. Navnet skal alltid stå øverst. */
const visHele = (li: HTMLElement) => {
    const side = li.closest('.taake-innhold');
    if (!side) return;
    const a = li.getBoundingClientRect(),
        b = side.getBoundingClientRect(),
        // Nederst toner sida ut. Der er det ikke lett å lese.
        ned = a.bottom - b.bottom + 18;
    if (ned > 0) side.scrollTop += Math.min(ned, a.top - b.top);
};
type Rad = { f: Ferdighet; b: Belonning; under: string };
/** Lista over det du kan lære. Én rad er åpen om gangen. */
const Laeres = ({ s, ikon, rader }: Felles & { rader: Rad[] }) => {
    const [apen, settApen] = useState<Belonning | null>(null);
    return (
        <ul className="taake-laeres">
            {rader.map(({ f, b, under }, i) => {
                const har = kanDu(s, f, b),
                    er = b === apen;
                return (
                    <li
                        key={`${f}${b.ikon}${i}`}
                        className={`${har ? 'har' : ''} ${er ? 'apen' : ''}`}
                    >
                        <button
                            type="button"
                            className="naken"
                            aria-expanded={er}
                            onClick={(e) => {
                                settApen(er ? null : b);
                                lyd('klikk');
                                const li = e.currentTarget.parentElement!;
                                if (!er) requestAnimationFrame(() => visHele(li));
                            }}
                        >
                            <em>{b.niva}</em>
                            <img src={ikon[b.ikon]} alt="" />
                            <span>
                                <strong>{b.navn}</strong>
                                <small>{under}</small>
                            </span>
                            <Tegn n={har ? 'hake' : 'laas'} />
                            <Tegn n="hoyre" className="pil" />
                        </button>
                        {er && <Oppskriften s={s} ikon={ikon} f={f} b={b} />}
                    </li>
                );
            })}
        </ul>
    );
};
/** Feltet øverst. Det står stille mens lista ruller, og er der både på oversikten og inne i en ferdighet. */
export const Sokefelt = ({
    leter,
    settLeter,
}: {
    leter: string;
    settLeter: (t: string) => void;
}) => {
    const felt = useRef<HTMLInputElement>(null);
    return (
        <div className="taake-sok" role="search">
            <Tegn n="lupe" />
            <input
                ref={felt}
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={leter}
                maxLength={40}
                placeholder="Søk i alle ferdigheter"
                aria-label="Søk i alle ferdigheter"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                {...medTastatur}
                onChange={(e) => settLeter(e.target.value)}
                onKeyDown={(e) => {
                    // Enter er ferdig: tastaturet går ned, og tastene styrer figuren igjen.
                    if (e.key === 'Enter') e.currentTarget.blur();
                    // Escape tømmer feltet først. Er det tomt, lukker den vinduet som ellers.
                    if (e.key === 'Escape' && leter) {
                        e.stopPropagation();
                        settLeter('');
                    }
                }}
            />
            {leter && (
                <button
                    type="button"
                    className="naken"
                    aria-label="Tøm søket"
                    onClick={() => {
                        settLeter('');
                        felt.current?.focus();
                    }}
                >
                    <Tegn n="lukk" />
                </button>
            )}
        </div>
    );
};
const Treffene = ({
    s,
    ikon,
    leter,
    velg,
}: Felles & { leter: string; velg: (f: Ferdighet) => void }) => {
    const { ferdigheter, treff, ligner } = sok(leter);
    if (!treff.length && !ferdigheter.length)
        return <p className="taake-ingen">Fant ikke «{leter.trim()}».</p>;
    return (
        <>
            {ligner && <p className="taake-ingen">Fant ikke «{leter.trim()}». Dette ligner:</p>}
            {ferdigheter.length > 0 && (
                <ul className="taake-laeres">
                    {ferdigheter.map((f) => (
                        <li key={f} className="har">
                            <button type="button" className="naken" onClick={() => velg(f)}>
                                <em>{niva(s.sp, f)}</em>
                                <img src={ikon[FERDIKON[f]]} alt="" />
                                <span>
                                    <strong>{FERDIGHET[f]}</strong>
                                    <small>Alt du kan lære</small>
                                </span>
                                <Tegn n="hoyre" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <Laeres
                s={s}
                ikon={ikon}
                rader={treff.map(({ f, b, trenger }) => ({
                    f,
                    b,
                    under: `${FERDIGHET[f]}. ${trenger ? `Trenger ${trenger.toLowerCase()}.` : b.om}`,
                }))}
            />
        </>
    );
};
/** Hvert nivå har tegnet noe nytt. Trykk på en tegning, så ser du hva den gir. */
export const Ferdigheter = ({
    s,
    ikon,
    leter,
    settLeter,
}: Felles & { leter: string; settLeter: (t: string) => void }) => {
    const [valgt, settValgt] = useState<Ferdighet | null>(null),
        her = useRef<HTMLDivElement>(null),
        velg = (f: Ferdighet | null) => {
            settValgt(f);
            settLeter('');
            lyd('klikk');
        },
        sp = s.sp,
        n = valgt ? niva(sp, valgt) : 0;
    // Nytt innhold begynner øverst.
    useEffect(() => {
        const side = her.current?.closest('.taake-innhold');
        if (side) side.scrollTop = 0;
    }, [valgt, leter]);
    return (
        <div ref={her}>
            {leter.trim() ? (
                <Treffene key={leter} s={s} ikon={ikon} leter={leter} velg={velg} />
            ) : valgt ? (
                <div className="taake-to taake-stige">
                    <div>
                        <button type="button" className="tilbake" onClick={() => velg(null)}>
                            <Tegn n="tilbake" />
                            Alle ferdigheter
                        </button>
                        <div className="bilde">
                            <Ferdbilde f={valgt} n={n} />
                        </div>
                        <h3>
                            {FERDIGHET[valgt]} <em>{n}</em>
                        </h3>
                        <Oving s={s} f={valgt} n={n} />
                        <p>Når du øver: {LITT[valgt].toLowerCase()}.</p>
                    </div>
                    <Laeres
                        key={valgt}
                        s={s}
                        ikon={ikon}
                        rader={belonninger(valgt).map((b) => ({ f: valgt, b, under: b.om }))}
                    />
                </div>
            ) : (
                <ul className="taake-plater">
                    {FERDIGHETER.filter((f) => f !== 'trolldom' || kanTrolle(s.sp)).map((f) => {
                        const nf = niva(sp, f),
                            neste = belonninger(f).find((q) => q.niva > nf);
                        return (
                            <li key={f}>
                                <button type="button" className="naken" onClick={() => velg(f)}>
                                    <Ferdbilde f={f} n={nf} />
                                    <span className="navn">
                                        <strong>{FERDIGHET[f]}</strong>
                                        <em>{nf}</em>
                                    </span>
                                    <Oving s={s} f={f} n={nf} />
                                    <small>
                                        {neste ? `${neste.niva}: ${neste.navn}` : LITT[f]}
                                    </small>
                                </button>
                            </li>
                        );
                    })}
                    <li className="hint">Trykk på en tegning, så ser du hva du kan lære.</li>
                </ul>
            )}
        </div>
    );
};
