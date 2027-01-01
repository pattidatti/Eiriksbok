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
    kanLeveres,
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
/** Det du får. Myntene først, så tingene, og så det du lærer. */
const Lonnen = ({ ikon, p }: { ikon: Ikon; p: Prove }) => {
    const { mynter, ting = [], laer = [], steder = [], xp } = p.lonn;
    return (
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
    );
};
const Prova = ({
    s,
    ikon,
    p,
    naa,
    faar,
}: {
    s: Spill;
    ikon: Ikon;
    p: Prove;
    /** Prøven du er på hos denne mesteren. */
    naa: Prove | null;
    /** Kan den gjøres nå, eller må du vente? */
    faar: boolean;
}) => {
    const { sp } = s,
        erNaa = p === naa,
        ferdig = klart(sp, p),
        f = framgang(sp, p),
        klar = erNaa && kanLeveres(sp, p),
        neste = erNaa && faar && !klar ? skrittet(sp, p) : null,
        bor = erNaa ? nivakravet(sp, p) : '',
        folges = folger(sp) === p;
    return (
        <section className={`taake-prove ${klar ? 'klar' : ''}`}>
            <figure className={erNaa || ferdig ? '' : 'skygge'}>
                <Provebilde ikon={ikon} navn={p.ikon} />
            </figure>
            <div className="om">
                <h3>{p.tekst}</h3>
                {erNaa ? (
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
                ) : (
                    <p>{ferdig ? `«${p.takk}»` : 'Den får du når de som kommer før, er klart.'}</p>
                )}
                {neste && (
                    <p className="neste">
                        <Tegn n="naal" /> {neste.tekst}
                        {neste.av > 1 &&
                            !/ av \d/.test(neste.tekst) &&
                            ` (${neste.har} av ${neste.av})`}
                    </p>
                )}
                {bor && !neste?.tekst.includes('nivå') && (
                    <p className="liten">Den er lettere når du har {bor}.</p>
                )}
            </div>
            <div className="faar">
                <h4>{ferdig ? 'Du fikk' : 'Du får'}</h4>
                <Lonnen ikon={ikon} p={p} />
                {klar ? (
                    <button type="button" className="hoved" onClick={() => s.mestrene.lever(p)}>
                        {s.mestrene.sover(p.mester) ? 'Legg igjen til' : 'Lever til'}{' '}
                        {MESTER[p.mester].navn}
                    </button>
                ) : (
                    erNaa &&
                    faar && (
                        <button
                            type="button"
                            onClick={() => {
                                s.mestrene.folg(p.mester);
                                s.lukkOverste();
                            }}
                        >
                            {folges ? 'Følg pila' : 'Vis meg veien'}
                        </button>
                    )
                )}
            </div>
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
        [sover] = useState(() => s.mestrene.sover(m));
    useEffect(() => s.mestrene.moet(m), [s, m]);
    const sier = !naa
        ? 'Nå kan du alt jeg kan. Du er mesteren her.'
        : hjelper
          ? `Snakk med ${MESTER[hjelper].navn} først. Så kommer du til meg.`
          : venter
            ? `${venter}. Så har jeg noe til deg.`
            : kanLeveres(sp, naa)
              ? sover
                  ? 'Legg det på benken, så er lønna di.'
                  : 'Har du det med deg? La meg få se!'
              : naa.sier.join(' ');
    return (
        <Ramme
            s={s}
            tittel={MESTER[m].navn}
            hvem={sover ? undefined : m}
            sier={sier}
            under={`${MESTER[m].navn} har gått hjem. Det ligger en lapp her: «${sier}»`}
            bred
            faner={faner}
        >
            <Prova key={vises.id} s={s} ikon={ikon} p={vises} naa={naa} faar={!venter} />
            <Rekka s={s} ikon={ikon} m={m} naa={naa} vises={vises} velg={velg} />
        </Ramme>
    );
};
