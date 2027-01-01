// Linja nederst: våpenet og vernet, evnene til våpenet (1–3), krukka (4), det du velger selv (5–7), og maten.
// Høyreklikk eller hold inne på en rute for å bytte det som ligger der.

import { useEffect, useRef, type ReactNode } from 'react';
import { urolig, useFramme, useNy, useVelg } from '../brukspill';
import { Tegn } from '../drakt/tegn';
import { EVNER } from '../regler/evner';
import { maksLiv, medBue, naerVaapen, paaOya, vaapenvalget } from '../regler/spiller';
import { KRUKKER, MAT, TING, antall, type Krukke } from '../regler/ting';
import {
    FORMLER,
    harRuna,
    kanTrolle,
    krukka,
    linja,
    rutevalg,
    type Formel,
} from '../regler/trolldom';
import type { Spill } from '../spill';
import { Vent } from './vent';

type Felles = { s: Spill; ikon: Record<string, string>; beroring: boolean };
/** Så lenge må du holde fingeren på en rute før menyen kommer. */
const HOLD = 380;

const maten = (s: Spill) => MAT.reduce((a, [t]) => a + antall(s.sp.sekk, t), 0);
const innholdet = (s: Spill) =>
    `${KRUKKER.map((k) => antall(s.sp.sekk, k)).join()} ${krukka(s.sp)} ${maten(s)}`;
const frie = (s: Spill) =>
    kanTrolle(s.sp)
        ? linja(s.sp)
              .map((f) => (f ? `${f}:${s.formler.runer(f) ?? ''}` : '-'))
              .join()
        : '';
const erSulten = (s: Spill) => s.sp.liv < maksLiv(s.sp) * 0.5 && !s.spiser;

/** Det du slåss med nå, det andre du har i et lite bilde, og hvor mange piler som er igjen. */
export const Vaapenbilder = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const { utstyr: u } = s.sp,
        bue = medBue(s.sp),
        sverd = u.tohand ? `tohand${u.tohand}` : `vaapen${u.vaapen}`,
        buen = `bue${u.bue}`;
    return (
        <>
            <img src={ikon[bue ? buen : sverd]} alt="" />
            {naerVaapen(u) > 0 && u.bue > 0 && (
                <img className="andre" src={ikon[bue ? sverd : buen]} alt="" />
            )}
            {bue && <em className="piler">{s.sp.piler ?? 0}</em>}
        </>
    );
};

/** En rute du kan bytte innholdet i. */
const Rute = ({
    s,
    beroring,
    nr,
    navn,
    meny,
    ting,
    className,
    children,
}: {
    s: Spill;
    beroring: boolean;
    nr: number;
    navn: string;
    /** Menyen som kommer når du vil bytte. */
    meny?: 'krukke' | number;
    ting?: string;
    className: string;
    children: ReactNode;
}) => {
    const t = useRef(0),
        holdt = useRef(false),
        aapne = () =>
            meny !== undefined &&
            s.tavle.sett({ rutemeny: s.tavle.s.rutemeny === meny ? null : meny });
    useEffect(() => () => clearTimeout(t.current), []);
    return (
        <button
            type="button"
            className={`taake-rute ${className}`}
            aria-label={navn}
            data-navn={ting ? undefined : navn}
            data-ting={ting}
            onPointerDown={(e) => {
                holdt.current = false;
                clearTimeout(t.current);
                if (e.button || meny === undefined) return;
                t.current = window.setTimeout(() => {
                    holdt.current = true;
                    aapne();
                }, HOLD);
            }}
            onPointerUp={() => clearTimeout(t.current)}
            onPointerLeave={() => clearTimeout(t.current)}
            onPointerCancel={() => clearTimeout(t.current)}
            onContextMenu={(e) => {
                e.preventDefault();
                clearTimeout(t.current);
                // På en berøringsskjerm kommer denne av seg selv når du holder. Da er menyen alt oppe.
                if (!holdt.current) aapne();
                holdt.current = true;
            }}
            onClick={(e) => {
                e.currentTarget.blur();
                if (holdt.current) return void (holdt.current = false);
                s.trykk(`rute${nr}`);
            }}
        >
            {children}
            {!beroring && <kbd>{nr}</kbd>}
        </button>
    );
};
/** Den lille pila over ruta. Den er der når det er noe å bytte til. */
const Bytt = ({ s, meny, navn }: { s: Spill; meny: 'krukke' | number; navn: string }) => (
    <button
        type="button"
        className="bytt"
        aria-label={navn}
        onClick={(e) => {
            e.currentTarget.blur();
            s.tavle.sett({ rutemeny: s.tavle.s.rutemeny === meny ? null : meny });
        }}
    >
        <svg viewBox="0 0 16 8" aria-hidden="true">
            <path d="M2 7L8 1.500L14 7" />
        </svg>
    </button>
);
/** Det du kan velge mellom, over ruta. */
/** Skyver menyen inn på skjermen når ruta står ytterst. */
const innenfor = (e: HTMLElement | null) => {
    if (!e) return;
    e.style.marginLeft = '0';
    const { left, right } = e.getBoundingClientRect(),
        kant = 8;
    e.style.marginLeft = `${Math.max(kant - left, Math.min(0, innerWidth - kant - right))}px`;
};
const Meny = ({ s, ikon, beroring, meny }: Felles & { meny: 'krukke' | number }) => {
    const valg = rutevalg(s.sp, meny),
        naa = meny === 'krukke' ? krukka(s.sp) : linja(s.sp)[meny - 5];
    return (
        <div ref={innenfor} className={`taake-rutemeny ${valg.length > 5 ? 'to' : ''}`} role="menu">
            {valg.map((v, i) => {
                const krukke = meny === 'krukke',
                    navn =
                        v === 'tom'
                            ? 'Tøm ruta'
                            : krukke
                              ? TING[v as Krukke].navn
                              : FORMLER[v as Formel].navn,
                    n =
                        v === 'tom'
                            ? null
                            : krukke
                              ? antall(s.sp.sekk, v as Krukke)
                              : s.formler.runer(v as Formel);
                return (
                    <button
                        key={v}
                        type="button"
                        role="menuitem"
                        className={v === naa ? 'valgt' : ''}
                        onClick={() => s.velgRute(meny, v)}
                    >
                        {v === 'tom' ? (
                            <i className="ingen" />
                        ) : (
                            <img src={ikon[krukke ? v : `formel:${v}`]} alt="" />
                        )}
                        <span>{navn}</span>
                        {n !== null && <b className={n ? '' : 'null'}>{n}</b>}
                        {!beroring && i < 7 && <kbd>{i + 1}</kbd>}
                    </button>
                );
            })}
            {meny !== 'krukke' && (
                <button
                    type="button"
                    role="menuitem"
                    className="bok"
                    onClick={() => s.trykk('svartbok')}
                >
                    <Tegn n="svartbok" />
                    <span>Åpne Svartboka</span>
                    {!beroring && <kbd>N</kbd>}
                </button>
            )}
        </div>
    );
};

/** Bare det du har. Svakt når du er trygg, tydelig når du trenger det. */
export const Evnelinje = ({ s, ikon, beroring }: Felles) => {
    useVelg(s, innholdet);
    useVelg(s, vaapenvalget);
    useVelg(s, frie);
    const // Med mus og tastatur ligger vernet og evnene her. Med fingrene ligger de ved slagknappen.
        skjold = useVelg(s, (q) => (!beroring && q.motvern.har ? q.sp.utstyr.skjold : 0)),
        vern = useVelg(s, (q) => q.tavle.s.vink?.knapp === 'vern'),
        evner = useVelg(s, (q) => (beroring ? '' : q.aktive.evner.join())),
        evneNy = useVelg(s, (q) => q.aktive.evner.find((e) => q.aktive.ny(e)) ?? ''),
        // Vises når du har to å velge mellom, eller piler å holde øye med.
        vaapen = !beroring && s.sp.utstyr.bue > 0,
        mat = useVelg(s, maten),
        sulten = useVelg(s, (q) => erSulten(q) || q.tavle.s.vink?.knapp === 'spis'),
        ny = useNy(s, (q) => paaOya(q.sp) && maten(q) > 0),
        nyFormel = useVelg(s, (q) => q.formler.puls ?? ''),
        meny = useVelg(s, (q) => q.tavle.s.rutemeny),
        framme = useFramme(
            s,
            (q) => `${innholdet(q)} ${frie(q)}`,
            (q) => urolig(q) || erSulten(q) || q.tavle.s.vink?.knapp === 'spis'
        ),
        { sekk } = s.sp,
        k = krukka(s.sp),
        slag = KRUKKER.filter((q) => antall(sekk, q) > 0).length,
        trolldom = kanTrolle(s.sp);
    if (!k && !mat && !skjold && !vaapen && !evner && !trolldom) return null;
    return (
        <div
            className={`taake-belte ${framme || vern || evneNy || nyFormel || meny !== null ? 'framme' : ''}`}
        >
            {(vaapen || skjold > 0) && (
                <div className="gruppe">
                    {vaapen && (
                        <button
                            type="button"
                            className="taake-rute vaapenvalg"
                            aria-label="Bytt våpen"
                            data-navn="Bytt våpen"
                            onClick={(e) => {
                                s.trykk('bytt');
                                e.currentTarget.blur();
                            }}
                        >
                            <Vaapenbilder s={s} ikon={ikon} />
                            {naerVaapen(s.sp.utstyr) > 0 && <kbd>V</kbd>}
                        </button>
                    )}
                    {skjold > 0 && (
                        <button
                            type="button"
                            className={`taake-rute vern ${vern ? 'puls' : ''}`}
                            onClick={() => s.trykk('vern')}
                        >
                            <img src={ikon[`skjold${skjold}`]} alt="Vern" />
                            <kbd>R</kbd>
                            <Vent s={s} />
                        </button>
                    )}
                </div>
            )}
            {evner && (
                <div className="gruppe">
                    {s.aktive.evner.map((e, i) => (
                        <Rute
                            key={e}
                            s={s}
                            beroring={beroring}
                            nr={i + 1}
                            navn={EVNER[e].navn}
                            className={`evne ${evneNy === e ? 'puls' : ''}`}
                        >
                            <Tegn n={e} />
                            <Vent s={s} hva={e} />
                        </Rute>
                    ))}
                </div>
            )}
            {(k || trolldom) && (
                <div className="gruppe">
                    {k && (
                        <div className="plass">
                            {slag > 1 && <Bytt s={s} meny="krukke" navn="Bytt krukke" />}
                            <Rute
                                s={s}
                                beroring={beroring}
                                nr={4}
                                navn={TING[k].navn}
                                ting={k}
                                meny={slag > 1 ? 'krukke' : undefined}
                                className="krukke"
                            >
                                <img key={k} src={ikon[k]} alt={TING[k].navn} />
                                <b>{antall(sekk, k)}</b>
                            </Rute>
                            {meny === 'krukke' && (
                                <Meny s={s} ikon={ikon} beroring={beroring} meny={meny} />
                            )}
                        </div>
                    )}
                    {trolldom &&
                        linja(s.sp).map((f, i) => {
                            const nr = i + 5,
                                n = f ? s.formler.runer(f) : null;
                            return (
                                <div key={nr} className="plass">
                                    <Bytt s={s} meny={nr} navn="Bytt formel" />
                                    <Rute
                                        s={s}
                                        beroring={beroring}
                                        nr={nr}
                                        navn={f ? FORMLER[f].navn : 'Tom rute'}
                                        meny={nr}
                                        className={`formel ${f ? '' : 'tom'} ${f && !harRuna(s.sp, f) ? 'mangler' : ''} ${f && nyFormel === f ? 'puls' : ''}`}
                                    >
                                        {f && <img key={f} src={ikon[`formel:${f}`]} alt="" />}
                                        {n !== null && <b>{n}</b>}
                                        {f && <Vent s={s} hva={f} />}
                                    </Rute>
                                    {meny === nr && (
                                        <Meny s={s} ikon={ikon} beroring={beroring} meny={nr} />
                                    )}
                                </div>
                            );
                        })}
                </div>
            )}
            {mat > 0 && (
                <button
                    type="button"
                    className={`taake-rute mat ${sulten ? 'puls' : ''} ${ny}`}
                    data-ting={MAT.find(([q]) => antall(sekk, q))![0]}
                    onClick={() => s.trykk('spis')}
                >
                    <img src={ikon[MAT.find(([q]) => antall(sekk, q))![0]]} alt="Mat" />
                    <b>{mat}</b>
                    {!beroring && <kbd>Q</kbd>}
                </button>
            )}
        </div>
    );
};
