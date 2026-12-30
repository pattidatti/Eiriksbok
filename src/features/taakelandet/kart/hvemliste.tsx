// Lista ved siden av kartet i byen. Du trykker på den du leter etter, og så går pila dit.

import { skiltadresse } from '../drakt/skilttegn';
import { bystedene } from '../finnfram';
import type { Spill } from '../spill';

export const Hvemliste = ({ s, velg }: { s: Spill; velg: (id: string) => void }) => (
    <aside className="taake-finnhvem">
        <h3>Hvem leter du etter?</h3>
        <ul>
            {bystedene(s).map((q) => {
                const valgt = s.samfunn.merke?.id === q.id;
                return (
                    <li key={q.id}>
                        <button
                            type="button"
                            className={`naken ${valgt ? 'valgt' : ''}`}
                            aria-pressed={valgt}
                            onClick={() => velg(q.id)}
                        >
                            <img src={skiltadresse(`skilt:${q.id}`)} alt="" draggable={false} />
                            <span>
                                <b>{q.navn}</b>
                                <small>
                                    {q.hvem} · {q.gjor.toLowerCase()}
                                </small>
                            </span>
                        </button>
                    </li>
                );
            })}
        </ul>
    </aside>
);
