// Vinduene: sekken, benkene, markedet, banken, kartet og resten.

import { X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { FERDIKON, useSpill } from './hud';
import { slettSpiller } from './lagring';
import { lyd } from './lyd';
import { maksLiv, niva } from './regler/spiller';
import { PAR } from './regler/stoffer';
import {
    BENKNAVN,
    FERDIGHET,
    KLAER,
    OPPSKRIFTER,
    TING,
    UTSTYRNAVN,
    antall,
    legg,
    plassTil,
    skadeAv,
    ta,
    xpFor,
    type Benk,
    type Ferdighet,
    type Krukke,
    type Oppskrift,
    type Sekk,
    type Tingen,
    type Utstyr,
} from './regler/ting';
import type { Spill } from './spill';
import type { Vindu } from './stand';

type Felles = { s: Spill; ikon: Record<string, string> };

export const Ramme = ({
    s,
    tittel,
    under,
    bred,
    children,
}: {
    s: Spill;
    tittel: string;
    under?: string;
    bred?: boolean;
    children: ReactNode;
}) => (
    <div className="taake-bak" onPointerDown={(e) => e.target === e.currentTarget && s.vindu(null)}>
        <div className={`taake-vindu ${bred ? 'bred' : ''}`} role="dialog" aria-label={tittel}>
            <header>
                <h2>{tittel}</h2>
                {under && <p>{under}</p>}
                <button
                    type="button"
                    className="lukk"
                    aria-label="Lukk"
                    onClick={() => s.vindu(null)}
                >
                    <X />
                </button>
            </header>
            {children}
        </div>
    </div>
);
/** Plassene i en sekk eller en bank. */
export const Plasser = ({
    sekk,
    ikon,
    valgt,
    velg,
}: {
    sekk: Sekk;
    ikon: Record<string, string>;
    valgt?: number;
    velg: (i: number) => void;
}) => (
    <div className="taake-plasser">
        {sekk.map((p, i) => (
            <button
                key={i}
                type="button"
                className={`${p ? '' : 'tom'} ${valgt === i ? 'valgt' : ''}`}
                disabled={!p}
                title={p ? TING[p.t].navn : undefined}
                onClick={() => velg(i)}
            >
                {p && (
                    <>
                        <img src={ikon[p.t]} alt={TING[p.t].navn} />
                        {p.n > 1 && <b>{p.n}</b>}
                    </>
                )}
            </button>
        ))}
    </div>
);
const Sekkvindu = ({ s, ikon }: Felles) => {
    const [fane, settFane] = useState<'sekk' | 'ferdigheter'>('sekk'),
        [valgt, velg] = useState(-1),
        sp = s.sp,
        p = sp.sekk[valgt] ?? null,
        u = sp.utstyr;
    return (
        <Ramme s={s} tittel={fane === 'sekk' ? 'Sekken' : 'Ferdigheter'} bred>
            <div className="taake-faner">
                <button
                    type="button"
                    className={fane === 'sekk' ? 'paa' : ''}
                    onClick={() => settFane('sekk')}
                >
                    Sekk og utstyr
                </button>
                <button
                    type="button"
                    className={fane === 'ferdigheter' ? 'paa' : ''}
                    onClick={() => settFane('ferdigheter')}
                >
                    Ferdigheter
                </button>
                <button type="button" onClick={() => s.vindu('krukkebok')}>
                    Krukkeboka
                </button>
            </div>
            {fane === 'sekk' ? (
                <div className="taake-to">
                    <div>
                        <Plasser sekk={sp.sekk} ikon={ikon} valgt={valgt} velg={velg} />
                        <div className="taake-valgt">
                            {p ? (
                                <>
                                    <strong>{TING[p.t].navn}</strong>
                                    <p>{TING[p.t].om}</p>
                                    <div className="rad">
                                        {TING[p.t].slag === 'mat' && (
                                            <button
                                                type="button"
                                                className="hoved"
                                                onClick={() => s.spis()}
                                            >
                                                Spis
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                sp.sekk[valgt] = null;
                                                s.leggHaug(
                                                    s.jeg.x + Math.sin(s.jeg.r) * 1.6,
                                                    s.jeg.z + Math.cos(s.jeg.r) * 1.6,
                                                    [p]
                                                );
                                                velg(-1);
                                                lyd('klikk');
                                                s.tavle.endret();
                                            }}
                                        >
                                            Legg fra deg
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <p>
                                    Trykk på en ting for å se hva den er. Sekken har tolv plasser,
                                    så velg det som er verdt å bære.
                                </p>
                            )}
                        </div>
                    </div>
                    <ul className="taake-utstyr">
                        {(['vaapen', 'oks', 'hakke', 'klaer'] as (keyof Utstyr)[]).map((k) => (
                            <li key={k}>
                                <img src={ikon[`${k}${u[k]}`]} alt="" />
                                <div>
                                    <strong>{UTSTYRNAVN(k, u[k])}</strong>
                                    <span>
                                        {k === 'vaapen'
                                            ? `Gjør rundt ${Math.round(skadeAv(u.vaapen, niva(sp, 'slaas')))} skade`
                                            : k === 'klaer'
                                              ? KLAER[u.klaer].vern
                                                  ? `Stopper ${Math.round(KLAER[u.klaer].vern * 100)} av 100 skade`
                                                  : 'Varm, men stopper ingenting'
                                              : [
                                                    'Treg',
                                                    'Halvannen gang så rask',
                                                    'Over dobbelt så rask',
                                                ][u[k]]}
                                    </span>
                                </div>
                            </li>
                        ))}
                        <li className="liten">Utstyret mister du aldri. Bare sekken.</li>
                    </ul>
                </div>
            ) : (
                <ul className="taake-ferdigheter">
                    {(Object.keys(FERDIGHET) as Ferdighet[]).map((f) => {
                        const n = niva(sp, f),
                            a = xpFor(n),
                            b = xpFor(n + 1);
                        return (
                            <li key={f}>
                                <img src={ikon[FERDIKON[f]]} alt="" />
                                <div>
                                    <strong>{FERDIGHET[f]}</strong>
                                    <i>
                                        <b
                                            style={{
                                                width: `${((sp.xp[f] - a) / (b - a)) * 100}%`,
                                            }}
                                        />
                                    </i>
                                </div>
                                <em>{n}</em>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Ramme>
    );
};
export const Oppskriftrad = ({
    s,
    ikon,
    op,
    etter,
}: Felles & { op: Oppskrift; etter?: () => void }) => {
    const sp = s.sp,
        n = niva(sp, op.ferdighet),
        laast = n < op.niva,
        eier = 'utstyr' in op.ut && sp.utstyr[op.ut.utstyr] >= op.ut.trinn,
        kan = !laast && !eier && op.inn.every(([t, k]) => antall(sp.sekk, t) >= k),
        navn = 'ting' in op.ut ? TING[op.ut.ting].navn : UTSTYRNAVN(op.ut.utstyr, op.ut.trinn),
        bilde = 'ting' in op.ut ? op.ut.ting : `${op.ut.utstyr}${op.ut.trinn}`,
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
                        Krever {FERDIGHET[op.ferdighet]} {op.niva}. Du har {n}.
                    </span>
                ) : eier ? (
                    <span>Du har denne eller en bedre.</span>
                ) : (
                    <span className="trengs">
                        {op.inn.map(([t, k]) => {
                            const har = antall(sp.sekk, t);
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
            <button type="button" className="hoved" disabled={!kan} onClick={() => lag(1)}>
                Lag
            </button>
            {'ting' in op.ut && (
                <button
                    type="button"
                    disabled={!kan}
                    onClick={() => lag(20)}
                    title="Lag så mange du kan"
                >
                    Alle
                </button>
            )}
        </li>
    );
};
const Benkvindu = ({ s, ikon, benk }: Felles & { benk: Benk }) => (
    <Ramme
        s={s}
        tittel={BENKNAVN[benk]}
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
            {OPPSKRIFTER.filter((o) => o.benk === benk).map((o) => (
                <Oppskriftrad key={o.id} s={s} ikon={ikon} op={o} />
            ))}
        </ul>
        <p className="fot">Sekken: {s.sp.sekk.filter((p) => p).length} av 12 plasser er brukt.</p>
    </Ramme>
);
const Krukkebok = ({ s, ikon }: Felles) => {
    const [a, settA] = useState<Krukke>('ild');
    return (
        <Ramme s={s} tittel="Krukkeboka" under="Alt virker på alt. Også på deg." bred>
            <div className="taake-krukkevalg">
                {(['ild', 'olje', 'is', 'aate', 'royk', 'tau'] as Krukke[]).map((k) => (
                    <button
                        key={k}
                        type="button"
                        className={a === k ? 'paa' : ''}
                        onClick={() => settA(k)}
                    >
                        <img src={ikon[k]} alt="" />
                        {TING[k].navn}
                    </button>
                ))}
            </div>
            <p className="ingress">{TING[a].om}</p>
            <ul className="taake-par">
                {PAR.filter(([x, y]) => x === a || y === a).map(([x, y, t]) => (
                    <li key={x + y}>
                        <img src={ikon[x === a ? y : x]} alt="" />
                        <div>
                            <strong>+ {TING[x === a ? y : x].navn.toLowerCase()}</strong>
                            <span>{t}</span>
                        </div>
                    </li>
                ))}
            </ul>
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
        har = [...new Set(sp.sekk.filter((p) => p).map((p) => p!.t))];
    const selg = (t: Tingen, n: number) => {
        const m = Math.min(n, antall(sp.sekk, t));
        if (!m || !ta(sp.sekk, t, m)) return;
        s.solgte(t, m);
        sp.penger += s.pris(t) * m;
        lyd('mynt');
        s.tavle.endret();
    };
    const kjop = (t: Tingen) => {
        const p = s.kjopspris(t);
        if (sp.penger < p || !plassTil(sp.sekk, t)) return lyd('nei');
        sp.penger -= p;
        legg(sp.sekk, t, 1);
        s.solgte(t, -1);
        lyd('mynt');
        s.tavle.endret();
    };
    return (
        <Ramme
            s={s}
            tittel="Markedet"
            under={`Du har ${sp.penger} kobber. Prisene følger det som kommer inn til byen.`}
            bred
        >
            <div className="taake-faner">
                <button
                    type="button"
                    className={fane === 'selg' ? 'paa' : ''}
                    onClick={() => settFane('selg')}
                >
                    Selg
                </button>
                <button
                    type="button"
                    className={fane === 'kjop' ? 'paa' : ''}
                    onClick={() => settFane('kjop')}
                >
                    Kjøp
                </button>
            </div>
            <ul className="taake-varer">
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
                                    <button type="button" onClick={() => selg(t, 1)}>
                                        Selg 1
                                    </button>
                                    <button
                                        type="button"
                                        className="hoved"
                                        onClick={() => selg(t, 99)}
                                    >
                                        Alle {antall(sp.sekk, t)}
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="button"
                                    className="hoved"
                                    disabled={sp.penger < p}
                                    onClick={() => kjop(t)}
                                >
                                    Kjøp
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
    <Ramme s={s} tittel="Vertshuset" under="Peisen brenner, og det lukter suppe.">
        <div className="taake-knapperad">
            <button
                type="button"
                className="hoved"
                onClick={() => {
                    s.himmel.klokke = 7.2;
                    s.sp.liv = maksLiv(s.sp);
                    s.vindu(null);
                    lyd('niva');
                    s.tavle.nyttSted('God morgen', 'Du er uthvilt');
                }}
            >
                Sov til morgenen
            </button>
            <button
                type="button"
                onClick={() => {
                    s.himmel.klokke = 20.8;
                    s.vindu(null);
                    s.tavle.nyttSted('Kvelden kommer', 'Lyktene tennes');
                }}
            >
                Sitt til det blir kveld
            </button>
        </div>
    </Ramme>
);
const Meny = ({ s }: Felles) => {
    const [sikker, settSikker] = useState(false);
    return (
        <Ramme s={s} tittel="Pause">
            <dl className="taake-taster">
                {[
                    ['W A S D', 'Gå. Hold på en vei for å løpe fortere.'],
                    ['Mus eller piltaster', 'Dra for å se deg rundt.'],
                    ['J eller klikk', 'Slå, hogg og grav. Hold inne for å fortsette.'],
                    ['Mellomrom', 'Rull unna.'],
                    ['1 til 6', 'Hold inne for å sikte med en krukke. Slipp for å kaste.'],
                    ['Q', 'Spis.'],
                    ['E', 'Bruk det du står ved.'],
                    ['I og M', 'Sekken og kartet.'],
                ].map(([a, b]) => (
                    <div key={a}>
                        <dt>{a}</dt>
                        <dd>{b}</dd>
                    </div>
                ))}
            </dl>
            <div className="taake-knapperad">
                <button type="button" className="hoved" onClick={() => s.vindu(null)}>
                    Spill videre
                </button>
                <a href="/spill" onClick={() => s.lagre?.()}>
                    Avslutt og lagre
                </a>
                <button
                    type="button"
                    className="fare"
                    onClick={() => {
                        if (!sikker) return settSikker(true);
                        s.lagre = null;
                        slettSpiller();
                        location.reload();
                    }}
                >
                    {sikker ? 'Ja, slett alt' : 'Begynn helt på nytt'}
                </button>
            </div>
        </Ramme>
    );
};
export const Vinduer = ({ s, ikon }: Felles) => {
    const v: Vindu = useSpill(s).vindu,
        f = { s, ikon };
    switch (v) {
        case 'sekk':
            return <Sekkvindu {...f} />;
        case 'arbeidsbenk':
        case 'ovn':
        case 'smie':
        case 'gryte':
            return <Benkvindu {...f} benk={v} key={v} />;
        case 'krukkebok':
            return <Krukkebok {...f} />;
        case 'bank':
            return <Bank {...f} />;
        case 'marked':
            return <Marked {...f} />;
        case 'vertshus':
            return <Vertshus {...f} />;
        case 'meny':
            return <Meny {...f} />;
    }
    return null;
};
