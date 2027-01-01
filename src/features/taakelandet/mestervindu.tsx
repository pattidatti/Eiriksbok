// Møtet med en mester: hen sier hva hen trenger, du ser prøven du er på og det du får for den, og nederst ligger
// hele rekka. De neste er skygger, men lønna synes, så du vet hva du har å glede deg til.

import { useEffect, useState, type ReactNode } from 'react';
import { Provebilde } from './drakt/provebilde';
import { Skattbilde } from './drakt/skattbilde';
import { Tegn } from './drakt/tegn';
import { lyd } from './lyd';
import { Ramme } from './ramme';
import { STED } from './regler/kart';
import {
    MESTER,
    folger,
    framgang,
    hjelperen,
    klart,
    nivakravet,
    provaHos,
    rekka,
    venterPaa,
    type Mester,
    type Prove,
} from './regler/prover';
import { skatt } from './regler/skatter';
import { FERDIGHET, OPPSKRIFTER, TING, type Ferdighet } from './regler/ting';
import { skrittet } from './regler/veien';
import type { Spill } from './spill';

type Ikon = Record<string, string>;
const oppskriftbilde = (id: string) => {
    const { ut } = OPPSKRIFTER.find((o) => o.id === id)!;
    return 'ting' in ut
        ? { ikon: ut.ting as string, navn: TING[ut.ting].navn }
        : 'sekk' in ut
          ? { ikon: `sekk${ut.sekk}`, navn: 'Sekk' }
          : 'piler' in ut
            ? { ikon: 'pil', navn: 'Piler' }
            : { ikon: `${ut.utstyr}${ut.trinn}`, navn: 'Glødende utstyr' };
};
/** De fleste ferdighetene er noe du gjør. Disse må skrives litt om for å stå i en setning. */
const OVER: Partial<Record<Ferdighet, string>> = {
    slaas: 'å slåss',
    naerkamp: 'nærkamp',
    bue: 'å skyte med bue',
};
/** Det du får, på én rolig linje. Myntene først, så tingene, og så det du lærer. */
const Lonnen = ({ ikon, p, fikk }: { ikon: Ikon; p: Prove; fikk: boolean }) => {
    const { mynter, ting = [], laer = [], steder = [], xp } = p.lonn;
    return (
        <div className="faar">
            <h4>{fikk ? 'Du fikk' : 'Du får'}</h4>
            <ul className="taake-lonn">
                <li data-navn="Kobbermynter">
                    <Tegn n="mynt" />
                    <b>{mynter}</b>
                </li>
                {ting.map(([t, n]) => (
                    <li key={t} data-ting={t}>
                        <img src={ikon[t]} alt={TING[t].navn} />
                        <b>{n}</b>
                    </li>
                ))}
                {laer.slice(0, 1).map((id) => (
                    <li key={id} className="bred">
                        <img src={ikon[oppskriftbilde(id).ikon]} alt="" />
                        <span>Lær å lage {oppskriftbilde(id).navn.toLowerCase()}</span>
                    </li>
                ))}
                {steder.length > 0 && (
                    <li className="bred">
                        <Tegn n="kart" />
                        <span>{steder.map((i) => STED[i].navn).join(' og ')}</span>
                    </li>
                )}
                <li className="bred ov">
                    Du øver på{' '}
                    {xp.map(([f]) => OVER[f] ?? `å ${FERDIGHET[f].toLowerCase()}`).join(' og ')}.
                </li>
            </ul>
        </div>
    );
};
/** Ett oppdrag: hva det heter, det ene du skal gjøre nå med knappen under, og så lønna. */
const Prova = ({
    s,
    ikon,
    p,
    naa,
    venter,
    sier,
}: {
    s: Spill;
    ikon: Ikon;
    p: Prove;
    /** Oppdraget du er på hos denne mesteren. */
    naa: Prove | null;
    /** Det som må til først, eller tomt når du kan begynne. */
    venter: string;
    /** Det mesteren sier om oppdraget du er på. */
    sier: string;
}) => {
    const { sp } = s,
        erNaa = p === naa,
        ferdig = klart(sp, p),
        f = framgang(sp, p),
        gaar = erNaa && !venter,
        neste = gaar ? skrittet(sp, p) : null,
        bor = erNaa ? nivakravet(sp, p) : '',
        folges = folger(sp) === p,
        // Ett krav uten antall sier ikke mer enn linja over.
        krav = erNaa && (p.krav.length > 1 || p.krav[0].n > 1 || !neste);
    return (
        <section className="taake-prove">
            <div className="oppdragstopp">
                <figure className={erNaa || ferdig ? '' : 'skygge'}>
                    <Provebilde ikon={ikon} navn={p.ikon} />
                </figure>
                <div>
                    <small>
                        Oppdrag {rekka(p.mester).indexOf(p) + 1} av {rekka(p.mester).length}
                    </small>
                    <h3>{p.tekst}</h3>
                </div>
            </div>
            {erNaa ? (
                <p className="taake-sier">{sier}</p>
            ) : (
                <p className="taake-sier">
                    {ferdig ? `«${p.takk}»` : 'Gjør ferdig oppdragene før dette først.'}
                </p>
            )}
            <Lonnen ikon={ikon} p={p} fikk={ferdig} />
            {erNaa && (
                <div className={`gjor ${gaar ? 'paa' : ''}`}>
                    {neste && (
                        <p className="neste">
                            {neste.tekst}
                            {neste.av > 1 &&
                                !/ av \d/.test(neste.tekst) &&
                                ` (${neste.har} av ${neste.av})`}
                        </p>
                    )}
                    {erNaa && venter && <p className="neste">{venter}</p>}
                    {krav && !venter && (
                        <ul className="krav">
                            {p.krav.map((k, i) => (
                                <li key={k.navn} className={f[i] >= k.n ? 'har' : ''}>
                                    <Provebilde ikon={ikon} navn={k.ikon} />
                                    <span>{k.navn}</span>
                                    {f[i] >= k.n ? (
                                        <Tegn n="hake" />
                                    ) : (
                                        k.n > 1 && (
                                            <b>
                                                {f[i]} av {k.n}
                                            </b>
                                        )
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                    {bor && !neste?.tekst.includes('nivå') && (
                        <p className="liten">Det er lettere når du har {bor}.</p>
                    )}
                    {gaar && (
                        <button
                            type="button"
                            className="hoved"
                            onClick={() => {
                                s.mestrene.folg(p.mester);
                                s.lukkOverste();
                            }}
                        >
                            <Tegn n="naal" /> {folges ? 'Følg pila' : 'Vis meg veien'}
                        </button>
                    )}
                </div>
            )}
        </section>
    );
};
/** Hele rekka som medaljonger. Den siste er kappa du får når alt er klart. */
const Rekka = ({
    s,
    ikon,
    m,
    naa,
    vises,
    velg,
}: {
    s: Spill;
    ikon: Ikon;
    m: Mester;
    naa: Prove | null;
    vises: Prove;
    velg: (p: Prove) => void;
}) => {
    const kappa = skatt(MESTER[m].kappe)!;
    return (
        <ol className="taake-rekke">
            {rekka(m).map((p) => {
                const ferdig = klart(s.sp, p);
                return (
                    <li key={p.id} className={ferdig ? 'har' : p === naa ? 'naa' : 'skygge'}>
                        <button
                            type="button"
                            className="naken"
                            aria-label={p.tekst}
                            aria-pressed={p === vises}
                            onClick={() => {
                                velg(p);
                                lyd('klikk');
                            }}
                        >
                            <Provebilde ikon={ikon} navn={p.ikon} />
                            {ferdig && <Tegn n="hake" />}
                        </button>
                        <small>
                            {!ferdig && (
                                <>
                                    <Tegn n="mynt" />
                                    {p.lonn.mynter}
                                </>
                            )}
                        </small>
                    </li>
                );
            })}
            <li className={naa ? 'skygge kappa' : 'har kappa'} data-navn={kappa.navn}>
                <span>
                    <Skattbilde s={s} q={kappa} har={!naa} />
                </span>
                <small>Kappa</small>
            </li>
        </ol>
    );
};
export const Mestervindu = ({
    s,
    ikon,
    m,
    faner,
}: {
    s: Spill;
    ikon: Ikon;
    m: Mester;
    faner?: ReactNode;
}) => {
    const { sp } = s,
        naa = provaHos(sp, m),
        l = rekka(m),
        [valg, velg] = useState<Prove | null>(null),
        vises = valg ?? naa ?? l[l.length - 1],
        venter = naa ? venterPaa(sp, naa) : '',
        hjelper = naa && hjelperen(sp, naa),
        [sover] = useState(() => s.mestrene.sover(m)),
        [ute] = useState(() => s.jobber.borte(m));
    useEffect(() => s.mestrene.moet(m), [s, m, naa?.id]);
    const sier = !naa
        ? 'Nå kan du alt jeg kan. Du er mesteren her.'
        : hjelper
          ? `Snakk med ${MESTER[hjelper].navn} først. Så kommer du til meg.`
          : venter
            ? `${venter}. Så har jeg noe til deg.`
            : naa.sier.join(' ');
    return (
        <Ramme
            s={s}
            tittel={MESTER[m].navn}
            hvem={sover || ute ? undefined : m}
            sier={sier}
            stille
            bred
            faner={faner}
        >
            <Prova
                key={vises.id}
                s={s}
                ikon={ikon}
                p={vises}
                naa={naa}
                venter={venter}
                sier={
                    sover || ute
                        ? `${MESTER[m].navn} ${ute ? 'er ute' : 'har gått hjem'}. Det ligger en lapp her: «${sier}»`
                        : sier
                }
            />
            {/* Resten av rekka ligger bak ett trykk, så øynene har ett sted å hvile. */}
            <details className="taake-alleoppdrag">
                <summary onClick={() => lyd('klikk')}>Se alle oppdragene</summary>
                <Rekka s={s} ikon={ikon} m={m} naa={naa} vises={vises} velg={velg} />
            </details>
        </Ramme>
    );
};
