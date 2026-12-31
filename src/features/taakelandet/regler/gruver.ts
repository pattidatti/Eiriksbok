// Gruvene. Hver av dem er et sted i landskapet med sin egen form: en gang inn i berget, en sprekk i isen, et krater.
// Malmen stikker ut av berget der noen har hakket, og ligger så tett at du kan gå fram og tilbake mens den kommer
// igjen. Alt ligger fast, så alle finner det samme. Hver gruve ligger ved den basen der du trenger malmen, se
// VERDENSPLAN.md, del 3. Samme kode i spillet og på tjeneren.

import { KNAUSEN } from './malm';
import type { Vekst } from './natur';

/** Et berg: til siden, fram mot veien, hvor bredt og hvor høyt. */
export type Fjell = [side: number, fram: number, r: number, h: number];
/** Malm i berget: hvilket berg, hvilken side av det i grader (0 er mot veien), hvor høyt oppe og hvor stor. */
type Aare = [slag: Vekst, fjell: number, vinkel: number, opp: number, s: number];
/** Ting folk har satt fra seg: hva, hvor og hvilken vei det vender i grader. */
type Pynt = [hva: Gruvesak, side: number, fram: number, vri: number];
export type Gruvesak =
    | 'gang'
    | 'glugge'
    | 'bukk'
    | 'vogn'
    | 'lykt'
    | 'haug'
    | 'stige'
    | 'bue'
    | 'kran'
    | 'ras'
    | 'dam'
    | 'hjul'
    | 'stillas'
    | 'ror'
    | 'skalle'
    | 'ribbein'
    | 'hul';
export type Gruve = {
    id: string;
    navn: string;
    /** Hvor den er, sagt slik at du finner den. */
    hvor: string;
    x: number;
    z: number;
    /** Retningen til veien. Den siden er åpen. */
    vend: number;
    /** Det du kommer for, og nivået i Grave det krever. */
    malm: Vekst;
    niva: number;
    /** Hva slags berg det er her. */
    berg:
        | 'knaus'
        | 'fjell'
        | 'is'
        | 'basalt'
        | 'taake'
        | 'aske'
        | 'skifer'
        | 'irr'
        | 'rust'
        | 'obsidian'
        | 'geode'
        | 'bein'
        | 'krystall'
        | 'stubbe';
    fjell: Fjell[];
    aarer: Aare[];
    pynt: Pynt[];
    /** Skinnene, fra den ene enden til den andre. */
    skinner?: [side: number, fram: number][];
};
/** Så langt ut går det som hører til gruva. */
export const GRUVERAD = 21;
// prettier-ignore
export const GRUVER: Gruve[] = [
    // En kobberknaus folk har spist seg inn i fra alle kanter.
    { id: 'kobber', navn: 'Kobbergruva', hvor: 'rett utenfor vestporten', ...KNAUSEN, vend: 5.1, malm: 'kobber', niva: 1, berg: 'knaus',
        fjell: [[0, -3, 4.6, 5.2], [-5, -5, 3.8, 3.6], [4.8, -5.4, 3.6, 4], [8.6, -1.6, 2.2, 2.1], [-8.6, 1.2, 2.3, 2]],
        aarer: [['kobber', 0, 28, 0, 1.2], ['kobber', 0, -34, 0.9, 1.05], ['kobber', 1, -25, 0, 1.1], ['kobber', 4, 60, 0, 1], ['kobber', 3, -50, 0, 1.05], ['kobber', 2, 95, 0.2, 1],
            ['kobber', 1, 215, 0, 1.1], ['kobber', 2, 170, 0, 1.15], ['stein', 4, -40, 0, 0.9]],
        pynt: [['haug', 5.8, 5.2, 0], ['vogn', 1.2, 6.2, 70], ['lykt', -4.6, 3.6, 20], ['stige', 1.4, 1.1, 8]] },
    // Stollen: en gang inn i fjellet, med skinner ut.
    { id: 'jern', navn: 'Jerngruva', hvor: 'ved Passet på Fjellet', x: -122, z: -1687, vend: 1.57, malm: 'jern', niva: 12, berg: 'fjell',
        fjell: [[0, -10.5, 6.6, 8.5], [-7.6, -7.6, 5, 6.4], [7.8, -8.4, 5.2, 7], [-12, -0.6, 3.8, 4], [12.6, -2.4, 3.6, 3.6], [7.6, 7.2, 2, 1.7]],
        aarer: [['jern', 1, 42, 0, 1.2], ['jern', 1, -8, 1.1, 1.05], ['jern', 3, 75, 0, 1.1], ['kobber', 3, 22, 0, 1], ['jern', 2, -44, 0, 1.15], ['jern', 2, 6, 0.9, 1.1],
            ['jern', 4, -82, 0, 1.1], ['kobber', 4, -25, 0, 0.95], ['jern', 5, 205, 0, 0.95], ['stein', 5, 60, 0, 0.85], ['jern', 3, -40, 0, 0.95]],
        pynt: [['gang', 0, -5.5, 0], ['vogn', 0, 3.6, 0], ['lykt', -3.1, -2.6, 0], ['haug', -5.4, 7, 0]],
        skinner: [[0, -6.4], [0, 0], [0.5, 5], [2.4, 10]] },
    // Glohullet: søylene i stupet har sprukket, og det gløder bak dem.
    { id: 'glo', navn: 'Glogruva', hvor: 'ved Askeveien i Ildlandet', x: 3438, z: -359, vend: 4.45, malm: 'varmestein', niva: 24, berg: 'basalt',
        fjell: [[1, -10.6, 5.6, 9], [-6.4, -9, 4.4, 6.6], [8.6, -9.6, 5, 7.6], [14, -5.4, 3.6, 4.4], [-11.4, -3.6, 3.2, 3.2], [-7.4, 6, 1.9, 1.5]],
        aarer: [['varmestein', 1, 30, 0, 1.15], ['varmestein', 1, -24, 0.3, 1.05], ['jern', 4, 85, 0, 1], ['varmestein', 4, 20, 0, 1], ['varmestein', 2, -36, 0, 1.2], ['varmestein', 2, 14, 0.6, 1.05],
            ['jern', 3, -70, 0, 1], ['varmestein', 3, -14, 0, 1.1], ['varmestein', 5, 150, 0, 0.95], ['jern', 5, 30, 0, 0.85], ['varmestein', 3, 50, 0, 1]],
        pynt: [['glugge', 1, -6.1, 0], ['bukk', 5.6, 4.6, 0], ['vogn', -1.6, 2.6, 60], ['lykt', -3.6, -3.4, 20]] },
    // Krateret: stjernene kom inn på skrå, pløyde opp bakken og smalt i berget.
    { id: 'stjerne', navn: 'Stjernegruva', hvor: 'ved Sørtåka', x: 5743, z: 2506, vend: 2.88, malm: 'stjernemalm', niva: 32, berg: 'taake',
        fjell: [[0.6, -10.4, 5.6, 7.4], [-7, -8.6, 4, 4.4], [8, -8, 4.2, 5], [-9.4, -1.4, 2.7, 2.3], [10.4, -0.4, 2.8, 2.4], [-7.6, 5.2, 2.2, 1.4], [8, 6.4, 2.2, 1.4]],
        aarer: [['stjernemalm', 0, -8, 0, 1.35], ['stjernemalm', 1, 34, 0.6, 1.05], ['jern', 1, -20, 0, 0.95], ['stjernemalm', 3, 72, 0, 1.1], ['stjernemalm', 5, 100, 0, 1], ['jern', 5, 20, 0, 0.9],
            ['stjernemalm', 6, -110, 0, 1.05], ['stjernemalm', 4, -78, 0, 1.1], ['edelstein', 4, -10, 0, 0.9], ['stjernemalm', 2, -40, 0.5, 1.15], ['stjernemalm', 2, 10, 0, 0.95]],
        pynt: [['bukk', 3.8, 1.6, 0], ['lykt', -3.4, 1.4, 0], ['vogn', -1.4, 7.2, 70], ['haug', 4.4, 9.6, 0]] },
    // Grotta: en hule der taket har rast, med krystaller i veggene.
    { id: 'edelstein', navn: 'Edelsteingruva', hvor: 'ved Glohavna i Ildlandet', x: 4530, z: 480, vend: 2.55, malm: 'edelstein', niva: 40, berg: 'aske',
        fjell: [[-7, 1, 4, 5.6], [-7.6, -6, 4.4, 6.4], [-1.4, -11.6, 5.2, 7.4], [6.6, -8.4, 4.6, 6.6], [8.4, -1, 4.2, 5.8], [9.4, 6.4, 3, 2.6]],
        aarer: [['edelstein', 0, 75, 0, 1.1], ['jern', 0, 5, 0, 0.95], ['edelstein', 1, 65, 0.5, 1.15], ['edelstein', 2, -22, 0, 1.2], ['jern', 2, 26, 1, 0.9], ['edelstein', 3, -62, 0, 1.15],
            ['jern', 3, -12, 0.2, 0.9], ['edelstein', 4, -100, 0.4, 1.1], ['edelstein', 4, -48, 0, 1.05], ['jern', 5, -110, 0, 0.95], ['edelstein', 5, -30, 0, 1]],
        pynt: [['bue', 0.6, 0.6, 0], ['lykt', -2.4, 5.6, 0], ['vogn', 3.6, 7, 30], ['haug', -6.4, 8.4, 0]] },
    // Istunga: breen kommer ned mellom berga, og under den er det en hule av is.
    { id: 'frost', navn: 'Frostgruva', hvor: 'ved Isen på Fjellet', x: 1835, z: -2622, vend: 3.14, malm: 'is', niva: 8, berg: 'is',
        fjell: [[0, -10.4, 6, 9], [-7.6, -7.6, 4.6, 6.4], [7.8, -8, 4.8, 7], [-11.4, -0.4, 3.6, 4], [11.6, -1, 3.4, 3.8], [-7.6, 7, 2.3, 1.8]],
        aarer: [['is', 1, 44, 0, 1.2], ['edelstein', 1, -6, 0.5, 0.95], ['is', 3, 78, 0, 1.15], ['jern', 3, 24, 0, 0.95], ['is', 2, -44, 0, 1.2], ['is', 2, 4, 0.4, 1.1],
            ['is', 4, -84, 0, 1.15], ['edelstein', 4, -26, 0, 0.95], ['is', 5, 160, 0, 1], ['jern', 5, 40, 0, 0.85], ['is', 3, -32, 0, 1]],
        pynt: [['glugge', 0, -5.7, 0], ['lykt', -3.4, -3, 0], ['vogn', 3.4, 4.6, 30], ['haug', 7, 8, 0]] },
    // Steinbruddet: folk har saget blokker ut av skrenten i generasjoner, og den står igjen som en trapp.
    { id: 'trappene', navn: 'Trappebruddet', hvor: 'ved Åsene', x: 1708, z: -316, vend: 0, malm: 'kobber', niva: 1, berg: 'skifer',
        fjell: [[0, -9.8, 6.4, 8.4], [-9, -7.6, 4.6, 5.4], [9.2, -8, 5, 6.6], [-11.8, 1.6, 2.9, 2.6], [12, 1.8, 3, 3]],
        aarer: [['kobber', 0, 23, 0, 1.15], ['kobber', 0, -23, 0, 1.1], ['kobber', 1, 24, 0, 1.05], ['kobber', 1, -22, 0, 1], ['kobber', 2, -24, 0, 1.15], ['kobber', 2, 22, 0, 1.05],
            ['kobber', 3, 92, 0, 1.1], ['stein', 3, 0, 0, 0.9], ['kobber', 4, -92, 0, 1.1], ['stein', 4, 4, 0, 0.9]],
        pynt: [['stige', 0, -4.5, 0], ['kran', 4.4, 0.6, 20], ['vogn', -3.4, 3.6, 50], ['lykt', -5.4, -0.6, 0], ['haug', -6.4, 8, 0]] },
    // Den druknede gruva: vannet kom inn, taket raste, og folk gikk hjem.
    { id: 'dammen', navn: 'Den druknede gruva', hvor: 'ved Elva', x: -1148, z: 476, vend: 3.14, malm: 'kobber', niva: 1, berg: 'irr',
        fjell: [[-1, -9.6, 5.8, 6.6], [-8.6, -6, 4.4, 4.4], [7.6, -7.8, 4.6, 5.2], [-10.8, 2.6, 2.9, 2.6], [11, 0.6, 3, 2.8], [6.6, 8, 1.8, 1.5]],
        aarer: [['kobber', 0, 38, 0, 1.1], ['kobber', 0, -34, 0, 1.05], ['kobber', 1, 46, 0, 1.15], ['kobber', 1, -4, 0, 1], ['kobber', 2, -38, 0, 1.15], ['kobber', 2, 8, 0, 1.05],
            ['kobber', 3, 78, 0, 1.1], ['stein', 3, 14, 0, 0.9], ['kobber', 4, -82, 0, 1.1], ['stein', 4, -20, 0, 0.9], ['kobber', 5, 200, 0, 0.95]],
        pynt: [['ras', -1, -5.6, 0], ['dam', -0.6, 1.6, 0], ['hjul', 6.6, -1.4, 62], ['haug', -5.6, 8, 0]] },
    // Stillaset: malmen sitter høyt i den røde veggen, så de har bygd seg oppover.
    { id: 'stillaset', navn: 'Stillasgruva', hvor: 'ved Fossen på Fjellet', x: -1684, z: -2396, vend: 3.14, malm: 'jern', niva: 12, berg: 'rust',
        fjell: [[0, -11.4, 7.2, 10.4], [-9.4, -7.4, 4.8, 6], [9.4, -7.8, 4.8, 6.8], [-12.2, 1, 3.2, 3.2], [12.2, 0.6, 3.2, 3], [-6.4, 8.2, 1.9, 1.6]],
        aarer: [['jern', 0, 42, 0, 1.15], ['jern', 0, -42, 0, 1.15], ['jern', 1, 40, 0, 1.1], ['kobber', 1, -8, 0, 1], ['jern', 2, -40, 0, 1.15], ['jern', 2, 8, 0.6, 1.05],
            ['jern', 3, 78, 0, 1.1], ['kobber', 3, 20, 0, 0.95], ['jern', 4, -80, 0, 1.1], ['jern', 4, -24, 0, 1], ['jern', 5, 160, 0, 0.95]],
        pynt: [['stillas', 0, -4.9, 0], ['vogn', 3.6, 1.4, 40], ['lykt', -4.6, -2.4, 0], ['haug', 6, 7.4, 0]] },
    // Lavarøret: et rør av svart glass som lavaen rant ut gjennom.
    { id: 'lavaroret', navn: 'Lavarøret', hvor: 'på veien mot Krateret i Ildlandet', x: 3796, z: -900, vend: 4.32, malm: 'varmestein', niva: 24, berg: 'obsidian',
        fjell: [[0, -10.6, 6.6, 8.6], [-8.4, -8, 4.8, 8.6], [8.6, -8.4, 4.8, 7], [-12, -0.8, 3.5, 5.4], [12.2, -1, 3.4, 4.6], [7.6, 7.4, 2, 2.2]],
        aarer: [['varmestein', 1, 44, 0, 1.15], ['varmestein', 1, -8, 0, 1.05], ['varmestein', 2, -42, 0, 1.15], ['jern', 2, 8, 0, 0.95], ['varmestein', 3, 76, 0, 1.1], ['varmestein', 3, 22, 0, 1],
            ['varmestein', 4, -82, 0, 1.1], ['jern', 4, -26, 0, 0.95], ['varmestein', 5, 205, 0, 0.95], ['varmestein', 3, -36, 0, 1]],
        pynt: [['ror', 0, -5.8, 0], ['vogn', 4.2, 2.6, 60], ['lykt', -5, -1.6, 0], ['bukk', -4.4, 6, 0]] },
    // Geoden: en stein så stor som et hus, delt på midten, med krystaller inni.
    { id: 'geoden', navn: 'Geoden', hvor: 'på platået over Glohavna i Ildlandet', x: 5000, z: 772, vend: 0.39, malm: 'edelstein', niva: 40, berg: 'geode',
        fjell: [[0, -7.4, 6.6, 9.4], [-9.8, -3.8, 4, 5.4], [9.8, -4.2, 4.2, 6], [-8.4, 6, 2.6, 3], [9, 6.2, 2.5, 2.8]],
        aarer: [['edelstein', 0, 27, 0, 1.15], ['edelstein', 0, -27, 0, 1.15], ['jern', 0, 62, 0, 0.95], ['edelstein', 1, 60, 0, 1.15], ['edelstein', 1, 8, 0, 1.05], ['edelstein', 2, -60, 0, 1.15],
            ['jern', 2, -8, 0, 0.95], ['edelstein', 3, 90, 0, 1.05], ['jern', 3, 10, 0, 0.9], ['edelstein', 4, -90, 0, 1.05], ['edelstein', 4, 180, 0, 1]],
        pynt: [['stige', 0, -1.9, 0], ['vogn', 4, 3.4, 50], ['lykt', -4.2, 1.6, 0], ['haug', -3.4, 9.4, 0]] },
    // Beinrommet: et dyr på størrelse med en kirke la seg ned, og malmen vokste fram mellom ribbeina.
    { id: 'beina', navn: 'Beinrommet', hvor: 'ved Østtåka', x: 5812, z: -2776, vend: 0, malm: 'stjernemalm', niva: 32, berg: 'bein',
        fjell: [[0, -10.6, 4.8, 5], [-7, -5.6, 2.9, 3], [7, -5.2, 3, 3.2], [-7.2, 2.6, 2.8, 2.4], [7.2, 3.2, 2.8, 2.6], [4.4, 9.6, 1.9, 1.6]],
        aarer: [['stjernemalm', 1, 100, 0, 1.1], ['stjernemalm', 1, 24, 0, 1.05], ['stjernemalm', 2, -100, 0, 1.1], ['edelstein', 2, -20, 0, 0.9], ['stjernemalm', 3, 124, 0, 1.05], ['stjernemalm', 3, 52, 0, 1.1],
            ['jern', 3, -14, 0, 0.9], ['stjernemalm', 4, -124, 0, 1.05], ['stjernemalm', 4, -50, 0, 1.1], ['jern', 4, 16, 0, 0.9], ['stjernemalm', 5, 215, 0, 1], ['stjernemalm', 5, 310, 0, 0.95]],
        pynt: [['skalle', 0, -5.6, 0], ['ribbein', 0, 0, 0], ['vogn', 1.8, 4.6, 70], ['lykt', -2.6, 8.8, 0]] },
    // Krystallskogen: krystaller så høye som trær.
    { id: 'krystallene', navn: 'Krystallskogen', hvor: 'ved Nordtåka', x: -5524, z: -2492, vend: 0, malm: 'stjernemalm', niva: 32, berg: 'krystall',
        fjell: [[0, -9.4, 5.6, 12.5], [-8.2, -6.4, 4, 8.6], [8.6, -7, 4.2, 9.6], [-11, 2, 3, 6], [11.2, 1.4, 3, 5.4], [-6.6, 8.6, 1.9, 3.4], [7.4, 8.6, 2.1, 3.8]],
        aarer: [['stjernemalm', 0, 26, 0, 1.2], ['stjernemalm', 0, -26, 0, 1.1], ['stjernemalm', 1, 42, 0, 1.1], ['jern', 1, -10, 0, 0.95], ['stjernemalm', 2, -42, 0, 1.15], ['edelstein', 2, 8, 0, 0.9],
            ['stjernemalm', 3, 80, 0, 1.1], ['stjernemalm', 4, -82, 0, 1.1], ['jern', 4, -20, 0, 0.9], ['stjernemalm', 5, 130, 0, 1], ['stjernemalm', 6, 215, 0, 1.05]],
        pynt: [['bukk', 3.4, 0.6, 0], ['lykt', -4, -0.6, 0], ['vogn', -2.6, 5, 60]] },
    // Stubben: et kjempetre som ble til stein. Røttene holder fortsatt på malmen.
    { id: 'stubben', navn: 'Steinstubben', hvor: 'ved Vesttåka', x: -5484, z: 2304, vend: 2.36, malm: 'stjernemalm', niva: 32, berg: 'stubbe',
        fjell: [[0, -9, 7, 11], [-9.4, -3, 2.9, 2.6], [9.6, -3.4, 3, 2.8], [-8, 5, 2.5, 2.1], [8.4, 5.2, 2.6, 2.3], [4.6, 10.6, 1.9, 1.5]],
        aarer: [['stjernemalm', 0, 40, 0, 1.2], ['stjernemalm', 0, -40, 0, 1.2], ['stjernemalm', 1, 80, 0, 1.1], ['jern', 1, 18, 0, 0.9], ['stjernemalm', 2, -80, 0, 1.1], ['edelstein', 2, -18, 0, 0.9],
            ['stjernemalm', 3, 110, 0, 1.05], ['stjernemalm', 3, 40, 0, 1], ['stjernemalm', 4, -110, 0, 1.05], ['jern', 4, -36, 0, 0.9], ['stjernemalm', 5, 215, 0, 1], ['stjernemalm', 5, 320, 0, 0.95]],
        pynt: [['hul', 0, -4.2, 0], ['bukk', 3.4, 2.4, 0], ['lykt', -3.6, 0.6, 0], ['haug', 1.6, 9.4, 0]] },
];
/** Et punkt i gruva, målt fra midten: til siden og fram mot veien. */
export const iGruva = (g: Gruve, side: number, fram: number): [x: number, z: number] => {
    const c = Math.cos(g.vend),
        s = Math.sin(g.vend);
    return [g.x + side * c + fram * s, g.z - side * s + fram * c];
};
/** Hvor langt ut mot malmen berget er hakket flatt, som del av bredden. */
export const HAKKET = 0.72;
const GRAD = Math.PI / 180;
/** Hvor en åre stikker ut, i gruvas egne mål, og hvilken vei den vender i verden. */
const stedet = (g: Gruve, [, f, vinkel, , s]: Aare) => {
    const [a, b, r] = g.fjell[f],
        d = r * HAKKET + 0.2 * s,
        v = vinkel * GRAD;
    return { a: a + Math.sin(v) * d, b: b + Math.cos(v) * d, r: g.vend + v };
};
export type Gruveting = [slag: Vekst, x: number, z: number, s: number, r: number, opp: number];
/** All malm i gruvene: hva det er, hvor, hvor stort, hvilken vei det vender og hvor høyt oppe det sitter. */
export const GRUVETING: Gruveting[] = GRUVER.flatMap((g) =>
    g.aarer.map((q): Gruveting => {
        const p = stedet(g, q),
            [x, z] = iGruva(g, p.a, p.b);
        return [q[0], x, z, q[4], p.r, q[3]];
    })
);
/** Gruva du er i eller nær, `d` meter fra midten eller mindre. */
export const gruveVed = (x: number, z: number, d: number) => {
    for (const g of GRUVER)
        if (Math.abs(g.x - x) < d && Math.abs(g.z - z) < d && Math.hypot(g.x - x, g.z - z) < d)
            return g;
    return null;
};
/** Stedene folk går og jobber: foran årene, ved tingene sine og langs skinnene. [side, fram, bredde] */
const TRAAKK = new Map(
    GRUVER.map((g) => [
        g.id,
        [
            ...g.aarer.map((q) => {
                const p = stedet(g, q),
                    v = q[2] * GRAD;
                return [p.a + Math.sin(v) * 1.6, p.b + Math.cos(v) * 1.6, 2.6];
            }),
            ...g.pynt.map(([, a, b]) => [a, b, 2.4]),
            ...(g.skinner ?? []).map(([a, b]) => [a, b, 2.2]),
            [0, 2, 4],
            // Stien ut mot veien.
            [0, 8, 2.4],
            [0.6, 12, 1.9],
            [0, 16, 1.5],
        ],
    ])
);
/** Hvor langt det er til den tråkkede bakken i gruva. Under 0 er du på den. */
export const tilTraakk = (g: Gruve, x: number, z: number) => {
    const dx = x - g.x,
        dz = z - g.z,
        c = Math.cos(g.vend),
        s = Math.sin(g.vend),
        a = dx * c - dz * s,
        b = dx * s + dz * c;
    let d = 1e9;
    for (const [p, q, r] of TRAAKK.get(g.id)!) d = Math.min(d, Math.hypot(p - a, q - b) - r);
    return d;
};
/** Er punktet inne i et av bergene i gruva? */
export const iBerget = (g: Gruve, x: number, z: number, kant = 0) =>
    g.fjell.some(([a, b, r]) => {
        const [fx, fz] = iGruva(g, a, b);
        return Math.hypot(fx - x, fz - z) < r * BERGBREDDE + kant;
    });
/** Hvor mye av bredden du støter borti. */
export const BERGBREDDE = 0.76;
/** Der det er mest av en slags malm. */
export const gruveMed = (malm: string) => GRUVER.find((g) => g.malm === malm) ?? null;
