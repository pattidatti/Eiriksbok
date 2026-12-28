// Selve marka: landskapet fyller hele skjermen, og knappene ligger oppå langs kantene.

import {
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
    type ReactNode,
    type Ref,
    type RefObject,
} from 'react';
import { Maximize, Music, RotateCw, Settings, Star, Volume2, VolumeX, X } from 'lucide-react';
import { fullskjerm, kanSnus } from './fullskjerm';
import { byttMusikk, LYD, lydErPaa, musikkErPaa, settLyd } from './lyd';
import { useSkjermform } from './skjerm';
import { UT } from './stiler/felles';
import { BREDDE, HOYDE, klem } from './terreng';
import type { Punkt } from './typer';
import './feltherren.css';

export function RundKnapp({
    navn,
    trykket,
    onClick,
    className = '',
    av,
    children,
}: {
    navn: string;
    trykket?: boolean;
    av?: boolean;
    onClick: () => void;
    className?: string;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={navn}
            title={navn}
            aria-pressed={trykket}
            disabled={av}
            onClick={onClick}
            className={`fh-rund ${className}`}
        >
            {children}
        </button>
    );
}

/** Under slaget ligger lyd og fullskjerm bak ett tannhjul, så marka får plassen. */
function Tannhjul() {
    const [aapen, setAapen] = useState(false);
    return (
        <div className="fh-hjul">
            <RundKnapp
                navn={aapen ? 'Lukk' : 'Lyd og skjerm'}
                trykket={aapen}
                onClick={() => {
                    LYD.trykk();
                    setAapen(!aapen);
                }}
            >
                {aapen ? <X size={22} /> : <Settings size={22} />}
            </RundKnapp>
            {aapen && (
                <div className="fh-hjul-knapper">
                    <FellesKnapper />
                </div>
            )}
        </div>
    );
}

function FellesKnapper() {
    const [lyd, setLyd] = useState(lydErPaa);
    const [musikk, setMusikk] = useState(musikkErPaa);
    return (
        <>
            <RundKnapp
                navn={lyd ? 'Skru av lyden' : 'Skru på lyden'}
                onClick={() => {
                    settLyd(!lyd);
                    setLyd(!lyd);
                    LYD.trykk();
                }}
            >
                {lyd ? <Volume2 size={22} /> : <VolumeX size={22} />}
            </RundKnapp>
            {lyd && (
                <RundKnapp
                    navn={musikk ? 'Skru av musikken' : 'Skru på musikken'}
                    className={musikk ? '' : 'fh-av'}
                    onClick={() => {
                        byttMusikk();
                        setMusikk(!musikk);
                    }}
                >
                    <Music size={21} />
                </RundKnapp>
            )}
            <RundKnapp
                navn="Hele skjermen"
                onClick={() => void fullskjerm(!document.fullscreenElement)}
            >
                <Maximize size={21} />
            </RundKnapp>
        </>
    );
}

/** Skjermen, og hvor mye av den som er ledig mellom knappene. */
interface Maal {
    B: number;
    H: number;
    /** Den ledige plassen */
    x: number;
    y: number;
    b: number;
    h: number;
}
/** Hvor nært eleven ser, og hvilket punkt på kartet som er midt i bildet. */
interface Syn {
    z: number;
    midt: Punkt;
    /** Knappene gir en myk bevegelse. Fingre og musehjul skal følges med en gang. */
    glir: boolean;
}
/** En del av kartet. */
export interface Ramme {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}
const HELE: Syn = { z: 1, midt: { x: BREDDE / 2, y: HOYDE / 2 }, glir: true };
export const NAERMEST = 2.6;

export interface Kamera {
    /** Går nærmere (over 1) eller lenger bort. `om` er punktet på skjermen som skal ligge i ro. */
    zoom: (ganger: number, om: Punkt) => void;
    /** Går nærmere, med dette punktet på kartet midt i bildet. */
    zoomTil: (ganger: number, midt?: Punkt) => void;
    /** Flytter kartet så mange piksler på skjermen. */
    flytt: (dx: number, dy: number) => void;
    hele: () => void;
    /** Tilbake til rammen spillet har valgt. */
    hjem: () => void;
}

/** Hvor kartet ligger på skjermen. */
const legg = (m: Maal, { z, midt }: Pick<Syn, 'z' | 'midt'>) => {
    // Hele kartet skal synes mellom knappene, og landskapet skal nå ut til alle kanter.
    const skala = z * Math.max(Math.min(m.b / BREDDE, m.h / HOYDE), m.B / UT.b, m.H / UT.h);
    const langs = (
        fra: number,
        ledig: number,
        kart: number,
        midt: number,
        ut: number,
        utLengde: number,
        skjerm: number
    ) => {
        const lengde = kart * skala;
        // Er kartet større enn plassen, kan det skyves helt ut til kanten, men ikke lenger.
        const p =
            z === 1 || lengde <= ledig
                ? fra + (ledig - lengde) / 2
                : klem(fra + ledig / 2 - midt * skala, fra + ledig - lengde, fra);
        return klem(p, skjerm - (ut + utLengde) * skala, -ut * skala);
    };
    return {
        skala,
        x: langs(m.x, m.b, BREDDE, midt.x, UT.x, UT.b, m.B),
        y: langs(m.y, m.h, HOYDE, midt.y, UT.y, UT.h, m.H),
    };
};

/** Så nært at rammen fyller den ledige plassen, men aldri nærmere enn at eleven ser hvor de er. */
const RAMME_NAERMEST = 1.7;
const synFor = (m: Maal, r?: Ramme): Syn => {
    if (!r) return HELE;
    const { skala } = legg(m, HELE);
    const z = klem(Math.min(m.b / (r.x2 - r.x1), m.h / (r.y2 - r.y1)) / skala, 1, RAMME_NAERMEST);
    if (z < 1.08) return HELE;
    return { z, midt: { x: (r.x1 + r.x2) / 2, y: (r.y1 + r.y2) / 2 }, glir: true };
};

export function Bord({
    venstre,
    hoyre,
    bunn,
    over,
    foran,
    kartRef,
    kameraRef,
    onZoom,
    ramme,
    samlet,
    children,
}: {
    /** Knapper langs kanten på hver side. */
    venstre?: ReactNode;
    hoyre?: ReactNode;
    /** Ligger oppå marka nederst. Kartet zoomer ut, så ingen soldater dekkes. */
    bunn?: ReactNode;
    /** Skilt og plater som svever over alt. */
    over?: ReactNode;
    /** Fyller skjermen mellom landskapet og knappene. */
    foran?: ReactNode;
    kartRef?: Ref<HTMLDivElement>;
    /** Med denne kan eleven gå nærmere og se seg rundt. */
    kameraRef?: RefObject<Kamera | null>;
    onZoom?: (z: number) => void;
    /** Denne delen av kartet fyller skjermen til eleven selv zoomer eller flytter. */
    ramme?: Ramme;
    /** Lyd og fullskjerm samles bak ett tannhjul. */
    samlet?: boolean;
    /** Det som ligger på kartet, plassert i kartets egne mål. */
    children?: ReactNode;
}) {
    const rot = useRef<HTMLDivElement>(null);
    const plass = useRef<HTMLDivElement>(null);
    const [maal, setMaal] = useState<Maal | null>(null);
    /** Det eleven har valgt selv. Tomt betyr at spillet rammer inn. */
    const [valgt, setValgt] = useState<Syn | null>(null);
    const form = useSkjermform();
    const [myk, setMyk] = useState<typeof form | null>(null);
    useEffect(() => {
        const vakt = new ResizeObserver(() => {
            // Målingen kan komme rett etter at eleven har gått ut
            if (!rot.current || !plass.current) return;
            const B = rot.current.clientWidth;
            const H = rot.current.clientHeight;
            const p = plass.current;
            const stil = getComputedStyle(p);
            const luft = (k: 'Left' | 'Right' | 'Top' | 'Bottom') =>
                parseFloat(stil[`padding${k}`]);
            const b = p.clientWidth - luft('Left') - luft('Right');
            const h = p.clientHeight - luft('Top') - luft('Bottom');
            setMaal({ B, H, x: luft('Left'), y: luft('Top'), b, h });
        });
        vakt.observe(rot.current!);
        vakt.observe(plass.current!);
        return () => vakt.disconnect();
    }, [form]);
    // Først når kartet er målt og vist, skal det gli. Ellers vokser det fram fra ingenting.
    // Åpnes folden, skal det på plass med en gang.
    const maalt = !!maal;
    useEffect(() => {
        if (!maalt) return;
        let klar = 0;
        const ramme = requestAnimationFrame(() => {
            klar = window.setTimeout(() => setMyk(form), 300);
        });
        return () => {
            cancelAnimationFrame(ramme);
            clearTimeout(klar);
        };
    }, [maalt, form]);

    const syn = valgt ?? (maal ? synFor(maal, ramme) : HELE);
    const settSyn = (ny: (m: Maal, foer: Syn) => Syn) =>
        setValgt((naa) => {
            if (!maal) return naa;
            const foer = naa ?? synFor(maal, ramme);
            const { z, midt, glir } = ny(maal, foer);
            if (z <= 1.02) return { ...HELE, glir };
            // Regnes tilbake fra der kartet faktisk havnet, så det ikke «henger» i kanten.
            const u = legg(maal, { z, midt });
            return {
                z,
                glir,
                midt: {
                    x: (maal.x + maal.b / 2 - u.x) / u.skala,
                    y: (maal.y + maal.h / 2 - u.y) / u.skala,
                },
            };
        });
    const kamera: Kamera = {
        zoom: (ganger, om) =>
            settSyn((m, foer) => {
                const z = klem(foer.z * ganger, 1, NAERMEST);
                const u = legg(m, foer);
                const skala = (u.skala * z) / foer.z;
                const paa = { x: (om.x - u.x) / u.skala, y: (om.y - u.y) / u.skala };
                return {
                    z,
                    glir: false,
                    midt: {
                        x: paa.x + (m.x + m.b / 2 - om.x) / skala,
                        y: paa.y + (m.y + m.h / 2 - om.y) / skala,
                    },
                };
            }),
        zoomTil: (ganger, midt) =>
            settSyn((_, foer) => ({
                z: klem(foer.z * ganger, 1, NAERMEST),
                midt: midt ?? foer.midt,
                glir: true,
            })),
        flytt: (dx, dy) =>
            settSyn((m, foer) => {
                const { skala } = legg(m, foer);
                return {
                    z: foer.z,
                    glir: false,
                    midt: { x: foer.midt.x - dx / skala, y: foer.midt.y - dy / skala },
                };
            }),
        hele: () => setValgt(HELE),
        hjem: () => setValgt(null),
    };
    useImperativeHandle(kameraRef, () => kamera);
    useEffect(() => onZoom?.(syn.z), [syn.z, onZoom]);

    // Musehjulet må lyttes på utenom React, ellers får vi ikke lov til å stoppe nettleserens egen zoom.
    const kanZoome = !!kameraRef;
    useEffect(() => {
        const el = rot.current!;
        if (!kanZoome) return;
        const hjul = (e: WheelEvent) => {
            if ((e.target as Element).closest('[role="dialog"]')) return;
            e.preventDefault();
            const r = el.getBoundingClientRect();
            const linjer = e.deltaMode === 1 ? 30 : 1;
            // Å knipe på en styreplate kommer som musehjul med ctrl, i mye mindre steg.
            const steg = klem(e.deltaY * linjer, -120, 120) * (e.ctrlKey ? 0.01 : 0.002);
            if (e.deltaX) kameraRef.current?.flytt(-e.deltaX * linjer, 0);
            if (steg)
                kameraRef.current?.zoom(Math.exp(-steg), {
                    x: e.clientX - r.left,
                    y: e.clientY - r.top,
                });
        };
        el.addEventListener('wheel', hjul, { passive: false });
        return () => el.removeEventListener('wheel', hjul);
    }, [kanZoome, kameraRef]);

    const utsnitt = maal ? legg(maal, syn) : { skala: 0, x: 0, y: 0 };
    return (
        <div ref={rot} className="fh" data-testid="feltherren">
            <div
                ref={kartRef}
                className={`absolute ${myk === form && syn.glir ? 'fh-myk' : ''}`}
                style={{
                    left: utsnitt.x,
                    top: utsnitt.y,
                    width: BREDDE * utsnitt.skala,
                    height: HOYDE * utsnitt.skala,
                }}
            >
                {children}
            </div>
            <div className="fh-skyer" />
            <div className="fh-lys-over" />
            {foran}
            <div className="pointer-events-none absolute inset-0 flex flex-col">
                <div ref={plass} className="fh-plass min-h-0 flex-1" />
                {bunn}
            </div>
            <div className="fh-marg left-0">{venstre}</div>
            <div className="fh-marg right-0">
                {samlet ? <Tannhjul /> : <FellesKnapper />}
                {hoyre}
            </div>
            {over}
            <div className="fh-snu">
                <p>Snu telefonen på siden for å spille.</p>
                {kanSnus && (
                    <button
                        type="button"
                        className="fh-knapp"
                        onClick={() => void fullskjerm(true)}
                    >
                        <RotateCw size={24} /> Snu
                    </button>
                )}
            </div>
        </div>
    );
}

export function Stjerner({ antall, stor = false }: { antall: number; stor?: boolean }) {
    return (
        <span
            className="flex justify-center gap-1"
            role="img"
            aria-label={`${antall} av 3 stjerner`}
        >
            {[0, 1, 2].map((i) => (
                <Star
                    key={i}
                    size={stor ? 60 : 17}
                    strokeWidth={stor ? 1.6 : 2.4}
                    className={i < antall ? 'fh-stjerne' : 'opacity-35'}
                    style={{ animationDelay: stor ? `${350 + i * 330}ms` : '0ms' }}
                    fill={i < antall ? '#ffcf4d' : 'none'}
                    color="#1c120a"
                />
            ))}
        </span>
    );
}
