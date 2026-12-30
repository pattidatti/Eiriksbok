// Oppdragsboka: et lite vindu med alt du har gjort, det du holder på med, og hvor neste eventyr begynner.
// Hva som står der, regnes ut i regler/logg.ts.

import { useState } from 'react';
import { bildeAv } from './drakt/bildevalg';
import { Provebilde } from './drakt/provebilde';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { gjoremaal, type Naa } from './maalene';
import { Ramme } from './ramme';
import { BRUA } from './regler/brutroll';
import { GARDER } from './regler/gardene';
import { BORGHILD } from './regler/haug';
import {
    ANNET,
    GRUPPENAVN,
    BASER,
    SKOGEN,
    STORE,
    loggen,
    stortFra,
    type Side,
    type Status,
    type Steg,
    type StortId,
} from './regler/logg';
import { EVENTYRET, VINGEN } from './regler/prover';
import { DORA, STABELEN, ved, type Skogoppdrag } from './regler/skogfolk';
import { naaMaal } from './regler/spiller';
import { steget } from './regler/vinge';
import type { Spill } from './spill';

type Felles = { s: Spill; ikon: Record<string, string> };

const FANER: [Status, string, string][] = [
    ['paagaar', 'Pågår', 'Du holder ikke på med noe akkurat nå. Se under «Nye».'],
    ['ny', 'Nye', 'Ingen nye eventyr akkurat nå. Gjør ferdig det du holder på med.'],
    ['ferdig', 'Ferdig', 'Her kommer alt du blir ferdig med.'],
];
/** Boka åpner der du var sist. */
type Valg = { fane: Status; valgt: string | null };
let sist: Valg = { fane: 'paagaar', valgt: null };
const husk = (q: Valg) => (sist = q);

/** Siden et mål fra et eventyr hører til. Målene på Skogkanten heter «skogen:oppdrag:steg». */
const stortSide = (q: Naa) => {
    const n = stortFra(q.id);
    if (n && n >= BASER) return q.id.split(':').slice(0, 2).join(':');
    return n === SKOGEN ? `skog:${q.id.split(':')[1]}` : n ? STORE[n - 1] : null;
};
/** Siden som hører til det pila viser vei til nå. */
const fulgt = (s: Spill, sider: Side[], naa: Naa[]) => {
    const m = s.samfunn.merke;
    if (m) return m.id?.startsWith('logg:') ? m.id.slice(5) : null;
    const q = naa[0];
    if (!q) return null;
    const stort = stortSide(q);
    if (stort) return stort;
    if (q.hos) return `mester:${q.hos}`;
    if (q.id === 'vinge') return 'vinge';
    const maal = naaMaal(s.sp);
    return (
        sider.find(
            (p) => p.gruppe === 'eventyr' && p.steg.some((t) => t.naa && t.tekst === maal?.tekst)
        )?.id ?? null
    );
};
/** Der den som setter deg i gang med et stort eventyr, står. */
const giveren = (s: Spill, hvem: StortId) => {
    if (hvem === 'tyven') {
        const a = s.byliv.hvem('utroper');
        return a && { x: a.x, z: a.z };
    }
    return hvem === 'haugen' ? BORGHILD : hvem === 'bryllupet' ? s.perpost.punkt : BRUA;
};
/** Der et oppdrag på Skogkanten begynner, sett fra et annet sted i landet. */
const skogstedet = (s: Spill, o: Skogoppdrag) => {
    if (s.sp.gjort[`skog:${o}`] && s.skogen.punkt) return null;
    return o === 'dor' ? (s.sp.gjort['skog:dor'] ? DORA : STABELEN) : ved(0, 0);
};
/** Pila viser vei til denne siden fra nå av. */
const visVei = (s: Spill, p: Side) => {
    const v = p.vei!,
        g = s.sp.gjort,
        flagg = (q?: { x: number; z: number } | null) => {
            s.samfunn.folgEventyret();
            if (q)
                s.samfunn.merke = {
                    x: q.x,
                    z: q.z,
                    navn: p.tittel,
                    ikon: 'merke',
                    id: `logg:${p.id}`,
                };
        };
    g['folger:stor'] = ANNET;
    switch (v.slag) {
        case 'eventyr':
            g.folger = EVENTYRET;
            flagg(null);
            break;
        case 'vinge':
            g.folger = VINGEN;
            flagg(steget(s.sp) === 'hils' ? s.falk.punkt : null);
            break;
        case 'mester':
            if (g[`mott:${v.hvem}`]) s.mestrene.folg(v.hvem);
            else flagg(s.by.arbeid.find((q) => q.rolle === v.hvem));
            break;
        case 'stort':
            g['folger:stor'] = STORE.indexOf(v.hvem) + 1;
            // Har du ikke begynt, går du til den som setter deg i gang.
            flagg(p.status === 'ny' ? giveren(s, v.hvem) : null);
            break;
        case 'skog':
            g['folger:stor'] = SKOGEN;
            s.skogen.folg(v.hvem);
            flagg(skogstedet(s, v.hvem));
            break;
        case 'base':
            g['folger:stor'] = stortFra(v.bok)!;
            s.historier[v.bok].folg(v.hvem);
            flagg(s.historier[v.bok].punkt ? null : s.historier[v.bok].begynnelsen(v.hvem));
            break;
        case 'gard':
            flagg(GARDER.find((q) => q.id === v.id));
            break;
    }
    lyd('klikk');
    s.tavle.endret();
};

const Bilde = ({ p, ikon }: { p: Side; ikon: Record<string, string> }) => (
    <span className="bilde">
        {bildeAv(ikon, p.ikon) || p.ikon.includes(':') ? (
            <Provebilde ikon={ikon} navn={p.ikon} />
        ) : (
            <Tegn n="flagg" />
        )}
    </span>
);
const Stegliste = ({ steg }: { steg: Steg[] }) => (
    <ol className="steg">
        {steg.map((q, i) => (
            <li key={i} className={q.gjort ? 'gjort' : q.naa ? 'naa' : q.over ? 'over' : ''}>
                {q.gjort ? <Tegn n="hake" /> : <i />}
                <div>
                    <span>{q.tekst}</span>
                    {q.om && q.naa && <small>{q.om}</small>}
                </div>
                {q.av !== undefined && (
                    <b>
                        {q.har}/{q.av}
                    </b>
                )}
            </li>
        ))}
    </ol>
);
const Sida = ({
    s,
    ikon,
    p,
    live,
    viser,
}: Felles & { p: Side; live: Naa | undefined; viser: boolean }) => (
    <article>
        <div className="hode">
            <Bilde p={p} ikon={ikon} />
            <div>
                <h3>{p.tittel}</h3>
                {p.start && (
                    <p>
                        {p.status === 'ny' ? 'Begynner hos: ' : 'Fra: '}
                        {p.start}
                    </p>
                )}
            </div>
        </div>
        {p.laast && <p className="laast">{p.laast}</p>}
        {/* Det du skal gjøre akkurat nå, slik det også står oppe på skjermen. */}
        {live && (
            <div className="akkurat">
                <strong>Akkurat nå</strong>
                <span>
                    {live.tekst}
                    {live.av > 1 && (
                        <b>
                            {' '}
                            {live.har}/{live.av}
                        </b>
                    )}
                </span>
                {live.om && <small>{live.om}</small>}
            </div>
        )}
        {p.steg.length > 0 && <Stegliste steg={p.steg} />}
        {p.skjult > 0 && p.status === 'paagaar' && (
            <p className="liten">
                {p.skjult === 1 ? 'Ett steg til' : `${p.skjult} steg til`} venter lenger fram.
            </p>
        )}
        {p.sagt && (
            <details>
                <summary>Det som ble sagt</summary>
                {p.sagt.map(([hvem, tekst], i) => (
                    <p key={i}>
                        <b>{hvem}:</b> {tekst}
                    </p>
                ))}
            </details>
        )}
        {p.lonn && (
            <p className="lonn">
                {p.status === 'ferdig' ? 'Du fikk: ' : 'Belønning: '}
                {p.lonn}
            </p>
        )}
        {p.vei &&
            (viser ? (
                <p className="viser">
                    <Tegn n="naal" /> Pila viser vei hit
                </p>
            ) : (
                <button type="button" className="hoved bredt" onClick={() => visVei(s, p)}>
                    Vis vei
                </button>
            ))}
    </article>
);

export const Loggvindu = ({ s, ikon }: Felles) => {
    const [valg, settValg] = useState(sist),
        naa = gjoremaal(s),
        sider = loggen(s.sp),
        hit = fulgt(s, sider, naa),
        liste = sider.filter((p) => p.status === valg.fane),
        valgt = liste.find((p) => p.id === valg.valgt),
        // På to sider står det alltid noe på høyre side.
        vist = valgt ?? liste.find((p) => p.id === hit) ?? liste[0],
        velg = (q: Valg) => settValg(husk(q)),
        /** Det spillet ber deg om akkurat nå på denne siden, når det sier mer enn stegene. */
        live = (p: Side) =>
            p.status !== 'paagaar'
                ? undefined
                : naa.find((q) => {
                      const stort = stortSide(q);
                      return stort
                          ? p.id === stort
                          : p.gruppe === 'eventyr' && !!q.om && q.id === naaMaal(s.sp)?.id;
                  });
    return (
        <Ramme
            s={s}
            tittel="Oppdragsboka"
            bred
            faner={FANER.map(([f, navn]) => (
                <button
                    key={f}
                    type="button"
                    className={f === valg.fane ? 'paa' : ''}
                    onClick={() => velg({ fane: f, valgt: null })}
                >
                    {navn} {sider.filter((p) => p.status === f).length}
                </button>
            ))}
        >
            <div className={`taake-logg ${valgt ? 'valgt' : ''}`}>
                <nav>
                    {(Object.keys(GRUPPENAVN) as Side['gruppe'][]).map((g) => {
                        const l = liste.filter((p) => p.gruppe === g);
                        return (
                            l.length > 0 && (
                                <section key={g}>
                                    <h4>{GRUPPENAVN[g]}</h4>
                                    {l.map((p) => (
                                        <button
                                            key={p.id}
                                            type="button"
                                            className={`naken ${p === vist ? 'paa' : ''}`}
                                            onClick={() => velg({ ...valg, valgt: p.id })}
                                        >
                                            <Bilde p={p} ikon={ikon} />
                                            <span>{p.tittel}</span>
                                            {p.id === hit && <Tegn n="naal" />}
                                        </button>
                                    ))}
                                </section>
                            )
                        );
                    })}
                    {!liste.length && (
                        <p className="liten">{FANER.find((q) => q[0] === valg.fane)![2]}</p>
                    )}
                </nav>
                {vist && (
                    <div className="sida" key={vist.id}>
                        <button
                            type="button"
                            className="tilbake"
                            onClick={() => velg({ ...valg, valgt: null })}
                        >
                            <Tegn n="tilbake" /> Alle oppdrag
                        </button>
                        <Sida
                            s={s}
                            ikon={ikon}
                            p={vist}
                            live={live(vist)}
                            viser={vist.id === hit}
                        />
                    </div>
                )}
            </div>
        </Ramme>
    );
};
