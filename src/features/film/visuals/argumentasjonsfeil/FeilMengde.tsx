import type { VisualProps } from '../../types';
import { Dom, Plass, Tittel, Vis } from './FeilDeler';

/**
 * Mengdediagram over feilen til Erasmus: alt i den store ringen «kan ikke fly», men steiner,
 * mennesker og sykler er likevel tre forskjellige ting.
 */

const TITLER = [
    'Det stemmer: ingen av dem kan fly',
    'Én ting til felles er ikke nok',
    'En sykkel kan heller ikke fly',
    'Sanne grunner, feil konklusjon',
];

function Stein() {
    return (
        <g>
            <path d="M-95,60 L-110,5 L-60,-60 L25,-78 L95,-30 L108,40 L70,68 Z" fill="#8d949c" />
            <path d="M-60,-60 L25,-78 L10,-15 L-50,0 Z" fill="#aab1b8" />
            <path d="M25,-78 L95,-30 L10,-15 Z" fill="#bcc3c9" />
        </g>
    );
}

function Mor() {
    return (
        <g>
            <path d="M-95,150 Q-55,20 -38,-15 Q0,-40 38,-15 Q55,20 95,150 Z" fill="#b4532f" />
            <path d="M-45,150 L-22,15 H22 L45,150 Z" fill="#f6eedb" />
            <path d="M-36,-5 L-78,62 M36,-5 L78,62" stroke="#b4532f" strokeWidth={24} strokeLinecap="round" />
            <circle cx={-80} cy={70} r={13} fill="#efc6a4" />
            <circle cx={80} cy={70} r={13} fill="#efc6a4" />
            <circle cy={-72} r={44} fill="#efc6a4" />
            <path d="M-50,-66 Q-52,-128 0,-128 Q52,-128 50,-66 Q30,-98 0,-98 Q-30,-98 -50,-66 Z" fill="#fff" stroke="#d8cdb8" strokeWidth={3} />
            <circle cx={-15} cy={-72} r={5} fill="#241c1a" />
            <circle cx={15} cy={-72} r={5} fill="#241c1a" />
            <path d="M-12,-48 Q0,-56 12,-48" stroke="#a14a44" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
    );
}

function Sykkel() {
    return (
        <g fill="none" stroke="#1d4ed8" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
            <circle cx={-78} cy={30} r={50} stroke="#334155" />
            <circle cx={78} cy={30} r={50} stroke="#334155" />
            <path d="M-78,30 L-34,-40 H44 L0,32 L-34,-40 M0,32 H-78 M44,-40 L78,30 M44,-40 L36,-66 H62" />
            <path d="M-50,-58 H-18" stroke="#334155" strokeWidth={13} />
            <path d="M-34,-40 V-56" />
        </g>
    );
}

export function FeilMengde({ beat }: VisualProps<Record<string, never>>) {
    const b = Math.min(beat, 3);
    const slutt = b === 3;
    return (
        <div className="absolute inset-0" style={{ background: '#f7efdd' }}>
            <svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full">
                <Tittel tekst={TITLER[b]} />
                <Plass x={slutt ? 420 : 800} y={slutt ? 480 : 500} skala={slutt ? 0.6 : 1}>
                    <ellipse rx={650} ry={345} fill="#dcebe6" stroke="#0f766e" strokeWidth={8} />
                    <text y={-255} textAnchor="middle" fontSize={slutt ? 66 : 50} fontWeight={700} fill="#0f5c56">
                        Kan ikke fly
                    </text>
                    {b >= 1 && (
                        <g fill="#fffaf0" strokeWidth={6}>
                            <circle cx={-385} cy={10} r={175} stroke="#5b636b" />
                            <circle cx={385} cy={10} r={175} stroke="#b4532f" />
                            {b >= 2 && <circle cy={105} r={175} stroke="#1d4ed8" />}
                        </g>
                    )}
                    <g transform="translate(-385,5)">
                        <Stein />
                    </g>
                    <g transform="translate(385,-12) scale(0.95)">
                        <Mor />
                    </g>
                    <Vis vis={b >= 2} forsinkelse={0.3}>
                        <g transform="translate(0,95)">
                            <Sykkel />
                        </g>
                    </Vis>
                    {b === 1 && (
                        <text y={45} textAnchor="middle" fontSize={150} fontWeight={700} fill="#b4232f">
                            ≠
                        </text>
                    )}
                    {!slutt && b >= 1 && (
                        <g textAnchor="middle" fontSize={42} fontWeight={700}>
                            <text x={-385} y={150} fill="#4a5259">
                                Steiner
                            </text>
                            {b >= 2 && (
                                <text y={222} fill="#1d4ed8">
                                    Sykler
                                </text>
                            )}
                        </g>
                    )}
                </Plass>
                {!slutt && b >= 1 && (
                    <text x={1105} y={744} textAnchor="middle" fontSize={42} fontWeight={700} fill="#b4532f">
                        Mennesker
                    </text>
                )}
                <Vis vis={slutt} forsinkelse={0.4}>
                    {[
                        { t: 'Steiner kan ikke fly', ok: true, y: 270 },
                        { t: 'Moren kan ikke fly', ok: true, y: 430 },
                        { t: 'Moren er en stein', ok: false, y: 640 },
                    ].map((r) => (
                        <g key={r.t} transform={`translate(880,${r.y})`}>
                            <rect width={660} height={120} rx={22} fill="#fff" stroke={r.ok ? '#0f766e' : '#c62828'} strokeWidth={5} />
                            <text x={130} y={76} fontSize={48} fontWeight={700} fill="#1e293b">
                                {r.t}
                            </text>
                            <g transform="translate(66,60)">
                                <Dom ok={r.ok} />
                            </g>
                        </g>
                    ))}
                    <text x={880} y={610} fontSize={40} fontWeight={700} fill="#c62828">
                        Følger ikke:
                    </text>
                </Vis>
            </svg>
        </div>
    );
}
