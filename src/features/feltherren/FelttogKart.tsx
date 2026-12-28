// Kartet mellom slagene i felttoget: hvor hæren er, hvem som er igjen, og valget av vei.

import { useEffect, useRef, useState } from 'react';
import { BookOpen, Drumstick, Heart, Home, RotateCcw, Swords } from 'lucide-react';
import { Bord, RundKnapp, Stjerner } from './bord';
import { ENHETER } from './enheter';
import { myk } from './effekter';
import { ETAPPER, kanVelge, MAKS_MAT, START, type Bytte, type Felttog } from './felttog';
import { jevn } from './formasjon';
import { EnhetIkon } from './ikoner';
import { LYD } from './lyd';
import { LAND, paaKartet } from './middelhavet';
import { UT } from './stiler/felles';
import { BREDDE, HOYDE } from './terreng';
import type { Punkt } from './typer';

const vei = (steder: [number, number][]): Punkt[] =>
    jevn(myk(steder.map((s) => paaKartet(...s))), 7);
const strek = (p: Punkt[]) =>
    p.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('');

/** Fjellene, som [lengde, bredde, størrelse]. */
const FJELL: [number, number, number][] = [
    [6.3, 44.4, 1],
    [6.8, 44.9, 1.2],
    [6.6, 45.6, 1.3],
    [7.4, 45.9, 1.4],
    [8.3, 46.3, 1.4],
    [9.4, 46.4, 1.3],
    [10.4, 46.5, 1.3],
    [11.5, 46.6, 1.2],
    [12.7, 46.6, 1.1],
    [13.9, 46.4, 1],
    [9.3, 44.5, 0.7],
    [10.3, 44.2, 0.8],
    [11.4, 44, 0.75],
    [12.5, 43.5, 0.8],
    [13.2, 42.8, 0.95],
    [13.8, 42.1, 0.95],
    [14.4, 41.5, 0.8],
    [15.4, 40.7, 0.8],
    [16.2, 39.9, 0.75],
    [16.4, 39, 0.7],
    [5.5, 35.9, 0.8],
    [6.6, 35.6, 0.8],
    [2.2, 42.5, 1],
    [1.7, 42.6, 0.9],
];
const PO: [number, number][] = [
    [7.3, 44.8],
    [8.2, 45.1],
    [9.4, 45.05],
    [10.7, 45],
    [11.7, 44.95],
    [12.4, 44.95],
];
const BYER: [string, number, number, 'venstre' | 'hoyre'][] = [
    ['Roma', 12.5, 41.9, 'venstre'],
    ['Kartago', 10.3, 36.85, 'hoyre'],
];

const GANGTID = 2200;

export function FelttogKart({
    felttog: f,
    bytte,
    onVelg,
    onSlag,
    onNytt,
    onMeny,
}: {
    felttog: Felttog;
    /** Hva som skjedde i slaget eleven nettopp vant. */
    bytte: Bytte | null;
    onVelg: (nr: number) => void;
    onSlag: () => void;
    onNytt: () => void;
    onMeny: () => void;
}) {
    const etappe = ETAPPER[f.etappe];
    const ferdig = !etappe;
    const tatt = f.valgt === undefined ? null : etappe.valg[f.valgt];
    const [peker, setPeker] = useState<number | null>(null);
    const [framme, setFramme] = useState(!!tatt);
    const haerRef = useRef<SVGGElement>(null);
    const her = f.etappe === 0 ? START : ETAPPER[f.etappe - 1].sted;
    const maal = tatt ? etappe.sted : her;

    // Hæren går langs veien eleven valgte.
    useEffect(() => {
        const g = haerRef.current!;
        const sett = (p: Punkt) => g.setAttribute('transform', `translate(${p.x} ${p.y})`);
        if (!tatt || framme) return sett(maal);
        const p = vei(tatt.vei);
        const rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const start = performance.now();
        let trommer = 0;
        let ramme = 0;
        const gaa = (naa: number) => {
            const t = rolig ? 1 : Math.min(1, (naa - start) / GANGTID);
            sett(p[Math.round(t * t * (3 - 2 * t) * (p.length - 1))]);
            if (naa > trommer) {
                trommer = naa + 360;
                LYD.tromme(0.2, Math.round(naa / 360) % 2 === 0);
            }
            if (t < 1) ramme = requestAnimationFrame(gaa);
            else setFramme(true);
        };
        ramme = requestAnimationFrame(gaa);
        return () => cancelAnimationFrame(ramme);
    }, [tatt, framme, maal]);

    const beskjed = ferdig
        ? 'Du slo Scipio!'
        : tatt
          ? framme
              ? tatt.slag.navn
              : 'Hæren marsjerer ...'
          : etappe.tekst;

    return (
        <Bord
            venstre={
                <>
                    <RundKnapp navn="Til kartet" onClick={onMeny}>
                        <Home size={22} />
                    </RundKnapp>
                    {f.etappe + f.veier.length > 0 && !ferdig && (
                        <RundKnapp
                            navn="Begynn felttoget på nytt"
                            onClick={() => {
                                if (window.confirm('Begynne helt på nytt?')) onNytt();
                            }}
                        >
                            <RotateCcw size={20} />
                        </RundKnapp>
                    )}
                </>
            }
            over={
                <>
                    <div className="pointer-events-none absolute inset-x-18 top-3 z-10 flex flex-col items-center gap-2">
                        <p key={beskjed} className="fh-boble fh-lite" aria-live="polite">
                            {!ferdig && (
                                <span className="block text-base font-bold opacity-70">
                                    {etappe.aar}
                                </span>
                            )}
                            {beskjed}
                        </p>
                    </div>
                    <div className="fh-tog fh-lite">
                        {ferdig ? (
                            <Slutten felttog={f} onNytt={onNytt} onMeny={onMeny} />
                        ) : (
                            <>
                                {bytte && !tatt && (
                                    <p className="fh-bytte">
                                        {bytte.falt > 0 && (
                                            <span>
                                                {bytte.falt}{' '}
                                                {bytte.falt === 1 ? 'avdeling' : 'avdelinger'} falt
                                            </span>
                                        )}
                                        {bytte.veteraner > 0 && (
                                            <span>{bytte.veteraner} fikk mer erfaring</span>
                                        )}
                                        <span>
                                            +{bytte.gull} <span className="fh-mynt" />
                                        </span>
                                    </p>
                                )}
                                {!tatt &&
                                    etappe.valg.map((v, i) => (
                                        <button
                                            key={v.navn}
                                            type="button"
                                            className="fh-valg"
                                            disabled={!kanVelge(f, i)}
                                            onPointerEnter={() => setPeker(i)}
                                            onPointerLeave={() => setPeker(null)}
                                            onFocus={() => setPeker(i)}
                                            onBlur={() => setPeker(null)}
                                            onClick={() => {
                                                LYD.angrip();
                                                setPeker(null);
                                                setFramme(false);
                                                onVelg(i);
                                            }}
                                        >
                                            <span className="flex items-center justify-between gap-3">
                                                <span className="text-xl font-extrabold">
                                                    {v.navn}
                                                </span>
                                                <span className="flex items-center gap-3 font-extrabold">
                                                    <Endring
                                                        tall={v.mat}
                                                        navn="mat"
                                                        ikon={<Drumstick size={19} />}
                                                    />
                                                    {v.styrke !== 0 && (
                                                        <Endring
                                                            tall={v.styrke}
                                                            navn="styrke"
                                                            ikon={<Heart size={18} />}
                                                        />
                                                    )}
                                                </span>
                                            </span>
                                            <span className="block text-base leading-snug font-semibold">
                                                {v.tekst}
                                            </span>
                                            {f.mat + v.mat < 0 && (
                                                <span className="block text-base font-extrabold text-[#b3261a]">
                                                    Dere går tom for mat!
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                {tatt && framme && (
                                    <button
                                        type="button"
                                        autoFocus
                                        className="fh-knapp fh-lys self-center"
                                        onClick={() => {
                                            LYD.trykk();
                                            onSlag();
                                        }}
                                    >
                                        <Swords size={26} /> Til slaget
                                    </button>
                                )}
                                <Haeren felttog={f} />
                            </>
                        )}
                    </div>
                </>
            }
        >
            <svg
                viewBox={`${UT.x} ${UT.y} ${UT.b} ${UT.h}`}
                className="absolute"
                style={{
                    left: `${(UT.x / BREDDE) * 100}%`,
                    top: `${(UT.y / HOYDE) * 100}%`,
                    width: `${(UT.b / BREDDE) * 100}%`,
                    height: `${(UT.h / HOYDE) * 100}%`,
                }}
                role="img"
                aria-label="Kart over Italia og landene rundt"
            >
                <defs>
                    <linearGradient id="fh-hav" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#4f8c94" />
                        <stop offset="1" stopColor="#1d4657" />
                    </linearGradient>
                    <linearGradient id="fh-land" x1="0" y1="0" x2="0.6" y2="1">
                        <stop offset="0" stopColor="#a9ac63" />
                        <stop offset="0.55" stopColor="#c0ad69" />
                        <stop offset="1" stopColor="#cfae72" />
                    </linearGradient>
                    <filter id="fh-korn" x="0" y="0" width="100%" height="100%">
                        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" />
                        <feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 0.9 -0.36" />
                        <feComposite in2="SourceGraphic" operator="in" />
                    </filter>
                </defs>
                <rect x={UT.x} y={UT.y} width={UT.b} height={UT.h} fill="url(#fh-hav)" />
                {[30, 20, 11].map((b, i) => (
                    <path
                        key={b}
                        d={LAND}
                        fill="none"
                        stroke="#a8d3d0"
                        strokeOpacity={0.1 + i * 0.07}
                        strokeWidth={b}
                        strokeLinejoin="round"
                    />
                ))}
                <path d={LAND} transform="translate(5 8)" fill="#0c2430" fillOpacity="0.5" />
                <path
                    d={LAND}
                    fill="url(#fh-land)"
                    stroke="#3a2a12"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                />
                <path d={LAND} fill="#000" filter="url(#fh-korn)" />
                <path
                    d={strek(vei(PO))}
                    fill="none"
                    stroke="#3f7d8b"
                    strokeWidth="4"
                    strokeLinecap="round"
                />
                {FJELL.map(([l, b, s]) => {
                    const { x, y } = paaKartet(l, b);
                    return (
                        <g key={`${l}${b}`} transform={`translate(${x} ${y}) scale(${s})`}>
                            <path
                                d="M-20 11 L-5 -17 L3 -5 L8 -12 L23 11 Z"
                                fill="#8c7a56"
                                stroke="#3a2a12"
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />
                            <path d="M-5 -17 L3 -5 L-1 11 L-20 11 Z" fill="#b8a67c" />
                            <path d="M-5 -17 L-10.5 -7 L-6 -9 L-3 -6 L0 -9.5 Z" fill="#fff" />
                        </g>
                    );
                })}
                {/* Veien så langt, og veiene eleven kan velge nå */}
                <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                    {f.veier.map((nr, i) => (
                        <g key={i}>
                            <path
                                d={strek(vei(ETAPPER[i].valg[nr].vei))}
                                stroke="#1c120a"
                                strokeOpacity="0.55"
                                strokeWidth="9"
                            />
                            <path
                                d={strek(vei(ETAPPER[i].valg[nr].vei))}
                                stroke="#8fc0ff"
                                strokeWidth="4.5"
                            />
                        </g>
                    ))}
                    {!ferdig &&
                        !tatt &&
                        etappe.valg.map((v, i) => (
                            <g key={v.navn} opacity={peker === null || peker === i ? 1 : 0.3}>
                                <path
                                    d={strek(vei(v.vei))}
                                    stroke="#1c120a"
                                    strokeOpacity="0.6"
                                    strokeWidth={peker === i ? 12 : 9}
                                    strokeDasharray="2 14"
                                />
                                <path
                                    d={strek(vei(v.vei))}
                                    stroke={peker === i ? '#ffd25e' : '#fff6d8'}
                                    strokeWidth={peker === i ? 8 : 5.5}
                                    strokeDasharray="2 14"
                                />
                            </g>
                        ))}
                </g>
                {BYER.map(([navn, l, b, side]) => {
                    const { x, y } = paaKartet(l, b);
                    return (
                        <g key={navn} transform={`translate(${x} ${y})`}>
                            <path
                                d="M-9 6 V-5 H-5 V-1 H-2 V-9 H2 V-1 H5 V-5 H9 V6 Z"
                                fill={navn === 'Roma' ? '#c23a2b' : '#2f6fce'}
                                stroke="#1c120a"
                                strokeWidth="2.4"
                                strokeLinejoin="round"
                            />
                            <text
                                x={side === 'hoyre' ? 15 : -15}
                                y="6"
                                textAnchor={side === 'hoyre' ? 'start' : 'end'}
                                className="fh-kartnavn"
                            >
                                {navn}
                            </text>
                        </g>
                    );
                })}
                {ETAPPER.map((e, i) =>
                    i > f.etappe ? null : (
                        <g key={e.navn} transform={`translate(${e.sted.x} ${e.sted.y})`}>
                            <circle
                                r={i === f.etappe ? 15 : 12}
                                fill={i === f.etappe ? '#c23a2b' : '#e0a22c'}
                                stroke="#1c120a"
                                strokeWidth="3"
                            />
                            <path
                                d="M-5 -5 L5 5 M5 -5 L-5 5"
                                stroke={i === f.etappe ? '#fff' : '#1c120a'}
                                strokeWidth="3"
                                strokeLinecap="round"
                            />
                        </g>
                    )
                )}
                <g ref={haerRef}>
                    <ellipse cx="4" cy="3" rx="17" ry="6" fill="rgba(8,10,10,.45)" />
                    <path d="M0 2 V-46" stroke="#1c120a" strokeWidth="6" strokeLinecap="round" />
                    <path d="M0 2 V-46" stroke="#d2a13a" strokeWidth="3" strokeLinecap="round" />
                    <path
                        d="M1 -46 C12 -51 20 -41 34 -46 V-23 C20 -18 12 -28 1 -23 Z"
                        fill="#2f6fce"
                        stroke="#1c120a"
                        strokeWidth="2.6"
                        strokeLinejoin="round"
                    />
                    <circle cx="17" cy="-34.5" r="5" fill="#ffd25e" />
                </g>
            </svg>
        </Bord>
    );
}

function Endring({ tall, navn, ikon }: { tall: number; navn: string; ikon: React.ReactNode }) {
    return (
        <span
            className={`flex items-center gap-0.5 ${tall < 0 ? 'text-[#b3261a]' : 'text-[#2c6b1d]'}`}
            role="img"
            aria-label={`${tall > 0 ? 'pluss' : 'minus'} ${Math.abs(tall)} ${navn}`}
        >
            {tall > 0 ? '+' : '−'}
            {Math.abs(tall)}
            {ikon}
        </span>
    );
}

/** Hæren akkurat nå: én rute per avdeling, med styrke og vinkler for erfaring. */
function Haeren({ felttog: f }: { felttog: Felttog }) {
    return (
        <div className="fh-haer">
            <div className="flex items-center justify-between text-lg font-extrabold">
                <span
                    className="flex gap-0.5"
                    role="img"
                    aria-label={`Mat: ${Math.max(0, f.mat)} av ${MAKS_MAT}`}
                >
                    {Array.from({ length: MAKS_MAT }, (_, i) => (
                        <Drumstick
                            key={i}
                            size={21}
                            fill={i < f.mat ? '#e8a13a' : 'none'}
                            className={i < f.mat ? '' : 'opacity-40'}
                        />
                    ))}
                </span>
                <span aria-label={`${f.gull} gull`}>
                    <span className="fh-mynt" /> {f.gull}
                </span>
            </div>
            <ul className="mt-2 grid grid-cols-7 gap-1.5">
                {f.haer.map((a, i) => (
                    <li
                        key={i}
                        className="fh-rute"
                        aria-label={`${ENHETER[a.type].navn}, styrke ${a.styrke} prosent, erfaring ${a.erfaring} av 3`}
                        title={`${ENHETER[a.type].navn}: ${a.styrke} %`}
                    >
                        <EnhetIkon type={a.type} className="h-6 w-6" />
                        <span className="fh-liv">
                            <span
                                style={{
                                    width: `${a.styrke}%`,
                                    background:
                                        a.styrke > 66
                                            ? '#86d356'
                                            : a.styrke > 40
                                              ? '#ffc838'
                                              : '#ff5b3a',
                                }}
                            />
                        </span>
                        {a.erfaring > 0 && (
                            <span className="fh-vinkler" aria-hidden="true">
                                {'★'.repeat(a.erfaring)}
                            </span>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

function Slutten({
    felttog: f,
    onNytt,
    onMeny,
}: {
    felttog: Felttog;
    onNytt: () => void;
    onMeny: () => void;
}) {
    const sum = f.stjerner.reduce((a, b) => a + b, 0);
    useEffect(() => LYD.seier(), []);
    return (
        <div className="fh-plate flex flex-col gap-3 px-5 py-4 text-lg leading-snug">
            <Stjerner antall={Math.max(1, Math.round((sum / (ETAPPER.length * 3)) * 3))} stor />
            <p className="font-extrabold">Du klarte det Hannibal ikke klarte.</p>
            <p>
                På ekte tapte han ved Zama. Han vant nesten alle slagene i Italia, men Roma fant
                alltid nye soldater. Han kunne slå hærene deres, men ikke byen.
            </p>
            <p className="flex items-start gap-2 font-bold">
                <BookOpen size={22} className="mt-0.5 shrink-0" />Å vinne slag er ikke det samme som
                å vinne en krig.
            </p>
            <div className="flex justify-center gap-3">
                <button type="button" className="fh-rund" onClick={onNytt}>
                    <RotateCcw size={20} /> En gang til
                </button>
                <button type="button" className="fh-rund" onClick={onMeny}>
                    <Home size={20} /> Til menyen
                </button>
            </div>
        </div>
    );
}
