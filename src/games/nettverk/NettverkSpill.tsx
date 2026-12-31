import '@fontsource/im-fell-english/latin-400.css';
import '@fontsource/im-fell-english/latin-400-italic.css';
import './kart.css';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fullskjerm } from '../bryggen/ui/fullskjerm';
import { tegnBybilde } from './hansaTegn';
import { BI, HOVED } from './klasser';
import { Spillflate } from './Spillflate';
import { aarstall } from './verden/kalender';
import { type Lagret, lesVerden, PLASSER, sisteVerden, slettVerden } from './verden/lagring';

// Kjøpmannen fyller hele vinduet, og skjermen når eleven begynner. Her er forsiden og lista over
// verdenene. Selve spillet er i Spillflate.tsx.

type Aapne = (plass: number, hopp: boolean) => void;

export function NettverkSpill({
    onNaadd,
    onAvslutt,
}: {
    /** Eleven har nådd en ambisjon. `trinn` er fra 1 til 3. */
    onNaadd?: (id: string, tittel: string, trinn: number) => void;
    onAvslutt: () => void;
}) {
    const [valg, setValg] = useState<{ plass: number; hopp: boolean } | null>(null);
    const [alle, setAlle] = useState(false);
    const aapne: Aapne = (plass, hopp) => {
        void fullskjerm(true);
        setValg({ plass, hopp });
    };
    const avslutt = () => {
        void fullskjerm(false);
        onAvslutt();
    };

    // Portal til body: ellers ligger toppmenyen på nettstedet oppå spillet
    return createPortal(
        <div className="fixed inset-0 z-[200] select-none overflow-hidden bg-[#b9d5dc] text-[#2a2833]">
            {valg ? (
                <Spillflate {...valg} onNaadd={onNaadd} onMeny={() => setValg(null)} />
            ) : alle ? (
                <Verdensmeny aapne={aapne} tilbake={() => setAlle(false)} />
            ) : (
                <Forside aapne={aapne} visAlle={() => setAlle(true)} avslutt={avslutt} />
            )}
        </div>,
        document.body
    );
}

/** To byer ved vannet, tegnet med de samme strekene som på kartet. */
function Bybilde({ byer }: { byer: string[] }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const c = ref.current?.getContext('2d');
        if (!c) return;
        c.setTransform(2, 0, 0, 2, 0, 0);
        const himmel = c.createLinearGradient(0, 0, 0, 130);
        himmel.addColorStop(0, '#f6e3b0');
        himmel.addColorStop(1, '#e3d79a');
        c.fillStyle = himmel;
        c.fillRect(0, 0, 340, 130);
        c.beginPath();
        c.moveTo(0, 98);
        for (let x = 0; x <= 340; x += 10) c.lineTo(x, 99 + Math.sin(x / 26) * 2.5);
        c.lineTo(340, 130);
        c.lineTo(0, 130);
        c.closePath();
        c.fillStyle = '#5d9296';
        c.fill();
        c.strokeStyle = '#38220f';
        c.lineWidth = 2;
        c.stroke();
        byer.forEach((b, i) => {
            c.save();
            c.translate(98 + i * 146, 80);
            c.scale(1.4, 1.4);
            tegnBybilde(c, b, 2.8);
            c.restore();
        });
    }, [byer]);
    return (
        <canvas
            ref={ref}
            width={680}
            height={260}
            className="block w-full border-b-2 border-[#6b431c]"
            aria-hidden
        />
    );
}

const LENKE =
    'rounded text-base font-bold underline underline-offset-4 max-lg:py-1.5 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';

/** Hvor langt eleven er kommet i en verden. */
function status({ t }: Lagret) {
    const venner = t.folk.venner.length;
    return `${Object.keys(t.byer).length} av 36 byer, ${Math.round(t.mark).toLocaleString('nb-NO')} mark og ${venner === 1 ? '1 venn' : `${venner} venner`}`;
}

/** Forsiden: én knapp rett inn i verdenen. */
function Forside({
    aapne,
    visAlle,
    avslutt,
}: {
    aapne: Aapne;
    visAlle: () => void;
    avslutt: () => void;
}) {
    const [siste] = useState(sisteVerden);
    return (
        <div className="nv-hansa nv-havn h-full overflow-y-auto text-[#38220f]">
            {/* Navnet står på himmelen og knappen på sjøen, så byen synes mellom dem */}
            <div className="flex min-h-full flex-col items-center justify-between gap-6 px-4 pb-[5vh] pt-[4vh] text-center">
                <h1 className="nv-tittel text-8xl leading-none max-sm:text-6xl [@media(max-height:460px)]:!text-5xl">
                    Kjøpmannen
                </h1>
                <div className="nv-papir flex w-full max-w-[600px] flex-col items-center rounded-3xl px-7 py-5 max-sm:px-5 [@media(max-height:460px)]:py-3">
                    <p className="text-xl font-bold leading-snug max-sm:text-lg [@media(max-height:460px)]:text-base">
                        {siste
                            ? `Du har ${status(siste)}.`
                            : 'Begynn med én skog i Lübeck. Finn 36 byer, bygg opp handelen, og velg dine egne mål.'}
                    </p>
                    <button
                        type="button"
                        autoFocus
                        onClick={() => aapne(siste?.plass ?? PLASSER[0], false)}
                        className={`${HOVED} mt-4 !px-10 !text-2xl [@media(max-height:460px)]:mt-2.5 [@media(max-height:460px)]:!py-2`}
                    >
                        {siste ? `Fortsett i ${aarstall(siste.t.tid)}` : 'Begynn'}
                    </button>
                    <div className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-1 [@media(max-height:460px)]:mt-1.5">
                        {siste && (
                            <button type="button" onClick={visAlle} className={LENKE}>
                                Alle verdenene mine
                            </button>
                        )}
                        <button type="button" onClick={avslutt} className={LENKE}>
                            Tilbake til LærMeg.no
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/** De tre plassene for åpne verdener. */
function Verdensmeny({ aapne, tilbake }: { aapne: Aapne; tilbake: () => void }) {
    const [plasser, setPlasser] = useState(() =>
        PLASSER.map((plass) => ({ plass, l: lesVerden(plass) }))
    );
    const [sikker, setSikker] = useState<number | null>(null);
    const kjent = plasser.some((x) => x.l);
    const slett = (plass: number) => {
        if (sikker !== plass) return setSikker(plass);
        slettVerden(plass);
        setSikker(null);
        setPlasser(plasser.map((x) => (x.plass === plass ? { plass, l: undefined } : x)));
    };
    return (
        <div className="nv-hansa nv-havn h-full overflow-y-auto text-[#38220f]">
            <div className="mx-auto flex min-h-full max-w-[1100px] flex-col justify-center gap-5 px-6 py-4 max-lg:gap-3 max-sm:px-3 [@media(max-height:460px)]:gap-1.5 [@media(max-height:460px)]:py-1.5">
                <div className="text-center">
                    <h1 className="nv-tittel text-6xl max-sm:text-5xl">Verdenene mine</h1>
                    <p className="nv-papir mx-auto w-fit rounded-full px-6 py-1 text-xl font-bold max-lg:rounded-2xl max-lg:px-4 max-lg:text-lg max-lg:leading-snug">
                        Du kan ha tre verdener i gang samtidig. Alt lagres av seg selv.
                    </p>
                </div>
                <ol className="grid gap-4 max-lg:gap-2.5 sm:grid-cols-3">
                    {plasser.map(({ plass, l }) => {
                        const byer = l ? Object.keys(l.t.byer) : [];
                        return (
                            <li
                                key={plass}
                                className="nv-papir flex flex-col overflow-hidden rounded-2xl"
                            >
                                <div
                                    className={`max-sm:hidden [@media(max-height:460px)]:[&>canvas]:h-20 [@media(max-height:460px)]:[&>canvas]:object-cover ${l ? '' : 'opacity-60 sepia'}`}
                                >
                                    <Bybilde
                                        byer={
                                            l
                                                ? ['lubeck', byer[byer.length - 1]]
                                                : [
                                                      ['riga', 'bergen'],
                                                      ['oslo', 'london'],
                                                      ['koln', 'visby'],
                                                  ][plass - 1]
                                        }
                                    />
                                </div>
                                <div className="flex flex-1 flex-col px-5 pb-4 pt-2">
                                    <div className="nv-tittel text-3xl leading-tight">
                                        {l ? `Året ${aarstall(l.t.tid)}` : 'Ny verden'}
                                    </div>
                                    <p className="text-base font-bold leading-snug">
                                        {l
                                            ? status(l)
                                            : 'Alle begynner i Lübeck. Resten vet ingen ennå.'}
                                    </p>
                                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3">
                                        <button
                                            type="button"
                                            onClick={() => aapne(plass, false)}
                                            className={`${l ? HOVED : `${BI} !bg-[#fffdf6]`} !px-5 !py-2`}
                                        >
                                            {l ? 'Fortsett' : 'Begynn'}
                                        </button>
                                        {l ? (
                                            <button
                                                type="button"
                                                onClick={() => slett(plass)}
                                                className={`${LENKE} ${sikker === plass ? 'text-[#a01414]' : ''}`}
                                            >
                                                {sikker === plass ? 'Slett for godt?' : 'Slett'}
                                            </button>
                                        ) : (
                                            kjent && (
                                                <button
                                                    type="button"
                                                    onClick={() => aapne(plass, true)}
                                                    className={LENKE}
                                                >
                                                    Hopp over starten
                                                </button>
                                            )
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ol>
                <button
                    type="button"
                    onClick={tilbake}
                    className="nv-papir mx-auto rounded-full px-6 py-1.5 text-base font-bold underline underline-offset-4 max-lg:py-2.5 focus-visible:outline-4 focus-visible:outline-[#2a2833]"
                >
                    Tilbake
                </button>
            </div>
        </div>
    );
}
