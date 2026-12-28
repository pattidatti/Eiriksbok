// Menyen er også et kart på bordet: en vei gjennom de fem leirene på Militærskolen, og videre
// til de store slagene.

import { useEffect, useRef, useState } from 'react';
import { Check, DoorOpen, Map as Kartikon, Medal, Shuffle, Swords, Tent, X } from 'lucide-react';
import { Bord, RundKnapp, Stjerner } from './bord';
import { fullskjerm } from './fullskjerm';
import { gradFor } from './grader';
import { LYD, settStemning } from './lyd';
import { MENYEN } from './stemning';
import { KAPITLER, SKOLEN } from './ovelser';
import { SLAG } from './slagene';
import { useSkjermform } from './skjerm';
import { lagModellbord } from './stiler/modellbord';
import { hentTerreng } from './tegn';
import { BREDDE, HOYDE } from './terreng';
import type { Kart, Punkt } from './typer';

const MENYKART: Kart = {
    id: 'meny',
    aaser: [
        { x: 170, y: 130, rx: 210, ry: 130, h: 14 },
        { x: 1040, y: 500, rx: 230, ry: 170, h: 24 },
    ],
    skog: [
        { x: 90, y: 330, rx: 70, ry: 70 },
        { x: 1110, y: 90, rx: 100, ry: 60 },
        { x: 560, y: 590, rx: 130, ry: 34 },
    ],
    myr: [],
    broer: [{ x: 610, y: 440, lengde: 104, bredde: 48 }],
    elv: {
        bredde: 46,
        punkter: [
            { x: 700, y: -20 },
            { x: 730, y: 110 },
            { x: 650, y: 240 },
            { x: 610, y: 380 },
            { x: 612, y: 500 },
            { x: 690, y: 590 },
            { x: 720, y: 660 },
        ],
    },
};
/** Leirene på skolen, så slagene, og til slutt fritt slag. Alle ligger på veien. */
const STEDER: Punkt[] = [
    { x: 130, y: 215 },
    { x: 330, y: 205 },
    { x: 500, y: 285 },
    { x: 290, y: 350 },
    { x: 440, y: 455 },
    { x: 745, y: 450 },
    { x: 890, y: 405 },
    { x: 1050, y: 360 },
    { x: 990, y: 235 },
    { x: 820, y: 210 },
];

/** Felttoget ligger for seg selv, bak de store slagene. */
const FELTTOG: Punkt = { x: 1110, y: 175 };
const FELTTOGVEI = 'M 1050 360 Q 1130 290 1110 175';

/** En myk linje som går gjennom hvert eneste sted. */
const vei = STEDER.slice(1).reduce((d, p, i) => {
    const a = STEDER[i];
    const foer = STEDER[i - 1] ?? a;
    const etter = STEDER[i + 2] ?? p;
    return (
        `${d} C ${a.x + (p.x - foer.x) / 6} ${a.y + (p.y - foer.y) / 6}` +
        ` ${p.x - (etter.x - a.x) / 6} ${p.y - (etter.y - a.y) / 6} ${p.x} ${p.y}`
    );
}, `M ${STEDER[0].x} ${STEDER[0].y}`);
const ALLE_VEIER = `${vei} ${FELTTOGVEI}`;

/** Alt som kan spilles, i rekkefølge: øvelsene, slagene og til slutt fritt slag. */
export const ANTALL = SKOLEN.length + SLAG.length + 1;

interface Props {
    stjerner: Record<string, number>;
    neste: number;
    onSpill: (nr: number) => void;
    onFelttog: () => void;
    /** Eleven er i gang med et felttog. */
    paaFelttog: boolean;
    onUt: () => void;
}

export function Meny({ stjerner, neste, onSpill, onFelttog, paaFelttog, onUt }: Props) {
    const plass = useRef<HTMLDivElement>(null);
    const form = useSkjermform();
    useEffect(() => {
        const grunn = hentTerreng(lagModellbord(), MENYKART);
        plass.current!.append(grunn);
        return () => grunn.remove();
    }, [form]);
    useEffect(() => settStemning(MENYEN), []);
    const grad = gradFor(stjerner);
    /** Leiren eleven ser inn i. */
    const [leir, setLeir] = useState<number | null>(null);
    const nesteLeir = KAPITLER.findIndex((k) => k.brett.includes(SKOLEN[neste]));
    const spill = (nr: number) => {
        LYD.trykk();
        onSpill(nr);
    };
    return (
        <Bord
            over={
                leir !== null && (
                    <Leir
                        nr={leir}
                        stjerner={stjerner}
                        neste={neste}
                        onSpill={spill}
                        onLukk={() => setLeir(null)}
                    />
                )
            }
            venstre={
                <RundKnapp navn="Avslutt spillet" onClick={onUt}>
                    <DoorOpen size={22} />
                </RundKnapp>
            }
        >
            <div ref={plass} className="absolute inset-0" />
            <svg
                viewBox={`0 0 ${BREDDE} ${HOYDE}`}
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
                fill="none"
                strokeLinecap="round"
            >
                <path d={ALLE_VEIER} stroke="#1c120a" strokeOpacity="0.35" strokeWidth="19" />
                <path d={ALLE_VEIER} stroke="#c9a567" strokeWidth="13" />
                <path d={ALLE_VEIER} stroke="#fff3cf" strokeWidth="3" strokeDasharray="1 13" />
            </svg>
            <div className="fh-skilt absolute inset-x-0 top-[6%] flex justify-center">
                <h1 className="fh-tittel fh-lite">Feltherren</h1>
            </div>
            <div className="fh-grad fh-lite absolute top-[2%] left-[7%] flex items-center gap-2 rounded-full bg-[#1c120a]/75 px-4 py-1.5 text-lg font-extrabold">
                <Medal size={24} color="#ffd25e" />
                <span>{grad.navn}</span>
                {grad.neste !== undefined && (
                    <span
                        className="h-3 w-20 overflow-hidden rounded-full bg-white/25"
                        role="img"
                        aria-label={`${grad.neste - grad.har} stjerner til neste grad`}
                    >
                        <span
                            className="block h-full bg-[#ffd25e]"
                            style={{ width: `${(grad.har / grad.neste) * 100}%` }}
                        />
                    </span>
                )}
            </div>
            <button
                type="button"
                className="fh-sted fh-lite"
                style={{
                    left: `${(FELTTOG.x / BREDDE) * 100}%`,
                    top: `${(FELTTOG.y / HOYDE) * 100}%`,
                }}
                onClick={() => {
                    LYD.trykk();
                    onFelttog();
                }}
            >
                <span className={`fh-merke stor ${paaFelttog ? 'klar' : ''}`}>
                    <Kartikon size={27} />
                </span>
                <span className="fh-navn">Felttoget</span>
            </button>
            <ol>
                {STEDER.map((p, i) => {
                    const kapittel = KAPITLER[i];
                    const nr = SKOLEN.length + i - KAPITLER.length;
                    const s = SLAG[i - KAPITLER.length];
                    const navn = kapittel?.navn ?? s?.navn ?? 'Fritt slag';
                    const klart = kapittel?.brett.filter((b) => stjerner[b.id]).length ?? 0;
                    const antall = kapittel
                        ? Number(klart === kapittel.brett.length)
                        : (stjerner[s?.id ?? 'fritt'] ?? 0);
                    const erNeste = kapittel ? i === nesteLeir : nr === neste;
                    return (
                        <li key={navn}>
                            <button
                                type="button"
                                className="fh-sted fh-lite"
                                style={{
                                    left: `${(p.x / BREDDE) * 100}%`,
                                    top: `${(p.y / HOYDE) * 100}%`,
                                }}
                                aria-label={
                                    kapittel
                                        ? `${navn}: ${klart} av ${kapittel.brett.length} øvelser klart`
                                        : `${navn}${antall ? ', klart' : ''}`
                                }
                                onClick={() => {
                                    if (!kapittel) return spill(nr);
                                    LYD.trykk();
                                    setLeir(i);
                                }}
                            >
                                <span
                                    className={`fh-merke stor ${erNeste ? 'neste' : antall ? 'klar' : ''}`}
                                >
                                    {kapittel ? (
                                        <Tent size={27} />
                                    ) : s ? (
                                        <Swords size={26} />
                                    ) : (
                                        <Shuffle size={25} />
                                    )}
                                </span>
                                <span className="fh-navn">{navn}</span>
                                {kapittel && (
                                    <span className="fh-prikker">
                                        {kapittel.brett.map((b) => (
                                            <i
                                                key={b.id}
                                                className={stjerner[b.id] ? 'klar' : ''}
                                            />
                                        ))}
                                    </span>
                                )}
                                {!kapittel && antall > 0 && (
                                    <span className="mt-0.5 rounded-full bg-[#fdf3d7] px-1.5 py-0.5">
                                        <Stjerner antall={antall} />
                                    </span>
                                )}
                            </button>
                        </li>
                    );
                })}
            </ol>
            <div className="fh-start absolute inset-x-0 bottom-[6%] flex justify-center">
                <button
                    type="button"
                    className="fh-knapp fh-lite fh-lys !min-h-16 !px-14 !text-3xl"
                    onClick={() => {
                        void fullskjerm(true);
                        spill(neste);
                    }}
                >
                    Spill
                </button>
            </div>
        </Bord>
    );
}

/** De seks øvelsene i en leir. */
function Leir({
    nr,
    stjerner,
    neste,
    onSpill,
    onLukk,
}: Pick<Props, 'stjerner' | 'neste' | 'onSpill'> & { nr: number; onLukk: () => void }) {
    const { navn, brett } = KAPITLER[nr];
    const forste = SKOLEN.indexOf(brett[0]);
    useEffect(() => {
        const lytt = (e: KeyboardEvent) => e.key === 'Escape' && onLukk();
        window.addEventListener('keydown', lytt);
        return () => window.removeEventListener('keydown', lytt);
    }, [onLukk]);
    return (
        <div
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/35 p-3"
            onClick={(e) => e.target === e.currentTarget && onLukk()}
        >
            <div
                role="dialog"
                aria-label={navn}
                className="fh-plate fh-lite relative max-h-full w-full max-w-2xl overflow-y-auto px-7 py-5"
            >
                <h2 className="text-center text-3xl font-extrabold">{navn}</h2>
                <button
                    type="button"
                    aria-label="Lukk"
                    className="fh-rund absolute top-3 right-3"
                    onClick={onLukk}
                >
                    <X size={22} />
                </button>
                <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {brett.map((b, i) => {
                        const klar = !!stjerner[b.id];
                        const erNeste = forste + i === neste;
                        return (
                            <li key={b.id}>
                                <button
                                    type="button"
                                    autoFocus={
                                        erNeste || (i === 0 && !brett.includes(SKOLEN[neste]))
                                    }
                                    className="fh-ovelse"
                                    aria-label={`${b.navn}${klar ? ', klart' : ''}`}
                                    onClick={() => onSpill(forste + i)}
                                >
                                    <span
                                        className={`fh-merke ${erNeste ? 'neste' : klar ? 'klar' : ''}`}
                                    >
                                        {klar ? (
                                            <Check size={21} strokeWidth={4} />
                                        ) : (
                                            forste + i + 1
                                        )}
                                    </span>
                                    {b.navn}
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </div>
    );
}
