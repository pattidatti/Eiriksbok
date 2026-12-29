import type { PadId } from './kit';

/* Hvor hver tromme står på scenen. Hver tromme har sin egen stripe ovenfra, så det som faller,
   lander rett på den. Derfor står tammene på hver sin side av stortromma. */

export type Shape = 'cymbal' | 'drum' | 'kick';

export interface Slot {
    pad: PadId;
    shape: Shape;
    /** Midten av skinnet, der skivene lander. */
    x: number;
    y: number;
    /** Halve bredden på skinnet. */
    r: number;
    /** Kantene på stripa. Alt mellom dem regnes som denne tromma. */
    left: number;
    right: number;
}

export interface KitLayout {
    slots: Slot[];
    /** Der settet begynner. Over er det bare luft og skiver som faller. */
    top: number;
}

/** Bredden på stripa, og hvor langt ned i settet tromma står (0 øverst, 1 nederst). */
const PLACES: Record<PadId, { wide: number; down: number; shape: Shape }> = {
    crash: { wide: 1.1, down: 0.17, shape: 'cymbal' },
    hat: { wide: 1.05, down: 0.38, shape: 'cymbal' },
    snare: { wide: 1.2, down: 0.52, shape: 'drum' },
    tom1: { wide: 1, down: 0.26, shape: 'drum' },
    kick: { wide: 1.5, down: 0.6, shape: 'kick' },
    tom2: { wide: 1, down: 0.26, shape: 'drum' },
    floor: { wide: 1.25, down: 0.5, shape: 'drum' },
    ride: { wide: 1.15, down: 0.2, shape: 'cymbal' },
};

/** Fra venstre til høyre på scenen. */
const ORDER: PadId[] = ['crash', 'hat', 'snare', 'tom1', 'kick', 'tom2', 'floor', 'ride'];

const MAX_UNIT = 150;
/** Smalere enn dette viser vi bare trommene øvelsen bruker, så de blir store nok for en finger. */
export const NARROW = 640;

export function kitLayout(
    used: PadId[],
    width: number,
    height: number,
    /** Skiver faller over settet. Ellers får settet hele høyden. */
    falling: boolean
): KitLayout {
    const shown = width < NARROW ? ORDER.filter((id) => used.includes(id)) : ORDER;
    const kitH = falling ? Math.min(340, Math.max(150, height * 0.47)) : height;
    const top = height - kitH;
    const total = shown.reduce((sum, id) => sum + PLACES[id].wide, 0);
    const unit = Math.min(MAX_UNIT, (width - 12) / total);
    let at = (width - unit * total) / 2;
    const slots = shown.map((pad): Slot => {
        const { wide, down, shape } = PLACES[pad];
        const left = at;
        at += wide * unit;
        const most = kitH * (shape === 'kick' ? 0.37 : 0.29);
        return {
            pad,
            shape,
            x: (left + at) / 2,
            y: top + kitH * down,
            r: Math.min(most, wide * unit * 0.47),
            left,
            right: at,
        };
    });
    return { slots, top };
}

/** Hvor flate skinnene ser ut når du sitter bak settet. */
export const flatOf = (shape: Shape) => (shape === 'cymbal' ? 0.27 : 0.34);

/** Så smal er banen ved horisonten. */
const FAR = 0.42;
export const HORIZON = 14;

/** Et punkt på stripa ned mot tromma. 0 er ved horisonten, 1 er på skinnet. */
export function onLane({ x, y }: Slot, width: number, part: number) {
    const scale = FAR + (1 - FAR) * part;
    return {
        x: width / 2 + (x - width / 2) * scale,
        y: HORIZON + (y - HORIZON) * part,
        scale,
    };
}

/** Hvor langt ned en skive er kommet når det er så mye av synsfeltet igjen (0 til 1).
    Den går litt fortere mot slutten, som når noe nærmer seg. */
export const fallen = (left: number) => Math.max(0, 1 - left) ** 1.25;

/** Tromma under fingeren. Hele stripa ved settet teller, så det er lett å treffe. */
export function slotAt({ slots, top }: KitLayout, x: number, y: number): Slot | null {
    if (y < top - 12) return null;
    return slots.find(({ left, right }) => x >= left && x < right) ?? null;
}
