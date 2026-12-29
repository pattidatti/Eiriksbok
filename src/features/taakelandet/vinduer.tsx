// Vinduene: sekken, benkene, markedet, banken, kartet og resten.

import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Lock } from 'lucide-react';
import { FERDIKON, useSpill } from './brukspill';
import { lagreLydvalg } from './lagring';
import { byttSkjerm, erFull, kanFylle, kanRiste, settRist } from './telefon';
import { demp, dempMusikk, lyd } from './lyd';
import { HULER } from './regler/huler';
import { LITT, belonninger } from './regler/evner';
import { niva } from './regler/spiller';
import { PAR } from './regler/stoffer';
import {
    BENKNAVN,
    FERDIGHET,
    KLAER,
    OPPSKRIFTER,
    SEKKSALG,
    TING,
    UTSTYRNAVN,
    antall,
    harTil,
    plassTil,
    legg,
    skadeAv,
    xpFor,
    type Benk,
    type Ferdighet,
    type Krukke,
    type Oppskrift,
    type Sekk,
    type Tingen,
    type Utstyr,
} from './regler/ting';
import { Ramme } from './ramme';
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
import type { Spill } from './spill';
import type { Vindu } from './stand';

type Felles = { s: Spill; ikon: Record<string, string> };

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
/** Alle ferdighetene. Trykk på en, så ser du alt den låser opp. */
const Ferdigheter = ({ s, ikon }: Felles) => {
    const [valgt, velg] = useState<Ferdighet | null>(null),
        sp = s.sp;
    if (valgt) {
        const n = niva(sp, valgt);
        return (
            <div className="taake-stige">
                <button type="button" onClick={() => velg(null)}>
                    <ArrowLeft /> Alle ferdigheter
                </button>
                <h3>
                    <img src={ikon[FERDIKON[valgt]]} alt="" />
                    {FERDIGHET[valgt]} {n}
                </h3>
                <p>Hvert nivå: {LITT[valgt].toLowerCase()}.</p>
                <ul>
                    {belonninger(valgt).map((b, i) => (
                        <li key={i} className={b.niva <= n ? 'har' : ''}>
                            <em>{b.niva}</em>
                            <img src={ikon[b.ikon]} alt="" />
                            <div>
                                <strong>{b.navn}</strong>
                                <span>{b.om}</span>
                            </div>
                            {b.niva <= n ? <Check /> : <Lock />}
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
    return (
        <ul className="taake-ferdigheter">
            {(Object.keys(FERDIGHET) as Ferdighet[]).map((f) => {
                const n = niva(sp, f),
                    a = xpFor(n),
                    b = xpFor(n + 1),
                    neste = belonninger(f).find((q) => q.niva > n);
                return (
                    <li key={f}>
                        <button type="button" onClick={() => velg(f)}>
                            <img src={ikon[FERDIKON[f]]} alt="" />
                            <div>
                                <strong>{FERDIGHET[f]}</strong>
                                <i>
                                    <b style={{ width: `${((sp.xp[f] - a) / (b - a)) * 100}%` }} />
                                </i>
                                <span>{neste ? `${neste.niva}: ${neste.navn}` : LITT[f]}</span>
                            </div>
                            <em>{n}</em>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
};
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
                <button type="button" onClick={() => s.vindu('speil')}>
                    Hår og klær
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
                                                onClick={() => s.spis(p.t)}
                                            >
                                                Spis
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                s.leggFra(valgt);
                                                velg(-1);
                                            }}
                                        >
                                            Legg fra deg
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <p>
                                    Trykk på en ting for å se hva den er. Sekken har{' '}
                                    {sp.sekk.length} plasser, så velg det som er verdt å bære.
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
                <Ferdigheter s={s} ikon={ikon} />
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
                        Krever {FERDIGHET[op.ferdighet]} {op.niva}. Du har {n}.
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
                    <Check className="merke" />
                ) : (
                    <Lock className="merke" />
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
const Benkvindu = ({ s, ikon, benk }: Felles & { benk: Benk }) => (
    <Ramme
        s={s}
        tittel={BENKNAVN[benk]}
        hvem={
            ({ arbeidsbenk: 'snekker', ovn: 'krukkemaker', smie: 'smed', gryte: 'kokk' } as const)[
                benk
            ]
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
                'Du lærer å smi når du smelter kobbermalm i ovnen. '}
            Sekken: {s.sp.sekk.filter((p) => p).length} av {s.sp.sekk.length} plasser er brukt.
            {s.bankVed?.some((p) => p) && ' Du kan også bruke det som ligger i banken.'}
        </p>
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
                                        className="hoved"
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
const Meny = ({ s }: Felles) => {
    const [sikker, settSikker] = useState(false),
        [full, settFull] = useState(erFull),
        t = useSpill(s),
        lydvalg = { demp: t.demp, utenMusikk: t.utenMusikk, utenRist: t.utenRist };
    useEffect(() => {
        const l = () => settFull(erFull());
        document.addEventListener('fullscreenchange', l);
        return () => document.removeEventListener('fullscreenchange', l);
    }, []);
    return (
        <Ramme
            s={s}
            tittel="Pause"
            under={
                s.nett
                    ? `Du heter ${s.sp.navn}. Alt du gjør, blir lagret.`
                    : 'Du spiller alene på denne maskinen.'
            }
        >
            {matchMedia('(pointer: fine)').matches && (
                <dl className="taake-taster">
                    {[
                        ['W A S D', 'Gå'],
                        ['Mus', 'Se deg rundt'],
                        ['Klikk', 'Slå, hogg og grav'],
                        ['Mellomrom', 'Hopp, og svev i lufta'],
                        ['Shift', 'Rull unna'],
                        ['E', 'Bruk det du står ved'],
                        ['B', 'Bygg'],
                        ['1 til 6', 'Kast en krukke'],
                        ['Q', 'Spis'],
                        ['I og M', 'Sekken og kartet'],
                        ...(s.nett
                            ? [
                                  ['T', 'Rop noe'],
                                  ['G', 'Slå følge med noen'],
                              ]
                            : []),
                    ].map(([a, b]) => (
                        <div key={a}>
                            <dt>{a}</dt>
                            <dd>{b}</dd>
                        </div>
                    ))}
                </dl>
            )}
            <div className="taake-knapperad">
                <button type="button" className="hoved" onClick={() => s.vindu(null)}>
                    Spill videre
                </button>
                <button type="button" onClick={() => s.vindu('speil')}>
                    Hår og klær
                </button>
                <button
                    type="button"
                    onClick={() => {
                        demp(!t.demp);
                        s.tavle.sett({ demp: !t.demp });
                        lagreLydvalg({ ...lydvalg, demp: !t.demp });
                    }}
                >
                    {t.demp ? 'Slå på lyden' : 'Slå av lyden'}
                </button>
                {!t.demp && (
                    <button
                        type="button"
                        onClick={() => {
                            dempMusikk(!t.utenMusikk);
                            s.tavle.sett({ utenMusikk: !t.utenMusikk });
                            lagreLydvalg({ ...lydvalg, utenMusikk: !t.utenMusikk });
                        }}
                    >
                        {t.utenMusikk ? 'Slå på musikken' : 'Slå av musikken'}
                    </button>
                )}
                {kanRiste() && (
                    <button
                        type="button"
                        onClick={() => {
                            settRist(t.utenRist);
                            s.tavle.sett({ utenRist: !t.utenRist });
                            lagreLydvalg({ ...lydvalg, utenRist: !t.utenRist });
                        }}
                    >
                        {t.utenRist ? 'Slå på risting' : 'Slå av risting'}
                    </button>
                )}
                {kanFylle() && (
                    <button type="button" onClick={() => void byttSkjerm()}>
                        {full ? 'Vanlig skjerm' : 'Full skjerm'}
                    </button>
                )}
                <button
                    type="button"
                    title={s.hoy ? 'Går det tregt? Prøv denne.' : 'For raske maskiner'}
                    onClick={() => s.byttBilde(s.hoy ? 'enkel' : 'vanlig')}
                >
                    {s.hoy ? 'Enklere bilde, raskere spill' : 'Finere bilde'}
                </button>
                <a href="/spill" onClick={() => s.lagre?.()}>
                    Avslutt og lagre
                </a>
                {s.nett && (
                    <button type="button" onClick={() => s.vindu('folk')}>
                        Hvem er her?
                    </button>
                )}
                {s.nett?.oppe && (
                    <button type="button" onClick={() => s.vindu('flytt')}>
                        Spill på en annen maskin
                    </button>
                )}
                {!!s.nett?.folge.length && (
                    <button type="button" onClick={() => s.nett?.forlat()}>
                        Gå alene igjen
                    </button>
                )}
                {!s.nett && (
                    <button
                        type="button"
                        className="fare"
                        onClick={() => {
                            if (!sikker) return settSikker(true);
                            s.glem();
                        }}
                    >
                        {sikker ? 'Ja, slett alt' : 'Begynn helt på nytt'}
                    </button>
                )}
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
