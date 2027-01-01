// Lappen som sier hva en ting er. Hold musa over et bilde, eller trykk på det.
//
// Alt som har `data-ting` (en ting fra sekken) eller `data-navn` får lapp. Den lytter ett sted, så trykket
// virker som før: et trykk på en krukke i beltet kaster den fortsatt, og lappen sier hvilken det var.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TING, type Tingen } from './regler/ting';

/** Så lenge står lappen etter et trykk med fingeren, i millisekunder. */
const TRYKKTID = 2200;
const KANT = 8;

type Lapp = { navn: string; om?: string; boks: DOMRect };

const les = (el: HTMLElement): Lapp => {
    const t = el.dataset.ting as Tingen | undefined,
        q = t ? TING[t] : undefined;
    return { navn: q?.navn ?? el.dataset.navn!, om: q?.om, boks: el.getBoundingClientRect() };
};

export const Navnelapp = () => {
    const [lapp, sett] = useState<Lapp | null>(null),
        boks = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let over: HTMLElement | null = null,
            klokke = 0,
            vakt = 0;
        const borte = () => {
            over = null;
            clearTimeout(klokke);
            clearInterval(vakt);
            sett(null);
        };
        const finn = (e: Event) =>
            (e.target as Element).closest?.<HTMLElement>('[data-ting], [data-navn]') ?? null;
        const inn = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            const el = finn(e);
            if (el === over) return;
            borte();
            if (!el) return;
            over = el;
            sett(les(el));
            // Vinduet kan lukkes mens musa står stille. Da kommer det ingen beskjed om det.
            vakt = window.setInterval(() => !el.isConnected && borte(), 200);
        };
        const trykk = (e: PointerEvent) => {
            const el = finn(e);
            if (e.pointerType === 'mouse') {
                // Tingen kan flytte seg av klikket, som i banken.
                if (el) requestAnimationFrame(() => !el.isConnected && borte());
                return;
            }
            borte();
            // `data-mus` er knapper med tegn på. Der viser vi navnet bare for musa.
            if (!el || el.dataset.mus !== undefined) return;
            sett(les(el));
            klokke = window.setTimeout(borte, TRYKKTID);
        };
        const ut = (e: PointerEvent) => e.pointerType === 'mouse' && !e.relatedTarget && borte();
        // Fanget på vei ned, for flere av knappene i spillet stopper trykket selv.
        window.addEventListener('pointerover', inn, true);
        window.addEventListener('pointerdown', trykk, true);
        window.addEventListener('pointerout', ut, true);
        window.addEventListener('wheel', borte, { capture: true, passive: true });
        window.addEventListener('keydown', borte, true);
        return () => {
            borte();
            window.removeEventListener('pointerover', inn, true);
            window.removeEventListener('pointerdown', trykk, true);
            window.removeEventListener('pointerout', ut, true);
            window.removeEventListener('wheel', borte, true);
            window.removeEventListener('keydown', borte, true);
        };
    }, []);

    // Over tingen og midt på, men aldri utenfor skjermen. Er det ikke plass over, legges den under.
    useLayoutEffect(() => {
        const el = boks.current;
        if (!el || !lapp) return;
        const { boks: b } = lapp,
            w = el.offsetWidth,
            h = el.offsetHeight,
            x = Math.max(KANT, Math.min(innerWidth - w - KANT, b.left + b.width / 2 - w / 2)),
            opp = b.top - h - KANT;
        el.style.left = `${x}px`;
        el.style.top = `${opp < KANT ? b.bottom + KANT : opp}px`;
    }, [lapp]);

    return (
        lapp && (
            <div ref={boks} className="taake-navnelapp" role="tooltip">
                <strong>{lapp.navn}</strong>
                {lapp.om && <span>{lapp.om}</span>}
            </div>
        )
    );
};
