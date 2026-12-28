// Stjernene eleven har tatt. Ligger bare på elevens egen maskin.

import type { Felttog } from './felttog';

const NOKKEL = 'feltherren-v1';

export type Stjerner = Record<string, number>;

export const lesStjerner = (): Stjerner => {
    try {
        const raa = JSON.parse(localStorage.getItem(NOKKEL) ?? '{}');
        return raa && typeof raa === 'object' ? raa : {};
    } catch {
        return {};
    }
};

export const lagreStjerner = (id: string, antall: number): Stjerner => {
    const alle = lesStjerner();
    alle[id] = Math.max(alle[id] ?? 0, antall);
    try {
        localStorage.setItem(NOKKEL, JSON.stringify(alle));
    } catch {
        // Full eller stengt lagring: slaget teller likevel på skjermen.
    }
    return alle;
};

const FELTTOG = 'feltherren-felttog-v1';
export const lesFelttog = (): Felttog | null => {
    try {
        const f = JSON.parse(localStorage.getItem(FELTTOG) ?? 'null');
        return Array.isArray(f?.haer) && typeof f.etappe === 'number' ? f : null;
    } catch {
        return null;
    }
};
export const lagreFelttog = (f: Felttog) => {
    try {
        localStorage.setItem(FELTTOG, JSON.stringify(f));
    } catch {
        // Felttoget kan fortsatt spilles til siden lukkes.
    }
};

/** Seire i fritt slag. For hver andre seier blir fienden sterkere. */
export const lagreFriSeier = () =>
    lagreStjerner('fri-seire', (lesStjerner()['fri-seire'] ?? 0) + 1);
