import type { ReactNode } from 'react';

/** Båndet nederst på religionssidene: «Videre herfra». */
export function NextBand({ children }: { children: ReactNode }) {
    return (
        <section
            aria-label="Videre herfra"
            className="flex flex-col gap-5 rounded-flate bg-band p-5 sm:p-7"
        >
            <h2 className="text-seksjon text-blekk">Videre herfra</h2>
            {children}
        </section>
    );
}

/** Én rad i båndet: en liten overskrift og noen runde lenker. */
export function LinkGroup({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div>
            <h3 className="mb-2.5 text-kort text-blekk">{title}</h3>
            <div className="flex flex-wrap gap-2">{children}</div>
        </div>
    );
}
