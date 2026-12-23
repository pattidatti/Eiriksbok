import type { VisualProps } from '../../types';
import { Plass, Tittel, Vis } from './FeilDeler';

/**
 * Argumentet som et byggverk: påstanden er en bjelke, grunnen er søylen under. Står søylen
 * ved siden av, faller bjelken. Til slutt en bro som ikke når over: feilslutningen.
 */

const TITLER = ['Påstand', 'Påstand + grunn = argument', 'Argumentasjonsfeil', 'Feilslutning'];

function Murstein({ b, h }: { b: number; h: number }) {
    const rader = Math.round(h / 40);
    return (
        <g>
            <rect x={-b / 2} y={0} width={b} height={h} fill="#c8744f" />
            {Array.from({ length: rader }, (_, r) => (
                <g key={r} stroke="#e9c3a6" strokeWidth={4}>
                    <path d={`M${-b / 2},${r * 40} h${b}`} />
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                        const x = -b / 2 + i * 90 + (r % 2 ? 45 : 90);
                        return x < b / 2 ? <path key={i} d={`M${x},${r * 40} v40`} /> : null;
                    })}
                </g>
            ))}
        </g>
    );
}

export function FeilBygg({ beat }: VisualProps<Record<string, never>>) {
    const faller = beat === 2;
    return (
        <div className="absolute inset-0" style={{ background: '#e8eef2' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full">
                <rect y={770} width={1600} height={130} fill="#b9c7a0" />
                <rect y={762} width={1600} height={10} fill="#8fa274" />
                <Tittel tekst={TITLER[beat] ?? ''} />

                {beat <= 2 && (
                    <>
                        <Plass x={faller ? 1310 : 800} y={beat === 0 ? 920 : 460}>
                            <Murstein b={faller ? 260 : 660} h={310} />
                            {beat === 1 && (
                                <g>
                                    <rect x={-300} y={95} width={600} height={140} rx={16} fill="#fffaf0" />
                                    <text y={152} textAnchor="middle" fontSize={42} fontWeight={700} fill="#1e293b">
                                        «Fordi vi følger bedre
                                    </text>
                                    <text y={206} textAnchor="middle" fontSize={42} fontWeight={700} fill="#1e293b">
                                        med etter en pause»
                                    </text>
                                </g>
                            )}
                            {faller && (
                                <g>
                                    <rect x={-105} y={120} width={210} height={80} rx={16} fill="#fffaf0" />
                                    <text y={176} textAnchor="middle" fontSize={46} fontWeight={700} fill="#1e293b">
                                        Grunn
                                    </text>
                                </g>
                            )}
                        </Plass>
                        <Plass x={faller ? 640 : 800} y={faller ? 612 : beat === 0 ? 400 : 395} rot={faller ? -11 : 0}>
                            <rect x={-480} y={-65} width={960} height={130} rx={18} fill="#1f5f78" />
                            <rect x={-480} y={-65} width={960} height={18} rx={9} fill="#3d86a3" />
                            <text y={22} textAnchor="middle" fontSize={50} fontWeight={700} fill="#ffffff">
                                {faller ? 'Påstand' : '«Vi bør få lengre friminutt»'}
                            </text>
                        </Plass>
                    </>
                )}
                <Vis vis={beat === 0} forsinkelse={0.5}>
                    {[480, 800, 1120].map((x) => (
                        <text key={x} x={x} y={650} textAnchor="middle" fontSize={110} fontWeight={700} fill="#c8744f">
                            ?
                        </text>
                    ))}
                </Vis>
                <Vis vis={beat === 1} forsinkelse={0.6}>
                    <text x={280} y={408} textAnchor="end" fontSize={42} fontWeight={700} fill="#1f5f78">
                        Påstand
                    </text>
                    <text x={430} y={630} textAnchor="end" fontSize={42} fontWeight={700} fill="#a04f2c">
                        Grunn
                    </text>
                </Vis>
                <Vis vis={faller} forsinkelse={0.9}>
                    <text x={620} y={300} textAnchor="middle" fontSize={46} fontWeight={700} fill="#b4232f">
                        Grunnen står ikke under påstanden
                    </text>
                </Vis>

                {beat >= 3 && (
                    <Vis vis>
                        <path d="M0,480 H520 L560,770 H0 Z" fill="#8a9a74" />
                        <path d="M1600,480 H1080 L1040,770 H1600 Z" fill="#8a9a74" />
                        <rect x={555} y={764} width={490} height={136} fill="#7fb6d1" />
                        <rect y={468} width={520} height={18} fill="#6f8058" />
                        <rect x={1080} y={468} width={520} height={18} fill="#6f8058" />
                        {/* Broen stopper på midten */}
                        <g fill="#8a5a30">
                            {[0, 1, 2, 3].map((i) => (
                                <rect key={i} x={500 + i * 54} y={450} width={46} height={26} rx={5} />
                            ))}
                        </g>
                        <path d="M490,476 H714" stroke="#5f3c1e" strokeWidth={10} />
                        <path
                            d="M735,440 Q900,320 1070,440"
                            fill="none"
                            stroke="#b4232f"
                            strokeWidth={9}
                            strokeDasharray="22 18"
                        />
                        <text x={900} y={320} textAnchor="middle" fontSize={46} fontWeight={700} fill="#b4232f">
                            følger ikke
                        </text>
                        <text x={250} y={570} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">
                            <tspan x={250}>Det du</tspan>
                            <tspan x={250} dy={56}>
                                startet med
                            </tspan>
                        </text>
                        <text x={1340} y={570} textAnchor="middle" fontSize={44} fontWeight={700} fill="#fff">
                            <tspan x={1340}>Det du ender</tspan>
                            <tspan x={1340} dy={56}>
                                opp med å si
                            </tspan>
                        </text>
                    </Vis>
                )}
            </svg>
        </div>
    );
}
