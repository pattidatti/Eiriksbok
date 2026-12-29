// Vinduene: sekken, benkene, markedet, banken, kartet og resten.

import { useState } from 'react';
import { useSpill, useVelg } from './brukspill';
import { Ferdbilde } from './drakt/ferdbilde';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { LITT, belonninger } from './regler/evner';
import { HULER } from './regler/huler';
import { niva } from './regler/spiller';
import {
    BENKNAVN,
    FERDIGHET,
    OPPSKRIFTER,
    SEKKSALG,
    TING,
    UTSTYRNAVN,
    antall,
    harTil,
    plassTil,
    legg,
    type Benk,
    type Oppskrift,
    type Sekk,
    type Tingen,
} from './regler/ting';
import { Pause } from './pause';
import { Ramme } from './ramme';
import { Oving, Plasser, Sekkvindu } from './sekkvindu';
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
import { Vern } from './vern';
import type { Spill } from './spill';
import type { Vindu } from './stand';

type Felles = { s: Spill; ikon: Record<string, string> };

export const Oppskriftrad = ({
    s,
    ikon,
    op,
    etter,
}: Felles & { op: Oppskrift; etter?: () => void }) => {
    const sp = s.sp,
        n = niva(sp, op.ferdighet),
        laast = n < op.niva,
        eier =
            ('utstyr' in op.ut && sp.utstyr[op.ut.utstyr] >= op.ut.trinn) ||
            ('sekk' in op.ut && sp.sekk.length >= op.ut.sekk),
        bank = s.bankVed,
        kan = !laast && !eier && harTil(sp.sekk, op, bank),
        navn =
            'ting' in op.ut
                ? TING[op.ut.ting].navn
                : 'sekk' in op.ut
                  ? `Sekk med ${op.ut.sekk} plasser`
                  : UTSTYRNAVN(op.ut.utstyr, op.ut.trinn),
        bilde =
            'ting' in op.ut
                ? op.ut.ting
                : 'sekk' in op.ut
                  ? 'sekk'
                  : `${op.ut.utstyr}${op.ut.trinn}`,
        lag = (ganger: number) => {
            for (let i = 0; i < ganger; i++) if (!s.lagTing(op)) break;
            etter?.();
        };
    return (
        <li className={kan ? 'kan' : laast ? 'laast' : ''}>
            <img src={ikon[bilde]} alt="" className="stor" />
            <div className="om">
                <strong>
                    {navn}
                    {'ting' in op.ut && op.ut.n > 1 && ` × ${op.ut.n}`}
                </strong>
                {laast ? (
                    <span>
                        Du må være nivå {op.niva} i {FERDIGHET[op.ferdighet]}. Nå er du nivå {n}.
                    </span>
                ) : eier ? (
                    <span>Du har denne eller en bedre.</span>
                ) : (
                    <span className="trengs">
                        {op.inn.map(([t, k]) => {
                            const har = antall(sp.sekk, t) + (bank ? antall(bank, t) : 0);
                            return (
                                <span
                                    key={t}
                                    className={har >= k ? 'har' : 'mangler'}
                                    title={TING[t].navn}
                                >
                                    <img src={ikon[t]} alt={TING[t].navn} />
                                    {Math.min(har, 99)}/{k}
                                </span>
                            );
                        })}
                    </span>
                )}
            </div>
            {laast || eier ? (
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
            {'ting' in op.ut && kan && (
                <button type="button" onClick={() => lag(20)} title="Lag så mange du kan">
                    Alle
                </button>
            )}
        </li>
    );
};
/** Det du kan lage nå, står først. Så det du mangler noe til, og til slutt det som er låst. */
const oppskriftene = ({ sp, bankVed }: Spill, benk: Benk) => {
    const plass = (o: Oppskrift) =>
        niva(sp, o.ferdighet) < o.niva
            ? 10 + o.niva
            : ('utstyr' in o.ut && sp.utstyr[o.ut.utstyr] >= o.ut.trinn) ||
                ('sekk' in o.ut && sp.sekk.length >= o.ut.sekk)
              ? 200
              : harTil(sp.sekk, o, bankVed)
                ? 0
                : 1;
    return OPPSKRIFTER.filter((o) => o.benk === benk).sort((a, b) => plass(a) - plass(b));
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
const Benkvindu = ({ s, ikon, benk }: Felles & { benk: Benk }) => {
    const ledig = s.sp.sekk.filter((p) => !p).length;
    return (
        <Ramme
            s={s}
            tittel={BENKNAVN[benk]}
            hvem={
                (
                    {
                        arbeidsbenk: 'snekker',
                        ovn: 'krukkemaker',
                        smie: 'smed',
                        gryte: 'kokk',
                    } as const
                )[benk]
            }
            under={
                {
                    arbeidsbenk: 'Her fyller du krukker og syr klær.',
                    ovn: 'Her blir leire til krukker og malm til metall.',
                    smie: 'Her blir metall til verktøy og våpen.',
                    gryte: 'Her lager du mat. Mat gir liv når du er ute.',
                }[benk]
            }
            bred
        >
            <ul className="taake-oppskrifter">
                {oppskriftene(s, benk).map((o) => (
                    <Oppskriftrad key={o.id} s={s} ikon={ikon} op={o} />
                ))}
            </ul>
            <p className="fot">
                {benk === 'smie' &&
                    niva(s.sp, 'smi') < 2 &&
                    'Smelt kobbermalm i ovnen, så blir du flinkere til å smi. '}
                {ledig ? `Du har plass til ${ledig} ting til i sekken.` : 'Sekken er full.'}
                {s.bankVed?.some((p) => p) && ' Du kan også bruke det som ligger i banken.'}
            </p>
            <Laerer s={s} benk={benk} />
        </Ramme>
    );
};
const Bank = ({ s, ikon }: Felles) => {
    const sp = s.sp,
        flytt = (fra: Sekk, til: Sekk, i: number) => {
            const p = fra[i];
            if (!p) return;
            const rest = legg(til, p.t, p.n);
            fra[i] = rest ? { t: p.t, n: rest } : null;
            lyd(rest === p.n ? 'nei' : 'klikk');
            s.tavle.endret();
        };
    return (
        <Ramme
            s={s}
            tittel="Banken"
            hvem="bank"
            under="Det som ligger her, kan ingen ta. Trykk på en ting for å flytte den."
            bred
        >
            <div className="taake-to">
                <div>
                    <h3>Sekken</h3>
                    <Plasser sekk={sp.sekk} ikon={ikon} velg={(i) => flytt(sp.sekk, sp.bank, i)} />
                    <button
                        type="button"
                        className="hoved bredt"
                        onClick={() =>
                            sp.sekk.forEach(
                                (p, i) =>
                                    p &&
                                    TING[p.t].slag !== 'krukke' &&
                                    TING[p.t].slag !== 'mat' &&
                                    flytt(sp.sekk, sp.bank, i)
                            )
                        }
                    >
                        Legg inn alt utenom krukker og mat
                    </button>
                </div>
                <div>
                    <h3>Banken</h3>
                    <Plasser sekk={sp.bank} ikon={ikon} velg={(i) => flytt(sp.bank, sp.sekk, i)} />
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
    const [fane, settFane] = useState<'selg' | 'kjop'>('selg'),
        sp = s.sp,
        // Lista står stille så lenge vinduet er åpent. Ellers trykker du på raden som hoppet opp under
        // fingeren din.
        [har] = useState(() => [...new Set(sp.sekk.filter((p) => p).map((p) => p!.t))]),
        [sekker] = useState(() => SEKKSALG.filter((q) => q.plasser > sp.sekk.length));
    return (
        <Ramme
            s={s}
            tittel="Markedet"
            hvem="marked"
            under={`Du har ${sp.penger} kobber. Prisene følger det som kommer inn til byen.`}
            bred
            faner={(['selg', 'kjop'] as const).map((f) => (
                <button
                    key={f}
                    type="button"
                    className={fane === f ? 'paa' : ''}
                    onClick={() => {
                        settFane(f);
                        lyd('klikk');
                    }}
                >
                    {f === 'selg' ? 'Selg' : 'Kjøp'}
                </button>
            ))}
        >
            <ul className="taake-varer">
                {sekker.map((q) => {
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
                {(fane === 'selg' ? har : SALG).map((t) => {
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
        tomme = HULER.filter((h) => g[`hjerte:${h.id}`]).length;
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
                Innerst i hver hemmelig hule ligger det en hjertestein. Den gjør at du tåler mer. Du
                har {tomme} av {HULER.length}.
            </p>
        </>
    );
};
export const Vinduer = ({ s, ikon }: Felles) => {
    const v = useVelg(s, (q) => q.tavle.s.vindu);
    return (
        v && (
            <Vern key={v} s={s}>
                <Vinduet s={s} ikon={ikon} v={v} />
            </Vern>
        )
    );
};
const Vinduet = ({ s, ikon, v }: Felles & { v: Vindu }) => {
    const f = { s, ikon };
    // Alt i vinduet følger med på det som skjer i spillet.
    useSpill(s);
    switch (v) {
        case 'sekk':
            return <Sekkvindu {...f} start="sekk" key="sekk" />;
        case 'arbeidsbenk':
        case 'ovn':
        case 'smie':
        case 'gryte':
            return <Benkvindu {...f} benk={v} key={v} />;
        case 'samling':
            return <Sekkvindu {...f} start="samling" key="samling" />;
        case 'krukkebok':
            return <Sekkvindu {...f} start="krukkebok" key="bok" />;
        case 'bank':
            return <Bank {...f} />;
        case 'marked':
            return <Marked {...f} />;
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
    }
    return null;
};
