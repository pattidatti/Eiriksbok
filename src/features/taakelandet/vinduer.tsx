// Vinduene: sekken, benkene, markedet, banken, kartet og resten.

import { useState } from 'react';
import { Annenvindu } from './annen';
import { useSpill, useVelg } from './brukspill';
import { Ferdbilde } from './drakt/ferdbilde';
import { Trengs } from './dukke';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { useMesterfaner } from './mesterfaner';
import { VED_BENKEN } from './mestrene';
import { Mestervindu } from './mestervindu';
import { eies, laast, navnPaa, veien } from './oppskrift';
import { LITT, belonninger } from './regler/evner';
import { HJERTESTEINER, HULER } from './regler/huler';
import { gevinsten, utstyrFra } from './regler/neste';
import { trengs } from './regler/prover';
import { nykommer } from './regler/rolig';
import { niva } from './regler/spiller';
import {
    BENKNAVN,
    FERDIGHET,
    OPPSKRIFTER,
    SEKKSALG,
    TING,
    antall,
    harTil,
    lag,
    plassTil,
    xpFor,
    type Benk,
    type Oppskrift,
    type Sekk,
    type Tingen,
} from './regler/ting';
import { Pause } from './pause';
import { Ramme } from './ramme';
import { Sekkvindu } from './sekk';
import { Degvindu, Oving, Plasser } from './sekkvindu';
import {
    Kartvindu,
    Nabovindu,
    Oppslagstavle,
    Skyss,
    Teigvindu,
    Tomtekontor,
} from './samfunnvinduer';
import { Flytt } from './flytt';
import { Folkevindu } from './folk';
import { Speil } from './speil';
import { Falkvindu } from './falkvindu';
import { Stallvindu } from './stallvindu';
import { Vern } from './vern';
import type { Spill } from './spill';
import type { Vinduslag } from './stand';
import { Vinduet } from './dra';

type Felles = { s: Spill; ikon: Record<string, string> };

export const Oppskriftrad = ({
    s,
    ikon,
    op,
    etter,
}: Felles & { op: Oppskrift; etter?: () => void }) => {
    const sp = s.sp,
        stengt = laast(sp, op),
        eier = eies(sp, op),
        bank = s.bankVed,
        kan = !stengt && !eier && harTil(sp.sekk, op, bank),
        paa = utstyrFra(op),
        bilde = 'ting' in op.ut ? op.ut.ting : paa!.join(''),
        lag = (ganger: number) => {
            for (let i = 0; i < ganger; i++) if (!s.lagTing(op)) break;
            etter?.();
        };
    return (
        <li className={kan ? 'kan' : stengt ? 'laast' : ''}>
            <img src={ikon[bilde]} alt="" className="stor" />
            <div className="om">
                <strong>
                    {navnPaa(op)}
                    {'ting' in op.ut && op.ut.n > 1 && ` × ${op.ut.n}`}
                </strong>
                {paa && !eier && (
                    <span className="gir">{gevinsten(sp.utstyr, ...paa, niva(sp, 'slaas'))}</span>
                )}
                {stengt ? (
                    <span>{veien(sp, op)}</span>
                ) : eier ? (
                    <span>Du har denne eller en bedre.</span>
                ) : (
                    <Trengs sekk={sp.sekk} bank={bank} op={op} ikon={ikon} />
                )}
            </div>
            {stengt || eier ? (
                eier ? (
                    <Tegn n="hake" className="merke" />
                ) : (
                    <Tegn n="laas" className="merke" />
                )
            ) : (
                <button type="button" className="hoved" disabled={!kan} onClick={() => lag(1)}>
                    Lag
                </button>
            )}
            {'ting' in op.ut && kan && !s.oya.egen && (
                <button type="button" onClick={() => lag(20)} title="Lag så mange du kan">
                    Alle
                </button>
            )}
        </li>
    );
};
/**
 * Det du kan lage nå, står først, og så det du mangler noe til. Bare de to neste du kan lære, er med.
 * En lang liste med låser gir ingen lyst til å begynne.
 */
const oppskriftene = (s: Spill, benk: Benk) => {
    const { sp, bankVed } = s,
        alle = OPPSKRIFTER.filter((o) => o.benk === benk),
        mangler = (o: Oppskrift) => +!harTil(sp.sekk, o, bankVed),
        igjen = (o: Oppskrift) => xpFor(o.niva) - sp.xp[o.ferdighet],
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
            .sort((a, b) => mangler(a) - mangler(b)),
        snart: senere.slice(0, 2),
        resten: [...senere.slice(2), ...alle.filter((o) => eies(s.sp, o))],
    };
};
/** Ferdighetene du øver på ved denne benken, og det neste du lærer. */
const Laerer = ({ s, benk }: { s: Spill; benk: Benk }) => (
    <ul className="taake-laerer">
        {[...new Set(OPPSKRIFTER.filter((o) => o.benk === benk).map((o) => o.ferdighet))].map(
            (f) => {
                const n = niva(s.sp, f),
                    neste = belonninger(f).find((q) => q.niva > n);
                return (
                    <li key={f}>
                        <Ferdbilde f={f} n={n} />
                        <div>
                            <strong>
                                {FERDIGHET[f]} <em>{n}</em>
                            </strong>
                            <Oving s={s} f={f} n={n} />
                            <small>{neste ? `Nivå ${neste.niva}: ${neste.navn}` : LITT[f]}</small>
                        </div>
                    </li>
                );
            }
        )}
    </ul>
);
const OMBENK: Record<Benk, string> = {
    arbeidsbenk: 'Her fyller du krukker og syr klær.',
    ovn: 'Her blir leire til krukker og malm til metall.',
    smie: 'Her blir metall til verktøy og våpen.',
    gryte: 'Her lager du mat. Mat gir liv når du er ute.',
};
/** Du har det som trengs, men ingenting av det du kan lage, får plass. */
const trangt = (s: Spill, naa: Oppskrift[]) => {
    const kan = naa.filter((o) => harTil(s.sp.sekk, o, s.bankVed)),
        kopi = (l?: Sekk) => l?.map((p) => (p ? { ...p } : null));
    return kan.length > 0 && !kan.some((o) => lag(kopi(s.sp.sekk)!, o, kopi(s.bankVed)));
};
const Benkvindu = ({ s, ikon, benk }: Felles & { benk: Benk }) => {
    const [alt, settAlt] = useState(false),
        [fane, faner] = useMesterfaner(s, benk, [['benk', BENKNAVN[benk]]]),
        { naa: klare, snart, resten } = oppskriftene(s, benk),
        // Rekkefølgen står stille mens vinduet er oppe. Ellers hopper en ny knapp inn under fingeren.
        [rekke] = useState(() => klare.map((o) => o.id)),
        plass = (o: Oppskrift) => (rekke.includes(o.id) ? rekke.indexOf(o.id) : 1e3),
        naa = [...klare].sort((a, b) => plass(a) - plass(b)),
        rad = (o: Oppskrift) => (
            <Oppskriftrad
                key={o.id}
                s={s}
                ikon={ikon}
                op={o}
                // På øya er det én ting å lage, og så er du ute igjen.
                etter={s.oya.egen ? () => s.vindu(null) : undefined}
            />
        );
    if (s.oya.egen)
        return (
            <Ramme s={s} tittel={s.oya.benknavn ?? (benk === 'gryte' ? 'Bålet' : BENKNAVN[benk])}>
                <ul className="taake-oppskrifter">{naa.map(rad)}</ul>
            </Ramme>
        );
    if (fane === 'prover')
        return <Mestervindu s={s} ikon={ikon} m={VED_BENKEN[benk]} faner={faner} />;
    return (
        <Ramme
            s={s}
            tittel={BENKNAVN[benk]}
            hvem={VED_BENKEN[benk]}
            under={OMBENK[benk]}
            bred
            faner={faner}
        >
            {naa.length > 0 && <ul className="taake-oppskrifter">{naa.map(rad)}</ul>}
            {trangt(s, naa) && <p className="fot">Sekken er full. Legg noe i banken først.</p>}
            {snart.length > 0 && (
                <>
                    <h3>Snart</h3>
                    <ul className="taake-oppskrifter snart">{snart.map(rad)}</ul>
                </>
            )}
            {alt && <ul className="taake-oppskrifter snart">{resten.map(rad)}</ul>}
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
            <Laerer s={s} benk={benk} />
        </Ramme>
    );
};
const Bank = ({ s, ikon }: Felles) => {
    const sp = s.sp,
        // Står sekken alt oppe ved siden av, trengs den ikke her også.
        sekken = useVelg(s, (q) => q.tavle.s.vinduer.includes('sekk'));
    return (
        <Ramme
            s={s}
            tittel="Banken"
            hvem="bank"
            under="Det som ligger her, kan ingen ta. Trykk på en ting for å flytte den."
            bred
        >
            <div className="taake-to">
                {!sekken && (
                    <div>
                        <h3>Sekken</h3>
                        <Plasser
                            sekk={sp.sekk}
                            ikon={ikon}
                            velg={(i) => s.flyttPlass(sp.sekk, sp.bank, i)}
                        />
                        <button
                            type="button"
                            className="hoved bredt"
                            onClick={() =>
                                sp.sekk.forEach(
                                    (p, i) =>
                                        p &&
                                        TING[p.t].slag !== 'krukke' &&
                                        TING[p.t].slag !== 'mat' &&
                                        s.flyttPlass(sp.sekk, sp.bank, i)
                                )
                            }
                        >
                            Legg inn alt utenom krukker og mat
                        </button>
                    </div>
                )}
                <div>
                    {!sekken && <h3>Banken</h3>}
                    <Plasser
                        sekk={sp.bank}
                        ikon={ikon}
                        velg={(i) => s.flyttPlass(sp.bank, sp.sekk, i)}
                    />
                </div>
            </div>
        </Ramme>
    );
};
const SALG: Tingen[] = [
    'krukke',
    'ild',
    'aate',
    'royk',
    'tau',
    'is',
    'olje',
    'stek',
    'suppe',
    'leire',
    'tre',
    'barre',
    'silke',
    'fett',
    'jern',
    'varmestein',
    'stjernemalm',
];
const Marked = ({ s, ikon }: Felles) => {
    const [fane, faner] = useMesterfaner(s, 'marked', [
            ['selg', 'Selg'],
            ['kjop', 'Kjøp'],
        ]),
        sp = s.sp,
        // Lista står stille så lenge vinduet er åpent. Ellers trykker du på raden som hoppet opp under
        // fingeren din.
        [har] = useState(() => [...new Set(sp.sekk.filter((p) => p).map((p) => p!.t))]),
        // Den første dagen selger de det du kan bruke nå. Resten kommer når du har hatt det i hendene.
        tilSalgs = nykommer(sp) ? SALG.filter((t) => sp.gjort[t] || trengs(sp, t)) : SALG,
        [sekker] = useState(() => SEKKSALG.filter((q) => q.plasser > sp.sekk.length));
    if (fane === 'prover') return <Mestervindu s={s} ikon={ikon} m="marked" faner={faner} />;
    return (
        <Ramme
            s={s}
            tittel="Markedet"
            hvem="marked"
            under={`Du har ${sp.penger} kobber. Prisene følger det som kommer inn til byen.`}
            bred
            faner={faner}
        >
            <ul className="taake-varer">
                {(fane === 'kjop' ? sekker : []).map((q) => {
                    const kjopt = q.plasser <= sp.sekk.length,
                        raad = kjopt || sp.penger >= q.pris;
                    return (
                        <li key={q.plasser} className={raad ? 'sekken raad' : 'sekken'}>
                            <img src={ikon.sekk} alt="" />
                            <div>
                                <strong>Sekk med {q.plasser} plasser</strong>
                                <span>
                                    {q.pris} kobber
                                    {!raad && `, du mangler ${q.pris - sp.penger}`}
                                </span>
                            </div>
                            <button
                                type="button"
                                className="hoved"
                                disabled={!raad || kjopt}
                                onClick={() => s.kjopSekk(q)}
                            >
                                {kjopt ? 'Kjøpt' : 'Kjøp'}
                            </button>
                        </li>
                    );
                })}
                {(fane === 'selg' ? har : tilSalgs).map((t) => {
                    const p = fane === 'selg' ? s.pris(t) : s.kjopspris(t),
                        e = s.prisendring(t);
                    return (
                        <li key={t}>
                            <img src={ikon[t]} alt="" />
                            <div>
                                <strong>{TING[t].navn}</strong>
                                <span>
                                    {p} kobber
                                    {e > 0.15 ? (
                                        <em className="opp"> dyrt nå</em>
                                    ) : e < -0.15 ? (
                                        <em className="ned"> billig nå</em>
                                    ) : (
                                        ''
                                    )}
                                </span>
                            </div>
                            {fane === 'selg' ? (
                                <>
                                    <button
                                        type="button"
                                        disabled={!antall(sp.sekk, t)}
                                        onClick={() => s.selg(t, 1)}
                                    >
                                        Selg 1
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!antall(sp.sekk, t)}
                                        onClick={() => s.selg(t, 999)}
                                    >
                                        {antall(sp.sekk, t)
                                            ? `Alle ${antall(sp.sekk, t)}`
                                            : 'Solgt'}
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="button"
                                    className="hoved"
                                    disabled={sp.penger < p || !plassTil(sp.sekk, t)}
                                    onClick={() => s.kjop(t)}
                                >
                                    {plassTil(sp.sekk, t) ? 'Kjøp' : 'Full sekk'}
                                </button>
                            )}
                        </li>
                    );
                })}
                {fane === 'selg' && !har.length && (
                    <li className="tomt">Sekken er tom. Kom tilbake når du har noe å selge.</li>
                )}
            </ul>
        </Ramme>
    );
};
const Vertshus = ({ s }: Felles) => (
    <Ramme s={s} tittel="Vertshuset" hvem="vert" under="Peisen brenner, og det lukter suppe.">
        <div className="taake-knapperad">
            <button
                type="button"
                className="hoved"
                onClick={() => {
                    s.sov(7.2, 'God morgen', 'Ny dag, og fullt liv');
                }}
            >
                Sov til morgenen
            </button>
            <button
                type="button"
                onClick={() => {
                    s.sov(20.8, 'Kvelden kommer', 'Lyktene tennes');
                }}
            >
                Sitt til det blir kveld
            </button>
            <button type="button" onClick={() => s.vindu('skyss')}>
                Spør om skyss
            </button>
        </div>
        <Rykter s={s} />
    </Ramme>
);
/** Det folk snakker om ved peisen: hvor de hemmelige hulene er. */
const Rykter = ({ s }: { s: Spill }) => {
    const g = s.sp.gjort,
        igjen = HULER.filter((h) => !g[`hule:${h.id}`]),
        steiner = Object.keys(g).filter((k) => k.startsWith('hjerte:')).length;
    return (
        <>
            <h3>Det folk hvisker om</h3>
            <ul className="taake-rykter">
                {igjen.slice(0, 3).map((h) => (
                    <li key={h.id}>«{h.rykte}»</li>
                ))}
                {!igjen.length && <li>Du har funnet alle de hemmelige hulene i landet.</li>}
            </ul>
            <p className="liten">
                Innerst i hver hemmelig hule ligger det en hjertestein. Den gjør at du tåler mer.
                Store troll gjemmer dem også. Du har {steiner} av {HJERTESTEINER}.
            </p>
        </>
    );
};
export const Vinduer = ({ s, ikon }: Felles) => {
    const apne = useVelg(s, (q) => q.tavle.s.vinduer.join());
    return (apne ? (apne.split(',') as Vinduslag[]) : []).sort().map((v) => (
        <Vinduet.Provider key={v} value={v}>
            <Vern s={s} v={v}>
                <Innholdet s={s} ikon={ikon} v={v} />
            </Vern>
        </Vinduet.Provider>
    ));
};
const Innholdet = ({ s, ikon, v }: Felles & { v: Vinduslag }) => {
    const f = { s, ikon };
    // Alt i vinduet følger med på det som skjer i spillet.
    useSpill(s);
    switch (v) {
        case 'sekk':
            return <Sekkvindu {...f} key="sekk" />;
        case 'deg':
            return <Degvindu {...f} start="utstyr" key="deg" />;
        case 'arbeidsbenk':
        case 'ovn':
        case 'smie':
        case 'gryte':
            return <Benkvindu {...f} benk={v} key={v} />;
        case 'samling':
            return <Degvindu {...f} start="samling" key="samling" />;
        case 'krukkebok':
            return <Degvindu {...f} start="krukkebok" key="bok" />;
        case 'bank':
            return <Bank {...f} />;
        case 'marked':
            return <Marked {...f} />;
        case 'mester':
            return <Mestervindu {...f} m="vaktsjef" />;
        case 'vertshus':
            return <Vertshus {...f} />;
        case 'meny':
            return <Pause s={s} />;
        case 'tavle':
            return <Oppslagstavle {...f} />;
        case 'kart':
            return <Kartvindu {...f} />;
        case 'kartrom':
            return <Kartvindu {...f} rom />;
        case 'tomt':
            return <Tomtekontor {...f} />;
        case 'teig':
            return s.sp.teig && <Teigvindu {...f} />;
        case 'nabo':
            return <Nabovindu {...f} />;
        case 'skyss':
            return <Skyss {...f} />;
        case 'flytt':
            return <Flytt s={s} />;
        case 'speil':
            return <Speil s={s} />;
        case 'folk':
            return <Folkevindu s={s} />;
        case 'stall':
            return <Stallvindu {...f} />;
        case 'falk':
            return <Falkvindu {...f} />;
        case 'annen':
            return <Annenvindu {...f} key={s.viser?.navn} />;
    }
    return null;
};
