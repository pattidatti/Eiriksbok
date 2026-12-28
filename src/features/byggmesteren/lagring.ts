// Hvilke brett som er klart, og minste steinmengde. Ligger bare på elevens egen maskin.

const NOKKEL = 'byggmesteren-v1';

export type Klart = Record<string, number>;

export const lesKlart = (): Klart => {
    try {
        const raa = JSON.parse(localStorage.getItem(NOKKEL) ?? '{}');
        return raa && typeof raa === 'object' ? raa : {};
    } catch {
        return {};
    }
};

export const lagreKlart = (klart: Klart) => {
    try {
        localStorage.setItem(NOKKEL, JSON.stringify(klart));
    } catch {
        // Stengt lagring, for eksempel i en sandkasse. Det huskes til siden lukkes.
    }
};

const STIL = 'byggmesteren-stil';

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
