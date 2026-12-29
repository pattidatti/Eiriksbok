// Det spillet forteller deg: hva du fikk, hvor du er, hva du ble bedre til, og hvem du slåss mot.

import { FERDIKON, useVelg } from '../brukspill';
import { kjempen, type Motiv } from '../drakt/motiv';
import { Tegn } from '../drakt/tegn';
import { Kjempeas, Stedsmotiv } from '../drakt/blekk';
import { LITT, belonninger } from '../regler/evner';
import { LAND, LANDENE, STED, landsdel } from '../regler/kart';
import { niva } from '../regler/spiller';
import { FERDIGHET, xpFor } from '../regler/ting';
import type { Spill } from '../spill';

type Felles = { s: Spill; ikon: Record<string, string> };

export const Varsler = ({ s, ikon }: Felles) => {
    const meldinger = useVelg(s, (q) => q.tavle.s.meldinger),
        xp = useVelg(s, (q) => q.tavle.s.xp),
        // Øver du på det samme flere ganger på rad, holder det med ei linje.
        sisteHver = xp.filter((x, i) => !xp.slice(i + 1).some((y) => y.f === x.f)),
        sp = s.sp;
    return (
        <div className="taake-varsler" aria-live="polite">
            {sisteHver.map((x) => {
                const n = niva(sp, x.f),
                    a = xpFor(n),
                    b = xpFor(n + 1);
                return (
                    <div key={`x${x.f}`} className="xp">
                        <img src={ikon[FERDIKON[x.f]]} alt="" />
                        <i>
                            <b style={{ transform: `scaleX(${(sp.xp[x.f] - a) / (b - a)})` }} />
                        </i>
                        <span key={x.id}>+{x.n}</span>
                    </div>
                );
            })}
            {meldinger.map((q) => (
                <div key={q.id} className={q.slag}>
                    {q.ting && <img src={ikon[q.ting]} alt="" />}
                    <span>
                        {q.n && q.n > 0 ? `${q.n} ` : ''}
                        {q.ting ? q.tekst.toLowerCase() : q.tekst}
                    </span>
                </div>
            ))}
        </div>
    );
};
/** Dette er seire og gaver, ikke steder. De får kransen. */
const FEST = /slått$|fri$|ditt$|Et eget sted|Glidevinge|venn$|følge$|Mer pust|Lysfrø|Stormfuglen/;
const motivet = (s: Spill, navn: string): Motiv => {
    if (FEST.test(navn)) return 'funn';
    if (s.hule) return 'hule';
    const sted =
        STED.find((q) => q.navn === navn)?.land ?? LANDENE.find((l) => LAND[l].navn === navn);
    if (sted) return sted;
    const her = landsdel(s.jeg.x, s.jeg.z);
    return her === 'hav' ? 'kyst' : her;
};
export const Sted = ({ s }: { s: Spill }) => {
    const sted = useVelg(s, (q) => q.tavle.s.sted);
    return (
        sted && (
            <div className="taake-sted" key={sted.id}>
                <div className="dis" />
                <Stedsmotiv navn={sted.navn} slag={motivet(s, sted.navn)} />
                <strong className={sted.navn.length > 13 ? 'langt' : ''}>{sted.navn}</strong>
                {sted.under && <p>{sted.under}</p>}
            </div>
        )
    );
};
/** Det nye du kan, står størst. */
export const Nivaopp = ({ s, ikon }: Felles) => {
    const t = useVelg(s, (q) => q.tavle.s.niva);
    if (!t) return null;
    const nytt = belonninger(t.f)
            .filter((b) => b.niva === t.n)
            .sort((a, b) => +!!b.evne - +!!a.evne),
        b = nytt[0];
    return (
        <div className={`taake-niva ${b ? 'nytt' : ''}`} key={t.id} role="status">
            <img className="tegning" src={ikon[b?.ikon ?? FERDIKON[t.f]]} alt="" />
            <div className="tekst">
                <small>
                    {FERDIGHET[t.f]} {t.n}
                </small>
                <strong>{b ? b.navn : 'Nytt nivå'}</strong>
                <span>{b ? b.om : LITT[t.f]}</span>
                {nytt.length > 1 && (
                    <span className="ogsaa">
                        Også:{' '}
                        {nytt
                            .slice(1)
                            .map((q) => q.navn)
                            .join(', ')}
                    </span>
                )}
            </div>
        </div>
    );
};
export const Sjef = ({ s }: { s: Spill }) => {
    const q = useVelg(s, (x) => x.tavle.s.sjef);
    if (!q) return null;
    const slag = kjempen(q.navn, q.glo);
    return (
        <div className={`taake-sjef ${slag}`} key={q.navn}>
            <strong>{q.navn}</strong>
            <Kjempeas slag={slag} andel={q.liv / q.maks} />
        </div>
    );
};
/** Knappen eleven trenger nå, med tasten som hører til. Bare på maskin. */
export const Vink = ({ s }: { s: Spill }) => {
    const v = useVelg(s, (q) => q.tavle.s.vink),
        opptatt = useVelg(s, (q) => !!q.tavle.s.bruk);
    return (
        v &&
        v.knapp !== 'bygg' &&
        !opptatt && (
            <div className="taake-vink" key={v.tekst}>
                {v.knapp === 'slag' ? (
                    <Tegn n="mus" />
                ) : (
                    <kbd>{v.knapp === 'hopp' ? 'Mellomrom' : 'Shift'}</kbd>
                )}
                {v.tekst}
            </div>
        )
    );
};
