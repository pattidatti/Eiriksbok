import { useEffect, useRef } from 'react';
import type { VisualProps } from '../../types';
import { Dom, Tittel, Vis } from './FeilDeler';

/**
 * Avsporing som et jernbanespor sett ovenfra: samtalen er et tog på vei til kjøkkenet, og
 * svaret legger om sporvekselen så toget havner hos hunden.
 */

const TITLER = ['Avsporing', 'Spørsmålet: kjøkkenet', 'Svaret: hunden', 'Et annet tema'];
const HOVED = 'M-40,330 H1190';
const SIDE = 'M-40,330 H480 C700,330 700,690 920,690 H1190';
/** Hvor langt på sidesporet lokomotivet står på hver beat. */
const MAL = [260, 440, 1240, 1240];
const VOGN = 150;

function Skinner({ d }: { d: string }) {
    return (
        <g fill="none">
            <path d={d} stroke="#8a6a48" strokeWidth={62} strokeDasharray="12 22" />
            <path d={d} stroke="#5b6168" strokeWidth={42} />
            <path d={d} stroke="#a7bb84" strokeWidth={30} />
            <path d={d} stroke="#8a6a48" strokeWidth={30} strokeDasharray="12 22" />
        </g>
    );
}

function Kjokken({ rotete }: { rotete: boolean }) {
    return (
        <g>
            <rect x={-150} y={20} width={300} height={90} rx={8} fill="#b98a5c" />
            <rect x={-160} y={4} width={320} height={22} rx={6} fill="#e8edf0" />
            <path d="M85,4 V-45 Q85,-72 58,-72 Q42,-72 42,-50" fill="none" stroke="#7b8790" strokeWidth={10} />
            {rotete &&
                [0, 1, 2, 3, 4].map((i) => (
                    <ellipse key={i} cx={-92 + (i % 2) * 10} cy={-6 - i * 17} rx={48 - i * 3} ry={10} fill={i % 2 ? '#dbe7ee' : '#fff'} stroke="#8fa3b0" strokeWidth={3} />
                ))}
            <path d="M-20,4 V-44 H22 V4 Z" fill="#7fb6d1" stroke="#4f8aa8" strokeWidth={4} />
            <path d="M22,-34 h14 v22 h-14" fill="none" stroke="#4f8aa8" strokeWidth={5} />
            <path d="M-110,60 q25,22 50,0" stroke="#8a5f38" strokeWidth={6} fill="none" />
        </g>
    );
}

function Hund() {
    return (
        <g fill="#a9743f">
            <path d="M-95,8 Q-130,-30 -118,-62" stroke="#a9743f" strokeWidth={16} fill="none" strokeLinecap="round" />
            <rect x={-100} y={-18} width={170} height={72} rx={34} />
            {[-82, -52, 30, 54].map((x) => (
                <rect key={x} x={x} y={36} width={20} height={64} rx={9} />
            ))}
            <circle cx={84} cy={-38} r={42} />
            <rect x={92} y={-40} width={60} height={34} rx={16} />
            <path d="M58,-68 Q40,-30 56,-6 Q76,-20 76,-62 Z" fill="#7c4f24" />
            <circle cx={96} cy={-48} r={6} fill="#241c1a" />
            <circle cx={150} cy={-30} r={9} fill="#241c1a" />
            <path d="M52,-2 Q70,14 92,6" stroke="#c62828" strokeWidth={11} fill="none" />
        </g>
    );
}

export function FeilSpor({ beat, playing }: VisualProps<Record<string, never>>) {
    const sti = useRef<SVGPathElement>(null);
    const vogner = useRef<(SVGGElement | null)[]>([]);
    const plass = useRef(120);
    const mal = MAL[Math.min(beat, 3)];

    useEffect(() => {
        let id = 0;
        let forrige = performance.now();
        const tegn = () => {
            const p = sti.current;
            if (!p) return;
            vogner.current.forEach((g, i) => {
                const s = plass.current - i * VOGN;
                const a = p.getPointAtLength(s + 10);
                const b = p.getPointAtLength(s - 10);
                const vinkel = (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI;
                g?.setAttribute('transform', `translate(${(a.x + b.x) / 2},${(a.y + b.y) / 2}) rotate(${vinkel})`);
            });
        };
        const gaa = (naa: number) => {
            const dt = playing ? Math.min((naa - forrige) / 1000, 0.05) : 0;
            forrige = naa;
            plass.current += (mal - plass.current) * (1 - Math.exp(-1.7 * dt));
            tegn();
            id = requestAnimationFrame(gaa);
        };
        id = requestAnimationFrame(gaa);
        return () => cancelAnimationFrame(id);
    }, [mal, playing]);

    return (
        <div className="absolute inset-0" style={{ background: '#a7bb84' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full">
                {[
                    [180, 620],
                    [330, 760],
                    [90, 790],
                    [560, 800],
                    [820, 190],
                    [420, 170],
                    [1000, 520],
                ].map(([x, y]) => (
                    <g key={x}>
                        <circle cx={x} cy={y} r={46} fill="#6f9657" />
                        <circle cx={x - 10} cy={y - 12} r={28} fill="#83a968" />
                    </g>
                ))}
                <path ref={sti} d={SIDE} fill="none" stroke="none" />
                <Skinner d={SIDE} />
                <Skinner d={HOVED} />

                <g transform="translate(1210,180)">
                    <rect width={350} height={300} rx={24} fill="#fffaf0" stroke={beat === 3 ? '#c62828' : '#5b6168'} strokeWidth={7} />
                    <g transform="translate(175,130)">
                        <Kjokken rotete />
                    </g>
                    <text x={175} y={282} textAnchor="middle" fontSize={42} fontWeight={700} fill="#1e293b">
                        Kjøkkenet
                    </text>
                </g>
                {beat >= 2 && (
                    <Vis vis>
                        <g transform="translate(1210,550)">
                            <rect width={350} height={280} rx={24} fill="#fffaf0" stroke="#b45309" strokeWidth={7} />
                            <g transform="translate(155,115)">
                                <Hund />
                            </g>
                            <text x={175} y={262} textAnchor="middle" fontSize={42} fontWeight={700} fill="#1e293b">
                                Hunden
                            </text>
                        </g>
                    </Vis>
                )}

                {[0, 1, 2].map((i) => (
                    <g
                        key={i}
                        ref={(g) => {
                            vogner.current[i] = g;
                        }}
                    >
                        <rect x={-66} y={-38} width={132} height={76} rx={i ? 12 : 26} fill={i ? '#e0b04a' : '#b4232f'} stroke="#3b2a20" strokeWidth={5} />
                        {i === 0 ? (
                            <>
                                <circle cx={28} r={17} fill="#3b2a20" />
                                <rect x={-52} y={-26} width={42} height={52} rx={8} fill="#7a1620" />
                            </>
                        ) : (
                            <rect x={-48} y={-20} width={96} height={40} rx={8} fill="#c4902e" />
                        )}
                    </g>
                ))}

                <Tittel tekst={TITLER[Math.min(beat, 3)]} />
                <Vis vis={beat === 1} forsinkelse={0.3}>
                    <g>
                        <rect x={120} y={155} width={860} height={110} rx={22} fill="#fffaf0" stroke="#1f5f78" strokeWidth={5} />
                        <text x={550} y={225} textAnchor="middle" fontSize={42} fontWeight={700} fill="#1e293b">
                            Hvorfor har du ikke ryddet kjøkkenet?
                        </text>
                    </g>
                </Vis>
                <Vis vis={beat === 2} forsinkelse={0.3}>
                    <g>
                        <rect x={60} y={490} width={560} height={170} rx={22} fill="#fffaf0" stroke="#b45309" strokeWidth={5} />
                        <text x={340} y={560} textAnchor="middle" fontSize={42} fontWeight={700} fill="#1e293b">
                            Du glemte å gå ut
                        </text>
                        <text x={340} y={618} textAnchor="middle" fontSize={42} fontWeight={700} fill="#1e293b">
                            med hunden i går!
                        </text>
                    </g>
                </Vis>
                <Vis vis={beat === 3} forsinkelse={0.6}>
                    <g>
                        <rect x={650} y={190} width={500} height={90} rx={20} fill="#c62828" />
                        <text x={930} y={250} textAnchor="middle" fontSize={42} fontWeight={700} fill="#fff">
                            Fortsatt rotete
                        </text>
                        <g transform="translate(705,235)">
                            <Dom ok={false} r={30} />
                        </g>
                    </g>
                </Vis>
            </svg>
        </div>
    );
}
