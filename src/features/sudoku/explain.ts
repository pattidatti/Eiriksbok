// Setter ord på et steg fra løseren. Først et lite dytt (hvor skal jeg se?), så hele grunnen.
// Markeringene på brettet hører sammen med teksten, så eleven ser det samme som hen leser.

import { conflicts, shapeOf, type Grid, type Unit, type UnitKind } from './grid';
import type { Mark, Step, Technique } from './solver';

export const UNIT: Record<UnitKind, { one: string; the: string; these: string }> = {
    row: { one: 'rad', the: 'raden', these: 'radene' },
    col: { one: 'kolonne', the: 'kolonnen', these: 'kolonnene' },
    box: { one: 'boks', the: 'boksen', these: 'boksene' },
};

const denne = (unit: Unit) => `denne ${UNIT[unit.kind].the}`;

/** Hva brettet skal vise i tillegg til tallene. */
export interface Marks {
    /** Lyst felt: her skal eleven se. */
    area?: number[];
    /** Gule ruter: grunnen, eller mønsteret eleven har funnet. */
    yellow?: number[];
    /** Ruta svaret skal i. */
    target?: number[];
    lines?: [number, number][];
    /** Notater med strek over. */
    struck?: Mark[];
}

/** Det første dyttet: hvor skal eleven se? Røper ikke svaret. */
export function nudge(step: Step): { text: string; marks: Marks } {
    const { technique, digits, unit, place } = step;
    const [a, b] = digits;
    const area = { area: unit.cells };
    switch (technique) {
        case 'last':
            return { text: `Se på ${denne(unit)}. Den er nesten full.`, marks: area };
        case 'box':
        case 'line':
            return {
                text: `Let etter ${a}. Hvor kan den stå i ${denne(unit)}?`,
                marks: area,
            };
        case 'only':
            return {
                text: 'Se på denne ruta. Hvor mange tall kan stå der?',
                marks: { target: [place!.cell] },
            };
        case 'point':
            return { text: `Se på ${a} i ${denne(unit)}. Hvor kan den stå?`, marks: area };
        case 'pair':
            return {
                text: `I ${denne(unit)} er det to ruter med helt like notater. Finner du dem?`,
                marks: area,
            };
        case 'hiddenPair':
            return {
                text: `Se etter ${a} og ${b} i ${denne(unit)}. Hvor kan de stå?`,
                marks: area,
            };
        case 'xwing':
            return {
                text: `Se på notatene for ${a} i disse to ${UNIT[unit.kind].these}.`,
                marks: { area: [...unit.cells, ...step.other!.cells] },
            };
    }
}

function reason(step: Step): string {
    const { technique, digits, unit, other, fromNotes } = step;
    const [a, b] = digits;
    const the = UNIT[unit.kind].the;
    switch (technique) {
        case 'last':
            return `I ${denne(unit)} mangler det bare ett tall. Alle de andre står der alt, så det må være ${a}.`;
        case 'box':
        case 'line':
            return fromNotes
                ? `Se på notatene i ${denne(unit)}. Det er bare én rute som har ${a}. Da må ${a} stå der.`
                : `${step.because.length === 1 ? `Den gule ${a} stenger` : `De gule ${a}-tallene stenger`} de andre tomme rutene i ${the}. Da er det bare én rute igjen til ${a}.`;
        case 'only':
            return fromNotes
                ? `Se på notatet i ruta. Bare ${a} er igjen, så da må det være ${a}.`
                : `De gule tallene står i samme rad, kolonne eller boks som ruta. Bare ${a} er ikke brukt, så det må være ${a}.`;
        case 'point':
            return unit.kind === 'box'
                ? `I ${denne(unit)} kan ${a} bare stå i de gule rutene, og de ligger på samme ${UNIT[other!.kind].one}. En av dem får ${a}, så resten av ${UNIT[other!.kind].the} kan ikke ha den.`
                : `I ${denne(unit)} kan ${a} bare stå i de gule rutene, og de ligger i samme boks. En av dem får ${a}, så resten av boksen kan ikke ha den.`;
        case 'pair':
            return `De gule rutene er tvillinger. Den ene får ${a} og den andre får ${b}. Da kan ingen andre ruter i ${the} ha dem.`;
        case 'hiddenPair':
            return `I ${denne(unit)} kan ${a} og ${b} bare stå i de to gule rutene. Da er begge rutene opptatt, og de andre notatene i dem kan strykes.`;
        case 'xwing': {
            const cross = unit.kind === 'row' ? 'kolonnene' : 'radene';
            return `I begge disse ${UNIT[unit.kind].these} har ${a} bare to plasser. Rutene lager et rektangel, og to av hjørnene får ${a}. Resten av de to ${cross} kan ikke ha den.`;
        }
    }
}

/** Hele forklaringen, med streker og gule ruter. */
export function why(step: Step): { text: string; marks: Marks } {
    const { technique, unit, other, place, pattern, because, lines, remove } = step;
    const area =
        technique === 'only'
            ? undefined
            : technique === 'xwing'
              ? [...unit.cells, ...other!.cells]
              : unit.cells;
    return {
        text: reason(step),
        marks: {
            area,
            yellow: place ? (technique === 'last' ? [] : because) : pattern,
            target: place ? [place.cell] : [],
            lines,
            struck: remove,
        },
    };
}

/** Navnet på knepet, slik eleven møter det i leksjonene. */
export const NAMES: Record<Technique, string> = {
    last: 'Siste tall',
    box: 'Streker',
    line: 'Én plass på linja',
    only: 'Bare ett tall passer',
    point: 'Pekefingeren',
    pair: 'Tvillinger',
    hiddenPair: 'Gjemte tvillinger',
    xwing: 'Rektangelet',
};

/** Hvorfor kan ikke tallet stå her? Tom `cells` betyr at ingen regel brytes. */
export function whyNot(grid: Grid, cell: number, digit: number): { text: string; cells: number[] } {
    const cells = conflicts(grid, cell, digit);
    if (cells.length === 0) {
        return {
            text: `${digit} bryter ingen regel her, men den skal stå et annet sted. Sjekk om flere tall kan passe i ruta.`,
            cells,
        };
    }
    const unit = shapeOf(grid).unitsOf[cell].find((one) => one.cells.includes(cells[0]))!;
    return {
        text: `Det står en ${digit} i ${UNIT[unit.kind].the} fra før. Se på den gule.`,
        cells,
    };
}
