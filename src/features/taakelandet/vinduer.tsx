// Vinduene: sekken, benkene, markedet, banken, kartet og resten.

import { useState } from 'react';
import { Annenvindu } from './annen';
import { Byttevindu } from './byttevindu';
import { useSpill, useVelg } from './brukspill';
import { Utstyrsbilde } from './drakt/meg';
import { Svartbok, Veihopp } from './svartbok';
import { Tegn } from './drakt/tegn';
import { useMesterfaner } from './mesterfaner';
import { Mestervindu } from './mestervindu';
import { HULER, ryktene } from './regler/huler';
import { nykommer } from './regler/rolig';
import { SEKKENE, SEKKSALG, TING, antall, plassTil, type Tingen } from './regler/ting';
import { Pause } from './pause';
import { Ramme } from './ramme';
import { Benkvindu } from './benk';
import { Sekkvindu } from './sekk';
import { Degvindu, Plasser, Rute } from './sekkvindu';
import { Hallen, Hallkasse } from './hallvindu';
import { Kartvindu, Ledigtomt, Nabovindu, Skyss, Teigvindu, Tomtekontor } from './samfunnvinduer';
import { Loggvindu } from './logg';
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
            <Hallkasse s={s} />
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
                                        TING[p.t].slag !== 'rune' &&
                                        s.flyttPlass(sp.sekk, sp.bank, i)
                                )
                            }
                        >
                            Legg inn alt utenom krukker, mat og runer
                        </button>
                    </div>
                )}
                <div data-bank>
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
/** En pris med mynten bak. Leses opp som «5 kobber». */
const Pris = ({ n }: { n: number }) => (
    <span className="taake-pris" role="img" aria-label={`${n} kobber`}>
        {n}
        <Tegn n="mynt" />
    </span>
);
const Marked = ({ s, ikon }: Felles) => {
    const [iByen] = useState(() => s.mestrene.iByen),
        [fane, faner] = useMesterfaner<'selg' | 'kjop' | 'hall'>(s, 'marked', [
            ['selg', 'Selg'],
            ['kjop', 'Kjøp'],
            // Handelshallen ligger bare i markedshuset i Byen.
            ...(iByen ? [['hall', 'Handelshallen'] as ['hall', string]] : []),
        ]),
        sp = s.sp,
        // Lista står stille så lenge vinduet er åpent. Ellers trykker du på raden som hoppet opp under
        // fingeren din.
        [har] = useState(() => [...new Set(sp.sekk.filter((p) => p).map((p) => p!.t))]),
        // Den første dagen selger de det du kan bruke nå. Resten kommer når du har hatt det i hendene.
        tilSalgs = nykommer(sp) ? SALG.filter((t) => sp.gjort[t]) : SALG,
        [sekker] = useState(() => SEKKSALG.filter((q) => q.plasser > sp.sekk.length));
    if (fane === 'prover') return <Mestervindu s={s} ikon={ikon} m="marked" faner={faner} />;
    if (fane === 'hall')
        return (
            <Ramme
                s={s}
                tittel="Handelshallen"
                hvem="marked"
                sier="Her handler dere med hverandre. Jeg passer på at ingen blir lurt."
                bred
                faner={faner}
            >
                <Hallen s={s} ikon={ikon} />
            </Ramme>
        );
    return (
        <Ramme
            s={s}
            tittel="Markedet"
            hvem="marked"
            under={`Du har ${sp.penger} kobber. Prisene følger det som kommer inn til Klokkeheim.`}
            bred
            faner={faner}
        >
            <ul className={`taake-varer en rader ${fane}`}>
                {(fane === 'kjop' ? sekker : []).map((q) => {
                    const kjopt = q.plasser <= sp.sekk.length,
                        raad = kjopt || sp.penger >= q.pris;
                    return (
                        <li key={q.plasser} className={raad ? 'sekken raad' : 'sekken'}>
                            <span className="taake-rute skatt">
                                <Utstyrsbilde
                                    s={s}
                                    k="sekk"
                                    n={SEKKENE.findIndex((k) => k.plasser === q.plasser)}
                                    utseende={sp.utseende}
                                    ikon={ikon}
                                />
                            </span>
                            <div>
                                <strong>Sekk med {q.plasser} plasser</strong>
                                <span>
                                    {raad
                                        ? 'Plass til mer'
                                        : `Du mangler ${q.pris - sp.penger} kobber`}
                                </span>
                            </div>
                            <button
                                type="button"
                                className="hoved"
                                disabled={!raad || kjopt}
                                onClick={() => s.kjopSekk(q)}
                            >
                                {kjopt ? (
                                    'Kjøpt'
                                ) : (
                                    <>
                                        Kjøp <Pris n={q.pris} />
                                    </>
                                )}
                            </button>
                        </li>
                    );
                })}
                {(fane === 'selg' ? har : tilSalgs).map((t) => {
                    const p = fane === 'selg' ? s.pris(t) : s.kjopspris(t),
                        e = s.prisendring(t);
                    return (
                        <li key={t}>
                            <Rute t={t} ikon={ikon} />
                            <div>
                                <strong>{TING[t].navn}</strong>
                                <span>
                                    {fane === 'selg' ? (
                                        <Pris n={p} />
                                    ) : (
                                        antall(sp.sekk, t) > 0 && `Du har ${antall(sp.sekk, t)}`
                                    )}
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
                                    disabled={sp.penger < p || !plassTil(sp.sekk, t)}
                                    onClick={() => s.kjop(t)}
                                >
                                    {plassTil(sp.sekk, t) ? (
                                        <>
                                            Kjøp <Pris n={p} />
                                        </>
                                    ) : (
                                        'Full sekk'
                                    )}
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
        ute = HULER.filter((h) => !g[`hule:${h.id}`]),
        nye = ryktene(s.sp),
        igjen = nye.length ? nye : ute;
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
                Store troll gjemmer dem også.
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
        case 'logg':
            return <Loggvindu {...f} />;
        case 'sekk':
            return <Sekkvindu {...f} key="sekk" />;
        case 'deg':
            return <Degvindu {...f} start="utstyr" key="deg" />;
        case 'arbeidsbenk':
        case 'ovn':
        case 'smie':
        case 'gryte':
        case 'runestein':
        case 'toppstein':
            return <Benkvindu {...f} benk={v} key={v} />;
        case 'svartbok':
            return <Svartbok {...f} />;
        case 'veihopp':
            return <Veihopp {...f} />;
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
        case 'kart':
            return <Kartvindu {...f} />;
        case 'kartrom':
            return <Kartvindu {...f} rom />;
        case 'tomt':
            return <Tomtekontor {...f} />;
        case 'ledigtomt':
            return <Ledigtomt {...f} />;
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
        case 'bytte':
            return <Byttevindu {...f} />;
        case 'annen':
            return <Annenvindu {...f} key={s.viser?.navn} />;
    }
    return null;
};
