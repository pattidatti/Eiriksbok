import type { ReactNode } from 'react';

export interface Choice<T extends string = string> {
    id: T;
    label: string;
    /** Liten forklaring under navnet: «8 stopp». */
    hint?: string;
    /** Tall etter navnet. */
    count?: number;
    disabled?: boolean;
}

interface BaseProps<T extends string> {
    /** Spørsmålet valgene svarer på: «Velg fag». */
    label: string;
    options: Choice<T>[];
    /** Beskjed under valgene. */
    children?: ReactNode;
}

interface SingleProps<T extends string> extends BaseProps<T> {
    value: T;
    onChange: (id: T) => void;
    multiple?: false;
    /** Lange valg blir en nedtrekksliste på telefon, der de ellers fyller skjermen. */
    listOnPhone?: boolean;
}

interface MultipleProps<T extends string> extends BaseProps<T> {
    multiple: true;
    value: T[];
    onChange: (ids: T[]) => void;
}

/**
 * En rad med runde valg: fag, nivå, lengde, filter.
 * Ett valg om gangen, eller flere med `multiple`.
 */
export function Choices<T extends string>(props: SingleProps<T> | MultipleProps<T>) {
    const { label, options, children } = props;

    const isOn = (id: T) => (props.multiple ? props.value.includes(id) : props.value === id);
    const pick = (id: T) => {
        if (!props.multiple) return props.onChange(id);
        props.onChange(
            props.value.includes(id) ? props.value.filter((v) => v !== id) : [...props.value, id]
        );
    };

    const pills = (
        <fieldset className="min-w-0">
            <legend className="mb-2.5 text-base font-bold text-blekk">{label}</legend>
            <div className="flex flex-wrap gap-2">
                {options.map(({ id, label: name, hint, count, disabled }) => {
                    const on = isOn(id);
                    return (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={on}
                            disabled={disabled && !on}
                            onClick={() => pick(id)}
                            className={`pressable focus-ring min-h-11 rounded-full px-4.5 py-1.5 text-left leading-tight font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                                on ? 'bg-blekk text-white' : 'bg-pille text-blekk hover:bg-valgt'
                            }`}
                        >
                            {name}
                            {count !== undefined && (
                                <span
                                    className={`ml-1.5 text-sm font-medium tabular-nums ${on ? 'text-himmel' : 'text-dempet'}`}
                                >
                                    {count}
                                </span>
                            )}
                            {hint && (
                                <span
                                    className={`block text-sm font-medium ${on ? 'text-himmel' : 'text-dempet'}`}
                                >
                                    {hint}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
            {children}
        </fieldset>
    );
    if (props.multiple || !props.listOnPhone) return pills;
    return (
        <>
            <div className="hidden sm:block">{pills}</div>
            <div className="sm:hidden">
                <SelectField
                    label={label}
                    value={props.value}
                    onChange={(id) => props.onChange(id as T)}
                    options={options}
                />
                {children}
            </div>
        </>
    );
}

interface SelectFieldProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: { id: string; label: string }[];
}

/** Nedtrekksliste. Brukes i stedet for Choices når det er flere enn ti valg. */
export function SelectField({ label, value, onChange, options }: SelectFieldProps) {
    return (
        <label className="block">
            <span className="mb-2.5 block text-base font-bold text-blekk">{label}</span>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="focus-ring h-12 w-full max-w-md rounded-full border-2 border-blekk bg-side px-5 text-base font-bold text-blekk"
            >
                {options.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}
