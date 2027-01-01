// Hvem er inne nå? Herfra kan du slå følge på avstand, dra til en venn i Dalen, og be med flere.

import { useEffect, useState } from 'react';
import { delbarAdresse, visVert } from '../../lib/adresse';
import { useSpill } from './brukspill';
import { Ramme } from './ramme';
import { LAND, type Land } from './regler/kart';
import { FARGER } from './regler/utseende';
import { valgNaa } from './scene/figur';
import type { Spill } from './spill';

const STI = '/oving/taakelandet';
const STEDER: Record<string, string> = {
    by: 'I Klokkeheim',
    hule: 'Nede i en hule',
    hav: 'Ute på havet',
    dal: 'I Dalen',
    skog: 'I Storskogen',
    kyst: 'På Kysten',
    fjell: 'På Fjellet',
    ild: 'I Ildlandet',
};
/** Et lite fjes med riktig hår, hud og klær, så du kjenner igjen figuren ute i verden. */
const Fjes = ({ utseende }: { utseende: number }) => {
    const v = valgNaa(utseende);
    return (
        <i
            className="taake-fjes"
            style={{
                background: `linear-gradient(${FARGER.haar[v.haar]} 0 38%, ${FARGER.hud[v.hud]} 38% 68%, ${FARGER.kjole[v.kjole]} 68%)`,
            }}
        />
    );
};
const Be = () => {
    const [sagt, settSagt] = useState('');
    const be = async () => {
        try {
            if (navigator.share && matchMedia('(pointer: coarse)').matches)
                return await navigator.share({ title: 'Eventyrmarka', url: delbarAdresse(STI) });
            await navigator.clipboard.writeText(delbarAdresse(STI));
            settSagt('Lenka er kopiert');
        } catch {
            settSagt('');
        }
    };
    return (
        <div className="taake-be">
            <p>
                Be med flere: <b>{visVert() + STI}</b>
            </p>
            <button type="button" onClick={() => void be()}>
                {sagt || 'Del lenka'}
            </button>
        </div>
    );
};
export const Folkevindu = ({ s }: { s: Spill }) => {
    useSpill(s);
    const n = s.nett,
        oppe = !!n?.oppe;
    useEffect(() => {
        if (!oppe) return;
        const spor = () => s.nett?.hentFolk();
        spor();
        const t = setInterval(spor, 4000);
        return () => clearInterval(t);
    }, [s, oppe]);
    // De du går sammen med, står øverst.
    const l = [...(n?.inne ?? [])].sort(
        (a, b) => +!!n?.iFolge(b[0]) - +!!n?.iFolge(a[0]) || a[1].localeCompare(b[1], 'nb')
    );
    return (
        <Ramme
            s={s}
            tittel="Hvem er her?"
            under={`Du er ${s.sp.navn}. Slår dere følge, finner dere hverandre på kartet og møter de samme monstrene.`}
        >
            {oppe && n!.kanSporre().length > 1 && (
                <button type="button" className="hoved taake-alle" onClick={() => n!.sporAlle()}>
                    Spør alle om å slå følge
                </button>
            )}
            {oppe ? (
                <ul className="taake-varer en rader folk">
                    {l.map(([id, navn, utseende, sted]) => {
                        const venn = n!.iFolge(id),
                            nei = venn ? s.samfunn.hvorforIkkeDra(id) : '',
                            spurt = n!.harSpurt(id);
                        return (
                            <li key={id} className={venn ? 'venn' : ''}>
                                <Fjes utseende={utseende} />
                                <div>
                                    <strong>{navn}</strong>
                                    <span>
                                        {nei ||
                                            STEDER[sted] ||
                                            LAND[sted as Land]?.navn ||
                                            'Ute og går'}
                                    </span>
                                </div>
                                {venn ? (
                                    <button
                                        type="button"
                                        className="hoved"
                                        disabled={!!nei}
                                        onClick={() => s.samfunn.draTil(id)}
                                    >
                                        Dra dit
                                    </button>
                                ) : n!.spor?.id === id ? (
                                    <span className="rad">
                                        <button
                                            type="button"
                                            className="hoved"
                                            onClick={() => n!.folgeKnapp()}
                                        >
                                            Ja, bli med
                                        </button>
                                        <button type="button" onClick={() => n!.neiTakk()}>
                                            Nei takk
                                        </button>
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={spurt}
                                        onClick={() => n!.sporOm(id, navn)}
                                    >
                                        {spurt ? 'Venter …' : 'Slå følge'}
                                    </button>
                                )}
                            </li>
                        );
                    })}
                    {!l.length && (
                        <li className="tomt">
                            {n!.antall > 1
                                ? 'Ser etter de andre …'
                                : 'Du er den eneste akkurat nå. Verden lever videre likevel.'}
                        </li>
                    )}
                </ul>
            ) : (
                <p>
                    Du har ikke kontakt med de andre akkurat nå. Spillet prøver igjen av seg selv.
                </p>
            )}
            <Be />
        </Ramme>
    );
};
