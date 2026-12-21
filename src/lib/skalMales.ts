// Porten for all bruksmåling: bare ekte besøk på den publiserte siden skal telles.
//
// Uten denne skrev dev-serveren og testskriptene rett i produksjonsdatabasen, og
// flertallet av «enhetene» i statistikken var hodeløse nettlesere.

const PRODUKSJONSVERT = 'bok.haaland.de';
const AV_NOKKEL = 'gravity_maaling_av';

const ROBOT = /bot\b|bot\/|crawl|spider|indexer|headless|lighthouse|mediapartners|google-|web preview|claude-user|perplexity/i;

export interface Besoker {
    vert: string;
    ua: string;
    webdriver: boolean;
    slaattAv: boolean;
}

export const erEkteBesok = ({ vert, ua, webdriver, slaattAv }: Besoker): boolean =>
    vert === PRODUKSJONSVERT && !webdriver && !slaattAv && !ROBOT.test(ua);

/**
 * Åpne siden med `?maaling=av` én gang for å holde din egen enhet utenfor
 * statistikken, og `?maaling=paa` for å slå den på igjen.
 */
const slaattAv = (): boolean => {
    try {
        const valg = new URLSearchParams(window.location.search).get('maaling');
        if (valg === 'av') localStorage.setItem(AV_NOKKEL, '1');
        if (valg === 'paa') localStorage.removeItem(AV_NOKKEL);
        return localStorage.getItem(AV_NOKKEL) === '1';
    } catch {
        return false;
    }
};

export const skalMales = (): boolean =>
    typeof window !== 'undefined' &&
    erEkteBesok({
        vert: window.location.hostname,
        ua: navigator.userAgent,
        webdriver: navigator.webdriver === true,
        slaattAv: slaattAv(),
    });
