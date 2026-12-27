import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Coins, Minus, Plus } from 'lucide-react';
import { Knapper, Kort } from './Deler';
import { BI, HOVED, RUND } from './klasser';
import { BYGG, type Byggslag, type SildVare, TALL, type Tilstand, VARENAVN } from './sild';
import { SildScene, type SildHud } from './sildScene';
import { slettSild, lagreSild, lesSild } from './sildLagring';
import { tegnBygg, tegnSildvare } from './sildTegn';

// Knappene og kortene i «Sild og salt». Reglene står i sild.ts, tegningen i sildScene.ts.

/** En vare eller et bygg, tegnet med de samme strekene som på kartet. */
function Ikon({ vare, bygg, str }: { vare?: SildVare; bygg?: Byggslag; str: number }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const l = ref.current;
        const c = l?.getContext('2d');
        if (!l || !c) return;
        const k = Math.min(2, window.devicePixelRatio || 1);
        l.width = l.height = str * k;
        c.setTransform(k, 0, 0, k, (str * k) / 2, (str * k) / 2);
        if (vare) tegnSildvare(c, vare, str * 0.4);
        if (bygg) {
            const s = str / 76;
            c.scale(s, s);
            c.translate(0, 4);
            tegnBygg(c, bygg, k * s, 1);
        }
    }, [vare, bygg, str]);
    return (
        <canvas ref={ref} style={{ width: str, height: str }} className="shrink-0" aria-hidden />
    );
}

/** Hva som går inn og hva som kommer ut. */
function Oppskrift({ slag }: { slag: Byggslag }) {
    const b = BYGG[slag];
    if (!b.ut) return null;
    return (
        <span className="flex items-center gap-1 text-sm font-bold">
            {b.inn.map((v) => (
                <span key={v} className="flex items-center">
                    <Ikon vare={v} str={24} />
                    <span className="sr-only">{VARENAVN[v]}</span>
                </span>
            ))}
            {b.inn.length > 0 && <span aria-label="blir til">→</span>}
            <Ikon vare={b.ut} str={24} />
            {VARENAVN[b.ut]}
        </span>
    );
}

const AARSTIDER = ['Vinter', 'Vår', 'Sommer', 'Høst'];

function Topp({ hud }: { hud: SildHud }) {
    const tid = hud.host ? 3 : hud.dag < 0.2 || hud.dag > 0.92 ? 0 : hud.dag < 0.4 ? 1 : 2;
    const [a, b] = TALL.host;
    return (
        <div className="nv-papir pointer-events-none absolute left-3 top-3 flex items-center gap-4 rounded-2xl px-4 py-2">
            <div className="w-40">
                <div className="flex justify-between text-lg font-extrabold leading-tight tabular-nums">
                    <span>{TALL.startaar + hud.aar}</span>
                    <span>{AARSTIDER[tid]}</span>
                </div>
                <div className="relative mt-1 h-2.5 overflow-hidden rounded-full bg-[#e0cb9c]">
                    <div
                        className="absolute inset-y-0 bg-[#3b82b8]"
                        style={{ left: `${a * 100}%`, width: `${(b - a) * 100}%` }}
                    />
                    <div
                        className="absolute inset-y-0 w-1.5 bg-[#38220f]"
                        style={{ left: `${hud.dag * 97}%` }}
                    />
                </div>
                <div className="mt-0.5 text-sm font-bold tabular-nums">
                    {hud.host
                        ? `Silda drar om ${hud.tilSilda} s`
                        : `Silda kommer om ${hud.tilSilda} s`}
                </div>
            </div>
            <div className="flex items-center gap-1.5 text-2xl font-extrabold tabular-nums">
                <Coins size={24} className="text-[#b9770a]" aria-hidden />
                {hud.mark} mark
            </div>
        </div>
    );
}

function Oppdrag({ o }: { o: NonNullable<SildHud['oppdrag']> }) {
    return (
        <div
            key={o.nr}
            className="nv-papir nv-aar pointer-events-none absolute right-3 top-[68px] w-[236px] rounded-2xl px-4 py-3"
        >
            <div className="text-sm font-bold">Oppdrag {o.nr} av 4</div>
            <div className="nv-tittel text-2xl leading-tight">{o.tittel}</div>
            <div className="text-base font-bold leading-snug">{o.tekst}</div>
            <div className="mt-2 flex items-center gap-2">
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#e0cb9c]">
                    <div
                        className="h-full bg-[#1d7a45] transition-[width] duration-300"
                        style={{ width: `${(o.naa / o.maal) * 100}%` }}
                    />
                </div>
                <span className="text-base font-extrabold tabular-nums">
                    {o.naa}/{o.maal}
                </span>
            </div>
        </div>
    );
}

function Lager({ by, ut }: { by: NonNullable<SildHud['by']>; ut: () => void }) {
    return (
        <div className="absolute left-3 top-[104px] flex w-[236px] flex-col gap-2">
            <button
                type="button"
                onClick={ut}
                className="nv-papir flex items-center gap-2 rounded-full px-4 py-2 text-lg font-bold hover:brightness-105 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#2a2833]"
            >
                <ArrowLeft size={20} aria-hidden /> Til kartet
            </button>
            <div className="nv-papir rounded-2xl px-4 py-3">
                <div>
                    <div className="nv-tittel text-3xl leading-tight">{by.navn}</div>
                    <div className="text-sm font-bold">Plass til {by.plass} av hver vare</div>
                </div>
                {by.lager.length === 0 && (
                    <p className="text-base leading-snug">Tomt. Bygg noe på en ledig tomt.</p>
                )}
                {by.lager.map((x) => (
                    <div key={x.vare} className="mt-1.5 flex items-center gap-2">
                        <Ikon vare={x.vare} str={28} />
                        <div className="flex-1">
                            <div className="flex justify-between text-base font-bold leading-tight">
                                <span>{VARENAVN[x.vare]}</span>
                                <span className="tabular-nums">{x.antall}</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-[#e0cb9c]">
                                <div
                                    className="h-full bg-[#38220f]"
                                    style={{ width: `${(x.antall / by.plass) * 100}%` }}
                                />
                            </div>
                            {x.kjoper !== null && (
                                <div className="text-sm font-bold text-[#17653a]">
                                    Folk betaler {x.kjoper} mark
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            {by.vokser !== null && (
                <div className="nv-papir rounded-2xl px-4 py-2 text-base font-bold leading-snug">
                    Byen vokser når folk har spist {by.vokser} tønner saltsild. Nå: {by.spist}
                </div>
            )}
        </div>
    );
}

function Tomt(p: {
    tomt: NonNullable<SildHud['tomt']>;
    mark: number;
    scene: () => SildScene | null;
}) {
    const { bygg, valg, x, y } = p.tomt;
    const bredde = 340;
    const hoyde = bygg ? 190 : 58 + valg.length * 78;
    // Kortet legger seg ved siden av tomta, på den siden det er plass
    const hoyre = x + 120 + bredde < window.innerWidth - 12;
    const left = hoyre ? x + 100 : Math.max(12, x - 100 - bredde);
    const top = Math.max(76, Math.min(window.innerHeight - hoyde - 16, y - hoyde / 2));
    return (
        <div
            className="nv-papir absolute rounded-2xl p-3"
            style={{ left, top, width: bredde }}
            role="dialog"
            aria-label={bygg ? BYGG[bygg.slag].navn : 'Hva vil du bygge?'}
        >
            {bygg ? (
                <>
                    <div className="nv-tittel text-2xl">{BYGG[bygg.slag].navn}</div>
                    <Oppskrift slag={bygg.slag} />
                    <p className="mt-1 text-base leading-snug">{BYGG[bygg.slag].tekst}</p>
                    <p className="mt-1 text-base font-bold leading-snug">{bygg.status}</p>
                    <button
                        type="button"
                        onClick={() => p.scene()?.riv()}
                        className="mt-2 rounded-full border-2 border-[#8a6535] px-3 py-1 text-base font-bold hover:bg-[#e6cf9f] focus-visible:outline-4 focus-visible:outline-[#2a2833]"
                    >
                        Riv og få {Math.floor(BYGG[bygg.slag].pris / 2)} mark
                    </button>
                </>
            ) : (
                <>
                    <div className="nv-tittel mb-1 text-2xl">Hva vil du bygge?</div>
                    <div className="flex flex-col gap-1.5">
                        {valg.map((slag) => {
                            const b = BYGG[slag];
                            const rad = p.mark >= b.pris;
                            return (
                                <button
                                    key={slag}
                                    type="button"
                                    disabled={!rad}
                                    title={b.tekst}
                                    onClick={() => p.scene()?.bygg(slag)}
                                    className={`flex h-[72px] items-center gap-2 rounded-xl border-2 border-[#8a6535] px-2 text-left focus-visible:outline-4 focus-visible:outline-[#2a2833] ${rad ? 'bg-[#fffaf0] transition-transform hover:translate-x-1' : 'bg-[#dcc696]'}`}
                                >
                                    <Ikon bygg={slag} str={60} />
                                    <span className="flex-1">
                                        <span className="block text-lg font-extrabold leading-tight">
                                            {b.navn}
                                        </span>
                                        {b.ut ? (
                                            <Oppskrift slag={slag} />
                                        ) : (
                                            <span className="text-sm font-bold">
                                                Plass til {TALL.lagerhus} mer
                                            </span>
                                        )}
                                    </span>
                                    <span className="text-lg font-extrabold tabular-nums">
                                        {b.pris}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

function Vei({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const v = hud.vei!;
    return (
        <div className="absolute bottom-[88px] right-3">
            <div className="nv-papir w-[270px] rounded-2xl p-4" role="dialog" aria-label="Velg vei">
                <div className="nv-tittel text-center text-2xl">
                    {v.navn[0]} - {v.navn[1]}
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                    {v.valg.map((x) => {
                        const rad = hud.mark >= x.pris;
                        const t = TALL[x.slag === 'land' ? 'vogn' : 'skip'];
                        return (
                            <button
                                key={x.slag}
                                type="button"
                                disabled={!rad}
                                onClick={() => scene()?.koble(x.slag)}
                                className={`w-full rounded-xl border-2 border-[#8a6535] px-4 py-2 text-left focus-visible:outline-4 focus-visible:outline-[#2a2833] ${rad ? 'bg-[#fffaf0] hover:brightness-105' : 'bg-[#dcc696]'}`}
                            >
                                <span className="flex justify-between text-lg font-extrabold">
                                    {x.slag === 'land' ? 'Landevei' : 'Sjøvei'}
                                    <span className="tabular-nums">{x.pris} mark</span>
                                </span>
                                <span className="block text-base leading-snug">
                                    {x.slag === 'land' ? 'Vogn' : 'Skip'} med plass til {t.last}{' '}
                                    varer. Turen tar {Math.round(x.lengde / t.fart)} sekunder.
                                </span>
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        onClick={() => scene()?.avbryt()}
                        className="rounded-full px-4 py-2 text-base font-bold underline underline-offset-4"
                    >
                        Avbryt
                    </button>
                </div>
            </div>
        </div>
    );
}

function Ruta({ hud, scene }: { hud: SildHud; scene: () => SildScene | null }) {
    const r = hud.rute!;
    const navn = r.slag === 'land' ? (r.antall === 1 ? 'vogn' : 'vogner') : 'skip';
    return (
        <div
            className="nv-papir absolute w-[270px] rounded-2xl p-3"
            style={{
                left: Math.max(12, Math.min(window.innerWidth - 282, r.x - 135)),
                // Under veien, eller over den når det er lite plass ned til beskjeden
                top: r.y + 260 < window.innerHeight ? r.y + 22 : Math.max(76, r.y - 170),
            }}
            role="dialog"
            aria-label={`Veien ${r.navn.join(' - ')}`}
        >
            <div className="nv-tittel text-xl">{r.navn.join(' - ')}</div>
            <div className="mt-1 flex items-center gap-2">
                <button
                    type="button"
                    className={`${RUND} disabled:opacity-50`}
                    disabled={r.antall < 2}
                    onClick={() => scene()?.farkost(-1)}
                    aria-label="Selg én"
                >
                    <Minus size={20} />
                </button>
                <span className="flex-1 text-center text-lg font-extrabold tabular-nums">
                    {r.antall} {navn}
                </span>
                <button
                    type="button"
                    className={`${RUND} disabled:opacity-50`}
                    disabled={hud.mark < r.pris || r.antall >= 6}
                    onClick={() => scene()?.farkost(1)}
                    aria-label="Kjøp én til"
                >
                    <Plus size={20} />
                </button>
            </div>
            <p className="mt-1 text-center text-base font-bold">En til koster {r.pris} mark</p>
        </div>
    );
}

export function SildKapittel({ onIgjen, onMeny }: { onIgjen: () => void; onMeny: () => void }) {
    const lerret = useRef<HTMLCanvasElement>(null);
    const scene = useRef<SildScene | null>(null);
    const [hud, setHud] = useState<SildHud | null>(null);
    const [hent] = useState(() => () => scene.current);

    useEffect(() => {
        if (!lerret.current) return;
        let av = false;
        const s = new SildScene(lerret.current, lesSild(), setHud, (t: Tilstand) => {
            if (!av) lagreSild(t);
        });
        scene.current = s;
        if (import.meta.env.DEV) (window as unknown as { __nettverk?: SildScene }).__nettverk = s;
        s.start();
        const tast = (e: KeyboardEvent) => {
            if (e.ctrlKey || e.metaKey) return;
            if (e.code === 'Escape') s.avbryt();
            else if (e.key === '+') s.zoomMed(1.4);
            else if (e.key === '-') s.zoomMed(1 / 1.4);
            else if (e.key === '0') s.visAlt();
        };
        window.addEventListener('keydown', tast);
        return () => {
            window.removeEventListener('keydown', tast);
            s.dispose();
            av = true;
        };
    }, []);

    return (
        <div className="nv-hansa absolute inset-0">
            <canvas
                ref={lerret}
                className="absolute inset-0 h-full w-full touch-none"
                aria-label="Kart over Lübeck, Hamburg, Lüneburg og Skanør. Trykk på en by for å bygge der. Dra mellom byer for å lage en vei."
            />
            {hud && (
                <>
                    <Topp hud={hud} />
                    <Knapper scene={hent} onMeny={onMeny} />
                    {hud.oppdrag && <Oppdrag o={hud.oppdrag} />}
                    {hud.by && <Lager by={hud.by} ut={() => scene.current?.gaaUt()} />}
                    {hud.tomt && <Tomt tomt={hud.tomt} mark={hud.mark} scene={hent} />}
                    {hud.vei && <Vei hud={hud} scene={hent} />}
                    {hud.rute && !hud.by && <Ruta hud={hud} scene={hent} />}
                    {hud.melding && !hud.ferdig && (
                        <div
                            className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4"
                            aria-live="polite"
                        >
                            <p className="nv-beskjed max-w-2xl rounded-2xl px-5 py-2.5 text-center text-lg font-bold text-[#fffdf6]">
                                {hud.melding}
                            </p>
                        </div>
                    )}
                    {hud.ferdig && (
                        <Kort>
                            <h2 className="nv-tittel text-4xl">Du styrer sildehandelen!</h2>
                            <p
                                className="mt-1 text-5xl text-[#d18a0e]"
                                aria-label={`${hud.ferdig.stjerner} av 3 stjerner`}
                            >
                                {'★'.repeat(hud.ferdig.stjerner)}
                                <span className="text-[#d8c79c]">
                                    {'★'.repeat(3 - hud.ferdig.stjerner)}
                                </span>
                            </p>
                            <p className="text-lg font-bold">
                                Det tok {hud.ferdig.aar} år. Du solgte {hud.ferdig.solgt} tønner
                                saltsild, og {hud.ferdig.raatnet} sild råtnet.
                            </p>
                            <p className="mt-3 rounded-2xl bg-[#e6dfcc] p-4 text-left text-base leading-relaxed">
                                Slik var det på ordentlig: Hver høst kom enorme mengder sild til
                                Øresund. Fersk sild råtner fort, så den måtte saltes med en gang.
                                Saltet kom fra Lüneburg, og kjøpmenn fra Lübeck fraktet det til
                                Skanør. Kirken sa at folk ikke fikk spise kjøtt på mange av dagene i
                                året. Da spiste de fisk. Den som hadde salt på riktig sted til
                                riktig tid, tjente derfor godt.
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-3">
                                <button
                                    type="button"
                                    className={HOVED}
                                    onClick={() => scene.current?.spillVidere()}
                                >
                                    Bygg videre
                                </button>
                                <button
                                    type="button"
                                    className={BI}
                                    onClick={() => {
                                        slettSild();
                                        onIgjen();
                                    }}
                                >
                                    Begynn på nytt
                                </button>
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
