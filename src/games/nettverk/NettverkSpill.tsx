import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
    Coins,
    House,
    Package,
    Route,
    Ship,
    Wind,
    type LucideIcon,
    FastForward,
    Maximize,
    Minus,
    Pause,
    Play,
    Plus,
    Volume2,
    VolumeX,
    X,
} from 'lucide-react';
import { byttFullskjerm, fullskjerm } from '../bryggen/ui/fullskjerm';
import { HansaScene, PANEL_B, type HansaHud, type RuteHud } from './hansaScene';
import { ROVERE, SUND, TALL, UAAR, type Kjop } from './hansa';
import { PestScene, type PestHud } from './pestScene';
import { stjerner } from './pest';

// Hele spillet fyller vinduet (og skjermen etter «Spill»). Reglene står i hansa.ts og pest.ts,
// tegningen i *Scene.ts. Her er bare menyen, knappene og sluttkortene.

type Kapittel = 'hansa' | 'pest';

// Svartedauden er parkert (kjedelig i første spilltest). Den kan fortsatt åpnes med ?kapittel=pest.
const KAPITLER: { id: Kapittel; aar: string; tittel: string; tekst: string; grep: string }[] = [
    {
        id: 'hansa',
        aar: '1360',
        tittel: 'Hansaen',
        tekst: 'Bergen har tørrfisk, men mangler korn. Bygg ruter, tjen penger og hold byene i gang i ti år.',
        grep: 'Du bygger nettet',
    },
];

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

export function NettverkSpill({ start, onAvslutt }: { start?: Kapittel; onAvslutt: () => void }) {
    const [kapittel, setKapittel] = useState<Kapittel | null>(start ?? null);
    const [runde, setRunde] = useState(0);
    const igjen = () => setRunde((r) => r + 1);
    const avslutt = () => {
        void fullskjerm(false);
        onAvslutt();
    };

    // Portal til body: ellers ligger toppmenyen på nettstedet oppå spillet
    return createPortal(
        <div className="fixed inset-0 z-[200] select-none overflow-hidden bg-[#b9d5dc] text-[#2a2833]">
            {kapittel === 'hansa' && (
                <HansaKapittel key={runde} onIgjen={igjen} onMeny={() => setKapittel(null)} />
            )}
            {kapittel === 'pest' && (
                <PestKapittel key={runde} onIgjen={igjen} onMeny={() => setKapittel(null)} />
            )}
            {!kapittel && (
                <div className="flex h-full flex-col items-center justify-center gap-6 overflow-y-auto p-6">
                    <h1 className="text-center text-5xl font-extrabold tracking-tight">Nettverk</h1>
                    <div className="flex w-full max-w-md flex-col gap-5">
                        {KAPITLER.map((k) => (
                            <button
                                key={k.id}
                                type="button"
                                onClick={() => {
                                    void fullskjerm(true);
                                    setKapittel(k.id);
                                }}
                                className={`flex flex-col rounded-2xl p-6 text-left transition-transform hover:-translate-y-1 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#2a2833] ${
                                    k.id === 'hansa'
                                        ? 'bg-[#fffdf6]'
                                        : 'bg-[#2b2029] text-[#fffdf6]'
                                }`}
                            >
                                <span className="text-lg font-bold opacity-70">{k.aar}</span>
                                <span className="text-3xl font-extrabold">{k.tittel}</span>
                                <span className="mt-2 text-lg leading-snug">{k.tekst}</span>
                                <span className="mt-4 text-base font-bold">{k.grep}</span>
                                <Rekord kapittel={k.id} />
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={avslutt}
                        className="rounded-full px-5 py-2 text-lg font-bold underline underline-offset-4"
                    >
                        Tilbake til Eiriksbok
                    </button>
                </div>
            )}
        </div>,
        document.body
    );
}

function Rekord({ kapittel }: { kapittel: Kapittel }) {
    const r = lesRekord(kapittel);
    if (!r) return null;
    return (
        <span className="text-base opacity-80">
            {kapittel === 'hansa' ? `Rekord: ${r} mark` : `Rekord: ${r} % overlevde`}
        </span>
    );
}

// --- Felles deler ---------------------------------------------------------------

const RUND =
    'flex h-11 w-11 items-center justify-center rounded-full bg-[#fffdf6] text-[#2a2833] hover:bg-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]';
const HOVED =
    'rounded-full bg-[#2a2833] px-6 py-3 text-lg font-bold text-[#fffdf6] hover:bg-black focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#2a2833]';
const BI =
    'rounded-full bg-[#e6dfcc] px-6 py-3 text-lg font-bold hover:bg-[#dcd3ba] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#2a2833]';

interface Styrbar {
    pause: boolean;
    fart: number;
    lyd: { isMuted: () => boolean; setMuted: (m: boolean) => void };
}

function Knapper({ scene, onMeny }: { scene: () => Styrbar | null; onMeny: () => void }) {
    const [pause, setPause] = useState(false);
    const [rask, setRask] = useState(false);
    const [stum, setStum] = useState(false);
    const byttPause = () => {
        const s = scene();
        if (s) setPause((s.pause = !s.pause));
    };
    useEffect(() => {
        const tast = (e: KeyboardEvent) => {
            if (e.code !== 'Space' || (e.target as HTMLElement | null)?.tagName === 'BUTTON')
                return;
            e.preventDefault();
            const s = scene();
            if (s) setPause((s.pause = !s.pause));
        };
        window.addEventListener('keydown', tast);
        return () => window.removeEventListener('keydown', tast);
    }, [scene]);
    return (
        <div className="absolute right-3 top-3 flex gap-2">
            <button
                type="button"
                className={RUND}
                onClick={byttPause}
                aria-label={pause ? 'Fortsett' : 'Pause'}
                title="Pause (mellomrom)"
            >
                {pause ? <Play size={20} /> : <Pause size={20} />}
            </button>
            <button
                type="button"
                className={`${RUND} ${rask ? '!bg-[#ffc928]' : ''}`}
                aria-pressed={rask}
                aria-label="Dobbel fart"
                title="Dobbel fart"
                onClick={() => {
                    const s = scene();
                    if (!s) return;
                    s.fart = rask ? 1 : 2;
                    setRask(!rask);
                }}
            >
                <FastForward size={20} />
            </button>
            <button
                type="button"
                className={RUND}
                aria-label={stum ? 'Slå på lyd' : 'Slå av lyd'}
                onClick={() => {
                    const s = scene();
                    if (!s) return;
                    s.lyd.setMuted(!s.lyd.isMuted());
                    setStum(s.lyd.isMuted());
                }}
            >
                {stum ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <button
                type="button"
                className={RUND}
                onClick={() => void byttFullskjerm()}
                aria-label="Fullskjerm"
            >
                <Maximize size={20} />
            </button>
            <button type="button" className={RUND} onClick={onMeny} aria-label="Til menyen">
                <X size={20} />
            </button>
        </div>
    );
}

function Melding({ tekst, oppe = false }: { tekst: string; oppe?: boolean }) {
    return (
        <div
            className={`pointer-events-none absolute inset-x-0 flex justify-center px-4 ${oppe ? 'top-3' : 'bottom-[76px]'}`}
            aria-live="polite"
        >
            {tekst && (
                <p className="max-w-xl rounded-2xl bg-[#2a2833] px-5 py-2.5 text-center text-lg font-bold text-[#fffdf6]">
                    {tekst}
                </p>
            )}
        </div>
    );
}

function Kort({ children }: { children: ReactNode }) {
    return (
        <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-[#2a2833]/45 p-4">
            <div className="m-auto w-full max-w-xl rounded-3xl bg-[#fffdf6] p-7 text-center">
                {children}
            </div>
        </div>
    );
}

// --- Hansaen ----------------------------------------------------------------------

const VARER: Record<Kjop, { tittel: string; tekst: string; ikon: LucideIcon }> = {
    skip: { tittel: 'Skip', tekst: 'Et skip til', ikon: Ship },
    rute: { tittel: 'Ny rute', tekst: 'Med ett skip', ikon: Route },
    last: { tittel: 'Større skip', tekst: 'Alle tar 2 varer mer', ikon: Package },
    seil: { tittel: 'Bedre seil', tekst: 'Alle skip går fortere', ikon: Wind },
    kontor: { tittel: 'Kontor', tekst: 'En by tåler mer', ikon: House },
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
                                ? 'bg-[#ffc928]'
                                : rad
                                  ? 'bg-[#fffdf6] transition-transform hover:-translate-x-1 active:scale-95'
                                  : 'bg-[#e6dfcc]'
                        }`}
                    >
                        {!rad && pris !== null && (
                            <span
                                className="absolute inset-y-0 left-0 bg-[#fffdf6]/70"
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
function RutePanel(p: { hud: HansaHud; skipPris: number; scene: () => HansaScene | null }) {
    const { panel, ledige } = p.hud;
    if (!panel) return null;
    const ruter = panel.ruter.flatMap((id) => p.hud.ruter.filter((r) => r.id === id));
    const en = ruter.length === 1 ? ruter[0] : null;
    const by = panel.by && ruter[0]?.stopp.find((s) => s.id === panel.by)?.navn;
    return (
        <div
            className="absolute z-10 rounded-2xl bg-[#fffdf6] p-2 outline-2 outline-[#2a2833]"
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
                        <span
                            className={`block text-[13px] ${r.travel ? 'font-bold text-[#b41e1e]' : ''}`}
                        >
                            {r.venter === 1 ? '1 vare venter' : `${r.venter} varer venter`}
                        </span>
                    </button>
                    <span
                        className="flex shrink-0 items-center rounded-full p-1 text-white"
                        style={{ background: r.farge }}
                    >
                        <SkipKnapper r={r} {...p} />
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
                {ledige > 0
                    ? `Du har ${ledige === 1 ? 'ett ledig skip' : `${ledige} ledige skip`}.`
                    : `Pluss kjøper et skip for ${p.skipPris} mark.`}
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
            className={`absolute left-1/2 top-3 z-[5] w-[500px] max-w-[calc(100%-620px)] -translate-x-1/2 overflow-hidden rounded-2xl text-[#fffdf6] ${p.farge}`}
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
                        ? `Korn er dyrt nå. Du har ${lager} på lager i Lübeck.`
                        : 'Korn er dyrt nå, og lageret ditt er tomt.'
                    : lager
                      ? `Du har ${lager} korn på lager i Lübeck.${pris ? ' Trenger du mer?' : ' Lageret er fullt.'}`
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
        const tast = (e: KeyboardEvent) => e.code === 'Escape' && scene.current?.avbryt();
        window.addEventListener('keydown', tast);
        return () => window.removeEventListener('keydown', tast);
    }, []);

    const g = () => scene.current?.spill;
    const skipPris = hud?.butikk.find((b) => b.id === 'skip')?.pris ?? 0;
    return (
        <>
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label="Kart over Nord-Europa. Dra mellom byene for å lage ruter."
            />
            {hud && (
                <>
                    <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-4 rounded-2xl bg-[#fffdf6] px-4 py-2">
                        <div>
                            <div className="text-xl font-extrabold leading-tight tabular-nums">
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
                            <Coins size={24} className="text-[#d18a0e]" aria-hidden />
                            {hud.mark} mark
                        </div>
                    </div>
                    <Knapper scene={hent} onMeny={onMeny} />
                    {hud.fase === 'spiller' && (
                        <RutePanel hud={hud} skipPris={skipPris} scene={hent} />
                    )}
                    {hud.rover && hud.fase === 'spiller' && (
                        <RoverKort rover={hud.rover} scene={hent} />
                    )}
                    {hud.uaar && !hud.rover && hud.fase === 'spiller' && (
                        <UaarKort uaar={hud.uaar} scene={hent} />
                    )}
                    {hud.sund && !hud.rover && hud.fase === 'spiller' && (
                        <SundKort sund={hud.sund} scene={hent} />
                    )}
                    <Butikk hud={hud} kjop={(k) => scene.current?.kjop(k)} />
                    <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-wrap items-center justify-center gap-x-1 gap-y-2 px-2">
                        {hud.fase === 'spiller' && hud.melding && (
                            <div className="flex w-full justify-center" aria-live="polite">
                                <p className="max-w-2xl rounded-2xl bg-[#2a2833] px-5 py-2.5 text-center text-lg font-bold text-[#fffdf6]">
                                    {hud.melding}
                                </p>
                            </div>
                        )}
                        {hud.ruter.map((r) => (
                            <div
                                key={r.id}
                                onPointerEnter={() => scene.current?.fremhev(r.id)}
                                onPointerLeave={() => scene.current?.fremhev(null)}
                                className="pointer-events-auto relative flex items-center rounded-full p-1 text-white"
                                style={{ background: r.farge }}
                            >
                                <SkipKnapper r={r} hud={hud} skipPris={skipPris} scene={hent} vis />
                                {r.travel && (
                                    <span
                                        className="pointer-events-none absolute -right-1 -top-2 min-w-6 rounded-full bg-[#b41e1e] px-1.5 text-center text-sm font-extrabold tabular-nums outline-2 outline-[#fffdf6]"
                                        title="Varer som venter på denne ruta"
                                    >
                                        {r.venter}
                                    </span>
                                )}
                            </div>
                        ))}
                        {hud.maksRuter > hud.ruter.length && (
                            <div className="rounded-full border-[3px] border-dashed border-[#2a2833]/50 bg-[#fffdf6]/70 px-4 py-1.5 text-base font-bold">
                                {hud.maksRuter - hud.ruter.length === 1
                                    ? '1 ledig rute'
                                    : `${hud.maksRuter - hud.ruter.length} ledige ruter`}
                            </div>
                        )}
                        {hud.ledige > 0 && (
                            <div className="rounded-full bg-[#fffdf6] px-4 py-2 text-base font-bold tabular-nums">
                                {hud.ledige === 1 ? '1 ledig skip' : `${hud.ledige} ledige skip`}
                            </div>
                        )}
                    </div>
                    {hud.fase !== 'spiller' && (
                        <Kort>
                            <h2 className="text-3xl font-extrabold">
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
        </>
    );
}

function SkipKnapper(p: {
    r: RuteHud;
    hud: HansaHud;
    skipPris: number;
    scene: () => HansaScene | null;
    /** Tallet kan trykkes på for å finne ruta i kartet. */
    vis?: boolean;
}) {
    const { r, hud, scene } = p;
    const tall = 'flex h-9 min-w-7 items-center justify-center text-lg font-extrabold tabular-nums';
    return (
        <>
            <RuteKnapp
                navn={r.skip ? 'Ta bort et skip' : 'Slett ruta'}
                onClick={() =>
                    r.skip ? scene()?.spill.fjernSkip(r.id) : scene()?.spill.fjernRute(r.id)
                }
            >
                {r.skip ? <Minus size={18} /> : <X size={16} />}
            </RuteKnapp>
            {p.vis ? (
                <button
                    type="button"
                    className={`${tall} ${r.skip ? '' : 'animate-pulse'}`}
                    aria-label={`${r.skip} skip. Vis ruta ${r.stopp.map((s) => s.navn).join(' - ')}`}
                    onClick={() => scene()?.visRute(r.id)}
                >
                    {r.skip}
                </button>
            ) : (
                <span className={tall}>{r.skip}</span>
            )}
            <RuteKnapp
                navn={hud.ledige ? 'Sett inn et skip' : `Kjøp et skip hit (${p.skipPris} mark)`}
                av={!hud.ledige && hud.mark < p.skipPris}
                lys
                onClick={() => scene()?.skipTil(r.id)}
            >
                <Plus size={18} />
            </RuteKnapp>
        </>
    );
}

function RuteKnapp(p: {
    navn: string;
    av?: boolean;
    lys?: boolean;
    onClick: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            aria-label={p.navn}
            title={p.navn}
            disabled={p.av}
            onClick={p.onClick}
            className={`flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-35 focus-visible:outline-3 focus-visible:outline-white ${
                p.lys ? 'bg-white text-[#2a2833]' : 'bg-black/20 hover:bg-black/35'
            }`}
        >
            {p.children}
        </button>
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
