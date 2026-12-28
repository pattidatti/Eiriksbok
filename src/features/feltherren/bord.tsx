// Selve marka: landskapet fyller hele skjermen, og knappene ligger oppå langs kantene.

import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { Maximize, Music, RotateCw, Star, Volume2, VolumeX } from 'lucide-react';
import { fullskjerm, kanSnus } from './fullskjerm';
import { byttMusikk, LYD, lydErPaa, musikkErPaa, settLyd } from './lyd';
import { useSkjermform } from './skjerm';
import { UT } from './stiler/felles';
import { BREDDE, HOYDE, klem } from './terreng';
import './feltherren.css';

export function RundKnapp({
    navn,
    trykket,
    onClick,
    className = '',
    children,
}: {
    navn: string;
    trykket?: boolean;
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
            onClick={onClick}
            className={`fh-rund ${className}`}
        >
            {children}
        </button>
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

interface Utsnitt {
    skala: number;
    x: number;
    y: number;
}

export function Bord({
    venstre,
    hoyre,
    bunn,
    over,
    foran,
    kartRef,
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
    /** Det som ligger på kartet, plassert i kartets egne mål. */
    children?: ReactNode;
}) {
    const rot = useRef<HTMLDivElement>(null);
    const plass = useRef<HTMLDivElement>(null);
    const [utsnitt, setUtsnitt] = useState<Utsnitt>({ skala: 0, x: 0, y: 0 });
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
            // Hele kartet skal synes mellom knappene, og landskapet skal nå ut til alle kanter.
            const skala = Math.max(Math.min(b / BREDDE, h / HOYDE), B / UT.b, H / UT.h);
            setUtsnitt({
                skala,
                x: klem(
                    luft('Left') + (b - BREDDE * skala) / 2,
                    B - (UT.x + UT.b) * skala,
                    -UT.x * skala
                ),
                y: klem(
                    luft('Top') + (h - HOYDE * skala) / 2,
                    H - (UT.y + UT.h) * skala,
                    -UT.y * skala
                ),
            });
        });
        vakt.observe(rot.current!);
        vakt.observe(plass.current!);
        return () => vakt.disconnect();
    }, [form]);
    // Først når kartet er målt og vist, skal det gli. Ellers vokser det fram fra ingenting.
    // Åpnes folden, skal det på plass med en gang.
    const maalt = utsnitt.skala > 0;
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
    return (
        <div ref={rot} className="fh" data-testid="feltherren">
            <div
                ref={kartRef}
                className={`absolute ${myk === form ? 'fh-myk' : ''}`}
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
                <FellesKnapper />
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
