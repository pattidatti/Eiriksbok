// Det som ligger oppå spillet mens du spiller: liv, mål, kompass, krukker og beskjeder.

import { useEffect, useRef, type ReactNode } from 'react';
import {
    Backpack,
    Heart,
    Map as Kart,
    MessageCircle,
    Settings,
    Volume2,
    VolumeX,
} from 'lucide-react';
import { FERDIKON, useSpill } from './brukspill';
import { demp } from './lyd';
import { MAAL, maksLiv, naaMaal, niva } from './regler/spiller';
import { ROP } from './regler/navn';
import { BYGG } from './regler/teig';
import { FERDIGHET, KRUKKER, TING, antall, xpFor } from './regler/ting';
import type { Spill } from './spill';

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

/** Kompasset tegnes rett på siden, uten React, for det endrer seg hele tida. */
const Kompass = ({ s }: { s: Spill }) => {
    const baand = useRef<HTMLDivElement>(null),
        merke = useRef<HTMLDivElement>(null),
        langt = useRef<HTMLSpanElement>(null),
        sekk = useRef<HTMLDivElement>(null),
        klokke = useRef<HTMLSpanElement>(null);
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
            const m =
                    s.sp.oppdrag || s.samfunn.merke
                        ? s.hule
                            ? null
                            : s.samfunn.peiling()
                        : s.maalpunkt(naaMaal(s.sp)?.sted),
                sett = (el: HTMLElement | null, p: { x: number; z: number } | null) => {
                    if (!el) return;
                    el.style.display = p ? '' : 'none';
                    if (!p) return;
                    const a = grad(Math.PI - Math.atan2(p.x - s.jeg.x, p.z - s.jeg.z) - v),
                        x = Math.max(-168, Math.min(168, a * G));
                    el.style.transform = `translateX(${x}px)`;
                    el.style.opacity = Math.abs(a * G) > 168 ? '0.55' : '1';
                };
            sett(merke.current, m);
            if (m && langt.current)
                langt.current.textContent = `${Math.round(Math.hypot(m.x - s.jeg.x, m.z - s.jeg.z))} m`;
            const h = s.haugene.find((q) => q.hule === (s.hule?.h.fro ?? 0));
            sett(sekk.current, h ?? null);
            const k = s.himmel.klokke;
            if (klokke.current)
                klokke.current.textContent = `${String(Math.floor(k)).padStart(2, '0')}.${String(Math.floor((k % 1) * 6) * 10).padStart(2, '0')}`;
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
        <div className="taake-kompass">
            <div className="baand">
                <div ref={baand}>{strek}</div>
            </div>
            <div ref={merke} className="merke">
                <i />
                <span ref={langt} />
            </div>
            <div ref={sekk} className="merke sekk">
                <i />
                <span>Sekken</span>
            </div>
            <span ref={klokke} className="klokke" />
        </div>
    );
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
        m = naaMaal(sp),
        gjort = m?.n ? Math.min(m.n[1], sp.gjort[m.n[0]] ?? 0) : 0,
        mat = antall(sp.sekk, 'suppe') + antall(sp.sekk, 'stek'),
        fyllt = sp.sekk.filter((p) => p).length,
        opp = sp.oppdrag,
        framdrift = s.samfunn.framdrift();
    return (
        <div className={`taake-hud ${beroring ? 'beroring' : ''}`}>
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
                    {sp.penger} kobber
                </div>
            </section>
            {opp && !t.sjef && (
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
            {m && !opp && !t.sjef && (
                <section className="taake-maal" key={m.id}>
                    <small>
                        Mål {MAAL.indexOf(m) + 1} av {MAAL.length}
                    </small>
                    <strong>{m.tekst}</strong>
                    <p>{m.hint}</p>
                    {m.n && m.n[1] > 1 && (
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
                    {Array.from({ length: 12 }, (_, i) => (
                        <i
                            key={i}
                            className={
                                i + 1 === t.rom
                                    ? 'her'
                                    : i + 1 <= (s.hule?.dypest ?? 0)
                                      ? 'vaert'
                                      : ''
                            }
                        />
                    ))}
                    <span>Rom {t.rom} av 12</span>
                </div>
            ) : (
                <Kompass s={s} />
            )}
            <nav className="taake-knapper">
                <Knapp
                    titel="Sekken"
                    tast={beroring ? undefined : 'I'}
                    paa={() => s.trykk('sekk')}
                    className={fyllt === 12 ? 'full' : ''}
                >
                    <Backpack />
                    <em>{fyllt}/12</em>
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
                <Knapp
                    titel={t.demp ? 'Slå på lyden' : 'Slå av lyden'}
                    paa={() => {
                        demp(!t.demp);
                        s.tavle.sett({ demp: !t.demp });
                    }}
                >
                    {t.demp ? <VolumeX /> : <Volume2 />}
                </Knapp>
                <Knapp titel="Meny" paa={() => s.vindu('meny')}>
                    <Settings />
                </Knapp>
            </nav>
            {s.nett && <Folge s={s} beroring={beroring} />}
            {t.sjef && (
                <div className="taake-sjef">
                    <strong>{t.sjef.navn}</strong>
                    <div>
                        <i style={{ width: `${(t.sjef.liv / t.sjef.maks) * 100}%` }} />
                    </div>
                </div>
            )}
            {t.sted && (
                <div className="taake-sted" key={t.sted.id}>
                    <strong>{t.sted.navn}</strong>
                    <span>{t.sted.under}</span>
                </div>
            )}
            {t.niva && (
                <div className="taake-niva" key={t.niva.id}>
                    <img src={ikon[FERDIKON[t.niva.f]]} alt="" />
                    <div>
                        <strong>
                            {FERDIGHET[t.niva.f]} {t.niva.n}
                        </strong>
                        <span>Du gikk opp et nivå</span>
                    </div>
                </div>
            )}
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
                    {ROP.map((q, i) => (
                        <button key={q} type="button" onClick={() => s.ropUt(i)}>
                            {!beroring && <kbd>{i + 1}</kbd>}
                            {q}
                        </button>
                    ))}
                </div>
            )}
            {t.tips && !t.vindu && <div className="taake-tips">{t.tips}</div>}
            {t.bygger && !t.vindu && (
                <div className="taake-byggerad">
                    <strong>{t.bygger === 'riv' ? 'Riv noe' : BYGG[t.bygger].navn}</strong>
                    {t.bygger !== 'riv' && (
                        <button type="button" onClick={() => s.trykk('vri')}>
                            {!beroring && <kbd>R</kbd>}Vri
                        </button>
                    )}
                    <button type="button" onClick={() => s.samfunn.begynnBygg(null)}>
                        {!beroring && <kbd>Esc</kbd>}Ferdig
                    </button>
                </div>
            )}
            {t.bruk && !t.vindu && (
                <button type="button" className="taake-bruk" onClick={() => s.trykk('bruk')}>
                    {!beroring && <kbd>E</kbd>}
                    {t.bruk}
                </button>
            )}
            <div className="taake-belte">
                {KRUKKER.map((k, i) => {
                    const n = antall(sp.sekk, k);
                    return (
                        <button
                            key={k}
                            type="button"
                            className={n ? '' : 'tom'}
                            title={`${TING[k].navn}. ${TING[k].om}`}
                            onClick={() => s.trykk(`kast${i + 1}`)}
                        >
                            {!beroring && <kbd>{i + 1}</kbd>}
                            <img src={ikon[k]} alt={TING[k].navn} />
                            {n > 0 && <b>{n}</b>}
                        </button>
                    );
                })}
                <button
                    type="button"
                    className={`mat ${mat ? '' : 'tom'}`}
                    title="Spis"
                    onClick={() => s.trykk('spis')}
                >
                    {!beroring && <kbd>Q</kbd>}
                    <img src={ikon[antall(sp.sekk, 'suppe') ? 'suppe' : 'stek']} alt="Mat" />
                    {mat > 0 && <b>{mat}</b>}
                </button>
            </div>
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

/** De du går sammen med, og de som vil bli med. */
const Folge = ({ s, beroring }: { s: Spill; beroring: boolean }) => {
    const n = s.nett!,
        andre = n.folge.filter(([id]) => id !== n.id);
    return (
        <div className="taake-folge">
            {!n.oppe && <span className="borte">Du er alene akkurat nå</span>}
            {andre.map(([id, navn]) => (
                <span key={id}>{navn}</span>
            ))}
            {n.spor && (
                <button type="button" onClick={() => s.trykk('folge')}>
                    {!beroring && <kbd>G</kbd>}
                    Slå følge med {n.spor.navn}
                </button>
            )}
        </div>
    );
};

/** Styrespak og knapper for mobil og nettbrett. */
const Beroring = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const knott = useRef<HTMLElement>(null),
        id = useRef(-1),
        midt = useRef({ x: 0, y: 0 });
    const flytt = (x: number, y: number) => {
        const dx = x - midt.current.x,
            dy = y - midt.current.y,
            l = Math.hypot(dx, dy),
            m = Math.min(1, 46 / (l || 1));
        if (knott.current) knott.current.style.transform = `translate(${dx * m}px, ${dy * m}px)`;
        const k = l < 8 ? 0 : 1 / Math.max(46, l);
        s.styring.settSpak(dx * k, -dy * k);
    };
    const slutt = () => {
        id.current = -1;
        s.styring.settSpak(0, 0);
        if (knott.current) knott.current.style.transform = '';
    };
    return (
        <>
            <div
                className="taake-spak"
                onPointerDown={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    midt.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
                    id.current = e.pointerId;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    flytt(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => id.current === e.pointerId && flytt(e.clientX, e.clientY)}
                onPointerUp={slutt}
                onPointerCancel={slutt}
            >
                <i ref={knott} />
            </div>
            <button
                type="button"
                className="taake-slag"
                aria-label="Slå"
                onPointerDown={() => s.holdSlag(true)}
                onPointerUp={() => s.holdSlag(false)}
                onPointerCancel={() => s.holdSlag(false)}
            >
                <img src={ikon[`vaapen${s.sp.utstyr.vaapen}`]} alt="" />
            </button>
            <button type="button" className="taake-rull" onPointerDown={() => s.trykk('rull')}>
                Rull
            </button>
        </>
    );
};
