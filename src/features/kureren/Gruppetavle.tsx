// «Gruppa»: eleven tegner hvem som skal kjenne hvem. Så blir én tatt.

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
    alleFaar,
    faarAvis,
    harStrek,
    hvorforIkke,
    PLASS,
    verst,
    type Gruppebrett,
    type Strek,
} from './gruppa';
import { lyder } from './lyd';
import { trykk } from './trykk';

interface Props {
    brett: Gruppebrett;
    onMeny: () => void;
    onKlart: () => void;
    /** Strekene beholdes, så eleven kan rette i stedet for å begynne på nytt. */
    streker: Strek[];
    setStreker: (s: Strek[]) => void;
}

export function Gruppetavle({ brett, onMeny, onKlart, streker, setStreker }: Props) {
    const flate = useRef<HTMLDivElement>(null);
    const [maal, setMaal] = useState({ b: 0, h: 0 });
    const [valgt, setValgt] = useState<string | null>(null);
    const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
    const [melding, setMelding] = useState('');
    const [razzia, setRazzia] = useState<{ rekke: string[]; antall: number } | null>(null);

    useEffect(() => {
        const ro = new ResizeObserver(([e]) =>
            setMaal({ b: e.contentRect.width, h: e.contentRect.height })
        );
        ro.observe(flate.current!);
        return () => ro.disconnect();
    }, []);

    // Den ene etter den andre blir tatt.
    useEffect(() => {
        if (!razzia || razzia.antall >= razzia.rekke.length) return;
        const t = setTimeout(
            () => {
                lyder.fanget();
                setRazzia({ ...razzia, antall: razzia.antall + 1 });
            },
            razzia.antall ? 750 : 1100
        );
        return () => clearTimeout(t);
    }, [razzia]);

    const pkt = (id: string) => {
        const l = brett.ledd.find((x) => x.id === id)!;
        return { x: (l.x / 100) * maal.b, y: (l.y / 100) * maal.h };
    };
    const naer = (e: PointerEvent) => {
        const r = flate.current!.getBoundingClientRect();
        const p = { x: e.clientX - r.left, y: e.clientY - r.top };
        const treff = brett.ledd
            .map((l) => ({ id: l.id, d: Math.hypot(pkt(l.id).x - p.x, pkt(l.id).y - p.y) }))
            .sort((a, b) => a.d - b.d)[0];
        return { p, id: treff.d < 44 ? treff.id : null };
    };

    const koble = (a: string, b: string) => {
        setValgt(null);
        if (harStrek(streker, a, b)) {
            setStreker(streker.filter((s) => !harStrek([s], a, b)));
            return;
        }
        const nei = hvorforIkke(brett, streker, a, b);
        setMelding(nei ?? '');
        if (nei) return;
        lyder.hentet();
        setStreker([...streker, [a, b]]);
    };

    const folk = brett.ledd.filter((l) => !l.gjemmested);
    const faar = faarAvis(brett, streker);
    const klar = alleFaar(brett, streker);
    const tatt = razzia ? razzia.rekke.slice(0, razzia.antall) : [];
    const over = razzia && razzia.antall === razzia.rekke.length;
    const bra = over && tatt.length <= brett.maksTatt;

    const tekst = razzia
        ? !over
            ? 'Én blir tatt …'
            : bra
              ? `${tatt.length} av ${folk.length} ble tatt. Resten er trygge!`
              : `${tatt.length} av ${folk.length} ble tatt. For mange kjente hverandre.`
        : melding ||
          (streker.length === 0
              ? 'Dra streker så alle får avisa'
              : klar
                ? 'Alle får avisa. Er gruppa trygg?'
                : `${faar.length} av ${folk.length} får avisa`);

    return (
        <div className="absolute inset-0 flex flex-col">
            <div className="flex items-center gap-2 p-2">
                <button
                    type="button"
                    {...trykk(onMeny)}
                    className="min-h-11 shrink-0 rounded-full bg-black/80 px-4 font-bold"
                >
                    Meny
                </button>
                <p
                    className="mx-auto rounded-full bg-black/80 px-4 py-2 text-center text-base font-bold leading-tight"
                    aria-live="polite"
                >
                    {tekst}
                </p>
            </div>
            <div
                ref={flate}
                className="relative mx-auto min-h-0 w-full max-w-3xl flex-1 touch-none"
                onPointerDown={(e) => {
                    if (razzia) return;
                    const { id, p } = naer(e);
                    if (!id) return setValgt(null);
                    e.currentTarget.setPointerCapture(e.pointerId);
                    if (valgt && valgt !== id) return koble(valgt, id);
                    setValgt(id);
                    setDrag(p);
                }}
                onPointerMove={(e) => drag && setDrag(naer(e).p)}
                onPointerUp={(e) => {
                    if (!drag) return;
                    setDrag(null);
                    const { id } = naer(e);
                    if (valgt && id && id !== valgt) koble(valgt, id);
                }}
                onPointerCancel={() => setDrag(null)}
            >
                <svg className="absolute inset-0 h-full w-full" aria-hidden>
                    {streker.map(([a, b]) => {
                        const [p, q] = [pkt(a), pkt(b)];
                        const skjult = brett.ledd.some(
                            (l) => l.gjemmested && (l.id === a || l.id === b)
                        );
                        const rodt = !skjult && tatt.includes(a) && tatt.includes(b);
                        return (
                            <line
                                key={`${a}-${b}`}
                                x1={p.x}
                                y1={p.y}
                                x2={q.x}
                                y2={q.y}
                                stroke={rodt ? '#ff483c' : skjult ? '#7fd6c2' : '#ffb36b'}
                                strokeWidth={rodt ? 8 : 5}
                                strokeDasharray={skjult ? '4 10' : undefined}
                                strokeLinecap="round"
                            />
                        );
                    })}
                    {drag && valgt && (
                        <line
                            x1={pkt(valgt).x}
                            y1={pkt(valgt).y}
                            x2={drag.x}
                            y2={drag.y}
                            stroke="white"
                            strokeWidth={4}
                            strokeLinecap="round"
                        />
                    )}
                </svg>
                {maal.b > 0 &&
                    brett.ledd.map((l) => {
                        const p = pkt(l.id);
                        const brukt = streker.filter((s) => s.includes(l.id)).length;
                        const erTatt = tatt.includes(l.id);
                        const harAvis = faar.includes(l.id);
                        return (
                            <div
                                key={l.id}
                                className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-7 flex-col items-center"
                                style={{ left: p.x, top: p.y }}
                            >
                                <div
                                    className={`grid h-14 w-14 place-items-center border-4 text-xl font-extrabold transition-colors ${
                                        l.gjemmested ? 'rounded-xl' : 'rounded-full'
                                    } ${
                                        erTatt
                                            ? 'border-white bg-red-600 text-white'
                                            : l.gjemmested
                                              ? 'border-[#7fd6c2] bg-[#17302a] text-[#7fd6c2]'
                                              : harAvis
                                                ? 'border-[#ffd76a] bg-[#ffd76a] text-black'
                                                : 'border-white/50 bg-[#2a3347] text-white'
                                    } ${valgt === l.id ? 'ring-4 ring-white' : ''}`}
                                >
                                    {erTatt ? '✕' : l.gjemmested ? `${brukt}/${PLASS}` : l.navn[0]}
                                </div>
                                <span className="mt-1 whitespace-nowrap rounded-full bg-black/80 px-2 text-sm font-bold">
                                    {l.navn}
                                </span>
                            </div>
                        );
                    })}
            </div>
            <div className="flex min-h-24 flex-wrap items-center justify-center gap-x-4 gap-y-2 p-3">
                {!razzia && (
                    <p className="flex gap-4 text-sm">
                        <span className="font-bold text-[#ffb36b]">— kjenner hverandre</span>
                        <span className="font-bold text-[#7fd6c2]">··· møtes aldri</span>
                    </p>
                )}
                {!over ? (
                    <button
                        type="button"
                        disabled={!klar || !!razzia}
                        {...trykk(() => {
                            setMelding('');
                            setValgt(null);
                            setRazzia({ rekke: verst(brett, streker), antall: 0 });
                        })}
                        className="min-h-12 rounded-full bg-aksent px-6 text-lg font-bold disabled:opacity-40"
                    >
                        Hva om én blir tatt?
                    </button>
                ) : (
                    <button
                        type="button"
                        {...trykk(() => (bra ? onKlart() : setRazzia(null)))}
                        className="min-h-12 rounded-full bg-aksent px-6 text-lg font-bold"
                    >
                        {bra ? 'Videre' : `Tegn om. Høyst ${brett.maksTatt} skal bli tatt`}
                    </button>
                )}
            </div>
        </div>
    );
}
