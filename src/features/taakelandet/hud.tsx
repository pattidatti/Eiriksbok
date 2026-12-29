// Det som ligger oppå spillet mens du spiller: liv, mål, kompass, krukker og beskjeder.

import { useEffect, useRef, type ReactNode } from 'react';
import {
    Backpack,
    Hammer,
    Heart,
    Map as Kart,
    MessageCircle,
    Mouse,
    Settings,
    Users,
} from 'lucide-react';
import { Beroring } from './beroring';
import { FERDIKON, useSpill } from './brukspill';
import { Skattelapp } from './skattelapp';
import { Byggerad } from './byggerad';
import { LITT, belonninger } from './regler/evner';
import { maaletNaa } from './maalene';
import { maksLiv, niva, teller } from './regler/spiller';
import { ROP, kanRope } from './regler/navn';
import { FERDIGHET, KRUKKER, MAT, TING, antall, xpFor, type Ferdighet } from './regler/ting';
import type { Spill } from './spill';
import { Viser } from './viser';

/** Banneret når du går opp i nivå: det nye du kan, står størst. */
const Nivaopp = ({ f, n, ikon }: { f: Ferdighet; n: number; ikon: Record<string, string> }) => {
    const nytt = belonninger(f)
            .filter((b) => b.niva === n)
            .sort((a, b) => +!!b.evne - +!!a.evne),
        b = nytt[0];
    return (
        <div className={`taake-niva ${b ? 'nytt' : ''}`}>
            <img src={ikon[b?.ikon ?? FERDIKON[f]]} alt="" />
            <div>
                <small>
                    {FERDIGHET[f]} <b>{n}</b>
                </small>
                <strong>{b ? b.navn : 'Nytt nivå'}</strong>
                <span>{b ? b.om : LITT[f]}</span>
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
export const Knapp = ({
    children,
    tast,
    paa,
    titel,
    className = '',
}: {
    children: ReactNode;
    tast?: string;
    paa: () => void;
    titel: string;
    className?: string;
}) => (
    <button
        type="button"
        aria-label={titel}
        title={titel}
        className={`taake-rund ${className}`}
        onClick={(e) => {
            paa();
            e.currentTarget.blur();
        }}
    >
        {children}
        {tast && <kbd>{tast}</kbd>}
    </button>
);

/** Kompasset og klokka tegnes rett på siden, uten React, for de endrer seg hele tida. */
const Kompass = ({ s }: { s: Spill }) => {
    const boks = useRef<HTMLDivElement>(null),
        baand = useRef<HTMLDivElement>(null),
        sekk = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let r = 0;
        const G = 3.1,
            grad = (v: number) => (((((v * 180) / Math.PI) % 360) + 540) % 360) - 180;
        const l = () => {
            r = requestAnimationFrame(l);
            // Nord er mot minus z. Kameraet ser mot (sin v, cos v).
            const v = Math.PI - s.kamera.vend;
            if (baand.current)
                baand.current.style.transform = `translateX(${(-((((v * 180) / Math.PI) % 360) + 360) % 360) * G}px)`;
            const h = s.sekkpunkt,
                el = sekk.current;
            if (!el) return;
            el.style.display = h ? '' : 'none';
            if (!h) return;
            const ut = (boks.current?.clientWidth ?? 340) / 2 - 7,
                a = grad(Math.PI - Math.atan2(h.x - s.jeg.x, h.z - s.jeg.z) - v) * G;
            el.style.transform = `translateX(${Math.max(-ut, Math.min(ut, a))}px)`;
            el.style.opacity = Math.abs(a) > ut ? '0.55' : '1';
        };
        l();
        return () => cancelAnimationFrame(r);
    }, [s]);
    const strek = [];
    for (let i = -1; i < 3; i++)
        for (const [n, g] of [
            ['N', 0],
            ['NØ', 45],
            ['Ø', 90],
            ['SØ', 135],
            ['S', 180],
            ['SV', 225],
            ['V', 270],
            ['NV', 315],
        ] as const)
            strek.push(
                <span
                    key={`${i}${n}`}
                    className={n.length === 1 ? 'stor' : ''}
                    style={{ left: (i * 360 + g) * 3.1 }}
                >
                    {n}
                </span>
            );
    return (
        <div className="taake-kompass" ref={boks}>
            <div className="baand">
                <div ref={baand}>{strek}</div>
            </div>
            <div ref={sekk} className="merke sekk">
                <i />
                <span>Sekken</span>
            </div>
        </div>
    );
};
const Klokke = ({ s }: { s: Spill }) => {
    const el = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const l = () => {
            const k = s.himmel.klokke;
            if (el.current)
                el.current.textContent = `${String(Math.floor(k)).padStart(2, '0')}.${String(Math.floor((k % 1) * 6) * 10).padStart(2, '0')}`;
        };
        l();
        const n = setInterval(l, 500);
        return () => clearInterval(n);
    }, [s]);
    return <span ref={el} className="klokke" />;
};

export const Hud = ({
    s,
    ikon,
    beroring,
}: {
    s: Spill;
    ikon: Record<string, string>;
    beroring: boolean;
}) => {
    const t = useSpill(s),
        sp = s.sp,
        maks = maksLiv(sp),
        liv = Math.max(0, Math.ceil(sp.liv)),
        m = maaletNaa(s),
        gjort = m ? Math.min(m.n[1], teller(sp, m.n[0])) : 0,
        mat = MAT.reduce((a, [q]) => a + antall(sp.sekk, q), 0),
        fyllt = sp.sekk.filter((p) => p).length,
        opp = s.samfunn.mine[0],
        framdrift = s.samfunn.framdrift();
    return (
        <div
            className={`taake-hud ${beroring ? 'beroring' : ''} ${t.flyr ? 'flyr' : ''} ${t.skatt ? 'fikk-skatt' : ''} ${t.vindu === 'speil' ? 'speiler' : ''}`}
        >
            {t.flyr === 'ny' && (
                <div className="taake-tittel">
                    <strong>Tåkelandet</strong>
                </div>
            )}
            <div className={`taake-rand ${liv / maks < 0.3 && liv > 0 ? 'lavt' : ''}`} />
            <section className="taake-liv">
                <div className="rad">
                    <Heart className="hjerte" fill="currentColor" />
                    <div className="stang">
                        <i style={{ width: `${(liv / maks) * 100}%` }} />
                        <b>
                            {liv} / {maks}
                        </b>
                    </div>
                </div>
                <div className="mynter">
                    <i />
                    {sp.penger}
                    <Klokke s={s} />
                    {s.nett?.oppe && (
                        <button
                            type="button"
                            className="hvor-mange"
                            aria-label="Hvem er her?"
                            title="Hvem er her?"
                            onClick={(e) => {
                                s.vindu('folk');
                                e.currentTarget.blur();
                            }}
                        >
                            <Users />
                            {s.nett.antall}
                        </button>
                    )}
                    {(sp.gjort.hvile ?? 0) > 0 && (
                        <span className="hvile">Uthvilt {Math.ceil(sp.gjort.hvile! / 60)} min</span>
                    )}
                </div>
            </section>
            {opp && !t.sjef && !t.bygger && (
                <section className="taake-maal oppdrag" key={opp.o.id}>
                    <small>Oppdrag · {opp.o.lonn} kobber</small>
                    <strong>{opp.o.tekst}</strong>
                    <p>
                        {opp.o.slag === 'lever' && framdrift >= opp.o.n
                            ? 'Du har nok. Lever på oppslagstavla i byen.'
                            : opp.o.om}
                    </p>
                    {opp.o.n > 1 && (
                        <div className="fremdrift">
                            <i style={{ width: `${(framdrift / opp.o.n) * 100}%` }} />
                            <span>
                                {framdrift} av {opp.o.n}
                            </span>
                        </div>
                    )}
                </section>
            )}
            {m && !opp && !t.sjef && !t.bygger && (
                <section className="taake-maal" key={m.id}>
                    <img src={ikon[m.ikon]} alt="" />
                    <strong>{m.tekst}</strong>
                    {m.n[1] > 1 && (
                        <div className="fremdrift">
                            <i style={{ width: `${(gjort / m.n[1]) * 100}%` }} />
                            <span>
                                {gjort} av {m.n[1]}
                            </span>
                        </div>
                    )}
                </section>
            )}
            {t.rom ? (
                <div className="taake-rom">
                    {Array.from({ length: s.hule?.h.antall ?? 12 }, (_, i) => (
                        <i
                            key={i}
                            className={`${
                                i + 1 === t.rom
                                    ? 'her'
                                    : i + 1 <= (s.hule?.dypest ?? 0)
                                      ? 'vaert'
                                      : ''
                            } ${i + 1 === s.sekkrom ? 'sekk' : ''}`}
                        />
                    ))}
                    <span>
                        {s.sekkrom && s.sekkrom !== t.rom
                            ? `Sekken: rom ${s.sekkrom}`
                            : `Rom ${t.rom} av ${s.hule?.h.antall ?? 12}`}
                    </span>
                </div>
            ) : (
                <Kompass s={s} />
            )}
            <Viser s={s} ikon={ikon} />
            <nav className="taake-knapper">
                {(sp.teig || sp.skjote) && !t.rom && (
                    <Knapp
                        titel="Bygg"
                        tast={beroring ? undefined : 'B'}
                        paa={() => s.trykk('bygg')}
                        className={`${t.bygger ? 'paa' : ''} ${t.vink?.knapp === 'bygg' ? 'puls' : ''}`}
                    >
                        <Hammer />
                    </Knapp>
                )}
                <Knapp
                    titel="Sekken"
                    tast={beroring ? undefined : 'I'}
                    paa={() => s.trykk('sekk')}
                    className={fyllt === sp.sekk.length ? 'full' : ''}
                >
                    <Backpack />
                    <em>
                        {fyllt}/{sp.sekk.length}
                    </em>
                </Knapp>
                <Knapp titel="Kartet" tast={beroring ? undefined : 'M'} paa={() => s.trykk('kart')}>
                    <Kart />
                </Knapp>
                {s.nett && (
                    <Knapp
                        titel="Rop noe"
                        tast={beroring ? undefined : 'T'}
                        paa={() => s.trykk('rop')}
                    >
                        <MessageCircle />
                    </Knapp>
                )}
                <Knapp titel="Meny" paa={() => s.vindu('meny')}>
                    <Settings />
                </Knapp>
            </nav>
            {s.nett && <Folge s={s} beroring={beroring} />}
            {t.sjef && (
                <div className={`taake-sjef ${t.sjef.glo ? 'glo' : ''}`}>
                    <strong>{t.sjef.navn}</strong>
                    <div>
                        <i style={{ width: `${(t.sjef.liv / t.sjef.maks) * 100}%` }} />
                    </div>
                </div>
            )}
            {t.skatt && <Skattelapp q={t.skatt} />}
            {t.sted && (
                <div className="taake-sted" key={t.sted.id}>
                    <strong>{t.sted.navn}</strong>
                    <span>{t.sted.under}</span>
                </div>
            )}
            {t.niva && <Nivaopp key={t.niva.id} f={t.niva.f} n={t.niva.n} ikon={ikon} />}
            <div className="taake-xp">
                {t.xp.map((x) => {
                    const n = niva(sp, x.f),
                        a = xpFor(n),
                        b = xpFor(n + 1);
                    return (
                        <div key={x.id}>
                            <img src={ikon[FERDIKON[x.f]]} alt="" />
                            <span>+{x.n}</span>
                            <i>
                                <b style={{ width: `${((sp.xp[x.f] - a) / (b - a)) * 100}%` }} />
                            </i>
                        </div>
                    );
                })}
            </div>
            <div className="taake-meldinger" aria-live="polite">
                {t.meldinger.map((q) => (
                    <div key={q.id} className={q.slag}>
                        {q.ting && <img src={ikon[q.ting]} alt="" />}
                        <span>
                            {q.n && q.n > 0 ? `${q.n} ` : ''}
                            {q.ting ? q.tekst.toLowerCase() : q.tekst}
                        </span>
                    </div>
                ))}
            </div>
            {t.rop && !t.vindu && (
                <div className="taake-rop">
                    {ROP.map(
                        (q, i) =>
                            kanRope(sp.gjort, i) && (
                                <button key={q} type="button" onClick={() => s.ropUt(i)}>
                                    {!beroring && i < 6 && <kbd>{i + 1}</kbd>}
                                    {q}
                                </button>
                            )
                    )}
                </div>
            )}
            {t.tips && !t.vindu && <div className="taake-tips">{t.tips}</div>}
            {t.bygger && !t.vindu && <Byggerad s={s} ikon={ikon} beroring={beroring} />}
            {!beroring && t.vink && t.vink.knapp !== 'bygg' && !t.bruk && (
                <div className="taake-vink" key={t.vink.tekst}>
                    {t.vink.knapp === 'slag' ? (
                        <Mouse />
                    ) : (
                        <kbd>{t.vink.knapp === 'hopp' ? 'Mellomrom' : 'Shift'}</kbd>
                    )}
                    {t.vink.tekst}
                </div>
            )}
            {t.bruk && !t.vindu && !t.bygger && (
                <button
                    type="button"
                    className={`taake-bruk ${/^(Åpne|Bo her|Dra|Fisk$)/.test(t.bruk) || (s.nett?.spor && t.bruk === svar(s.nett.spor.navn)) ? 'puls' : ''}`}
                    onClick={() => s.trykk('bruk')}
                >
                    {!beroring && <kbd>E</kbd>}
                    {t.bruk}
                </button>
            )}
            {!t.bygger && (
                <div className="taake-belte">
                    {KRUKKER.map((k, i) => {
                        const n = antall(sp.sekk, k);
                        // Bare det du har, så skjermen er rolig i starten.
                        return (
                            !!n && (
                                <button
                                    key={k}
                                    type="button"
                                    title={`${TING[k].navn}. ${TING[k].om}`}
                                    onClick={() => s.trykk(`kast${i + 1}`)}
                                >
                                    {!beroring && <kbd>{i + 1}</kbd>}
                                    <img src={ikon[k]} alt={TING[k].navn} />
                                    <b>{n}</b>
                                </button>
                            )
                        );
                    })}
                    {mat > 0 && (
                        <button
                            type="button"
                            className={`mat ${sp.liv < maks * 0.5 && !s.spiser ? 'puls' : ''}`}
                            title="Spis"
                            onClick={() => s.trykk('spis')}
                        >
                            {!beroring && <kbd>Q</kbd>}
                            <img src={ikon[MAT.find(([q]) => antall(sp.sekk, q))![0]]} alt="Mat" />
                            <b>{mat}</b>
                        </button>
                    )}
                </div>
            )}
            {t.slaatt && (
                <div className="taake-slaatt">
                    <strong>Du falt</strong>
                    <span>Noen bærer deg hjem.</span>
                </div>
            )}
            {beroring && !t.vindu && <Beroring s={s} ikon={ikon} />}
        </div>
    );
};

const svar = (navn: string) => `Slå følge med ${navn}`;
/** De du går sammen med, og de som vil bli med. Står svaret alt på bruk-knappen, holder det der. */
const Folge = ({ s, beroring }: { s: Spill; beroring: boolean }) => {
    const n = s.nett!,
        andre = n.folge.filter(([id]) => id !== n.id);
    return (
        <div className="taake-folge">
            {!n.oppe && <span className="borte">Du er alene akkurat nå</span>}
            {n.spor && !s.tavle.s.bruk.startsWith(svar(n.spor.navn)) && (
                <button type="button" onClick={() => s.trykk('folge')}>
                    {!beroring && <kbd>G</kbd>}
                    {svar(n.spor.navn)}
                </button>
            )}
            {andre.map(([id, navn]) => (
                <span key={id} className="navn">
                    {navn}
                </span>
            ))}
            {andre.length > 3 && <span className="flere">og {andre.length - 2} til</span>}
        </div>
    );
};
