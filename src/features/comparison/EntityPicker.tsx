import React, { useState } from 'react';
import type { ManifestEntity } from './types';

interface EntityPickerProps {
    label: string;
    entities: ManifestEntity[];
    selected: string[];
    onToggle: (id: string) => void;
    maxSelected: number;
    minSelected: number;
}

// Fast epokerekkefølge for filosofi; religioner har ikke group og havner i én rad
const GROUP_ORDER = ['Antikken', 'Middelalderen', 'Opplysningstiden', 'Moderne'];

export const EntityPicker: React.FC<EntityPickerProps> = ({
    label,
    entities,
    selected,
    onToggle,
    maxSelected,
    minSelected,
}) => {
    const [hint, setHint] = useState<string | null>(null);

    const handleClick = (id: string) => {
        const isSelected = selected.includes(id);
        if (!isSelected && selected.length >= maxSelected) {
            setHint(`Fjern en først. Du kan velge ${maxSelected}.`);
            return;
        }
        if (isSelected && selected.length <= minSelected) {
            setHint(`Du må ha med minst ${minSelected}.`);
            return;
        }
        setHint(null);
        onToggle(id);
    };

    const hasGroups = entities.some((e) => e.group);
    const groups = hasGroups
        ? GROUP_ORDER.map((group) => ({
              group,
              items: entities.filter((e) => e.group === group),
          })).filter((g) => g.items.length > 0)
        : [{ group: null as string | null, items: entities }];

    return (
        <div className="flex flex-col gap-4">
            <h2 className="text-base font-bold text-blekk">
                {label}{' '}
                <span className="font-medium text-dempet">
                    ({minSelected} til {maxSelected})
                </span>
            </h2>
            {groups.map(({ group, items }) => (
                <div key={group ?? 'alle'}>
                    {group && <h3 className="mb-2 text-under text-dempet">{group}</h3>}
                    <div className="flex flex-wrap gap-2">
                        {items.map(({ id, name }) => {
                            const isSelected = selected.includes(id);
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() => handleClick(id)}
                                    className={`pressable focus-ring min-h-10 rounded-full px-4 text-under leading-tight font-bold transition-colors ${
                                        isSelected
                                            ? 'bg-blekk text-white'
                                            : 'bg-pille text-blekk hover:bg-valgt'
                                    }`}
                                >
                                    {name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}
            <p aria-live="polite" className="font-bold text-blekk empty:hidden">
                {hint}
            </p>
        </div>
    );
};
