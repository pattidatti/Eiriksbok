// Tåkelandet (`/oving/taakelandet`): en stor, felles verden å utforske, bygge og slåss i.
// Konseptet: docs/Design documents/mmo-konsept.md

import { useEffect, useRef, useState } from 'react';
import { useLayout } from '../../context/LayoutContext';
import { Hud } from './hud';
import { hentSpiller, hentVerden, lagreSpiller, lagreVerden } from './lagring';
import { stoppLyd } from './lyd';
import { nySpiller } from './regler/spiller';
import { startVerden } from './samfunn';
import { ikoner } from './scene/ikoner';
import { Spill } from './spill';
import { Vinduer } from './vinduer';
import './taakelandet.css';

const beroring = () => matchMedia('(pointer: coarse)').matches;

export function TaakelandetPage() {
    const { setHideHeader } = useLayout();
    const lerret = useRef<HTMLCanvasElement>(null),
        overlegg = useRef<HTMLDivElement>(null);
    const [spill, settSpill] = useState<{ s: Spill; ikon: Record<string, string> } | null>(null);
    useEffect(() => {
        setHideHeader(true);
        return () => setHideHeader(false);
    }, [setHideHeader]);
    useEffect(() => {
        let s: Spill | null = null;
        // Vent ett bilde, så eleven ser at noe skjer mens landet bygges.
        const v = setTimeout(() => {
            const sp = hentSpiller() ?? nySpiller('Elev', Math.floor(Math.random() * 1e6));
            const svak = beroring() || (navigator.hardwareConcurrency ?? 4) <= 4;
            const gammel = hentVerden(),
                w = gammel?.w ?? startVerden();
            s = new Spill(lerret.current!, overlegg.current!, sp, w, !svak);
            // Verden venter ikke på deg: åtte timer borte er én dag i spillet.
            if (gammel) s.samfunn.varBorte(gammel.timer / 8);
            s.lagre = () => {
                lagreSpiller(sp);
                lagreVerden(w);
            };
            if (import.meta.env.DEV) (window as unknown as { __taake: Spill }).__taake = s;
            settSpill({ s, ikon: ikoner() });
            s.start();
        }, 60);
        const lagre = () => s?.lagre?.();
        window.addEventListener('pagehide', lagre);
        return () => {
            clearTimeout(v);
            window.removeEventListener('pagehide', lagre);
            s?.dispose();
            stoppLyd();
        };
    }, []);
    return (
        <div className="taake">
            <canvas ref={lerret} className="verden" />
            <div ref={overlegg} className="taake-overlegg" />
            {spill && (
                <>
                    <Hud s={spill.s} ikon={spill.ikon} beroring={beroring()} />
                    <Vinduer s={spill.s} ikon={spill.ikon} />
                </>
            )}
            <div className={`taake-start ${spill ? 'ut' : ''}`}>
                <strong>Tåkelandet</strong>
            </div>
        </div>
    );
}
