import { useEffect, useRef } from 'react';
import { onHit } from './hits';
import { keyNames, KIT, padColor, type PadId, type Struck } from './kit';
import type { Stroke } from './practice';

interface PadsProps {
    pads: PadId[];
    onStroke: (stroke: Stroke) => void;
    /** Viser tastene. Skjules når eleven spiller på ekte trommer. */
    showKeys: boolean;
    /** Trommer der eleven også trenger åpen hi-hat. */
    withOpen?: boolean;
}

/** Trommene under banen. De er store nok for fingre, og lyser når noen slår. */
export function Pads({ pads, onStroke, showKeys, withOpen }: PadsProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    useEffect(
        () =>
            onHit(({ pad }) =>
                rootRef.current
                    ?.querySelector(`[data-pad="${pad}"]`)
                    ?.animate([{ transform: 'scale(0.93)' }, { transform: 'scale(1)' }], 140)
            ),
        []
    );

    const pad = (id: PadId, struck: Struck = { pad: id }) => (
        <button
            key={struck.open ? 'open' : id}
            type="button"
            data-pad={struck.open ? undefined : id}
            tabIndex={-1}
            aria-label={`Slå på ${struck.open ? 'åpen hi-hat' : KIT[id].the}`}
            onPointerDown={(e) => {
                e.preventDefault();
                onStroke({ struck, loud: 0.8, atMs: e.timeStamp });
            }}
            style={
                struck.open
                    ? { borderColor: padColor(id), color: padColor(id) }
                    : { background: padColor(id), borderColor: padColor(id) }
            }
            className="flex min-w-0 flex-1 cursor-pointer touch-none flex-col items-center justify-center rounded-xl border-3 px-0.5 leading-tight font-extrabold text-blekk select-none"
        >
            <span className="text-sm sm:hidden">{struck.open ? 'Åpen' : KIT[id].tiny}</span>
            <span className="hidden max-w-full truncate text-base sm:block">
                {struck.open ? 'Åpen' : KIT[id].short}
            </span>
            {showKeys && (
                <span className="hidden text-sm font-bold opacity-75 sm:block [@media(max-height:480px)]:hidden">
                    {struck.open ? 'E' : keyNames(id)}
                </span>
            )}
        </button>
    );

    const hands = pads.filter((id) => id !== 'kick');
    return (
        <div ref={rootRef} className="flex flex-col gap-2 pl-10">
            {hands.length > 0 && (
                <div className="flex h-18 gap-1.5 sm:gap-2 [@media(max-height:480px)]:h-13">
                    {hands.map((id) =>
                        id === 'hat' && withOpen ? (
                            <div key={id} className="flex min-w-0 flex-1 gap-1">
                                {pad(id)}
                                {pad(id, { pad: id, open: true })}
                            </div>
                        ) : (
                            pad(id)
                        )
                    )}
                </div>
            )}
            {pads.includes('kick') && (
                <div className="flex h-14 [@media(max-height:480px)]:h-10">{pad('kick')}</div>
            )}
        </div>
    );
}
