import { Check } from 'lucide-react';
import { MISSIONS, useMissions, type Mission } from './missions';

const GROUPS = ['Rytme', 'Toner', 'Miks', 'Form'] as const;

export function MissionList({ onStart }: { onStart: (mission: Mission) => void }) {
    const done = useMissions((s) => s.done);
    return (
        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {GROUPS.map((group) => (
                <section key={group}>
                    <h3 className="mb-1.5 text-kort">{group}</h3>
                    <ul className="flex flex-col gap-1.5">
                        {MISSIONS.filter((m) => m.group === group).map((mission) => (
                            <li key={mission.id}>
                                <button
                                    type="button"
                                    onClick={() => onStart(mission)}
                                    className="pressable focus-ring flex w-full items-start gap-3 rounded-rad bg-band px-4 py-2.5 text-left hover:bg-pille"
                                >
                                    <span
                                        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 border-blekk ${done.includes(mission.id) ? 'bg-blekk text-white' : 'bg-side'}`}
                                    >
                                        {done.includes(mission.id) && (
                                            <Check
                                                className="size-3.5"
                                                strokeWidth={4}
                                                aria-label="Klart"
                                            />
                                        )}
                                    </span>
                                    <span>
                                        <span className="block font-bold text-blekk">
                                            {mission.name}
                                        </span>
                                        <span className="block text-under leading-snug text-dempet">
                                            {mission.text}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
