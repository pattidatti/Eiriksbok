// Navnet på tingen du nettopp fikk, mens figuren holder den over hodet.

import type { Skattenytt } from './stand';
import { SJELDEN } from './regler/skatter';
import './skatter.css';

export function Skattelapp({ q }: { q: Skattenytt }) {
    return (
        <div className="taake-skatt" key={q.id} style={{ '--lys': q.farge } as React.CSSProperties}>
            <small>
                {SJELDEN[q.sjelden]} <i /> {q.nr} av {q.av}
            </small>
            <strong>{q.navn}</strong>
            <span>{q.om}</span>
        </div>
    );
}
