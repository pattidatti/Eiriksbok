import { useEffect, useRef, useState } from 'react';
import { playLead, prepareLead } from '../audio/leadGuitar';
import type { Spot } from './Neck';
import { GUITAR, placeOnNeck } from './theory';

const ALL_NOTES = Array.from({ length: 40 }, (_, i) => 45 + i);

/** Sologitaren: spiller en tone og husker hvor på halsen den lyser. */
export function useSolo(position: [number, number]) {
    const [sounding, setSounding] = useState<(Spot & { midi: number }) | null>(null);
    const timer = useRef(0);
    useEffect(() => prepareLead(ALL_NOTES), []);
    useEffect(() => () => window.clearTimeout(timer.current), []);

    const playSpot = (spot: Spot) => {
        const midi = GUITAR[spot.string] + spot.fret;
        void playLead(midi);
        setSounding({ ...spot, midi });
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setSounding(null), 450);
    };
    const playMidi = (midi: number) => {
        const spot = placeOnNeck(midi, position);
        if (spot) playSpot(spot);
    };
    return { sounding, playSpot, playMidi };
}
