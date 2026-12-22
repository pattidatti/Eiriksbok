/** Lysstråler og støv som svever i et rom. Bare CSS, og stanser når filmen stanser. */
export function Stov({ playing }: { playing: boolean }) {
    const spill = playing ? 'running' : 'paused';
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <style>{`
                @keyframes stov { from { transform: translate(0,0); opacity: 0 }
                    25% { opacity: .8 } to { transform: translate(60px,-110px); opacity: 0 } }
            `}</style>
            {[8, 22, 37].map((l, i) => (
                <div
                    key={l}
                    className="absolute"
                    style={{
                        left: `${l}%`,
                        top: '-20%',
                        width: 90 + i * 30,
                        height: '130%',
                        transform: 'rotate(-24deg)',
                        background:
                            'linear-gradient(90deg, transparent, rgba(255,226,170,0.16), transparent)',
                        opacity: 1,
                    }}
                />
            ))}
            {Array.from({ length: 10 }, (_, i) => (
                <span
                    key={i}
                    className="absolute rounded-full"
                    style={{
                        left: `${(i * 37) % 100}%`,
                        top: `${18 + ((i * 53) % 80)}%`,
                        width: 2 + (i % 3),
                        height: 2 + (i % 3),
                        background: '#ffe9bd',
                        opacity: 0,
                        animation: `stov ${13 + (i % 5)}s linear ${-(i % 9)}s infinite`,
                        animationPlayState: spill,
                    }}
                />
            ))}
        </div>
    );
}
