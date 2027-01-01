// Vinduene som handler om verden: kartrommet, tomtekontoret, teigen og skyssen.

import { hviletid, kosen, mangler } from './regler/kos';
import { useSpill } from './brukspill';
import { Kart } from './kartvindu';
import { STED } from './regler/kart';
import { skjotepris } from './regler/prover';
import { nykommer } from './regler/rolig';
import { FLYTTEPRIS } from './regler/flytting';
import { BYGG, benkene, gaarForbi, type Hvem } from './regler/teig';
import { grendVed } from './regler/tomter';
import type { Spill } from './spill';
import { Ramme } from './ramme';

type Felles = { s: Spill; ikon: Record<string, string> };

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
            strekkbar={!rom}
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
                    ? 'Du har klart tre oppdrag. Da får du et stykke land!'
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
                    Papiret er ditt. Følg pila til de ledige tomtene. Det står skilt på dem.
                </p>
            ) : (
                <>
                    <p className="ingress">
                        Dette papiret gir deg en tomt på Nybyggerfeltet, øst for Klokkeheim, eller i
                        en grend ved basene. Du velger hvilken. Den er 36 meter på hver side, og
                        ingen kan ta den fra deg.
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
                            <span>Klar tre oppdrag hos mestrene, så får du det gratis.</span>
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
/** En ledig tomt. Ingenting er ditt før du sier ja her. */
export const Ledigtomt = ({ s }: Felles) => {
    useSpill(s);
    const S = s.samfunn,
        t = S.sett;
    if (!t) return null;
    const naboer = S.naboerVed(t),
        { teig, penger } = s.sp,
        raad = !teig || penger >= FLYTTEPRIS;
    return (
        <Ramme
            s={s}
            tittel={teig ? 'Vil du flytte hit?' : 'Vil du bo her?'}
            under={`En ledig tomt i ${grendVed(t.x, t.z)?.navn ?? 'grenda'}.`.replace(
                'i Nybygger',
                'på Nybygger'
            )}
        >
            <p className="ingress">
                {teig
                    ? `Huset og alt du har bygd, blir med. ${teig.navn} blir ledig for andre.`
                    : `Du kan bare ha én tomt. Vil du flytte senere, koster det ${FLYTTEPRIS} kobber.`}
            </p>
            <p className="fot">
                {!raad && `Du har ${penger} kobber, og det koster ${FLYTTEPRIS} å flytte. `}
                {`Det er ${Math.round(Math.hypot(t.x, t.z) / 10) * 10} meter til torget i Klokkeheim. `}
                {naboer
                    ? `Her får du ${naboer} ${naboer === 1 ? 'nabo' : 'naboer'}.`
                    : 'Du blir den første som bor akkurat her.'}
            </p>
            <div className="taake-knapperad">
                <button
                    type="button"
                    className="hoved"
                    disabled={!raad}
                    onClick={() => S.taTomta()}
                >
                    {teig ? `Flytt hit for ${FLYTTEPRIS} kobber` : 'Ja, her vil jeg bo'}
                </button>
                <button type="button" onClick={() => s.vindu(null)}>
                    {teig ? 'Nei, jeg blir der jeg bor' : 'Nei, jeg ser videre'}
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
