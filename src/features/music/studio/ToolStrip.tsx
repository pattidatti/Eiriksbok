import { useRef, useState } from 'react';
import { Check, Dices, RotateCcw } from 'lucide-react';
import { findKey } from '../latverksted/theory';
import { mapClip, newId, type Clip, type Note } from './model';
import { applyTool, toolsFor, type NoteTool } from './noteTools';
import { Picker, SmallButton } from './parts';
import { edit, get } from './store';

interface ToolStripProps {
    clip: Clip;
    keyId: string;
    drums: boolean;
    picked?: string[];
    /** Kalles med tonene hver gang verktøyet har regnet dem ut. */
    onMade?: (notes: Note[]) => void;
    onClose: () => void;
}

const startValues = (tool: NoteTool) => Object.fromEntries(tool.params.map((p) => [p.id, p.rest]));

/**
 * Verktøyene for toner. Et trykk virker med en gang, og knottene regner alltid ut på nytt fra
 * tonene slik de var. Da kan eleven skru til det låter bra.
 */
export function ToolStrip({ clip, keyId, drums, picked = [], onMade, onClose }: ToolStripProps) {
    const tools = toolsFor(drums);
    const [tool, setTool] = useState<NoteTool | null>(null);
    const [values, setValues] = useState<Record<string, number>>({});
    const [seed, setSeed] = useState(1);
    /** Tonene før verktøyet, og slik verktøyet etterlot dem. */
    const base = useRef<{ before: Note[]; after: Note[]; picked: string[]; tag: string } | null>(
        null
    );

    const apply = (next: NoteTool, v: Record<string, number>, roll: number) => {
        const now = base.current;
        const again = now && next.id === tool?.id && clip.notes === now.after;
        const from = again ? now : { before: clip.notes, picked, tag: `verktøy${newId()}` };
        const after = applyTool(
            next,
            {
                all: from.before,
                src: clip.src,
                key: findKey(keyId),
                drums,
                progression: get().progression,
                values: v,
                seed: roll,
            },
            from.picked
        );
        base.current = { ...from, after };
        edit((p) => mapClip(p, clip.id, (c) => ({ ...c, notes: after })), from.tag);
        onMade?.(after);
    };
    const choose = (next: NoteTool) => {
        const v = startValues(next);
        setTool(next);
        setValues(v);
        apply(next, v, seed);
    };
    const turn = (id: string, value: number) => {
        const v = { ...values, [id]: value };
        setValues(v);
        if (tool) apply(tool, v, seed);
    };
    const roll = () => {
        setSeed(seed + 1);
        if (tool) apply(tool, values, seed + 1);
    };
    const back = () => {
        const now = base.current;
        if (now && clip.notes === now.after) {
            edit((p) => mapClip(p, clip.id, (c) => ({ ...c, notes: now.before })), now.tag);
        }
        base.current = null;
        setTool(null);
    };

    return (
        <div data-verktoy className="shrink-0 border-t border-linje bg-band">
            <div className="flex items-center gap-3 overflow-x-auto px-3 py-1.5">
                {(['Endre', 'Lag'] as const).map((group) => (
                    <span key={group} className="flex shrink-0 items-center gap-1">
                        <span className="text-under font-bold text-dempet">{group}</span>
                        {tools
                            .filter((t) => t.group === group)
                            .map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    title={t.text}
                                    aria-pressed={tool?.id === t.id}
                                    onClick={() => choose(t)}
                                    className={`pressable focus-ring h-8 shrink-0 rounded-full px-2.5 text-under font-bold whitespace-nowrap pointer-coarse:h-11 ${tool?.id === t.id ? 'bg-aksent text-white' : 'bg-side text-blekk hover:bg-valgt'}`}
                                >
                                    {t.name}
                                </button>
                            ))}
                    </span>
                ))}
            </div>
            <div className="flex items-center gap-3 overflow-x-auto px-3 pb-1.5">
                {!tool && (
                    <span className="h-9 content-center text-under whitespace-nowrap text-dempet">
                        {picked.length > 0
                            ? 'Velg et verktøy. Det gjelder tonene du har merket.'
                            : 'Velg et verktøy, og skru til det låter bra.'}
                    </span>
                )}
                {tool?.params.map((p) =>
                    p.choices ? (
                        <Picker
                            key={p.id}
                            label={p.name}
                            value={String(Math.round(values[p.id]))}
                            onChange={(v) => turn(p.id, Number(v))}
                            options={p.choices.map((label, i) => ({ id: String(i), label }))}
                        />
                    ) : (
                        <label key={p.id} className="flex shrink-0 items-center gap-2 text-under">
                            <span className="font-bold text-blekk">{p.name}</span>
                            <input
                                type="range"
                                min={p.min}
                                max={p.max}
                                step={p.max > 1 ? 1 : 0.01}
                                value={values[p.id]}
                                onChange={(e) => turn(p.id, Number(e.target.value))}
                                onDoubleClick={() => turn(p.id, p.rest)}
                                className="h-5 w-24 cursor-pointer accent-aksent pointer-coarse:h-9 pointer-coarse:w-32"
                            />
                            <span className="w-10 text-dempet tabular-nums">
                                {p.show(values[p.id])}
                            </span>
                        </label>
                    )
                )}
                {tool?.dice && (
                    <SmallButton onClick={roll} title="Et nytt forslag">
                        <Dices className="size-4" /> Nytt
                    </SmallButton>
                )}
                <span className="ml-auto" />
                {tool && (
                    <SmallButton onClick={back} title="Tonene blir som før du valgte verktøyet">
                        <RotateCcw className="size-4" /> Som før
                    </SmallButton>
                )}
                <SmallButton on onClick={onClose}>
                    <Check className="size-4" /> Ferdig
                </SmallButton>
            </div>
        </div>
    );
}
