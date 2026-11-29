import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Ban,
    ShoppingBasket,
    Crosshair,
    Droplet,
    Landmark,
    PlaneTakeoff,
    Snowflake,
    Undo2,
    type LucideIcon,
} from 'lucide-react';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { Brikke } from './felles';

/**
 * Tegningene i sanksjonsfilmen, i fire moduser:
 * «skala»: en linje fra ord til våpen. Sanksjonene havner midt imellom (Kofi Annan).
 * «verktoy»: hva sanksjoner skal stoppe, og verktøykassa: diplomatiske, økonomiske, våpenembargo.
 * «press»: Sør-Afrika 1994. De hvite lederne under press innenfra og utenfra; sanksjonene er en del av presset utenfra.
 * «skyld»: Irak. Human Rights Watch mente begge parter hadde ansvar, og hva de ba FN om.
 */

type Modus = 'skala' | 'verktoy' | 'press' | 'skyld';

const B = 1600;
const H = 900;
const ROD = '#dc2626';
const BLA = '#1d4ed8';

export function SanksjonerFigurer({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'skala';
    if (modus === 'verktoy') return <Verktoy beat={beat} />;
    if (modus === 'skyld') return <Skyld beat={beat} />;
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f1f5f9' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'skala' ? <Skala beat={beat} /> : <Press beat={beat} />}
            </svg>
            <AnimatePresence mode="wait">
                <Brikke key={`${modus}-${beat}`} {...brikke(modus, beat)} />
            </AnimatePresence>
        </div>
    );
}

function brikke(modus: Modus, beat: number): { tekst: string; farge?: 'rod' | 'mork' | 'bla' } {
    const l =
        modus === 'skala'
            ? [
                  { tekst: 'Ord' },
                  { tekst: 'Våpen', farge: 'rod' as const },
                  { tekst: 'Kofi Annan, tidligere leder av FN', farge: 'bla' as const },
                  { tekst: 'Midt imellom', farge: 'bla' as const },
              ]
            : [
                  { tekst: 'Mai 1994: embargoen oppheves', farge: 'mork' as const },
                  { tekst: 'Felte sanksjonene apartheid?' },
                  { tekst: 'Store norske leksikon: press innenfra' },
                  { tekst: 'Og press utenfra' },
                  { tekst: 'Sanksjonene: en del av presset utenfra', farge: 'rod' as const },
              ];
    return l[Math.min(beat, l.length - 1)];
}

function Vis({ vis, children, forsinkelse = 0.3 }: { vis: boolean; children: ReactNode; forsinkelse?: number }) {
    if (!vis) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

// ---------------------------------------------------------------- skala

function Snakkeboble({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 90} y={y - 70} width={180} height={110} rx={30} fill="#ffffff" stroke="#0f172a" strokeWidth={6} />
            <path d={`M ${x - 40} ${y + 38} L ${x - 60} ${y + 80} L ${x - 5} ${y + 38} Z`} fill="#ffffff" stroke="#0f172a" strokeWidth={6} strokeLinejoin="round" />
            <rect x={x - 54} y={y - 1} width={20} height={14} fill="#ffffff" />
            {[-40, 0, 40].map((dx) => (
                <circle key={dx} cx={x + dx} cy={y - 15} r={11} fill="#0f172a" />
            ))}
        </g>
    );
}

function Hjelm({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <path d={`M ${x - 100} ${y + 30} Q ${x - 100} ${y - 90} ${x} ${y - 90} Q ${x + 100} ${y - 90} ${x + 100} ${y + 30} Z`} fill="#4d7c0f" stroke="#0f172a" strokeWidth={6} />
            <rect x={x - 125} y={y + 22} width={250} height={26} rx={12} fill="#3f6212" stroke="#0f172a" strokeWidth={6} />
        </g>
    );
}

function Skala({ beat }: { beat: number }) {
    const y = 560;
    const venstre = 230;
    const hoyre = 1370;
    const midt = (venstre + hoyre) / 2;
    return (
        <g>
            <defs>
                <linearGradient id="sank-skala" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor="#94a3b8" />
                    <stop offset="1" stopColor={ROD} />
                </linearGradient>
            </defs>
            <rect x={venstre} y={y - 9} width={hoyre - venstre} height={18} rx={9} fill={beat >= 1 ? 'url(#sank-skala)' : '#94a3b8'} />
            <Snakkeboble x={venstre} y={y - 150} />
            <text x={venstre} y={y + 80} textAnchor="middle" fontSize={50} fontWeight={900} fill="#0f172a">
                Ord
            </text>
            <text x={venstre} y={y + 130} textAnchor="middle" fontSize={34} fontWeight={700} fill="#475569">
                si at noe er galt
            </text>
            <Vis vis={beat >= 1}>
                <Hjelm x={hoyre} y={y - 150} />
                <text x={hoyre} y={y + 80} textAnchor="middle" fontSize={50} fontWeight={900} fill="#991b1b">
                    Våpen
                </text>
                <text x={hoyre} y={y + 130} textAnchor="middle" fontSize={34} fontWeight={700} fill="#475569">
                    sende soldater
                </text>
            </Vis>
            {beat >= 2 && (
                <motion.g initial={{ x: -(midt - venstre) }} animate={{ x: 0 }} transition={{ duration: 1.6, delay: 0.3, ease: 'easeInOut' }}>
                    <circle cx={midt} cy={y} r={46} fill={BLA} stroke="#ffffff" strokeWidth={8} />
                    <text x={midt} y={y + 105} textAnchor="middle" fontSize={56} fontWeight={900} fill={BLA}>
                        SANKSJONER
                    </text>
                </motion.g>
            )}
            <Vis vis={beat === 2} forsinkelse={1.2}>
                <rect x={midt - 420} y={y - 330} width={840} height={150} rx={24} fill="#ffffff" stroke={BLA} strokeWidth={5} />
                <text x={midt} y={y - 268} textAnchor="middle" fontSize={44} fontWeight={800} fill="#0f172a">
                    Mer enn bare ord,
                </text>
                <text x={midt} y={y - 212} textAnchor="middle" fontSize={44} fontWeight={800} fill="#0f172a">
                    mindre enn væpnet makt
                </text>
            </Vis>
            <Vis vis={beat >= 3}>
                <g>
                    <path d={`M ${midt - 90} ${y - 250} L ${venstre + 140} ${y - 250}`} stroke="#64748b" strokeWidth={10} strokeLinecap="round" />
                    <text x={midt - 360} y={y - 280} textAnchor="middle" fontSize={40} fontWeight={800} fill="#0f172a">
                        sterkere enn ord
                    </text>
                    <path d={`M ${midt + 90} ${y - 250} L ${hoyre - 160} ${y - 250}`} stroke="#64748b" strokeWidth={10} strokeLinecap="round" />
                    <text x={midt + 360} y={y - 280} textAnchor="middle" fontSize={40} fontWeight={800} fill="#0f172a">
                        svakere enn soldater
                    </text>
                </g>
            </Vis>
        </g>
    );
}

// ---------------------------------------------------------------- press

function Valgurne({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 110} y={y - 60} width={220} height={180} rx={14} fill="#ffffff" stroke="#0f172a" strokeWidth={7} />
            <rect x={x - 55} y={y - 68} width={110} height={16} rx={6} fill="#0f172a" />
            <motion.rect
                x={x - 40}
                width={80}
                height={100}
                rx={6}
                fill="#facc15"
                stroke="#0f172a"
                strokeWidth={5}
                initial={{ y: y - 200 }}
                animate={{ y: y - 110 }}
                transition={{ duration: 1.2, delay: 0.5, ease: 'easeIn' }}
            />
            <rect x={x - 110} y={y - 60} width={220} height={60} fill="#ffffff" />
            <rect x={x - 110} y={y - 60} width={220} height={180} rx={14} fill="none" stroke="#0f172a" strokeWidth={7} />
            <rect x={x - 55} y={y - 68} width={110} height={16} rx={6} fill="#0f172a" />
        </g>
    );
}

function Pil({ fra, til, farge, tykk = 26, forsinkelse = 0.3 }: { fra: [number, number]; til: [number, number]; farge: string; tykk?: number; forsinkelse?: number }) {
    const dx = til[0] - fra[0];
    const dy = til[1] - fra[1];
    const l = Math.hypot(dx, dy);
    const ux = dx / l;
    const uy = dy / l;
    const spiss: [number, number] = [til[0], til[1]];
    const bak: [number, number] = [til[0] - ux * 50, til[1] - uy * 50];
    const nx = -uy;
    const ny = ux;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: forsinkelse }}>
            <line x1={fra[0]} y1={fra[1]} x2={bak[0]} y2={bak[1]} stroke={farge} strokeWidth={tykk} strokeLinecap="round" />
            <polygon
                points={`${spiss[0]},${spiss[1]} ${bak[0] + nx * 40},${bak[1] + ny * 40} ${bak[0] - nx * 40},${bak[1] - ny * 40}`}
                fill={farge}
            />
        </motion.g>
    );
}

function Press({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <g>
                <Valgurne x={470} y={500} />
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                    <rect x={720} y={330} width={760} height={330} rx={26} fill="#ffffff" />
                    <text x={770} y={420} fontSize={46} fontWeight={900} fill="#0f172a">
                        Første frie valg
                    </text>
                    <text x={770} y={500} fontSize={40} fontWeight={800} fill="#334155">
                        Nelson Mandela blir
                    </text>
                    <text x={770} y={555} fontSize={40} fontWeight={800} fill="#334155">
                        president
                    </text>
                    <text x={770} y={625} fontSize={36} fontWeight={800} fill={BLA}>
                        Våpenembargoen oppheves
                    </text>
                </motion.g>
            </g>
        );
    }
    const klemt = beat >= 3 ? 0.78 : beat >= 2 ? 0.9 : 1;
    const bx = 800;
    const by = 430;
    const bw = 470 * klemt;
    const bh = 170;
    return (
        <g>
            <motion.rect
                initial={false}
                animate={{ x: bx - bw / 2, width: bw }}
                transition={{ duration: 0.9, delay: 0.6 }}
                y={by - bh / 2}
                height={bh}
                rx={20}
                fill="#e2e8f0"
                stroke="#0f172a"
                strokeWidth={6}
            />
            <text x={bx} y={by - 12} textAnchor="middle" fontSize={40} fontWeight={900} fill="#0f172a">
                De hvite
            </text>
            <text x={bx} y={by + 40} textAnchor="middle" fontSize={40} fontWeight={900} fill="#0f172a">
                lederne
            </text>
            {beat >= 2 && (
                <g>
                    {[-140, 0, 140].map((dx, i) => (
                        <Pil key={dx} fra={[bx + dx, 800]} til={[bx + dx, by + bh / 2 + 14]} farge="#92400e" forsinkelse={0.3 + i * 0.15} />
                    ))}
                    <Vis vis forsinkelse={0.6}>
                        <rect x={bx - 290} y={812} width={580} height={70} rx={16} fill="#ffffff" />
                        <text x={bx} y={860} textAnchor="middle" fontSize={40} fontWeight={900} fill="#92400e">
                            Det svarte flertallet
                        </text>
                    </Vis>
                </g>
            )}
            {beat >= 3 && (
                <g>
                    <Pil fra={[150, 330]} til={[bx - 470 * 0.78 / 2 - 14, by - 40]} farge="#475569" />
                    <Pil fra={[150, 560]} til={[bx - 470 * 0.78 / 2 - 14, by + 40]} farge="#475569" forsinkelse={0.45} />
                    <Pil fra={[1450, 330]} til={[bx + 470 * 0.78 / 2 + 14, by - 40]} farge={beat >= 4 ? ROD : '#475569'} forsinkelse={0.3} />
                    <Pil fra={[1450, 560]} til={[bx + 470 * 0.78 / 2 + 14, by + 40]} farge="#475569" forsinkelse={0.45} />
                    <Vis vis forsinkelse={0.6}>
                        <rect x={70} y={640} width={480} height={110} rx={16} fill="#ffffff" />
                        <text x={310} y={688} textAnchor="middle" fontSize={36} fontWeight={900} fill="#334155">
                            Folk i resten
                        </text>
                        <text x={310} y={732} textAnchor="middle" fontSize={36} fontWeight={900} fill="#334155">
                            av verden
                        </text>
                    </Vis>
                </g>
            )}
            {beat >= 4 && (
                <Vis vis forsinkelse={0.5}>
                    <rect x={1150} y={190} width={330} height={74} rx={16} fill={ROD} />
                    <text x={1315} y={240} textAnchor="middle" fontSize={40} fontWeight={900} fill="#ffffff">
                        Sanksjoner
                    </text>
                </Vis>
            )}
        </g>
    );
}

// ---------------------------------------------------------------- verktøykassa (DOM på 1000x562)

function Overskrift({ children }: { children: ReactNode }) {
    return (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: 22 }}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={String(children)}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.2 }}
                    className="px-5 py-1.5 rounded-2xl bg-slate-900 text-white font-display font-bold text-3xl shadow-xl"
                >
                    {children}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function Verktoykort({
    ikon: Ikon,
    tittel,
    tekst,
    farge,
    forsinkelse = 0.3,
}: {
    ikon: LucideIcon;
    tittel: string;
    tekst?: string;
    farge: string;
    forsinkelse?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: forsinkelse, type: 'spring', stiffness: 240, damping: 22 }}
            className="flex items-center gap-3 rounded-2xl bg-white shadow-lg px-4 py-3"
            style={{ borderLeft: `7px solid ${farge}` }}
        >
            <div
                className="flex items-center justify-center rounded-xl"
                style={{ width: 52, height: 52, background: farge, flexShrink: 0 }}
            >
                <Ikon size={30} color="#ffffff" strokeWidth={2.4} />
            </div>
            <div>
                <div className="font-display font-black text-xl text-slate-900 leading-tight">
                    {tittel}
                </div>
                {tekst && (
                    <div className="font-display font-semibold text-lg text-slate-600 leading-tight">
                        {tekst}
                    </div>
                )}
            </div>
        </motion.div>
    );
}

function Verktoy({ beat }: { beat: number }) {
    if (beat <= 1) {
        const ting = ['Angripe et naboland', 'Bygge atomvåpen', 'Undertrykke sitt eget folk'];
        return (
            <Flate bakgrunn="#f1f5f9">
                <Overskrift>{beat === 0 ? 'Sanksjoner skal få et land til å slutte med noe' : 'Målet: så dyrt at landet endrer kurs'}</Overskrift>
                <div className="absolute flex flex-col gap-3" style={{ left: 70, top: 120, width: 400 }}>
                    {ting.map((t, i) => (
                        <motion.div
                            key={t}
                            initial={{ opacity: 0, x: -14 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 + i * 0.3 }}
                            className="flex items-center gap-3 rounded-2xl bg-white shadow-lg px-4 py-3"
                        >
                            <Ban size={30} color={ROD} strokeWidth={2.6} />
                            <span className="font-display font-black text-2xl text-slate-900">{t}</span>
                        </motion.div>
                    ))}
                </div>
                {beat === 1 && (
                    <div className="absolute" style={{ left: 540, top: 120, width: 400 }}>
                        <svg width={400} height={330} viewBox="0 0 400 330">
                            {/* Myntstabel som vokser: prisen for å fortsette */}
                            {Array.from({ length: 6 }, (_, i) => (
                                <motion.ellipse
                                    key={i}
                                    cx={110}
                                    cy={290 - i * 26}
                                    rx={70}
                                    ry={18}
                                    fill="#facc15"
                                    stroke="#a16207"
                                    strokeWidth={4}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.4 + i * 0.18 }}
                                />
                            ))}
                            <text x={110} y={110} textAnchor="middle" fontSize={26} fontWeight={800} fill="#0f172a">
                                Dyrt å fortsette
                            </text>
                            <motion.path
                                d="M 250 260 L 250 120 Q 250 60 310 60 Q 370 60 370 120 L 370 170"
                                fill="none"
                                stroke={BLA}
                                strokeWidth={16}
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: 1.4, duration: 1 }}
                            />
                            <motion.polygon
                                points="345,165 395,165 370,205"
                                fill={BLA}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 2.3 }}
                            />
                            <motion.text
                                x={310}
                                y={300}
                                textAnchor="middle"
                                fontSize={26}
                                fontWeight={800}
                                fill={BLA}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 2.3 }}
                            >
                                Endre kurs
                            </motion.text>
                        </svg>
                    </div>
                )}
            </Flate>
        );
    }
    const OKONOMISK = '#b45309';
    const DIPLOMATISK = BLA;
    return (
        <Flate bakgrunn="#f1f5f9">
            <Overskrift>Verktøykassa</Overskrift>
            <div className="absolute flex flex-col gap-3" style={{ left: 40, top: 100, width: 330 }}>
                <div className="font-display font-black text-2xl" style={{ color: DIPLOMATISK }}>
                    Diplomatiske
                </div>
                <Verktoykort ikon={Undo2} tittel="Ambassadørene kalles hjem" tekst="kontakten brytes" farge={DIPLOMATISK} />
                {beat >= 6 && (
                    <>
                        <div className="font-display font-black text-2xl text-red-700 mt-4">Og våpenembargo</div>
                        <Verktoykort ikon={Crosshair} tittel="Ingen får selge våpen" tekst="til landet" farge={ROD} />
                    </>
                )}
            </div>
            {beat >= 3 && (
                <div className="absolute" style={{ left: 400, top: 100, width: 560 }}>
                    <div className="font-display font-black text-2xl mb-3" style={{ color: OKONOMISK }}>
                        Økonomiske
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Verktoykort ikon={Ban} tittel="Handelsforbud" tekst="ingen kjøper eller selger" farge={OKONOMISK} />
                        {beat >= 4 && (
                            <Verktoykort ikon={Droplet} tittel="Bestemte varer" tekst="for eksempel olje" farge={OKONOMISK} />
                        )}
                        {beat >= 4 && (
                            <Verktoykort ikon={Landmark} tittel="Ingen lån" tekst="stopp i pengestrømmen" farge={OKONOMISK} forsinkelse={0.6} />
                        )}
                        {beat >= 5 && (
                            <Verktoykort ikon={Snowflake} tittel="Frysing" tekst="penger låses" farge={OKONOMISK} />
                        )}
                        {beat >= 5 && (
                            <Verktoykort ikon={PlaneTakeoff} tittel="Reiseforbud" tekst="inn i landene bak sanksjonene" farge={OKONOMISK} forsinkelse={0.6} />
                        )}
                    </div>
                </div>
            )}
        </Flate>
    );
}

// ---------------------------------------------------------------- skyld (DOM på 1000x562)

function Skyld({ beat }: { beat: number }) {
    if (beat >= 3) {
        return (
            <Flate bakgrunn="#f1f5f9">
                <Overskrift>Human Rights Watch ba FN om</Overskrift>
                <div className="absolute flex flex-col gap-5" style={{ left: 150, top: 150, width: 700 }}>
                    <Rad ikon={Crosshair} farge={ROD} tittel="Våpen og militært utstyr" svar="Stopp" />
                    <Rad ikon={ShoppingBasket} farge="#0d9488" tittel="Vanlige varer" svar="Slipp inn" forsinkelse={0.9} />
                </div>
            </Flate>
        );
    }
    return (
        <Flate bakgrunn="#f1f5f9">
            <Overskrift>Human Rights Watch: begge parter hadde ansvar</Overskrift>
            <div className="absolute flex gap-6" style={{ left: 60, top: 130, width: 880 }}>
                <Part
                    tittel="Saddam Hussein og regjeringen"
                    tekst="brukte pengene på andre ting enn mat og medisiner"
                    vis={beat >= 1}
                />
                <Part tittel="Sikkerhetsrådet" tekst="måtte også ta sin del av ansvaret" vis={beat >= 2} />
            </div>
        </Flate>
    );
}

function Part({ tittel, tekst, vis }: { tittel: string; tekst: string; vis: boolean }) {
    return (
        <div
            className="flex-1 rounded-3xl bg-white shadow-xl px-6 py-5"
            style={{ borderTop: '10px solid #0f172a', minHeight: 250 }}
        >
            <div className="font-display font-black text-3xl text-slate-900 leading-tight">{tittel}</div>
            {vis && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="font-display font-bold text-2xl text-slate-700 mt-4 leading-snug"
                >
                    {tekst}
                </motion.div>
            )}
        </div>
    );
}

function Rad({
    ikon: Ikon,
    farge,
    tittel,
    svar,
    forsinkelse = 0.4,
}: {
    ikon: LucideIcon;
    farge: string;
    tittel: string;
    svar: string;
    forsinkelse?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: forsinkelse }}
            className="flex items-center gap-5 rounded-3xl bg-white shadow-xl px-6 py-5"
        >
            <Ikon size={52} color={farge} strokeWidth={2.4} />
            <div className="flex-1 font-display font-black text-3xl text-slate-900">{tittel}</div>
            <div
                className="rounded-2xl px-5 py-2 font-display font-black text-3xl text-white"
                style={{ background: farge }}
            >
                {svar}
            </div>
        </motion.div>
    );
}
