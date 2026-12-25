import { Link } from 'react-router-dom';

export interface Tab {
    id: string;
    label: string;
    to: string;
}

interface TabsProps {
    /** Hva fanene bytter mellom, for skjermleser. */
    label: string;
    items: Tab[];
    active: string;
    /** Bytter visning på samme side: tilbakeknappen hopper over fanebyttet. */
    replace?: boolean;
}

/** Rad med runde faner som er lenker. Den eleven står på er mørk. */
export function Tabs({ label, items, active, replace }: TabsProps) {
    return (
        <nav aria-label={label} className="flex flex-wrap gap-2">
            {items.map(({ id, label: name, to }) => (
                <Link
                    key={id}
                    to={to}
                    replace={replace}
                    preventScrollReset={replace}
                    aria-current={id === active ? 'page' : undefined}
                    className={`pressable focus-ring flex min-h-11 items-center rounded-full px-4.5 leading-tight font-bold no-underline transition-colors ${
                        id === active ? 'bg-blekk text-white' : 'bg-pille text-blekk hover:bg-valgt'
                    }`}
                >
                    {name}
                </Link>
            ))}
        </nav>
    );
}
