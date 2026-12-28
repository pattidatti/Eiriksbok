// Menyen er også et kart på bordet: en vei fra den første øvelsen til de store slagene.

import { useEffect, useRef } from 'react';
import { Check, DoorOpen, Map as Kartikon, Medal, Shuffle, Swords } from 'lucide-react';
import { Bord, RundKnapp, Stjerner } from './bord';
import { fullskjerm } from './fullskjerm';
import { gradFor } from './grader';
import { LYD, settStemning } from './lyd';
import { MENYEN } from './stemning';
import { SKOLEN } from './skolen';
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
/** Tre rader: hver er en bit av veien. Stedene ligger på den. */
const STEDER: Punkt[] = [
    { x: 110, y: 225 },
    { x: 205, y: 190 },
    { x: 300, y: 205 },
    { x: 395, y: 220 },
    { x: 490, y: 240 },
    { x: 545, y: 310 },
    { x: 450, y: 340 },
    { x: 350, y: 335 },
    { x: 250, y: 345 },
    { x: 170, y: 405 },
    { x: 255, y: 460 },
    { x: 340, y: 475 },
    { x: 440, y: 460 },
    { x: 745, y: 450 },
    { x: 890, y: 405 },
    { x: 1050, y: 360 },
    { x: 990, y: 235 },
    { x: 820, y: 210 },
];

/** Felttoget ligger for seg selv, bak de store slagene. */
const FELTTOG: Punkt = { x: 1110, y: 175 };
const FELTTOGVEI = 'M 1050 360 Q 1130 290 1110 175';

const vei = STEDER.slice(1).reduce((d, p, i) => {
    const forrige = STEDER[i];
    const midt = { x: (forrige.x + p.x) / 2, y: (forrige.y + p.y) / 2 };
    return `${d} Q ${forrige.x} ${forrige.y} ${midt.x} ${midt.y}`;
}, `M ${STEDER[0].x} ${STEDER[0].y}`);
const siste = STEDER[STEDER.length - 1];
const ALLE_VEIER = `${vei} L ${siste.x} ${siste.y} ${FELTTOGVEI}`;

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
    const spill = (nr: number) => {
        LYD.trykk();
        onSpill(nr);
    };
    return (
        <Bord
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
                    const l = SKOLEN[i];
                    const s = SLAG[i - SKOLEN.length];
                    const navn = l?.navn ?? s?.navn ?? 'Fritt slag';
                    const antall = stjerner[l ? `skole-${l.id}` : (s?.id ?? 'fritt')] ?? 0;
                    return (
                        <li key={navn}>
                            <button
                                type="button"
                                className="fh-sted fh-lite"
                                style={{
                                    left: `${(p.x / BREDDE) * 100}%`,
                                    top: `${(p.y / HOYDE) * 100}%`,
                                }}
                                aria-label={`${navn}${antall ? ', klart' : ''}`}
                                onClick={() => spill(i)}
                            >
                                <span
                                    className={`fh-merke ${l ? '' : 'stor'} ${i === neste ? 'neste' : antall ? 'klar' : ''}`}
                                >
                                    {l ? (
                                        antall ? (
                                            <Check size={21} strokeWidth={4} />
                                        ) : (
                                            i + 1
                                        )
                                    ) : s ? (
                                        <Swords size={26} />
                                    ) : (
                                        <Shuffle size={25} />
                                    )}
                                </span>
                                {(!l || i === neste) && <span className="fh-navn">{navn}</span>}
                                {!l && antall > 0 && (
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
