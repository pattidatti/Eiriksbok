// Hvilke brett eleven har klart. Virker også der nettleseren nekter å lagre.

const NOKKEL = 'kureren-klart';

export const lesKlart = (): string[] => {
    try {
        const liste: unknown = JSON.parse(localStorage.getItem(NOKKEL) ?? '[]');
        return Array.isArray(liste) ? liste.filter((x) => typeof x === 'string') : [];
    } catch {
        return [];
    }
};

export const lagreKlart = (liste: string[]) => {
    try {
        localStorage.setItem(NOKKEL, JSON.stringify(liste));
    } catch {
        // Da huskes det bare til siden lukkes.
    }
};

const STIL = 'kureren-stil';

export const lesStil = (): string => {
    try {
        return localStorage.getItem(STIL) ?? '';
    } catch {
        return '';
    }
};

export const lagreStil = (id: string) => {
    try {
        localStorage.setItem(STIL, id);
    } catch {
        // Da huskes den bare til siden lukkes.
    }
};
