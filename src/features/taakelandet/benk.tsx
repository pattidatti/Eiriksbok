// Benkene, som håndverksvinduet i World of Warcraft: en tett liste øverst, og det du har valgt nederst,
// med det som trengs og knappen som lager det.

import { useState } from 'react';
import { Trengs } from './dukke';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { useMesterfaner } from './mesterfaner';
import { hosBenken } from './mestrene';
import { Reparer } from './reparer';
import { Mestervindu } from './mestervindu';
import { eies, laast, navnPaa, veien } from './oppskrift';
import { synligOppskrift } from './regler/oppdragsting';
import { Ramme } from './ramme';
import { LITT, belonninger } from './regler/evner';
import { gevinsten, utstyrFra, stilFor } from './regler/neste';
import { nykommer } from './regler/rolig';
import { niva } from './regler/spiller';
import {
    BENKNAVN,
    FERDIGHET,
    OPPSKRIFTER,
    antall,
    harTil,
    lag,
    xpTil,
    type Benk,
    type Oppskrift,
    type Sekk,
} from './regler/ting';
import { Oving } from './ferdigheter';
import { bildetAv } from './lager';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };

/** Hvor mange ganger du har råd til det. */
const ganger = (s: Spill, op: Oppskrift) =>
    Math.min(
        ...op.inn.map(([t, k]) =>
            Math.floor((antall(s.sp.sekk, t) + (s.bankVed ? antall(s.bankVed, t) : 0)) / k)
        )
    );
const staar = (s: Spill, op: Oppskrift) => {
    const stengt = laast(s.sp, op),
        eier = eies(s.sp, op);
    return { stengt, eier, kan: !stengt && !eier && harTil(s.sp.sekk, op, s.bankVed) };
};
const Rad = ({
    s,
    ikon,
    op,
    valgt,
    velg,
}: Felles & { op: Oppskrift; valgt: boolean; velg: () => void }) => {
    const { stengt, eier, kan } = staar(s, op);
    return (
        <li>
            <button
                type="button"
                className={`naken taake-rad ${kan ? 'kan' : stengt || eier ? 'laast' : ''} ${valgt ? 'valgt' : ''}`}
                aria-pressed={valgt}
                onClick={velg}
            >
                <img src={ikon[bildetAv(op)]} alt="" />
                <span>
                    {navnPaa(op)}
                    {'ting' in op.ut && op.ut.n > 1 && ` × ${op.ut.n}`}
                    {'piler' in op.ut && ` × ${op.ut.piler}`}
                </span>
                {eier ? (
                    <Tegn n="hake" />
                ) : stengt ? (
                    <Tegn n="laas" />
                ) : (
                    kan && <b>{ganger(s, op)}</b>
                )}
            </button>
        </li>
    );
};
/** Det du har valgt: hva det gir, hva det koster, og knappene. */
const Valgt = ({ s, ikon, op }: Felles & { op: Oppskrift }) => {
    const sp = s.sp,
        { stengt, eier, kan } = staar(s, op),
        paa = utstyrFra(op),
        // Utstyr og sekker lager du én av. Resten kan du lage alle av i ett strekk.
        flere = ('ting' in op.ut || 'piler' in op.ut) && kan ? ganger(s, op) : 0,
        lagNaa = (n: number) => {
            // Vinduet går bort, så du ser deg selv jobbe.
            if (s.lager.start(op, n)) s.lukkOverste();
        };
    return (
        <div className="taake-valget">
            <div className="hva">
                <img src={ikon[bildetAv(op)]} alt="" />
                <div>
                    <strong>{navnPaa(op)}</strong>
                    {paa && !eier && (
                        <span className="gir">
                            {gevinsten(sp.utstyr, ...paa, niva(sp, stilFor(paa[0])))}
                        </span>
                    )}
                    {stengt && <span>{veien(sp, op)}</span>}
                    {eier && <span>Du har denne eller en bedre.</span>}
                </div>
            </div>
            {!stengt && !eier && (
                <div className="bunn">
                    <Trengs sekk={sp.sekk} bank={s.bankVed} op={op} ikon={ikon} />
                    {flere > 1 && (
                        <button type="button" onClick={() => lagNaa(flere)}>
                            Alle ({flere})
                        </button>
                    )}
                    <button
                        type="button"
                        className="hoved"
                        disabled={!kan}
                        onClick={() => lagNaa(1)}
                    >
                        Lag
                    </button>
                </div>
            )}
        </div>
    );
};
/**
 * Det du kan lage nå, står først, og så det du mangler noe til. Bare de to neste du kan lære, er med.
 * En lang liste med låser gir ingen lyst til å begynne.
 */
const trengs = (s: Spill, o: Oppskrift) =>
    s.haug.trenger(o.id) || s.bryllup.trenger(o.id) || s.brutroll.trenger(o.id);
const oppskriftene = (s: Spill, benk: Benk) => {
    const { sp, bankVed } = s,
        alle = OPPSKRIFTER.filter((o) => paaBenken(o, benk) && synligOppskrift(sp, o.id)),
        mangler = (o: Oppskrift) => +!harTil(sp.sekk, o, bankVed),
        igjen = (o: Oppskrift) => xpTil(o.ferdighet, o.niva) - sp.xp[o.ferdighet],
        // Det oppdraget ditt venter på, ligger øverst.
        venter = (o: Oppskrift) => +trengs(s, o),
        senere = alle
            .filter((o) => !eies(s.sp, o) && laast(s.sp, o))
            .sort((a, b) => igjen(a) - igjen(b)),
        // På øya ligger bare det framme som du skal lage der og da.
        bare = s.oya.oppskrifter();
    if (bare)
        return {
            naa: alle.filter((o) => bare.includes(o.id) && !eies(s.sp, o)),
            snart: [],
            resten: [],
        };
    return {
        naa: alle
            .filter((o) => !eies(s.sp, o) && !laast(s.sp, o))
            .sort((a, b) => venter(b) - venter(a) || mangler(a) - mangler(b)),
        snart: senere.slice(0, 2),
        resten: [...senere.slice(2), ...alle.filter((o) => eies(s.sp, o))],
    };
};
/** Ferdighetene du øver på her, som en strek øverst. */
const Laerer = ({ s, benk }: { s: Spill; benk: Benk }) => (
    <ul className="taake-strekene">
        {[...new Set(OPPSKRIFTER.filter((o) => paaBenken(o, benk)).map((o) => o.ferdighet))].map(
            (f) => {
                const n = niva(s.sp, f),
                    neste = belonninger(f).find((q) => q.niva > n);
                return (
                    <li key={f} data-navn={neste ? `Nivå ${neste.niva}: ${neste.navn}` : LITT[f]}>
                        <span>{FERDIGHET[f]}</span>
                        <Oving s={s} f={f} n={n} />
                        <b>{n}</b>
                    </li>
                );
            }
        )}
    </ul>
);
/** På steinen på toppen kan du risse alle runene, også de enkle. */
const paaBenken = (o: Oppskrift, b: Benk) =>
    o.benk === b || (b === 'toppstein' && o.benk === 'runestein');
const OMBENK: Record<Benk, string> = {
    arbeidsbenk: 'Her fyller du krukker og syr klær.',
    ovn: 'Her blir leire til krukker og malm til metall.',
    smie: 'Her blir metall til verktøy og våpen.',
    gryte: 'Her lager du mat. Mat gir liv når du er ute.',
    runestein: 'Her risser du runer. En rune brukes opp når du sier formelen.',
    toppstein: 'Her oppe biter risset dypere. Steinen klarer alle runene.',
};
/** Du har det som trengs, men ingenting av det du kan lage, får plass. */
const trangt = (s: Spill, naa: Oppskrift[]) => {
    const kan = naa.filter((o) => harTil(s.sp.sekk, o, s.bankVed)),
        kopi = (l?: Sekk) => l?.map((p) => (p ? { ...p } : null));
    return (
        !s.brutroll.her &&
        kan.length > 0 &&
        !kan.some((o) => lag(kopi(s.sp.sekk)!, o, kopi(s.bankVed)))
    );
};
export const Benkvindu = ({ s, ikon, benk }: Felles & { benk: Benk }) => {
    const [alt, settAlt] = useState(false),
        [valg, velg] = useState<string | null>(s.lager.sist),
        [fane, faner] = useMesterfaner(s, benk, [['benk', BENKNAVN[benk]]]),
        { naa: klare, snart, resten } = oppskriftene(s, benk),
        // Rekkefølgen står stille mens vinduet er oppe. Ellers hopper en ny rad inn under fingeren.
        [rekke] = useState(() => klare.map((o) => o.id)),
        plass = (o: Oppskrift) => (rekke.includes(o.id) ? rekke.indexOf(o.id) : 1e3),
        naa = [...klare].sort((a, b) => plass(a) - plass(b)),
        alle = [...naa, ...snart, ...resten],
        valgt =
            alle.find((o) => o.id === valg) ??
            naa.find((o) => trengs(s, o)) ??
            naa.find((o) => staar(s, o).kan) ??
            alle[0],
        rad = (o: Oppskrift) => (
            <Rad
                key={o.id}
                s={s}
                ikon={ikon}
                op={o}
                valgt={o === valgt}
                velg={() => {
                    velg(o.id);
                    lyd('klikk');
                }}
            />
        ),
        nede = valgt && <Valgt s={s} ikon={ikon} op={valgt} />;
    if (s.oya.egen)
        return (
            <Ramme
                s={s}
                tittel={s.oya.benknavn ?? (benk === 'gryte' ? 'Bålet' : BENKNAVN[benk])}
                fot={nede}
            >
                <ul className="taake-liste">{naa.map(rad)}</ul>
            </Ramme>
        );
    if (fane === 'prover')
        return <Mestervindu s={s} ikon={ikon} m={hosBenken(benk)!} faner={faner} />;
    return (
        <Ramme
            s={s}
            tittel={BENKNAVN[benk]}
            hvem={hosBenken(benk)!}
            under={OMBENK[benk]}
            bred
            faner={faner}
            fot={
                <>
                    {trangt(s, naa) && (
                        <p className="taake-varsel">Sekken er full. Legg noe i banken først.</p>
                    )}
                    {nede}
                </>
            }
        >
            {benk === 'smie' && <Reparer s={s} ikon={ikon} />}
            <Laerer s={s} benk={benk} />
            <ul className="taake-liste">{naa.map(rad)}</ul>
            {snart.length > 0 && (
                <>
                    <h3>Snart</h3>
                    <ul className="taake-liste">{snart.map(rad)}</ul>
                </>
            )}
            {alt && <ul className="taake-liste">{resten.map(rad)}</ul>}
            {resten.length > 0 && !nykommer(s.sp) && (
                <button
                    type="button"
                    className="taake-mer"
                    onClick={() => {
                        settAlt(!alt);
                        lyd('klikk');
                    }}
                >
                    {alt ? 'Vis mindre' : `Vis ${resten.length} til`}
                </button>
            )}
        </Ramme>
    );
};
