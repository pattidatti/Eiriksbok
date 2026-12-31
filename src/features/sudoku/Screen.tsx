import { useEffect, type ReactNode } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { ProgressBar } from '../../components/ui/Stats';
import { useLayout } from '../../context/LayoutContext';
import { useScrollLock } from '../../hooks/useScrollLock';

interface ScreenProps {
    title: string;
    /** 0 til 1. */
    progress: number;
    onClose: () => void;
    muted: boolean;
    onMute: () => void;
    board: ReactNode;
    /** Teksten som veileder eleven. */
    coach: ReactNode;
    /** Tallene og knappene. */
    controls: ReactNode;
}

/**
 * Hele skjermen mens eleven spiller. Ingenting ruller: brettet tar plassen som er igjen.
 * Står telefonen på høykant, ligger alt under hverandre. Ellers ligger brettet til venstre.
 */
export function Screen(props: ScreenProps) {
    const { title, progress, onClose, muted, onMute, board, coach, controls } = props;
    const { setHideHeader } = useLayout();
    useScrollLock(true);
    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);

    const icon =
        'pressable focus-ring grid size-11 shrink-0 place-items-center rounded-full text-blekk hover:bg-pille';
    return (
        <div className="fixed inset-0 z-40 flex h-dvh flex-col bg-side pb-[env(safe-area-inset-bottom)]">
            <header className="mx-auto flex w-full max-w-5xl items-center gap-2 px-2 py-1 sm:px-4">
                <button type="button" onClick={onClose} aria-label="Lukk" className={icon}>
                    <X className="size-6" />
                </button>
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-under leading-tight font-bold tracking-normal text-blekk">
                        {title}
                    </h1>
                    <div className="mt-1.5">
                        <ProgressBar value={progress} label="Så langt er du kommet" />
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onMute}
                    aria-label={muted ? 'Skru på lyd' : 'Skru av lyd'}
                    className={icon}
                >
                    {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
                </button>
            </header>
            <div className="mx-auto grid min-h-0 w-full max-w-5xl flex-1 grid-rows-[auto_minmax(0,1fr)_auto] gap-2 px-3 pb-3 landscape:grid-cols-[minmax(0,1fr)_minmax(17rem,24rem)] landscape:grid-rows-[minmax(0,1fr)_auto] landscape:gap-x-6 sm:px-4 landscape:sm:pb-5">
                <div
                    aria-live="polite"
                    className="flex h-28 min-h-0 flex-col justify-center overflow-y-auto text-[1.0625rem] leading-snug text-blekk landscape:col-start-2 landscape:h-auto landscape:justify-end landscape:lg:text-xl"
                >
                    <div className="my-auto text-pretty landscape:mb-2">{coach}</div>
                </div>
                <div className="min-h-0 landscape:col-start-1 landscape:row-span-2 landscape:row-start-1">
                    {board}
                </div>
                <div className="landscape:col-start-2">{controls}</div>
            </div>
        </div>
    );
}
