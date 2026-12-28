// Vinduene som handler om verden: tavla, kartrommet, tomtekontoret, teigen og skyssen.

import { useState } from 'react';
import { useSpill } from './brukspill';
import { TEIGNAVN_A, TEIGNAVN_B } from './regler/navn';
import { Kart } from './kartvindu';
import { STED } from './regler/kart';
import { niva } from './regler/spiller';
import { BYGG, BYGGTING, SKJOTEPRIS, benkene, gaarForbi, type Hvem } from './regler/teig';
import { TING, antall } from './regler/ting';
import { HANDEL, type Nyhet } from './regler/verden';
import type { Spill } from './spill';
import { Ramme } from './ramme';

type Felles = { s: Spill; ikon: Record<string, string> };

const siden = (dager: number) =>
    dager < 0.5 ? 'nå nettopp' : dager < 1.5 ? 'i går' : `for ${Math.round(dager)} dager siden`;
const NYTT: Record<Nyhet['slag'], string> = {
    stengt: 'fare',
    nytt: 'god',
    apnet: 'god',
    bygd: 'bygd',
    pris: 'pris',
    taake: 'taake',
    ran: 'fare',
};
export const Oppslagstavle = ({ s, ikon }: Felles) => {
    useSpill(s);
    const S = s.samfunn,
        w = S.w,
        a = s.sp.oppdrag,
        alle = S.oppdrag(),
        liste = a && !alle.some((o) => o.id === a.o.id) ? [a.o, ...alle] : alle;
    return (
        <Ramme
            s={s}
            tittel="Oppslagstavla"
            under="Alt som står her, har skjedd eller må gjøres."
            bred
        >
            <div className="taake-to tavle">
                <div>
                    <h3>Oppdrag</h3>
                    <ul className="taake-oppdrag">
                        {liste.map((o) => {
                            const mitt = a?.o.id === o.id,
                                har = o.ting ? antall(s.sp.sekk, o.ting) : 0;
                            return (
                                <li key={o.id} className={mitt ? 'mitt' : ''}>
                                    {o.ting && <img src={ikon[o.ting]} alt="" />}
                                    <div>
                                        <strong>{o.tekst}</strong>
                                        <span>{o.om}</span>
                                        <em>
                                            {o.lonn} kobber
                                            {o.ting && ` · du har ${Math.min(har, o.n)} av ${o.n}`}
                                            {mitt &&
                                                o.slag === 'jakt' &&
                                                ` · ${S.framdrift()} av ${o.n}`}
                                        </em>
                                    </div>
                                    {o.slag === 'lever' && har >= o.n ? (
                                        <button
                                            type="button"
                                            className="hoved"
                                            onClick={() => S.lever(o)}
                                        >
                                            Lever
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            className={mitt ? '' : 'hoved'}
                                            onClick={() => S.taOppdrag(mitt ? null : o)}
                                        >
                                            {mitt ? 'Si fra deg' : 'Ta det'}
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
                <div>
                    <h3>Nytt i landet</h3>
                    <ul className="taake-nytt">
                        {w.nyheter
                            .slice(-9)
                            .reverse()
                            .map((n) => (
                                <li key={`${n.t}${n.tekst}`} className={NYTT[n.slag]}>
                                    <span>{n.tekst}</span>
                                    <small>{siden(w.dag - n.t)}</small>
                                </li>
                            ))}
                    </ul>
                    <h3>Prisene i byen</h3>
                    <ul className="taake-priser">
                        {HANDEL.map((t) => {
                            const e = s.prisendring(t);
                            return (
                                <li key={t} title={TING[t].navn}>
                                    <img src={ikon[t]} alt={TING[t].navn} />
                                    <b>{s.pris(t)}</b>
                                    <i className={e > 0.15 ? 'opp' : e < -0.15 ? 'ned' : ''}>
                                        {e > 0.15 ? '▲' : e < -0.15 ? '▼' : '–'}
                                    </i>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </Ramme>
    );
};
export const Kartvindu = ({ s, rom }: Felles & { rom?: boolean }) => {
    useSpill(s);
    const S = s.samfunn;
    return (
        <Ramme
            s={s}
            tittel={rom ? 'Kartrommet' : 'Det svarte kartet'}
            under={
                rom
                    ? 'Kartmakeren kjøper det du har sett av landet.'
                    : 'Kartet viser bare det du har sett selv. Trykk for å sette et flagg.'
            }
            bred
        >
            <Kart s={s} />
            {rom && (
                <div className="taake-knapperad">
                    <button
                        type="button"
                        className="hoved"
                        disabled={!S.kartlonn}
                        onClick={() => S.selgKart()}
                    >
                        {S.kartlonn
                            ? `Selg det nye på kartet ditt for ${S.kartlonn} kobber`
                            : 'Gå ut og se mer av landet først'}
                    </button>
                </div>
            )}
        </Ramme>
    );
};
export const Tomtekontor = ({ s }: Felles) => {
    useSpill(s);
    const { sp } = s,
        w = s.samfunn.w,
        best = STED.filter((q) => q.i && !w.stengt[q.i] && q.land !== 'taake')
            .sort((a, b) => w.flyt[b.i] - w.flyt[a.i])
            .slice(0, 4);
    return (
        <Ramme s={s} tittel="Tomtekontoret" under="Her kjøper du retten til en egen bit av landet.">
            {sp.teig ? (
                <p className="ingress">
                    Du har allerede {sp.teig.navn}. Ingen kan ta den eller ødelegge den.
                </p>
            ) : sp.skjote ? (
                <p className="ingress">
                    Du har skjøtet. Gå ut og finn et sted du liker, og trykk E der.
                </p>
            ) : (
                <>
                    <p className="ingress">
                        Med et skjøte kan du sette teigen din nesten hvor som helst. Den er 36 meter
                        på hver side, og ingen kan ta den fra deg.
                    </p>
                    <div className="taake-knapperad">
                        <button
                            type="button"
                            className="hoved"
                            disabled={sp.penger < SKJOTEPRIS}
                            onClick={() => s.samfunn.kjopSkjote()}
                        >
                            Kjøp skjøte for {SKJOTEPRIS} kobber
                        </button>
                        {sp.penger < SKJOTEPRIS && <span>Du har {sp.penger}.</span>}
                    </div>
                </>
            )}
            <h3>Her går det folk forbi</h3>
            <ul className="taake-forbi">
                {best.map((q) => (
                    <li key={q.i}>
                        <strong>{q.navn}</strong>
                        <i
                            style={{
                                width: `${Math.min(100, (w.flyt[q.i] / Math.max(1, w.flyt[best[0].i])) * 100)}%`,
                            }}
                        />
                        <span>{Math.round(w.flyt[q.i])} om dagen</span>
                    </li>
                ))}
            </ul>
            <p className="fot">Jo flere som går forbi, desto flere bruker benkene dine.</p>
        </Ramme>
    );
};
export const Settvindu = ({ s }: Felles) => {
    const tilfeldig = () => [
            TEIGNAVN_A[Math.floor(Math.random() * TEIGNAVN_A.length)],
            TEIGNAVN_B[Math.floor(Math.random() * TEIGNAVN_B.length)],
        ],
        [[a, b], settNavn] = useState(tilfeldig),
        navn = a + b,
        forbi = Math.round(gaarForbi(s.samfunn.w, s.jeg.x, s.jeg.z));
    return (
        <Ramme
            s={s}
            tittel={`Skal ${navn} ligge her?`}
            under={
                forbi
                    ? `Rundt ${forbi} går forbi her hver dag.`
                    : 'Her er det stille. Ingen vei går forbi.'
            }
        >
            <div className="taake-felt">
                <label>
                    Første del
                    <select value={a} onChange={(e) => settNavn([e.target.value, b])}>
                        {TEIGNAVN_A.map((q) => (
                            <option key={q}>{q}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Andre del
                    <select value={b} onChange={(e) => settNavn([a, e.target.value])}>
                        {TEIGNAVN_B.map((q) => (
                            <option key={q}>{q}</option>
                        ))}
                    </select>
                </label>
                <button type="button" onClick={() => settNavn(tilfeldig())}>
                    Trekk et navn
                </button>
            </div>
            <div className="taake-knapperad">
                <button type="button" className="hoved" onClick={() => s.samfunn.settTeig(navn)}>
                    Sett ned teigen
                </button>
                <button type="button" onClick={() => s.vindu(null)}>
                    Se videre
                </button>
            </div>
        </Ramme>
    );
};
/** Teigen til en annen elev. */
export const Nabovindu = ({ s, ikon }: Felles) => {
    const t = s.samfunn.nabo;
    if (!t) return null;
    const faar = s.nett?.faarBruke(t) ?? 'nei',
        benker = [...new Set(t.bygg.filter((b) => BYGG[b.t].benk).map((b) => b.t))];
    return (
        <Ramme s={s} tittel={t.navn} under={`Her bor ${t.eiernavn ?? 'en annen elev'}.`}>
            <p className="ingress">
                {!benker.length
                    ? 'Det er ingen benker her ennå.'
                    : faar === 'ja'
                      ? 'Du kan bruke benkene gratis.'
                      : faar === 'nei'
                        ? 'Benkene er ikke åpne for deg.'
                        : `Benkene koster ${faar} kobber. Da kan du bruke dem i fem minutter.`}
            </p>
            {!!benker.length && (
                <ul className="taake-nabobenker">
                    {benker.map((b) => (
                        <li key={b}>
                            <img src={ikon[`bygg:${b}`]} alt="" />
                            {BYGG[b].navn}
                        </li>
                    ))}
                </ul>
            )}
            <p className="fot">{Math.floor(t.besok)} har vært innom så langt.</p>
        </Ramme>
    );
};
const HVEM: [Hvem, string, string][] = [
    ['meg', 'Bare meg', 'Benkene er stengt for andre.'],
    ['klan', 'Vennene mine', 'De du har slått følge med, får bruke dem.'],
    ['alle', 'Alle', 'Gratis. Teigen din blir mer kjent for hver dag.'],
    ['betaling', 'Mot betaling', 'Du tjener penger mens du gjør noe annet.'],
];
export const Teigvindu = ({ s, ikon }: Felles) => {
    useSpill(s);
    const [fane, settFane] = useState<'bygg' | 'hvem'>('bygg'),
        S = s.samfunn,
        t = s.sp.teig!,
        n = niva(s.sp, 'snekre'),
        kasse = Math.floor(t.kasse),
        b = benkene(t),
        forbi = Math.round(gaarForbi(S.w, t.x, t.z));
    return (
        <Ramme
            s={s}
            tittel={t.navn}
            under={`${forbi ? `Rundt ${forbi} går forbi hver dag.` : 'Ingen vei går forbi.'} ${Math.floor(t.besok)} har vært innom og brukt benkene.`}
            bred
        >
            <div className="taake-faner">
                <button
                    type="button"
                    className={fane === 'bygg' ? 'paa' : ''}
                    onClick={() => settFane('bygg')}
                >
                    Bygg
                </button>
                <button
                    type="button"
                    className={fane === 'hvem' ? 'paa' : ''}
                    onClick={() => settFane('hvem')}
                >
                    Hvem får bruke den?
                </button>
                {!!t.bygg.length && (
                    <button type="button" onClick={() => S.begynnBygg('riv')}>
                        Riv noe
                    </button>
                )}
                {kasse > 0 && (
                    <button type="button" className="hoved" onClick={() => S.tomKassa()}>
                        Ta {kasse} kobber fra kassa
                    </button>
                )}
            </div>
            {fane === 'bygg' ? (
                (['Hjem', 'Benker', 'Gård', 'Borg'] as const).map((g) => (
                    <section key={g} className="taake-byggliste">
                        <h3>{g}</h3>
                        <ul>
                            {BYGGTING.filter(
                                (k) =>
                                    BYGG[k].gruppe === g &&
                                    (!BYGG[k].krever || s.sp.gjort[BYGG[k].krever!])
                            ).map((k) => {
                                const v = BYGG[k],
                                    laast = n < v.niva;
                                return (
                                    <li key={k}>
                                        <button
                                            type="button"
                                            disabled={!S.kanLage(k)}
                                            title={v.om}
                                            onClick={() => S.begynnBygg(k)}
                                        >
                                            <img src={ikon[`bygg:${k}`]} alt="" />
                                            <strong>{v.navn}</strong>
                                            {laast ? (
                                                <span>Snekre {v.niva}</span>
                                            ) : (
                                                <span className="koster">
                                                    {v.koster.map(([q, m]) => (
                                                        <i
                                                            key={q}
                                                            className={S.har(q) >= m ? 'ok' : 'nei'}
                                                            title={TING[q].navn}
                                                        >
                                                            <img src={ikon[q]} alt={TING[q].navn} />
                                                            {Math.min(S.har(q), m)}/{m}
                                                        </i>
                                                    ))}
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))
            ) : (
                <>
                    <ul className="taake-hvem">
                        {HVEM.map(([k, navn, om]) => (
                            <li key={k}>
                                <button
                                    type="button"
                                    className={t.hvem === k ? 'valgt' : ''}
                                    onClick={() => {
                                        S.settHvem(k);
                                    }}
                                >
                                    <strong>{navn}</strong>
                                    <span>{om}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                    {t.hvem === 'betaling' && (
                        <div className="taake-pris">
                            <button
                                type="button"
                                aria-label="Billigere"
                                disabled={t.pris <= 1}
                                onClick={() => S.settHvem('betaling', t.pris - 1)}
                            >
                                −
                            </button>
                            <span>
                                <b>{t.pris}</b> kobber hver gang
                            </span>
                            <button
                                type="button"
                                aria-label="Dyrere"
                                disabled={t.pris >= 9}
                                onClick={() => S.settHvem('betaling', t.pris + 1)}
                            >
                                +
                            </button>
                        </div>
                    )}
                    <p className="fot">
                        {b
                            ? `Du har ${b} ${b === 1 ? 'slags benk' : 'slags benker'}.`
                            : 'Bygg en benk, så har andre noe å komme for.'}{' '}
                        Kjent: {Math.round(t.kjent * 100)} av 100.
                    </p>
                </>
            )}
        </Ramme>
    );
};
export const Skyss = ({ s }: Felles) => {
    useSpill(s);
    const l = s.samfunn.skyss();
    return (
        <Ramme
            s={s}
            tittel="Skyss"
            under="Vogna kjører til landsbyer du har vært i, så lenge veien er åpen. Full sekk koster mer."
        >
            <ul className="taake-varer en">
                {l.map((q) => (
                    <li key={q.i}>
                        <div>
                            <strong>{q.navn}</strong>
                            <span>{q.pris} kobber</span>
                        </div>
                        <button
                            type="button"
                            className="hoved"
                            disabled={s.sp.penger < q.pris}
                            onClick={() => s.samfunn.reis(q.i, q.pris)}
                        >
                            Reis
                        </button>
                    </li>
                ))}
                {!l.length && (
                    <li className="tomt">
                        Ingen steder ennå. Et sted får vogn når det blir en landsby, og du må ha
                        vært der selv først.
                    </li>
                )}
            </ul>
        </Ramme>
    );
};
