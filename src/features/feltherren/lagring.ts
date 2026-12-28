// Stjernene eleven har tatt. Ligger bare på elevens egen maskin.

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

/** Seire i fritt slag. For hver andre seier blir fienden sterkere. */
export const lagreFriSeier = () =>
    lagreStjerner('fri-seire', (lesStjerner()['fri-seire'] ?? 0) + 1);
