export interface SideMenuItem {
    id: string;
    label: string;
    count?: number;
}

interface SideMenuProps {
    /** Hva menyen velger mellom, for skjermleser og nedtrekkslista på telefon. */
    label: string;
    items: SideMenuItem[];
    active: string;
    onSelect: (id: string) => void;
}

/** Menyen til venstre på en hub. På smal skjerm blir den en nedtrekksliste. */
export function SideMenu({ label, items, active, onSelect }: SideMenuProps) {
    return (
        <>
            <label className="block lg:hidden">
                <span className="sr-only">{label}</span>
                <select
                    value={active}
                    onChange={(e) => onSelect(e.target.value)}
                    className="focus-ring h-12 w-full rounded-full border-2 border-blekk bg-side px-5 text-base font-bold text-blekk"
                >
                    {/* Ingenting valgt, for eksempel mens eleven søker. */}
                    {!items.some((i) => i.id === active) && <option value="">{label}</option>}
                    {items.map((item) => (
                        <option key={item.id} value={item.id}>
                            {item.label}
                            {item.count !== undefined ? ` (${item.count})` : ''}
                        </option>
                    ))}
                </select>
            </label>
            <nav aria-label={label} className="hidden lg:block">
                <ul className="flex flex-col gap-0.5">
                    {items.map((item) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => onSelect(item.id)}
                                aria-current={item.id === active ? 'true' : undefined}
                                className={`focus-ring flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3.5 text-left text-blekk transition-colors ${
                                    item.id === active
                                        ? 'bg-valgt font-bold'
                                        : 'font-medium hover:bg-band'
                                }`}
                            >
                                {item.label}
                                {item.count !== undefined && (
                                    <span className="text-sm font-medium text-dempet tabular-nums">
                                        {item.count}
                                    </span>
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
        </>
    );
}
