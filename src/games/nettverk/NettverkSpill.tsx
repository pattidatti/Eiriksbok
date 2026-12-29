import '@fontsource/im-fell-english/latin-400.css';
import '@fontsource/im-fell-english/latin-400-italic.css';
import './kart.css';
import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import {
    Coins,
    House,
    Package,
    Route,
    Ship,
    Wind,
    type LucideIcon,
    Minus,
    Plus,
    Scan,
} from 'lucide-react';
import { fullskjerm } from '../bryggen/ui/fullskjerm';
import { HansaScene, PANEL_B, type HansaHud } from './hansaScene';
import { ROVERE, SUND, TALL, UAAR, type Kjop } from './hansa';
import { PestScene, type PestHud } from './pestScene';
import { stjerner } from './pest';
import { X } from 'lucide-react';
import { SildKapittel, Stjerner } from './SildKapittel';
import { DELER, type DelId, DELNR } from './sildDeler';
import { lesReise, settReise, slettReise } from './sildLagring';
import { TALL as SILDTALL, type Tilstand } from './sild';
import { VERDENSAAR } from './verden/data';
import { type Lagret, lesVerden, PLASSER, slettVerden } from './verden/lagring';
import { tegnBybilde } from './hansaTegn';
import { Knapper, Kort } from './Deler';
import { BI, HOVED, RUND } from './klasser';

// Hele spillet fyller vinduet (og skjermen etter «Spill»). Reglene står i hansa.ts og pest.ts,
// tegningen i *Scene.ts. Her er bare menyen, knappene og sluttkortene.

type Kapittel = 'reisen' | 'verden' | 'hansa' | 'pest';
interface Verdensvalg {
    plass: number;
    hopp: boolean;
}
export type Start = Kapittel | DelId;

/** Kapitlene i reisen, slik de står i menyen. */
const REISEN: { byer: string[]; tekst: string }[] = [
    {
        byer: ['luneburg', 'lubeck'],
        tekst: 'Få saltet fram til Skanør før silda kommer til høsten.',
    },
    { byer: ['danzig', 'stockholm'], tekst: 'Bytt korn mot jern. Fyll lagrene før havet fryser.' },
    { byer: ['bergen', 'london'], tekst: 'Handle rundt Nordsjøen, og bygg dine egne kontorer.' },
    { byer: ['stralsund', 'visby'], tekst: 'Få byene til å stå sammen, og bygg en felles flåte.' },
    { byer: ['novgorod', 'visby'], tekst: 'Hent pels og voks i øst, og jag sjørøverne bort.' },
];
/** En reise der de tidligere kapitlene er spilt ferdig, for den som vil rett til et senere. */
const STARTPUNKT: (() => Promise<{ default: unknown }>)[] = [
    () => import('./start/oster.json'),
    () => import('./start/nord.json'),
    () => import('./start/konge.json'),
    () => import('./start/pels.json'),
];
async function hoppTil(kap: number) {
    if (!kap) return slettReise();
    settReise((await STARTPUNKT[kap - 1]()).default as Tilstand);
}

const nokkel = (k: Kapittel) => `nettverk-rekord2-${k}`;
function lesRekord(k: Kapittel): number {
    try {
        return Number(localStorage.getItem(nokkel(k))) || 0;
    } catch {
        return 0;
    }
}
/** Lagrer hvis det er best til nå, og gir tilbake den gamle rekorden. */
function lagreRekord(k: Kapittel, v: number): number {
    const for_ = lesRekord(k);
    try {
        if (v > for_) localStorage.setItem(nokkel(k), String(v));
    } catch {
        // Uten lagring virker spillet likevel
    }
    return for_;
}

// Hendelsene kommer i ny rekkefølge neste gang, men først når eleven har møtt dem
const PLANNOKKEL = 'nettverk-plan-hansa';
function lesPlan(): number {
    try {
        return Number(localStorage.getItem(PLANNOKKEL)) || 0;
    } catch {
        return 0;
    }
}
function lagrePlan(n: number) {
    try {
        localStorage.setItem(PLANNOKKEL, String(n));
    } catch {
        // Uten lagring kommer hendelsene i samme rekkefølge
    }
}

const nyttFro = () => Math.floor(Math.random() * 1e9);

export function NettverkSpill({
    start,
    onKapittel,
    onAvslutt,
}: {
    start?: Start;
    /** Eleven har løst et helt kapittel. */
    onKapittel?: (id: string, tittel: string, stjerner: number) => void;
    onAvslutt: () => void;
}) {
    const [kapittel, setKapittel] = useState<Kapittel | null>(() =>
        start === 'hansa' || start === 'pest' || start === 'reisen' ? start : null
    );
    const [verden, setVerden] = useState<Verdensvalg>();
    const [side, setSide] = useState<'forside' | 'reisen' | 'verden'>(
        start === 'verden' ? 'verden' : 'forside'
    );
    const [runde, setRunde] = useState(0);
    // En artikkel kan åpne reisen i et bestemt kapittel, hvis eleven ikke er kommet så langt selv
    const [henter, setHenter] = useState(!!start && start in DELNR);
    useEffect(() => {
        if (!henter) return;
        const kap = DELNR[start as keyof typeof DELNR];
        const klar = (lesReise()?.kap ?? -1) >= kap ? Promise.resolve() : hoppTil(kap);
        void klar.then(() => {
            setHenter(false);
            setKapittel('reisen');
        });
    }, [henter, start]);
    const velg = (k: Kapittel, v?: Verdensvalg) => {
        setVerden(v);
        setKapittel(k);
    };
    const igjen = () => setRunde((r) => r + 1);
    const avslutt = () => {
        void fullskjerm(false);
        onAvslutt();
    };

    // Portal til body: ellers ligger toppmenyen på nettstedet oppå spillet
    return createPortal(
        <div className="fixed inset-0 z-[200] select-none overflow-hidden bg-[#b9d5dc] text-[#2a2833]">
            {kapittel === 'reisen' && (
                <SildKapittel onFerdig={onKapittel} onMeny={() => setKapittel(null)} />
            )}
            {kapittel === 'verden' && verden && (
                <SildKapittel
                    verden={verden}
                    onFerdig={onKapittel}
                    onMeny={() => setKapittel(null)}
                />
            )}
            {kapittel === 'hansa' && (
                <HansaKapittel key={runde} onIgjen={igjen} onMeny={() => setKapittel(null)} />
            )}
            {kapittel === 'pest' && (
                <PestKapittel key={runde} onIgjen={igjen} onMeny={() => setKapittel(null)} />
            )}
            {!kapittel && !henter && side === 'forside' && (
                <Meny velg={velg} vis={setSide} avslutt={avslutt} />
            )}
            {!kapittel && !henter && side === 'reisen' && (
                <Reisemeny velg={velg} tilbake={() => setSide('forside')} />
            )}
            {!kapittel && !henter && side === 'verden' && (
                <Verdensmeny velg={velg} tilbake={() => setSide('forside')} />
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

const KNAPP_LENKE =
    'rounded underline underline-offset-4 max-lg:py-1.5 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';

function Tilbake({ tilbake }: { tilbake: () => void }) {
    return (
        <button
            type="button"
            onClick={tilbake}
            className={`nv-papir mx-auto rounded-full px-6 py-1.5 text-base font-bold underline underline-offset-4 max-lg:order-3 max-lg:py-2.5 focus-visible:outline-4 focus-visible:outline-[#2a2833]`}
        >
            Tilbake
        </button>
    );
}

/** Forsiden: den åpne verdenen og reisen ved siden av hverandre. */
function Meny({
    velg,
    vis,
    avslutt,
}: {
    velg: (k: Kapittel, verden?: Verdensvalg) => void;
    vis: (side: 'reisen' | 'verden') => void;
    avslutt: () => void;
}) {
    const reise = lesReise();
    // Det eleven spilte sist, kommer først
    const [siste] = useState(
        () =>
            PLASSER.map((plass) => ({ plass, l: lesVerden(plass) }))
                .filter((x) => x.l)
                .sort((a, b) => b.l!.sist - a.l!.sist)[0]
    );
    const aapne = (k: Kapittel, verden?: Verdensvalg) => {
        void fullskjerm(true);
        velg(k, verden);
    };
    const kort =
        'nv-papir flex flex-col overflow-hidden rounded-3xl max-sm:flex-row max-sm:items-stretch';
    const tekst = 'flex flex-1 flex-col px-6 pb-5 pt-3 max-lg:px-4 max-lg:pb-3 max-lg:pt-2';
    const bilde =
        'max-sm:w-20 max-sm:shrink-0 max-sm:[&>canvas]:h-full max-sm:[&>canvas]:border-b-0 max-sm:[&>canvas]:object-cover max-sm:[&>canvas]:object-[17%] sm:[@media(max-height:460px)]:[&>canvas]:h-20 sm:[@media(max-height:460px)]:[&>canvas]:object-cover';
    return (
        <div className="nv-hansa nv-havn h-full overflow-y-auto text-[#38220f]">
            <div className="mx-auto flex min-h-full max-w-[1000px] flex-col justify-center gap-5 px-6 py-4 max-lg:gap-3 max-sm:px-3 [@media(max-height:460px)]:gap-1.5 [@media(max-height:460px)]:py-1.5">
                <div className="text-center">
                    <h1 className="nv-tittel text-7xl max-lg:text-5xl [@media(max-height:460px)]:!text-3xl">
                        Kjøpmannen
                    </h1>
                    <p className="nv-papir mx-auto w-fit rounded-full px-6 py-1 text-xl font-bold max-lg:rounded-2xl max-lg:px-4 max-lg:text-lg max-lg:leading-snug">
                        Begynn med én skog i Lübeck, og bygg deg ut over hele havet.
                    </p>
                </div>
                <div className="grid gap-5 max-lg:gap-3 sm:grid-cols-2">
                    <div className={`${kort} outline-4 outline-[#1d7a45]`}>
                        <div className={bilde}>
                            <Bybilde byer={['kobenhavn', 'novgorod']} />
                        </div>
                        <div className={tekst}>
                            <h2 className="nv-tittel text-4xl leading-tight max-lg:text-3xl">
                                Åpen verden
                            </h2>
                            <p className="mt-1 text-lg font-bold leading-snug max-lg:text-base">
                                Finn 36 byer, velg dine egne mål, og se hva årene bringer. Ingen
                                verden er lik en annen.
                            </p>
                            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3">
                                <button
                                    type="button"
                                    autoFocus
                                    onClick={() =>
                                        siste
                                            ? aapne('verden', { plass: siste.plass, hopp: false })
                                            : vis('verden')
                                    }
                                    className={`${HOVED} max-lg:!px-5 max-lg:!py-2`}
                                >
                                    {siste ? `Fortsett i ${aaret(siste.l!)}` : 'Begynn'}
                                </button>
                                {siste && (
                                    <button
                                        type="button"
                                        onClick={() => vis('verden')}
                                        className={`${KNAPP_LENKE} text-base font-bold`}
                                    >
                                        Alle verdenene mine
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className={kort}>
                        <div className={bilde}>
                            <Bybilde byer={['luneburg', 'lubeck']} />
                        </div>
                        <div className={tekst}>
                            <h2 className="nv-tittel text-4xl leading-tight max-lg:text-3xl">
                                Reisen
                            </h2>
                            <p className="mt-1 text-lg font-bold leading-snug max-lg:text-base">
                                Fem kapitler om hansaen, med oppdrag på veien: silda, kongen og
                                sjørøverne i øst.
                            </p>
                            <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3">
                                <button
                                    type="button"
                                    onClick={() => (reise ? aapne('reisen') : vis('reisen'))}
                                    className={`${BI} max-lg:!px-5 max-lg:!py-2`}
                                >
                                    {reise
                                        ? `Fortsett på kapittel ${reise.kap + 1}`
                                        : 'Se kapitlene'}
                                </button>
                                {reise && (
                                    <button
                                        type="button"
                                        onClick={() => vis('reisen')}
                                        className={`${KNAPP_LENKE} text-base font-bold`}
                                    >
                                        Alle kapitlene
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                <div className="nv-papir mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-1 rounded-full px-6 py-1.5 text-base font-bold max-lg:rounded-2xl">
                    <button type="button" onClick={() => aapne('hansa')} className={KNAPP_LENKE}>
                        Hansaen på tid (rask utgave)
                    </button>
                    <Rekord kapittel="hansa" />
                    <button type="button" onClick={avslutt} className={KNAPP_LENKE}>
                        Tilbake til Eiriksbok
                    </button>
                </div>
            </div>
        </div>
    );
}

const aaret = (l: Lagret) => VERDENSAAR + Math.floor(l.t.tid / SILDTALL.aar);

/** De tre plassene for åpne verdener. */
function Verdensmeny({
    velg,
    tilbake,
}: {
    velg: (k: Kapittel, verden: Verdensvalg) => void;
    tilbake: () => void;
}) {
    const [plasser, setPlasser] = useState(() =>
        PLASSER.map((plass) => ({ plass, l: lesVerden(plass) }))
    );
    const [sikker, setSikker] = useState<number | null>(null);
    const kjent = plasser.some((x) => x.l);
    const aapne = (plass: number, hopp: boolean) => {
        void fullskjerm(true);
        velg('verden', { plass, hopp });
    };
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
                    <h1 className="nv-tittel text-6xl max-sm:text-5xl">Åpen verden</h1>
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
                                        {l ? `Året ${aaret(l)}` : 'Ny verden'}
                                    </div>
                                    <p className="text-base font-bold leading-snug">
                                        {l
                                            ? `${byer.length} av 36 byer, ${l.t.mark} mark og ${l.t.folk.venner.length === 1 ? '1 venn' : `${l.t.folk.venner.length} venner`}`
                                            : 'Alle begynner i Lübeck. Resten vet ingen ennå.'}
                                    </p>
                                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3">
                                        <button
                                            type="button"
                                            onClick={() => aapne(plass, false)}
                                            className={`${l ? HOVED : BI} !px-5 !py-2`}
                                        >
                                            {l ? 'Fortsett' : 'Begynn'}
                                        </button>
                                        {l ? (
                                            <button
                                                type="button"
                                                onClick={() => slett(plass)}
                                                className={`${KNAPP_LENKE} text-base font-bold ${sikker === plass ? 'text-[#a01414]' : ''}`}
                                            >
                                                {sikker === plass ? 'Slett for godt?' : 'Slett'}
                                            </button>
                                        ) : (
                                            (kjent || lesReise()) && (
                                                <button
                                                    type="button"
                                                    onClick={() => aapne(plass, true)}
                                                    className={`${KNAPP_LENKE} text-base font-bold`}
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
                <Tilbake tilbake={tilbake} />
            </div>
        </div>
    );
}

/** Kapitlene på reisen, og veien rett til et senere. */
function Reisemeny({ velg, tilbake }: { velg: (k: Kapittel) => void; tilbake: () => void }) {
    const [reise, setReise] = useState(lesReise);
    /** Det eleven må bekrefte, fordi reisen som er lagret, blir borte. */
    const [sikker, setSikker] = useState<number | null>(null);
    const aapne = (k: Kapittel) => {
        void fullskjerm(true);
        velg(k);
    };
    const hopp = async (kap: number) => {
        if (reise && sikker !== kap) return setSikker(kap);
        await hoppTil(kap);
        setReise(lesReise());
        aapne('reisen');
    };
    const her = reise?.kap ?? 0;
    const antall = DELER[her].oppdrag.length;
    const nr = reise ? Math.min(antall, reise.oppdrag) : 0;
    return (
        <div className="nv-hansa nv-havn h-full overflow-y-auto text-[#38220f]">
            <div className="mx-auto flex min-h-full max-w-[1240px] flex-col gap-4 px-6 pb-4 pt-4 max-sm:px-3">
                <div className="text-center">
                    <h1 className="nv-tittel text-6xl max-sm:text-5xl">Reisen</h1>
                    <p className="text-xl font-bold max-lg:text-lg max-lg:leading-snug">
                        Bygg opp hansaen fra én skog i Lübeck. Byene dine blir med hele veien.
                    </p>
                </div>
                <ol className="mt-auto grid w-full gap-4 max-lg:order-2 max-lg:mt-0 max-lg:gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                    {DELER.map((d, i) => {
                        const naa = i === her;
                        return (
                            <li
                                key={d.id}
                                aria-current={naa ? 'step' : undefined}
                                className={`nv-papir relative flex overflow-hidden rounded-2xl lg:flex-col ${naa ? 'outline-4 outline-[#1d7a45]' : ''}`}
                            >
                                <div
                                    className={`max-lg:w-28 max-lg:shrink-0 max-lg:[&>canvas]:h-full max-lg:[&>canvas]:border-b-0 max-lg:[&>canvas]:object-cover max-lg:[&>canvas]:object-[17%] ${i > her ? 'opacity-60 sepia' : ''}`}
                                >
                                    <Bybilde byer={REISEN[i].byer} />
                                </div>
                                <div className="flex flex-1 flex-col px-4 pb-3 pt-2">
                                    <div className="flex items-baseline justify-between text-base font-bold">
                                        Kapittel {d.nr}
                                        <span className="text-xl leading-none">
                                            <Stjerner antall={reise?.stjerner[i] ?? 0} />
                                        </span>
                                    </div>
                                    <div className="nv-tittel text-[26px] leading-tight">
                                        {d.tittel}
                                    </div>
                                    <p className="mt-1 text-base leading-snug">{REISEN[i].tekst}</p>
                                    <div className="mt-auto pt-2 text-base font-bold">
                                        {i < her && 'Ferdig'}
                                        {naa && reise && (
                                            <span className="text-[#17653a]">
                                                {nr < antall
                                                    ? `Du er på oppdrag ${nr + 1} av ${antall}`
                                                    : 'Alle oppdrag er løst'}
                                            </span>
                                        )}
                                        {i > her && (
                                            <button
                                                type="button"
                                                onClick={() => void hopp(i)}
                                                className="text-left underline underline-offset-4 max-lg:py-1.5 focus-visible:outline-4 focus-visible:outline-[#2a2833]"
                                            >
                                                {sikker === i
                                                    ? 'Reisen din blir byttet ut. Hopp likevel?'
                                                    : 'Hopp rett hit'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ol>
                <div className="flex flex-wrap items-center justify-center gap-3 max-lg:order-1">
                    <button
                        type="button"
                        autoFocus
                        onClick={() => aapne('reisen')}
                        className={`${HOVED} !px-12 !py-4 !text-2xl`}
                    >
                        {reise ? 'Fortsett reisen' : 'Begynn reisen'}
                    </button>
                    {reise && (
                        <button type="button" onClick={() => void hopp(0)} className={BI}>
                            {sikker === 0
                                ? 'Alt du har bygd, blir borte. Sikker?'
                                : 'Begynn på nytt'}
                        </button>
                    )}
                </div>
                <Tilbake tilbake={tilbake} />
            </div>
        </div>
    );
}

function Rekord({ kapittel }: { kapittel: Kapittel }) {
    const r = lesRekord(kapittel);
    if (!r) return null;
    return (
        <span className="text-base opacity-80">
            {kapittel !== 'pest' ? `Rekord: ${r} mark` : `Rekord: ${r} % overlevde`}
        </span>
    );
}

// --- Felles deler ---------------------------------------------------------------

function Melding({ tekst, oppe = false }: { tekst: string; oppe?: boolean }) {
    return (
        <div
            className={`pointer-events-none absolute inset-x-0 flex justify-center px-4 ${oppe ? 'top-3' : 'bottom-[76px]'}`}
            aria-live="polite"
        >
            {tekst && (
                <p className="nv-beskjed max-w-xl rounded-2xl bg-[#2a2833] px-5 py-2.5 text-center text-lg font-bold text-[#fffdf6]">
                    {tekst}
                </p>
            )}
        </div>
    );
}

// --- Hansaen ----------------------------------------------------------------------

const VARER: Record<Kjop, { tittel: string; tekst: string; ikon: LucideIcon }> = {
    skip: { tittel: 'Skip', tekst: 'Et skip til', ikon: Ship },
    rute: { tittel: 'Ny rute', tekst: 'Med ett skip', ikon: Route },
    last: { tittel: 'Større skip', tekst: 'Alle tar 2 varer mer', ikon: Package },
    seil: { tittel: 'Bedre seil', tekst: 'Alle skip går fortere', ikon: Wind },
    kontor: { tittel: 'Kontor', tekst: 'Mer lager, tåler mer', ikon: House },
};

function Butikk(p: { hud: HansaHud; kjop: (k: Kjop) => void }) {
    return (
        <div
            className="absolute right-3 top-[68px] flex w-[196px] flex-col gap-1.5"
            aria-label="Butikk"
        >
            {p.hud.butikk.map(({ id, pris, antall }) => {
                const v = VARER[id];
                const rad = pris !== null && p.hud.mark >= pris;
                const valgt = id === 'kontor' && p.hud.velgerKontor;
                return (
                    <button
                        key={id}
                        type="button"
                        disabled={!rad && !valgt}
                        aria-pressed={id === 'kontor' ? valgt : undefined}
                        onClick={() => p.kjop(id)}
                        className={`relative flex items-center gap-2.5 overflow-hidden rounded-xl px-3 py-2 text-left focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833] ${
                            valgt
                                ? 'nv-valgt bg-[#ffc928]'
                                : rad
                                  ? 'nv-papir bg-[#fffdf6] transition-transform hover:-translate-x-1 active:scale-95'
                                  : 'nv-dyr bg-[#e6dfcc]'
                        }`}
                    >
                        {!rad && pris !== null && (
                            <span
                                className="nv-spart absolute inset-y-0 left-0 bg-[#fffdf6]/70"
                                style={{ width: `${(p.hud.mark / pris) * 100}%` }}
                                aria-hidden
                            />
                        )}
                        <v.ikon size={22} className="relative shrink-0" aria-hidden />
                        <span className="relative min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-1 text-base font-extrabold leading-tight">
                                <span>{v.tittel}</span>
                                <span className="tabular-nums">{pris ?? 'Maks'}</span>
                            </span>
                            <span className="block text-[13px] leading-tight">
                                {valgt ? 'Velg en by' : v.tekst}
                                {antall > 0 && id !== 'skip' && id !== 'rute' && ` (${antall})`}
                            </span>
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

/** Rutene eleven trykket på i kartet: hvor de går, hva som venter, og pluss og minus. */
function RutePanel(p: { hud: HansaHud; scene: () => HansaScene | null }) {
    const { panel } = p.hud;
    if (!panel) return null;
    const ruter = panel.ruter.flatMap((id) => p.hud.ruter.filter((r) => r.id === id));
    const en = ruter.length === 1 ? ruter[0] : null;
    const by = panel.by && ruter[0]?.stopp.find((s) => s.id === panel.by)?.navn;
    return (
        <div
            className="nv-papir absolute z-10 rounded-2xl p-2"
            style={{ left: panel.x, top: panel.y, width: PANEL_B }}
            aria-label="Ruter"
        >
            {by && (
                <div className="flex h-8 items-center justify-between px-2">
                    <span className="text-base font-extrabold">Ruter til {by}</span>
                    <button
                        type="button"
                        onClick={() => p.scene()?.nyRuteFra(panel.by!)}
                        className="h-7 rounded-full bg-[#2a2833] px-3 text-[13px] font-bold text-[#fffdf6]"
                    >
                        Ny rute
                    </button>
                </div>
            )}
            {ruter.map((r) => (
                <div
                    key={r.id}
                    className="flex h-[54px] items-center gap-2 rounded-xl px-1.5 hover:bg-[#e6dfcc]"
                    onPointerEnter={() => p.scene()?.fremhev(r.id)}
                    onPointerLeave={() => p.scene()?.fremhev(null)}
                >
                    <span
                        className="h-10 w-2 shrink-0 rounded-full"
                        style={{ background: r.farge }}
                    />
                    <button
                        type="button"
                        disabled={!!en}
                        title="Endre ruta"
                        onClick={() => p.scene()?.visRute(r.id)}
                        className="min-w-0 flex-1 text-left leading-tight"
                    >
                        <span className="block truncate text-[15px] font-extrabold">
                            {r.stopp[0].navn} - {r.stopp[r.stopp.length - 1].navn}
                        </span>
                        <span className="block text-[13px]">
                            {r.venter === 1 ? '1 vare venter' : `${r.venter} varer venter`}
                        </span>
                    </button>
                    <span className="flex shrink-0 items-center gap-1 pr-1.5 text-base font-extrabold tabular-nums">
                        {r.skip} <Ship size={18} aria-label="skip" />
                    </span>
                </div>
            ))}
            {en && (
                <div className="flex flex-wrap gap-1.5 px-1.5 py-1.5">
                    {en.stopp.length > 2 &&
                        en.stopp.map((s) => (
                            <button
                                key={s.id}
                                type="button"
                                aria-label={`Ta ${s.navn} ut av ruta`}
                                onClick={() => p.scene()?.fjernStopp(en.id, s.id)}
                                className="flex h-8 items-center gap-1 rounded-full bg-[#e6dfcc] px-2.5 text-[13px] font-bold hover:bg-[#dccfae]"
                            >
                                {s.navn} <X size={13} aria-hidden />
                            </button>
                        ))}
                    <button
                        type="button"
                        onClick={() => p.scene()?.spill.fjernRute(en.id)}
                        className="h-8 rounded-full px-2.5 text-[13px] font-bold text-[#b41e1e] hover:bg-[#e6dfcc]"
                    >
                        Slett ruta
                    </button>
                </div>
            )}
            <p className="px-2 pt-1 text-[13px] leading-tight">
                Skipene seiler selv dit det er varer.
            </p>
        </div>
    );
}

/** Kortet øverst mens en hendelse varer. Når musa står på det, vises rutene som er rammet. */
function HendelseKort(p: {
    farge: string;
    tittel: string;
    tekst: string;
    del: number;
    knapp: { tekst: string; av?: boolean; trykk: () => void } | null;
    scene: () => HansaScene | null;
}) {
    const { scene, knapp } = p;
    useEffect(() => () => scene()?.fremhevRammet(false), [scene]);
    return (
        <div
            className={`absolute left-1/2 top-3 z-[5] w-[500px] max-w-[calc(100%-620px)] -translate-x-1/2 nv-kort overflow-hidden rounded-2xl text-[#fffdf6] ${p.farge}`}
            role="status"
            onPointerEnter={() => scene()?.fremhevRammet(true)}
            onPointerLeave={() => scene()?.fremhevRammet(false)}
        >
            <div className="flex items-center gap-3 px-4 pb-2 pt-1.5">
                <div className="min-w-0 flex-1 leading-tight">
                    <p className="text-base font-extrabold">{p.tittel}</p>
                    <p className="text-[13px]">{p.tekst}</p>
                </div>
                {knapp && (
                    <button
                        type="button"
                        onClick={knapp.trykk}
                        aria-disabled={knapp.av}
                        className={`h-10 shrink-0 rounded-full bg-[#fffdf6] px-4 text-base font-bold text-[#2a2833] active:scale-95 ${knapp.av ? 'opacity-60' : ''}`}
                    >
                        {knapp.tekst}
                    </button>
                )}
            </div>
            <div className="h-1 bg-[#fffdf6]" style={{ width: `${p.del * 100}%` }} />
        </div>
    );
}

/** Kongen truer med å stenge Øresund, eller har gjort det. Valget står her så lenge det varer. */
function SundKort(p: { sund: NonNullable<HansaHud['sund']>; scene: () => HansaScene | null }) {
    const { stengt, betaler, harRad, nr, igjen, del } = p.sund;
    if (!stengt)
        return (
            <HendelseKort
                farge="bg-[#2a2833]"
                tittel={`Kongen stenger Øresund${nr > 1 ? ' igjen' : ''} om ${igjen} s`}
                tekst="Bygg en rute til Hamburg. Kjerrer tar varene til Lübeck."
                del={del}
                knapp={null}
                scene={p.scene}
            />
        );
    return (
        <HendelseKort
            farge={betaler ? 'bg-[#1d6b3e]' : 'bg-[#8f1d1d]'}
            tittel={
                betaler ? `Du betaler toll i ${igjen} s til` : `Øresund er stengt i ${igjen} s til`
            }
            tekst={
                !betaler
                    ? `Seil til Hamburg, eller betal ${SUND.toll} mark per skip.`
                    : harRad
                      ? `Kongen tar ${SUND.toll} mark for hvert skip.`
                      : 'Du mangler penger, så skipene må snu.'
            }
            del={del}
            knapp={{
                tekst: betaler ? 'Ikke betal' : 'Betal toll',
                trykk: () => p.scene()?.betalToll(!betaler),
            }}
            scene={p.scene}
        />
    );
}

function UaarKort(p: { uaar: NonNullable<HansaHud['uaar']>; scene: () => HansaScene | null }) {
    const { her, igjen, del, lager, pris, harRad } = p.uaar;
    return (
        <HendelseKort
            farge={her ? 'bg-[#7a4310]' : 'bg-[#2a2833]'}
            tittel={her ? `Uår i Danzig i ${igjen} s til` : `Regnet ødelegger kornet om ${igjen} s`}
            tekst={
                her
                    ? lager
                        ? `Korn er dyrt nå. Byene dine har ${lager} på lager.`
                        : 'Korn er dyrt nå, og lagrene er tomme.'
                    : lager
                      ? `Byene dine har ${lager} korn på lager.${pris ? ' Trenger du mer?' : ' Du får ikke kjøpt mer.'}`
                      : 'Kjøp korn på lager i Lübeck mens det er billig.'
            }
            del={del}
            knapp={
                pris === null
                    ? null
                    : {
                          tekst: `${UAAR.sekk} korn: ${pris}`,
                          av: !harRad,
                          trykk: () => p.scene()?.kjopKorn(),
                      }
            }
            scene={p.scene}
        />
    );
}

function RoverKort(p: { rover: NonNullable<HansaHud['rover']>; scene: () => HansaScene | null }) {
    const { sted, del, vakt, harRad } = p.rover;
    return (
        <HendelseKort
            farge={vakt === 'underveis' ? 'bg-[#1d6b3e]' : 'bg-[#8f1d1d]'}
            tittel={`Sjørøvere ${sted}!`}
            tekst={
                vakt === 'underveis'
                    ? 'Vaktskipet er på vei. Du får tilbake det de har tatt.'
                    : vakt === 'klar'
                      ? 'De tar lasten fra skipene dine. Trykk på dem for å jage dem.'
                      : 'De tar lasten din og blir til noen jager dem.'
            }
            del={del}
            knapp={
                vakt === 'underveis'
                    ? null
                    : {
                          tekst: vakt === 'klar' ? 'Jag dem' : `Vaktskip: ${ROVERE.pris}`,
                          av: vakt === 'ingen' && !harRad,
                          trykk: () => p.scene()?.jag(),
                      }
            }
            scene={p.scene}
        />
    );
}

function HansaKapittel({ onIgjen, onMeny }: { onIgjen: () => void; onMeny: () => void }) {
    const lerret = useRef<HTMLCanvasElement>(null);
    const scene = useRef<HansaScene | null>(null);
    const [hud, setHud] = useState<HansaHud | null>(null);
    const [gammel, setGammel] = useState<number | null>(null);
    const [hent] = useState(() => () => scene.current);

    useEffect(() => {
        if (!lerret.current) return;
        let lagret = false;
        const plan = lesPlan();
        const s = new HansaScene(lerret.current, nyttFro(), plan, (h) => {
            if (h.aar >= 5) lagrePlan(plan + 1);
            setHud(h);
            if (h.fase !== 'spiller' && !lagret) {
                lagret = true;
                setGammel(lagreRekord('hansa', h.tjent));
            }
        });
        scene.current = s;
        if (import.meta.env.DEV) (window as unknown as { __nettverk?: HansaScene }).__nettverk = s;
        s.start();
        return () => s.dispose();
    }, []);

    useEffect(() => {
        const tast = (e: KeyboardEvent) => {
            const s = scene.current;
            if (!s || e.ctrlKey || e.metaKey) return;
            if (e.code === 'Escape') s.avbryt();
            else if (e.key === '+') s.zoomMed(1.4);
            else if (e.key === '-') s.zoomMed(1 / 1.4);
            else if (e.key === '0') s.visAlt();
        };
        window.addEventListener('keydown', tast);
        return () => window.removeEventListener('keydown', tast);
    }, []);

    const g = () => scene.current?.spill;
    return (
        <div className="nv-hansa absolute inset-0">
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label="Kart over Nord-Europa. Dra mellom byene for å lage ruter."
            />
            {hud && (
                <>
                    <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-4 nv-papir rounded-2xl px-4 py-2">
                        <div>
                            <div
                                key={hud.aar}
                                className="nv-aar text-xl font-extrabold leading-tight tabular-nums"
                            >
                                {TALL.startaar + hud.aar}
                            </div>
                            <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-[#e6dfcc]">
                                <div
                                    className="h-full bg-[#2a2833]"
                                    style={{ width: `${hud.aarDel * 100}%` }}
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-2xl font-extrabold tabular-nums">
                            <Coins
                                key={hud.tjent}
                                size={24}
                                className="nv-penger text-[#d18a0e]"
                                aria-hidden
                            />
                            {hud.mark} mark
                        </div>
                    </div>
                    <Knapper scene={hent} onMeny={onMeny} />
                    {hud.fase === 'spiller' && <RutePanel hud={hud} scene={hent} />}
                    {hud.rover && hud.fase === 'spiller' && (
                        <RoverKort rover={hud.rover} scene={hent} />
                    )}
                    {hud.uaar && !hud.rover && hud.fase === 'spiller' && (
                        <UaarKort uaar={hud.uaar} scene={hent} />
                    )}
                    {hud.sund && !hud.rover && hud.fase === 'spiller' && (
                        <SundKort sund={hud.sund} scene={hent} />
                    )}
                    <div className="absolute bottom-4 left-4 flex flex-col gap-1.5">
                        <button
                            type="button"
                            className={`${RUND} disabled:opacity-55`}
                            disabled={hud.zoom >= 3}
                            onClick={() => scene.current?.zoomMed(1.4)}
                            aria-label="Zoom inn"
                            title="Zoom inn (+)"
                        >
                            <Plus size={22} />
                        </button>
                        <button
                            type="button"
                            className={`${RUND} disabled:opacity-55`}
                            disabled={hud.zoom <= 1}
                            onClick={() => scene.current?.zoomMed(1 / 1.4)}
                            aria-label="Zoom ut"
                            title="Zoom ut (-)"
                        >
                            <Minus size={22} />
                        </button>
                        {hud.zoom > 1 && (
                            <button
                                type="button"
                                className={RUND}
                                onClick={() => scene.current?.visAlt()}
                                aria-label="Vis hele kartet"
                                title="Vis hele kartet (0)"
                            >
                                <Scan size={20} />
                            </button>
                        )}
                    </div>
                    <Butikk hud={hud} kjop={(k) => scene.current?.kjop(k)} />
                    <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-wrap items-center justify-center gap-x-1 gap-y-2 px-2">
                        {hud.fase === 'spiller' && hud.melding && (
                            <div className="flex w-full justify-center" aria-live="polite">
                                <p className="nv-beskjed max-w-2xl rounded-2xl bg-[#2a2833] px-5 py-2.5 text-center text-lg font-bold text-[#fffdf6]">
                                    {hud.melding}
                                </p>
                            </div>
                        )}
                        {hud.maksRuter > hud.ruter.length && (
                            <div className="rounded-full border-[3px] border-dashed border-[#38220f]/60 bg-[#fdf3d6]/85 px-4 py-1.5 text-base font-bold">
                                {hud.maksRuter - hud.ruter.length === 1
                                    ? '1 ledig rute'
                                    : `${hud.maksRuter - hud.ruter.length} ledige ruter`}
                            </div>
                        )}
                    </div>
                    {hud.fase !== 'spiller' && (
                        <Kort>
                            <h2 className="nv-tittel text-4xl font-extrabold">
                                {hud.fase === 'vunnet'
                                    ? 'Nettet holdt i ti år!'
                                    : `${hud.taptBy} ga opp handelen`}
                            </h2>
                            <p className="mt-2 text-lg">
                                {hud.fase === 'vunnet'
                                    ? 'Byene fikk det de manglet, fordi du koblet dem til byer som hadde det.'
                                    : `Byen ventet for lenge på varer. Mest av alt manglet den ${hud.taptVare}.`}
                            </p>
                            <p className="mt-4 text-5xl font-extrabold tabular-nums">
                                {hud.tjent} mark
                            </p>
                            <p className="text-base font-bold">
                                {hud.levert} leveranser
                                {gammel !== null &&
                                    (hud.tjent > gammel
                                        ? ' - ny rekord!'
                                        : ` - rekorden er ${gammel}`)}
                            </p>
                            <p className="mt-4 rounded-2xl bg-[#e6dfcc] p-4 text-left text-base leading-relaxed">
                                Slik tjente Hansaen penger: De kjøpte en vare der det var mye av
                                den, og solgte den der folk manglet den. I Bergen var det mye
                                tørrfisk, men for lite korn. Derfor lønte det seg å seile korn
                                nordover og fisk sørover. Den som hadde skipene, fikk stor makt over
                                byene som trengte varene.
                                {hud.fakta === 'sund' && (
                                    <span className="mt-2 block">
                                        Danskekongen Valdemar Atterdag ville ha penger av skipene i
                                        Øresund. I 1367 gikk hansabyene sammen om å krige mot ham,
                                        og i 1370 vant de.
                                        {hud.tollBetalt > 0 &&
                                            ` Du betalte ${hud.tollBetalt} mark i toll.`}
                                    </span>
                                )}
                                {hud.fakta === 'uaar' && (
                                    <span className="mt-2 block">
                                        Ble kornet ødelagt, steg prisen, og de fattige sultet. Norge
                                        trengte korn sørfra. Det ga hansabyene makt: I 1284 stoppet
                                        de kornet til Norge for å få viljen sin.
                                    </span>
                                )}
                                {hud.fakta === 'rovere' && (
                                    <span className="mt-2 block">
                                        Sjørøvere var en ekte fare. Handelsskipene seilte ofte flere
                                        sammen for å være tryggere.
                                        {hud.fanget > 0 &&
                                            ` Du jaget dem ${hud.fanget} ${hud.fanget === 1 ? 'gang' : 'ganger'}.`}
                                    </span>
                                )}
                            </p>
                            <div className="mt-5 flex flex-wrap justify-center gap-3">
                                <button type="button" className={HOVED} onClick={onIgjen}>
                                    Prøv igjen
                                </button>
                                {hud.fase === 'vunnet' && (
                                    <button
                                        type="button"
                                        className={BI}
                                        onClick={() => g()?.spillVidere()}
                                    >
                                        Hold ut lenger
                                    </button>
                                )}
                                <button type="button" className={BI} onClick={onMeny}>
                                    Til startsiden
                                </button>
                            </div>
                        </Kort>
                    )}
                </>
            )}
        </div>
    );
}

// --- Svartedauden -------------------------------------------------------------------

function PestKapittel({ onIgjen, onMeny }: { onIgjen: () => void; onMeny: () => void }) {
    const lerret = useRef<HTMLCanvasElement>(null);
    const scene = useRef<PestScene | null>(null);
    const [hud, setHud] = useState<PestHud | null>(null);
    const [gammel, setGammel] = useState<number | null>(null);
    const [hent] = useState(() => () => scene.current);

    useEffect(() => {
        if (!lerret.current) return;
        let lagret = false;
        const s = new PestScene(lerret.current, nyttFro(), (h) => {
            setHud(h);
            if (h.fase === 'ferdig' && !lagret) {
                lagret = true;
                setGammel(lagreRekord('pest', Math.round(h.iLive * 100)));
            }
        });
        scene.current = s;
        if (import.meta.env.DEV) (window as unknown as { __nettverk?: PestScene }).__nettverk = s;
        s.start();
        return () => s.dispose();
    }, []);

    const pst = (v: number) => Math.round(v * 100);
    return (
        <>
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label="Kart over Europa. Klikk på en by for å stenge eller åpne havna."
            />
            {hud && (
                <>
                    <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-5 rounded-2xl bg-[#fffdf6] px-4 py-2">
                        <div>
                            <div className="text-lg font-extrabold leading-tight">{hud.dato}</div>
                            <div className="mt-1 h-1.5 w-36 overflow-hidden rounded-full bg-[#e6dfcc]">
                                <div
                                    className="h-full bg-[#2a2833]"
                                    style={{ width: `${hud.del * 100}%` }}
                                />
                            </div>
                        </div>
                        <div className="text-lg font-bold tabular-nums">
                            {pst(hud.iLive)} % i live
                        </div>
                    </div>
                    <Knapper scene={hent} onMeny={onMeny} />
                    <Melding oppe tekst={hud.fase === 'spiller' ? hud.melding : ''} />
                    <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
                        <div className="flex items-center gap-3 rounded-full bg-[#fffdf6] px-5 py-2 text-lg font-bold tabular-nums">
                            <span className="flex gap-1.5" aria-hidden>
                                {Array.from({ length: hud.kjettinger }, (_, i) => (
                                    <span
                                        key={i}
                                        className={`h-4 w-8 rounded-full border-[4px] border-[#2a2833] ${i < hud.ledige ? 'bg-[#ffc928]' : 'opacity-25'}`}
                                    />
                                ))}
                            </span>
                            {hud.ledige === 1
                                ? '1 kjetting igjen'
                                : `${hud.ledige} kjettinger igjen`}
                        </div>
                    </div>
                    {hud.fase === 'ferdig' && (
                        <Kort>
                            <h2 className="text-3xl font-extrabold">
                                {pst(hud.iLive)} av 100 overlevde
                            </h2>
                            <p
                                className="mt-2 text-4xl text-[#d18a0e]"
                                aria-label={`${stjerner(hud.tapt)} av 3 stjerner`}
                            >
                                {'★'.repeat(stjerner(hud.tapt))}
                                <span className="text-[#d8cfb8]">
                                    {'★'.repeat(3 - stjerner(hud.tapt))}
                                </span>
                            </p>
                            <p className="mt-2 text-lg">
                                I virkeligheten døde trolig rundt halvparten av folket i Europa.
                                {hud.sult > 0.02 &&
                                    ` Hos deg sultet ${pst(hud.sult)} av 100 i hjel bak stengte havner.`}
                            </p>
                            {hud.frie.length > 0 && (
                                <p className="mt-2 text-lg font-bold">
                                    Slapp unna pesten: {hud.frie.join(', ')}
                                </p>
                            )}
                            <p className="mt-4 rounded-2xl bg-[#e6dfcc] p-4 text-left text-base leading-relaxed">
                                Du kunne se hvilke skip som var smittet. Det kunne ikke folk i 1347,
                                og ingen visste hva som spredte pesten. Den fulgte skipene langs
                                handelsveiene. Først i 1377 bestemte byen Ragusa, som i dag heter
                                Dubrovnik, at skip måtte vente i 30 dager før de fikk komme i land.
                                Senere ble det 40 dager. Derfra kommer ordet karantene.
                            </p>
                            <p className="mt-3 text-base font-bold">
                                {gammel !== null &&
                                    gammel > 0 &&
                                    (pst(hud.iLive) > gammel
                                        ? 'Ny rekord!'
                                        : `Rekorden er ${gammel} av 100.`)}
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-3">
                                <button type="button" className={HOVED} onClick={onIgjen}>
                                    Prøv igjen
                                </button>
                                <button type="button" className={BI} onClick={onMeny}>
                                    Kapitler
                                </button>
                            </div>
                        </Kort>
                    )}
                </>
            )}
        </>
    );
}
