import { Search } from 'lucide-react';

const SHELL =
    'flex w-full items-center gap-3.5 rounded-full border-2 border-blekk bg-side text-left text-blekk';
const SIZES = {
    stor: 'h-16 px-6 text-lg',
    vanlig: 'h-12 px-5 text-base',
};

interface SearchFieldProps {
    /** Leses opp av skjermleser. */
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    size?: keyof typeof SIZES;
}

/** Søkefelt som filtrerer noe på samme side («Finn emne»). */
export function SearchField({
    label,
    value,
    onChange,
    placeholder,
    size = 'vanlig',
}: SearchFieldProps) {
    return (
        <label
            className={`${SHELL} ${SIZES[size]} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-aksent`}
        >
            <span className="sr-only">{label}</span>
            <Search aria-hidden className="h-5 w-5 shrink-0" strokeWidth={2.4} />
            <input
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="h-full min-w-0 flex-1 bg-transparent font-medium outline-none placeholder:text-dempet"
            />
        </label>
    );
}

interface SearchButtonProps {
    label: string;
    placeholder: string;
    onClick: () => void;
    size?: keyof typeof SIZES;
}

/** Ser ut som et søkefelt, men åpner det store søket over hele boka. */
export function SearchButton({ label, placeholder, onClick, size = 'stor' }: SearchButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className={`focus-ring cursor-text transition-colors hover:border-aksent ${SHELL} ${SIZES[size]}`}
        >
            <Search aria-hidden className="h-5.5 w-5.5 shrink-0" strokeWidth={2.4} />
            <span className="truncate font-medium text-dempet">{placeholder}</span>
        </button>
    );
}
