// Lab: årene i krig. Eleven drar tida framover og ser sin egen gård gro igjen mens naboen vokser.
import { useState } from 'react';
import { useStepSounds } from '../../../hooks/useStepSounds';
import { Labramme, Svar, Videre } from '../deler';
import { Figur } from '../Figur';

const AAR = 16;
/** Hvor langt noe er kommet, når det starter og slutter på hver sin tid. */
const del = (t: number, fra: number, til: number) =>
    Math.min(1, Math.max(0, (t - fra) / (til - fra)));

const UGRESS = Array.from({ length: 34 }, (_, i) => ({
    x: 58 + ((i * 61) % 282),
    y: 292 + ((i * 37) % 88),
    fra: ((i * 7) % 20) / 32,
    h: 20 + ((i * 13) % 26),
}));

export function Gaard({ onFerdig }: { onFerdig: () => void }) {
    const lyd = useStepSounds();
    const [aar, setAar] = useState(0);
    const [hjemme, setHjemme] = useState(false);
    const [svar, setSvar] = useState<'meg' | 'nabo' | null>(null);
    const t = aar / AAR;

    const dra = (n: number) => {
        setAar(n);
        if (n === AAR) {
            lyd.play('advance');
            setHjemme(true);
        }
    };
    const velg = (hvem: 'meg' | 'nabo') => {
        if (!hjemme || svar === 'nabo') return;
        lyd.play(hvem === 'nabo' ? 'correct' : 'incorrect');
        setSvar(hvem);
    };
    const trykk = (hvem: 'meg' | 'nabo', navn: string) =>
        hjemme
            ? {
                  role: 'button',
                  tabIndex: 0,
                  'aria-label': navn,
                  onClick: () => velg(hvem),
                  onKeyDown: (e: React.KeyboardEvent) => e.key === 'Enter' && velg(hvem),
                  className: 'cursor-pointer',
              }
            : {};

    return (
        <Labramme
            oppgave={
                hjemme
                    ? 'Krigen er over. Hvem tjente på den? Trykk på gården.'
                    : 'Du er borte i krigen. Dra årene framover, og følg med på gården din.'
            }
            bunn={
                svar ? (
                    <Svar
                        bra={svar === 'nabo'}
                        tekst={
                            svar === 'nabo'
                                ? 'Ja. Naboen var rik nok til å bli hjemme. Han kjøpte jord og fikk slaver fra krigen til å jobbe der.'
                                : 'Se på gården din igjen. Ser det ut som du tjente på dette?'
                        }
                    >
                        {svar === 'nabo' && <Videre onClick={onFerdig}>Gå hjem</Videre>}
                    </Svar>
                ) : hjemme ? (
                    <p className="text-lg font-bold text-himmel">
                        Til venstre er din gård. Til høyre bor naboen.
                    </p>
                ) : (
                    <label className="flex flex-col gap-1">
                        <span className="text-lg font-bold">
                            {aar === 0 ? 'Dra meg' : aar === 1 ? '1 år i krig' : `${aar} år i krig`}
                        </span>
                        <input
                            type="range"
                            min={0}
                            max={AAR}
                            value={aar}
                            onChange={(e) => dra(Number(e.target.value))}
                            className="saken-drag"
                            style={{ '--fylt': `${t * 100}%` } as React.CSSProperties}
                        />
                    </label>
                )
            }
        >
            <svg
                viewBox="0 0 800 400"
                className="mx-auto max-h-[56vh] w-full rounded-flate"
                role="img"
                aria-label={`Gården din og naboens gård etter ${aar} år`}
            >
                <rect width="800" height="400" fill="#f6d9a2" />
                <circle
                    cx={90 + t * 620}
                    cy={92 - Math.sin(t * Math.PI) * 42}
                    r="30"
                    fill="#fff3c9"
                />
                <path d="M0 170 Q140 95 300 158 T560 140 T800 165 V260 H0Z" fill="#c7b06d" />
                <path d="M0 214 Q200 168 400 208 T800 200 V400 H0Z" fill="#9aa856" />

                {/* Din gård */}
                <g {...trykk('meg', 'Din gård')}>
                    <rect x="20" y="130" width="360" height="260" fill="transparent" />
                    <path
                        d="M40 272 H350 L376 392 H14 Z"
                        fill={`color-mix(in srgb, #8a7f4a ${t * 100}%, #b98b4e)`}
                    />
                    {Array.from({ length: 6 }, (_, r) => (
                        <path
                            key={r}
                            d={`M${56 - r * 6} ${284 + r * 18} H${338 + r * 5}`}
                            stroke="#e3b93f"
                            strokeWidth="10"
                            strokeDasharray="3 8"
                            strokeLinecap="round"
                            opacity={1 - del(t, 0.05 + r * 0.05, 0.4 + r * 0.05)}
                        />
                    ))}
                    <g>
                        <rect x="96" y="196" width="118" height="70" fill="#ead8b4" />
                        <rect x="140" y="222" width="28" height="44" fill="#6d4a2c" />
                        <rect x="182" y="214" width="18" height="18" fill="#4b3a2a" />
                        <path
                            d="M82 200 L155 150 L228 200 Z"
                            fill="#c0603a"
                            style={{
                                transformOrigin: '82px 200px',
                                transform: `rotate(${del(t, 0.5, 0.95) * 15}deg)`,
                            }}
                        />
                        {t > 0.45 && (
                            <path
                                d="M120 200 l10 22 l-7 12 l9 30"
                                stroke="#6b5637"
                                strokeWidth="3"
                                fill="none"
                                opacity={del(t, 0.45, 0.8)}
                            />
                        )}
                    </g>
                    {UGRESS.map((u, i) => {
                        const h = del(t, u.fra, u.fra + 0.36) * u.h;
                        return h > 0 ? (
                            <path
                                key={i}
                                d={`M${u.x} ${u.y} q-5 ${-h * 0.6} -9 ${-h} M${u.x} ${u.y} q0 ${-h * 0.7} 1 ${-h * 1.2} M${u.x} ${u.y} q5 ${-h * 0.5} 10 ${-h * 0.9}`}
                                stroke={i % 3 ? '#55702f' : '#6f8636'}
                                strokeWidth="4"
                                strokeLinecap="round"
                                fill="none"
                            />
                        ) : null;
                    })}
                    {hjemme && (
                        <g transform="translate(262 272) scale(0.82)">
                            <Figur drakt="#a3392a" kant="#7d2a1f" hode="hjelm" />
                        </g>
                    )}
                </g>

                {/* Naboen */}
                <g {...trykk('nabo', 'Naboens gård')}>
                    <rect x="410" y="110" width="380" height="280" fill="transparent" />
                    <path
                        d={`M${560 - del(t, 0.3, 1) * 138} 272 H790 V392 H${560 - del(t, 0.3, 1) * 150} Z`}
                        fill="#b98b4e"
                    />
                    {Array.from({ length: 6 }, (_, r) => (
                        <path
                            key={r}
                            d={`M${574 - del(t, 0.3, 1) * 138} ${286 + r * 18} H780`}
                            stroke="#f0c64a"
                            strokeWidth="11"
                            strokeDasharray="3 8"
                            strokeLinecap="round"
                        />
                    ))}
                    <g
                        style={{
                            transformOrigin: '660px 266px',
                            transform: `scale(${0.72 + t * 0.33})`,
                        }}
                    >
                        {[-1, 1].map((s) => (
                            <g key={s} opacity={del(t, 0.35, 0.6)}>
                                <rect
                                    x={s < 0 ? 548 : 708}
                                    y="212"
                                    width="64"
                                    height="54"
                                    fill="#f3e8cf"
                                />
                                <path
                                    d={
                                        s < 0
                                            ? 'M540 214 L580 190 L616 214Z'
                                            : 'M704 214 L740 190 L780 214Z'
                                    }
                                    fill="#b8512f"
                                />
                            </g>
                        ))}
                        <rect x="608" y="196" width="104" height="70" fill="#fbf3df" />
                        <path d="M596 200 L660 158 L724 200 Z" fill="#c75a35" />
                        {[616, 638, 672, 694].map((x) => (
                            <rect
                                key={x}
                                x={x}
                                y="202"
                                width="10"
                                height="64"
                                fill="#fff"
                                stroke="#d9c9a3"
                            />
                        ))}
                        <circle cx="660" cy="186" r="7" fill="#ffd34d" />
                    </g>
                    {[500, 572, 690, 752].map((x, i) => (
                        <g
                            key={x}
                            opacity={del(t, 0.4 + i * 0.13, 0.5 + i * 0.13)}
                            transform={`translate(${x} ${346 + (i % 2) * 26}) scale(0.55)`}
                        >
                            <Figur drakt="#8d8372" kant="#766c5c" />
                        </g>
                    ))}
                    {t > 0.25 && (
                        <g transform="translate(770 270) scale(0.66)">
                            <Figur drakt="#fff" kant="#8d2f6b" hode="krans" />
                        </g>
                    )}
                </g>

                <g fontWeight="800" fontSize="19" textAnchor="middle" fill="#fff">
                    <rect x="96" y="14" width="136" height="32" rx="16" fill="#10203f" />
                    <text x="164" y="36">
                        Din gård
                    </text>
                    <rect x="570" y="14" width="180" height="32" rx="16" fill="#10203f" />
                    <text x="660" y="36">
                        Den rike naboen
                    </text>
                </g>
            </svg>
        </Labramme>
    );
}
