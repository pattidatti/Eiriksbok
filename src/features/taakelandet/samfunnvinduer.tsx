// Vinduene som handler om verden: tavla, kartrommet, tomtekontoret, teigen og skyssen.

import { useEffect, useState } from 'react';
import { hviletid, kosen, mangler } from './regler/kos';
import { useSpill } from './brukspill';
import { Oppdragsbilde } from './drakt/oppdragsbilde';
import { Kart } from './kartvindu';
import { STED } from './regler/kart';
import { skjotepris } from './regler/prover';
import { nykommer } from './regler/rolig';
import { BYGG, benkene, gaarForbi, type Hvem } from './regler/teig';
import { TING } from './regler/ting';
import { HANDEL, type Nyhet } from './regler/verden';
import type { Spill } from './spill';
import { lyd } from './lyd';
import { Tegn } from './drakt/tegn';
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
    const [fane, settFane] = useState<'oppdrag' | 'nytt' | 'priser'>('oppdrag'),
        [valg, velg] = useState<string | number | null>(null);
    const S = s.samfunn,
        w = S.w,
        mine = S.mine,
        alle = S.oppdrag(),
        // Dine egne først, også de som ikke henger der lenger.
        liste = [
            ...mine.map((q) => q.o),
            ...alle.filter((o) => !mine.some((q) => q.o.id === o.id)),
        ],
        // Først det du kan gjøre noe med. Prisene står rett under, og det gamle trenger ingen.
        viktig = (n: Nyhet) => +(NYTT[n.slag] === 'fare' || n.slag === 'taake'),
        nytt = w.nyheter
            .filter((n) => n.slag !== 'pris' && w.dag - n.t < 12)
            .sort((a, b) => viktig(b) - viktig(a) || b.t - a.t)
            .slice(0, 3);
    useEffect(() => S.lesTavla(), [S]);
    const o = liste.find((q) => q.id === valg) ?? liste[0];
    /** Det du har valgt: hva saken gjelder, hva du får, og knappen. */
    const nede = () => {
        if (!o) return null;
        const a = mine.find((q) => q.o.id === o.id),
            mitt = !!a,
            fulgt = mitt && a === S.fulgt,
            har = o.ting ? S.harTilOppdrag(o.ting) : 0;
        return (
            <div className="taake-valget">
                <p>{o.om}</p>
                <div className="bunn">
                    <em>
                        {o.lonn} kobber
                        {o.ting && ` · du har ${Math.min(har, o.n)} av ${o.n}`}
                        {mitt && o.slag === 'jakt' && ` · ${S.framdrift(a)} av ${o.n}`}
                        {fulgt && mine.length > 1 && ' · pila viser hit'}
                    </em>
                    {o.slag === 'lever' && har >= o.n ? (
                        <button type="button" className="hoved" onClick={() => S.lever(o)}>
                            Lever
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={mitt ? '' : 'hoved'}
                            onClick={() => (mitt && fulgt ? S.slippOppdrag(o) : S.taOppdrag(o))}
                        >
                            {fulgt ? 'Si fra deg' : mitt ? 'Vis vei' : 'Ta det'}
                        </button>
                    )}
                </div>
            </div>
        );
    };
    return (
        <Ramme
            s={s}
            tittel="Oppslagstavla"
            hvem="utroper"
            under="Alt som står her, har skjedd eller må gjøres."
            bred
            fot={fane === 'oppdrag' && nede()}
            faner={(
                [
                    ['oppdrag', 'Oppdrag'],
                    ['nytt', 'Nytt'],
                    ['priser', 'Priser'],
                ] as const
            ).map(([id, navn]) => (
                <button
                    key={id}
                    type="button"
                    className={fane === id ? 'paa' : ''}
                    onClick={() => {
                        settFane(id);
                        lyd('klikk');
                    }}
                >
                    {navn}
                </button>
            ))}
        >
            {fane === 'oppdrag' && (
                <ul className="taake-liste">
                    {liste.map((q) => (
                        <li key={q.id}>
                            <button
                                type="button"
                                className={`naken taake-rad ${q === o ? 'valgt' : ''} ${mine.some((m) => m.o.id === q.id) ? 'mitt' : ''}`}
                                aria-pressed={q === o}
                                onClick={() => {
                                    velg(q.id);
                                    lyd('klikk');
                                }}
                            >
                                <Oppdragsbilde o={q} ikon={ikon} />
                                <span>{q.tekst}</span>
                                {mine.some((m) => m.o.id === q.id) && <Tegn n="naal" />}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {fane === 'nytt' && (
                <ul className="taake-nytt">
                    {nytt.map((n) => (
                        <li key={`${n.t}${n.tekst}`} className={NYTT[n.slag]}>
                            <span>{n.tekst}</span>
                            <small>{siden(w.dag - n.t)}</small>
                        </li>
                    ))}
                    {!nytt.length && <li>Alt er rolig i landet.</li>}
                </ul>
            )}
            {fane === 'priser' && (
                <ul className="taake-priser">
                    {HANDEL.map((t) => {
                        const e = s.prisendring(t);
                        return (
                            <li key={t} data-ting={t}>
                                <img src={ikon[t]} alt={TING[t].navn} />
                                <b>{s.pris(t)}</b>
                                <i className={e > 0.15 ? 'opp' : e < -0.15 ? 'ned' : ''}>
                                    {e > 0.15 ? '▲' : e < -0.15 ? '▼' : '–'}
                                </i>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Ramme>
    );
};
export const Kartvindu = ({ s, rom }: Felles & { rom?: boolean }) => {
    useSpill(s);
    const S = s.samfunn;
    return (
        <Ramme
            s={s}
            tittel={rom ? 'Kartrommet' : 'Kartet'}
            hvem={rom ? 'kart' : undefined}
            under={
                rom
                    ? 'Kartmakeren kjøper det du har sett av landet.'
                    : 'Det du ser, blir malt. Trykk der du vil, så går pila dit.'
            }
            bred
            utbrett={!rom}
        >
            <Kart s={s} rom={rom} />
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
        pris = skjotepris(sp),
        best = STED.filter((q) => q.i && !w.stengt[q.i] && q.land !== 'taake')
            .sort((a, b) => w.flyt[b.i] - w.flyt[a.i])
            .slice(0, 4);
    return (
        <Ramme
            s={s}
            tittel="Tomtekontoret"
            hvem="tomt"
            sier={
                !pris && !sp.skjote && !sp.teig
                    ? 'Du har klart tre prøver. Da får du et stykke land!'
                    : undefined
            }
            under="Her får du din egen bit av landet."
        >
            {sp.teig ? (
                <p className="ingress">
                    Du har allerede {sp.teig.navn}. Ingen kan ta den eller ødelegge den.
                </p>
            ) : sp.skjote ? (
                <p className="ingress">
                    Landet er ditt. Gå ut og finn et sted du liker, og trykk E der.
                </p>
            ) : (
                <>
                    <p className="ingress">
                        Dette papiret gir deg et stykke land. Du velger selv hvor. Det er 36 meter
                        på hver side, og ingen kan ta det fra deg.
                    </p>
                    <div className="taake-knapperad">
                        <button
                            type="button"
                            className="hoved"
                            disabled={sp.penger < pris}
                            onClick={() => s.samfunn.kjopSkjote()}
                        >
                            {pris ? `Kjøp papiret for ${pris} kobber` : 'Ta imot papiret'}
                        </button>
                        {pris > 0 && (
                            <span>Klar tre prøver hos mestrene, så får du det gratis.</span>
                        )}
                    </div>
                </>
            )}
            {/* Hvor det går kunder forbi, angår den som har en bod. Ikke den som skal sette opp et telt. */}
            {!nykommer(sp) && (
                <>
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
                </>
            )}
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
    ['alle', 'Alle', 'Gratis. Tomta di blir mer kjent for hver dag.'],
    ['betaling', 'Mot betaling', 'Du tjener penger mens du gjør noe annet.'],
];
export const Teigvindu = ({ s }: Felles) => {
    useSpill(s);
    const S = s.samfunn,
        t = s.sp.teig!,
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
            <div className="taake-knapperad">
                <button type="button" className="hoved" onClick={() => s.bygging.begynn()}>
                    Bygg
                </button>
                {kasse > 0 && (
                    <button type="button" onClick={() => S.tomKassa()}>
                        Ta {kasse} kobber fra kassa
                    </button>
                )}
            </div>
            <h3>Hvor koselig er det hjemme?</h3>
            <div className="taake-kos">
                <i>
                    <b style={{ width: `${kosen(t) * 10}%` }} />
                </i>
                <strong>{kosen(t)} av 10</strong>
            </div>
            <p className="fot">
                Når du sover her, er du uthvilt i {hviletid(kosen(t)) / 60} minutter. Da lærer du
                alt fortere.
                {mangler(t).length > 0 &&
                    ` Prøv å sette inn: ${mangler(t).slice(0, 4).join(', ')}.`}
            </p>
            <h3>Hvem får bruke benkene dine?</h3>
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
            hvem="kusk"
            under="Vogna kjører til alle steder du har vært. Full sekk koster mer."
        >
            <ul className="taake-varer en">
                {l.map((q) => (
                    <li key={q.navn}>
                        <div>
                            <strong>{q.navn}</strong>
                            <span>
                                {q.pris} kobber{q.farlig && ' · monsterleir ved veien'}
                            </span>
                        </div>
                        <button
                            type="button"
                            className="hoved"
                            disabled={s.sp.penger < q.pris}
                            onClick={() => s.samfunn.reis(q)}
                        >
                            Reis
                        </button>
                    </li>
                ))}
                {!l.length && (
                    <li className="tomt">
                        Ingen steder ennå. Du må gå til et sted selv første gang.
                    </li>
                )}
            </ul>
        </Ramme>
    );
};
