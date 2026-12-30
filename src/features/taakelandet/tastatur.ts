// Tastaturet på telefonen legger seg oppå siden uten å si fra til den. Derfor måler vi selv hvor mye av skjermen
// som er igjen, og legger vinduet der mens eleven skriver.

import type { FocusEvent } from 'react';

/** Under dette er det ikke plass til tittelen. */
const LAVT = 300;

/** Settes på et skrivefelt i et vindu. */
export const medTastatur = {
    onFocus: (e: FocusEvent<HTMLInputElement>) => {
        const bak = e.currentTarget.closest<HTMLElement>('.taake-bak'),
            syn = window.visualViewport;
        if (!bak || !matchMedia('(pointer: coarse)').matches) return;
        const passe = () => {
                // Vinduet ble lukket mens eleven skrev.
                if (!bak.isConnected) return ferdig();
                const h = syn?.height ?? innerHeight;
                bak.style.top = `${syn?.offsetTop ?? 0}px`;
                bak.style.bottom = 'auto';
                bak.style.height = `${h}px`;
                bak.classList.toggle('lav', h < LAVT);
            },
            ferdig = () => {
                bak.classList.remove('skriver', 'lav');
                bak.style.top = bak.style.bottom = bak.style.height = '';
                syn?.removeEventListener('resize', passe);
                syn?.removeEventListener('scroll', passe);
            };
        bak.classList.add('skriver');
        passe();
        syn?.addEventListener('resize', passe);
        syn?.addEventListener('scroll', passe);
        e.currentTarget.addEventListener('blur', ferdig, { once: true });
    },
};
