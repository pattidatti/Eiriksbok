// Det spillet forteller deg: hva du fikk, hvor du er, hva du ble bedre til, og hvem du slåss mot.

import { FERDIKON, useVelg } from '../brukspill';
import { kjempen, type Motiv } from '../drakt/motiv';
import { baal, sekkIgjen, straaler } from '../drakt/smaatt';
import { Mus, Trackpad, type Museknapp } from '../drakt/mus';
import { Kjempeas, Livstrek, Stedsmotiv, Tegning } from '../drakt/blekk';
import { Ferdbilde } from '../drakt/ferdbilde';
import { Provebilde } from '../drakt/provebilde';
import { belonninger } from '../regler/evner';
import { LAND, LANDENE, STED, landsdel } from '../regler/kart';
import { niva } from '../regler/spiller';
import { FERDIGHET, livAv, xpTil } from '../regler/ting';
import type { Spill } from '../spill';
import type { Vink as Vinket } from '../stand';

type Felles = { s: Spill; ikon: Record<string, string> };

export const Varsler = ({ s, ikon }: Felles) => {
    const vindu = useVelg(s, (q) => q.tavle.s.vindu === 'speil'),
        alle = useVelg(s, (q) => q.tavle.s.meldinger),
        meldinger = vindu ? alle.filter((q) => q.slag !== 'nyhet') : alle,
        xp = useVelg(s, (q) => q.tavle.s.xp),
        // Øver du på det samme flere ganger på rad, holder det med ei linje.
        // Kamp har sin egen linje oppe til venstre.
        sisteHver = xp.filter(
            (x, i) => x.f !== 'slaas' && !xp.slice(i + 1).some((y) => y.f === x.f)
        ),
        sp = s.sp;
    return (
        <div className="taake-varsler" aria-live="polite">
            {sisteHver.map((x) => {
                const n = niva(sp, x.f),
                    opp = xp.filter((y) => y.f === x.f && y.opp).at(-1)?.opp,
                    a = xpTil(x.f, n),
                    b = xpTil(x.f, n + 1);
                return (
                    <div key={`x${x.f}`} className={`xp ${opp ? 'opp' : ''}`}>
                        <img src={ikon[FERDIKON[x.f]]} alt="" />
                        <i>
                            <b style={{ transform: `scaleX(${(sp.xp[x.f] - a) / (b - a)})` }} />
                        </i>
                        <span key={opp ? `n${opp}` : x.id}>
                            {opp
                                ? `${FERDIGHET[x.f]} ${opp}`
                                : `+${x.n} XP · ${FERDIGHET[x.f]} ${n}`}
                            {!opp && (
                                <small>
                                    {Math.floor(sp.xp[x.f] - a)} / {b - a} til nivå {n + 1}
                                </small>
                            )}
                        </span>
                    </div>
                );
            })}
            {meldinger.map((q) => (
                <div key={q.id} className={q.slag}>
                    {q.ting && <img src={ikon[q.ting]} alt="" data-ting={q.ting} />}
                    <span>
                        {q.n && q.n > 0 ? `${q.n} ` : ''}
                        {q.ting ? q.tekst.toLowerCase() : q.tekst}
                    </span>
                </div>
            ))}
        </div>
    );
};
const motivet = (s: Spill, navn: string, fest: boolean): Motiv => {
    if (fest) return 'funn';
    if (s.hule) return 'hule';
    const sted =
        STED.find((q) => q.navn === navn)?.land ?? LANDENE.find((l) => LAND[l].navn === navn);
    if (sted) return sted;
    const her = landsdel(s.jeg.x, s.jeg.z);
    return her === 'hav' ? 'kyst' : her;
};
/** Navnet på et sted, eller noe du har fått. Fikk du en ting, står den midt i tegningen. */
export const Sted = ({ s, ikon }: Felles) => {
    const sted = useVelg(s, (q) => q.tavle.s.sted);
    return (
        sted && (
            <div
                className={`taake-sted ${sted.fest ? 'fest' : ''} ${sted.ikon ? 'ting' : ''}`}
                key={sted.id}
                role="status"
            >
                <div className="dis" />
                {sted.ikon ? (
                    <div className="gave">
                        <Tegning className="straaler" tegn={straaler} navn="straaler" />
                        <Provebilde ikon={ikon} navn={sted.ikon} />
                    </div>
                ) : (
                    <Stedsmotiv navn={sted.navn} slag={motivet(s, sted.navn, sted.fest)} />
                )}
                <strong className={sted.navn.length > 13 ? 'langt' : ''}>{sted.navn}</strong>
                {sted.under && <p>{sted.under}</p>}
            </div>
        )
    );
};
/** Du gikk opp et nivå. Det skal ingen være i tvil om. */
export const Nivaafeiring = ({ s }: { s: Spill }) => {
    const t = useVelg(s, (q) => q.tavle.s.opp);
    if (!t) return null;
    const trinn = t.n - t.fra;
    return (
        <div className="taake-nivaafest" key={t.id} role="status">
            <div className="glimt" />
            <div className="straaler" />
            <small>Nytt nivå</small>
            <strong>{t.n}</strong>
            <ul>
                <li>+{livAv(t.n) - livAv(t.fra)} liv</li>
                <li>+{trinn} vern</li>
                <li>+{trinn} % skade</li>
            </ul>
        </div>
    );
};
/** Tegningen til ferdigheten får noe nytt mens du ser på. */
export const Nivaopp = ({ s }: { s: Spill }) => {
    const t = useVelg(s, (q) => q.tavle.s.niva);
    if (!t) return null;
    const nytt = belonninger(t.f)
            .filter((b) => b.niva > t.fra && b.niva <= t.n)
            .sort((a, b) => +!!b.evne - +!!a.evne),
        b = nytt[0];
    if (!b) return null;
    return (
        <div className="taake-niva nytt" key={t.id} role="status">
            <Ferdbilde f={t.f} n={t.n} luft tegnes />
            <div className="tekst">
                <small>
                    {FERDIGHET[t.f]} {t.n}
                </small>
                <strong>{b.navn}</strong>
                <span>{b.om}</span>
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
/** Du ligger nede. Her får du vite alt om sekken din, i ro og mak. */
export const Falt = ({ s }: { s: Spill }) => {
    const f = useVelg(s, (q) => q.tavle.s.fall);
    return (
        f && (
            <div
                className={`taake-falt ${f.hjelp ? 'venter' : ''}`}
                role="alertdialog"
                aria-label="Du falt"
            >
                <Tegning className="bilde" tegn={f.hvor ? sekkIgjen : baal} />
                <strong>Du falt</strong>
                {f.hjelp && <p className="hjelp">{f.hjelp}</p>}
                {f.hvor && <p className="hvor">{f.hvor}</p>}
                <p>{f.lenge}</p>
                {f.igjen && <p>{f.igjen}</p>}
                <button type="button" onClick={() => s.vaaknOpp()}>
                    Våkn opp
                </button>
            </div>
        )
    );
};
export const Sjef = ({ s }: { s: Spill }) => {
    const q = useVelg(s, (x) => x.tavle.s.sjef);
    if (!q) return null;
    const slag = kjempen(q.navn, q.glo),
        andel = q.liv / q.maks;
    return (
        <div className={`taake-sjef ${slag} ${andel < 0.12 ? 'snart' : ''}`} key={q.navn}>
            <strong>{q.navn}</strong>
            <Kjempeas slag={slag} andel={andel} />
            <div className="liv">
                <Livstrek andel={andel} />
            </div>
        </div>
    );
};
/** Knappen eleven trenger nå, med tasten som hører til. Bare på maskin. */
/** Det som gjøres med musa, vises som ei mus der den riktige knappen lyser. */
const MUSVINK: Partial<Record<Vinket['knapp'], Museknapp>> = {
        slag: 'venstre',
        se: 'venstre',
        styr: 'hoyre',
        lop: 'begge',
    },
    TASTVINK: Partial<Record<Vinket['knapp'], string>> = {
        hopp: 'Mellomrom',
        rull: 'Shift',
        vern: 'R',
        bruk: 'E',
        gaa: 'W',
        spis: 'Q',
    };
/** Uten mus slår du med J, og ruller med tasten ved siden av. */
const TRACKPADVINK: typeof TASTVINK = { ...TASTVINK, slag: 'J', rull: 'K' };
export const Vink = ({ s }: { s: Spill }) => {
    const v = useVelg(s, (q) => q.tavle.s.vink),
        opptatt = useVelg(s, (q) => !!q.tavle.s.bruk),
        trackpad = useVelg(s, (q) => q.tavle.s.trackpad),
        tast = v && (trackpad ? TRACKPADVINK : TASTVINK)[v.knapp];
    return (
        v &&
        v.knapp !== 'bygg' &&
        !opptatt && (
            <div className="taake-vink" key={v.tekst}>
                {tast ? (
                    <kbd>{tast}</kbd>
                ) : trackpad ? (
                    <Trackpad />
                ) : (
                    <Mus lyser={MUSVINK[v.knapp]} drar={v.knapp === 'styr' || v.knapp === 'se'} />
                )}
                {v.tekst}
            </div>
        )
    );
};
