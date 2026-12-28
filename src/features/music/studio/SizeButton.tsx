import { useRef } from 'react';
import { AArrowUp, Minus, Plus } from 'lucide-react';
import { IconButton, SmallButton } from './parts';
import { changeScale, resetSizes, SCALES, useScale } from './size';

/** Mindre, større og tilbake. Brukes øverst på pc og i menyen på mobil. */
export function SizeSteps() {
    const scale = useScale();
    return (
        <div className="flex items-center gap-2">
            <IconButton
                label="Mindre (Ctrl + Alt + -)"
                disabled={scale === SCALES[0]}
                onClick={() => changeScale(-1)}
            >
                <Minus className="size-5" />
            </IconButton>
            <span className="w-16 text-center text-kort whitespace-nowrap tabular-nums">
                {Math.round(scale * 100)} %
            </span>
            <IconButton
                label="Større (Ctrl + Alt + +)"
                disabled={scale === SCALES[SCALES.length - 1]}
                onClick={() => changeScale(1)}
            >
                <Plus className="size-5" />
            </IconButton>
            <SmallButton onClick={resetSizes} title="Vanlig størrelse på alle feltene">
                Vanlig
            </SmallButton>
        </div>
    );
}

export function SizeButton() {
    const button = useRef<HTMLSpanElement>(null);
    const card = useRef<HTMLDivElement>(null);
    const open = () => {
        const box = button.current!.getBoundingClientRect();
        card.current!.style.top = `${box.bottom + 8}px`;
        card.current!.style.right = `${window.innerWidth - box.right}px`;
        card.current!.togglePopover();
    };
    return (
        <>
            <span ref={button}>
                <IconButton label="Størrelse på knapper og tekst" onClick={open}>
                    <AArrowUp className="size-5" />
                </IconButton>
            </span>
            <div
                ref={card}
                popover="auto"
                className="fixed inset-auto m-0 w-76 rounded-rad border-2 border-linje bg-side p-4 text-blekk shadow-lg"
            >
                <h2 className="mb-2 text-kort">Størrelse</h2>
                <SizeSteps />
                <p className="mt-3 text-under text-dempet">
                    Du kan også dra i kanten av biblioteket, sporene og feltet nederst.
                </p>
            </div>
        </>
    );
}
