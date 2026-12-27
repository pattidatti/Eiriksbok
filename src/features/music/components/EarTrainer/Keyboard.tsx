import { HIGHEST_KEY, LOWEST_KEY } from './logic/exercises';

interface KeyboardProps {
    /** Tangentene som er med i svaret. */
    marked: number[];
    /** Tangentene som klinger akkurat nå. */
    sounding: number[];
}

const BLACK = [1, 3, 6, 8, 10];
const NAMES: Record<number, string> = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'H' };

const KEYS = Array.from({ length: HIGHEST_KEY - LOWEST_KEY + 1 }, (_, i) => LOWEST_KEY + i);
const isBlack = (midi: number) => BLACK.includes(midi % 12);
const WHITE_KEYS = KEYS.filter((midi) => !isBlack(midi));
const WIDTH = 100 / WHITE_KEYS.length;

/** To oktaver piano som lyser når tonene spilles. */
export function Keyboard({ marked, sounding }: KeyboardProps) {
    const color = (midi: number, idle: string) => {
        if (sounding.includes(midi)) return 'bg-aksent text-white';
        return marked.includes(midi) ? 'bg-himmel text-blekk' : idle;
    };
    return (
        <div className="relative h-40 w-full" aria-hidden="true">
            <div className="flex h-full gap-0.5">
                {WHITE_KEYS.map((midi) => (
                    <span
                        key={midi}
                        className={`flex flex-1 items-end justify-center rounded-b-lg pb-2 text-base font-bold transition-colors duration-100 ${color(midi, 'bg-side text-dempet')}`}
                    >
                        {NAMES[midi % 12]}
                    </span>
                ))}
            </div>
            {KEYS.filter(isBlack).map((midi) => {
                const left = WHITE_KEYS.filter((white) => white < midi).length * WIDTH;
                return (
                    <span
                        key={midi}
                        className={`absolute top-0 h-[58%] -translate-x-1/2 rounded-b-md border-2 border-t-0 border-band transition-colors duration-100 ${color(midi, 'bg-blekk')}`}
                        style={{ left: `${left}%`, width: `${WIDTH * 0.68}%` }}
                    />
                );
            })}
        </div>
    );
}
