// Streken som fylles mens du lager noe.

import { useVelg } from '../brukspill';
import type { Spill } from '../spill';

export const Lagestrek = ({ s, ikon }: { s: Spill; ikon: Record<string, string> }) => {
    const q = useVelg(s, (sp) => sp.tavle.s.lager);
    if (!q) return null;
    return (
        <div className="taake-lager" role="status">
            <img src={ikon[q.ikon]} alt="" />
            <div>
                <span>
                    {q.navn}
                    {q.av > 1 && ` ${q.nr}/${q.av}`}
                </span>
                {/* Nøkkelen nullstiller streken for hver ting. Spillet fyller den. */}
                <i key={q.nr}>
                    <b ref={(el) => s.lager.fest(el)} />
                </i>
            </div>
            <button type="button" aria-label="Stopp" onClick={() => s.lager.avbryt()}>
                ×
            </button>
        </div>
    );
};
