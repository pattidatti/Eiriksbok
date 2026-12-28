import { create } from 'zustand';
import type { Project } from './model';
import { useCompact } from './screen';
import { useStudio } from './store';

/* Korte hint til nye elever, ett om gangen. Hvert hint går bort når eleven har gjort det. */

export type TipId = 'beat' | 'start' | 'endre' | 'lyd' | 'tid';

export const TIPS: { id: TipId; pc: string; mobil: string }[] = [
    {
        id: 'beat',
        pc: 'Trykk på en beat i biblioteket for å høre den. Pluss legger den i låta.',
        mobil: 'Trykk på pluss i ruta for å finne en beat.',
    },
    {
        id: 'start',
        pc: 'Start et klipp med trekanten i klippet. Trekantene til høyre starter hele raden.',
        mobil: 'Start et klipp med trekanten. Trekantene til høyre starter hele raden.',
    },
    {
        id: 'endre',
        pc: 'Dobbeltklikk på et klipp for å endre tonene eller rytmen.',
        mobil: 'Trykk på navnet på et klipp, og så på Endre, for å lage din egen rytme.',
    },
    {
        id: 'lyd',
        pc: 'Dobbeltklikk på navnet til et spor for å bytte lyd og legge på effekter.',
        mobil: 'Åpne Lyd nederst for å bytte lyd og legge på effekter.',
    },
    {
        id: 'tid',
        pc: 'Fornøyd? Legg radene etter hverandre, så blir de en hel låt.',
        mobil: 'Fornøyd? Gjør radene om til en hel låt.',
    },
];

const KEY = 'studio-tips';
function read(): string[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
    } catch {
        return [];
    }
}

export const useTips = create<{ done: string[] }>(() => ({ done: read() }));

function finish(ids: TipId[]): void {
    const { done } = useTips.getState();
    const fresh = ids.filter((id) => !done.includes(id));
    if (fresh.length === 0) return;
    const all = [...done, ...fresh];
    useTips.setState({ done: all });
    try {
        localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
        // Uten lagring kommer hintene igjen neste gang. Det tåler vi.
    }
}

/** Hintet som skal vises nå. Bare når rutenettet har plassen for seg selv. */
export function useTip(project: Project) {
    const done = useTips((s) => s.done);
    const compact = useCompact();
    const room = useStudio((s) => s.view === 'rute' && !s.panel && !(compact && s.browser));
    if (!room) return null;
    const filled = project.tracks.some((t) => t.slots.some(Boolean));
    const tip = TIPS.find(({ id }) => !done.includes(id) && !(id === 'beat' && filled));
    // Uten klipp gir de andre hintene ingen mening ennå.
    return tip && (tip.id === 'beat' || filled) ? tip : null;
}

export const closeTips = () => finish(TIPS.map(({ id }) => id));

useStudio.subscribe((now, before) => {
    // Bare det eleven gjør selv teller, ikke at et prosjekt åpnes.
    if (!now.project || now.project.id !== before.project?.id) return;
    if (now.past.length > 0 && now.project.tracks.some((t) => t.slots.some(Boolean)))
        finish(['beat']);
    if (now.launches > before.launches) finish(['beat', 'start']);
    if (now.panel === 'klipp' && now.clipId) finish(['endre']);
    if (now.panel === 'enheter') finish(['lyd']);
    if (now.view === 'tid') finish(['tid']);
});
