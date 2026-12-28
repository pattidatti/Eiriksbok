// Det kapitlene deler av knapper og kort.
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { FastForward, Maximize, Menu, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { byttFullskjerm } from '../bryggen/ui/fullskjerm';
import { erSmal, erStaaende, RUND } from './klasser';

const lytt = (f: () => void) => {
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
};
/** Oppsettet for små skjermer. Følger med når telefonen snus eller brettes ut. */
export const useSkjerm = () =>
    useSyncExternalStore(lytt, () => (!erSmal() ? 'stor' : erStaaende() ? 'staaende' : 'liggende'));

export interface Styrbar {
    pause: boolean;
    fart: number;
    lyd: { isMuted: () => boolean; setMuted: (m: boolean) => void };
}

export function Knapper({
    scene,
    onMeny,
    children,
    smal = false,
}: {
    scene: () => Styrbar | null;
    onMeny: () => void;
    children?: ReactNode;
    /** Bare pause og fart synes. Resten ligger bak en menyknapp. */
    smal?: boolean;
}) {
    const [meny, setMeny] = useState(false);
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
    const mer = (
        <>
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
            {/* iPhone har ikke fullskjerm i nettleseren */}
            {document.fullscreenEnabled && (
                <button
                    type="button"
                    className={RUND}
                    onClick={() => void byttFullskjerm()}
                    aria-label="Fullskjerm"
                >
                    <Maximize size={20} />
                </button>
            )}
            <button type="button" className={RUND} onClick={onMeny} aria-label="Til menyen">
                <X size={20} />
            </button>
        </>
    );
    return (
        <div className={smal ? 'relative flex gap-1.5' : 'absolute right-3 top-3 flex gap-2'}>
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
            {smal ? (
                <>
                    <button
                        type="button"
                        className={`${RUND} ${meny ? '!bg-[#ffc928]' : ''}`}
                        aria-expanded={meny}
                        aria-label="Flere knapper"
                        onClick={() => setMeny(!meny)}
                    >
                        <Menu size={20} />
                    </button>
                    {meny && (
                        <div className="absolute right-0 top-[50px] z-20 flex flex-col gap-1.5">
                            {mer}
                        </div>
                    )}
                </>
            ) : (
                mer
            )}
        </div>
    );
}

export function Kort({ children }: { children: ReactNode }) {
    return (
        <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-[#2a2833]/45 p-4">
            <div className="nv-papir m-auto w-full max-w-xl rounded-3xl bg-[#fffdf6] p-7 text-center max-sm:p-4">
                {children}
            </div>
        </div>
    );
}
