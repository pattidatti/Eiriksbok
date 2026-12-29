import { useEffect, useRef } from 'react';
import { showHit } from './hits';
import type { Stroke } from './practice';
import { strike, wake } from './sound';
import type { Saved } from './storage';

/* Slagene kommer fra flere steder (taster, el-trommer, mikrofon) og går til den delen av siden
   som er åpen akkurat nå: øvelsen, jammen, metronomen eller oppsettet. */

type Receiver = (stroke: Stroke) => void;
const receivers = new Set<Receiver>();

export const sendStroke = (stroke: Stroke) => receivers.forEach((receive) => receive(stroke));

export function useStrokes(receive: Receiver) {
    const latest = useRef(receive);
    useEffect(() => {
        latest.current = receive;
    });
    useEffect(() => {
        const mine: Receiver = (stroke) => latest.current(stroke);
        receivers.add(mine);
        return () => void receivers.delete(mine);
    }, []);
}

/** Skal eleven høre sine egne slag fra maskinen? */
export const hasOwnSound = ({ source, midiSound }: Saved) => source !== 'midi' || midiSound;

/** Et slag som bare skal låte og lyse, uten at noe teller poeng. */
export function freeStroke({ struck, loud }: Stroke, saved: Saved): void {
    if (!struck) return;
    if (hasOwnSound(saved)) void wake().then(() => strike(struck, loud));
    showHit({ pad: struck.pad, loud });
}
