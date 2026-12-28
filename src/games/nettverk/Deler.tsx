// Det kapitlene deler av knapper og kort.
import { useEffect, useState, type ReactNode } from 'react';
import { FastForward, Maximize, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { byttFullskjerm } from '../bryggen/ui/fullskjerm';
import { RUND } from './klasser';

export interface Styrbar {
    pause: boolean;
    fart: number;
    lyd: { isMuted: () => boolean; setMuted: (m: boolean) => void };
}

export function Knapper({
    scene,
    onMeny,
    children,
}: {
    scene: () => Styrbar | null;
    onMeny: () => void;
    children?: ReactNode;
}) {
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
            {children}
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

export function Kort({ children }: { children: ReactNode }) {
    return (
        <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-[#2a2833]/45 p-4">
            <div className="nv-papir m-auto w-full max-w-xl rounded-3xl bg-[#fffdf6] p-7 text-center">
                {children}
            </div>
        </div>
    );
}
