import type { InputHTMLAttributes } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

/** Ett skrivefelt med navn over: navn, kode, tittel. */
export function TextField({ label, className = '', ...rest }: TextFieldProps) {
    return (
        <label className="block">
            <span className="mb-2 block text-base font-bold text-blekk">{label}</span>
            <input
                type="text"
                className={`focus-ring h-13 w-full rounded-rad border-2 border-blekk bg-side px-4 text-lg font-bold text-blekk placeholder:font-medium placeholder:text-dempet ${className}`}
                {...rest}
            />
        </label>
    );
}
