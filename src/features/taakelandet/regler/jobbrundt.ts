// Jobbene rundt Klokkeheim, etter de aller første. Se jobber.ts for hva hver del betyr.

import type { P } from './fortelling';
import type { Jobb } from './jobber';
import { ENGA } from './skog';

const ved = (p: P, x: number, z: number): P => ({ x: p.x + x, z: p.z + z });
/** Et sted sett fra noe som vender `r`: så langt til høyre, og så langt fram. */
const foran =
    (p: P, r: number) =>
    (side: number, fram: number): P => ({
        x: p.x + Math.cos(r) * side + Math.sin(r) * fram,
        z: p.z - Math.sin(r) * side + Math.cos(r) * fram,
    });

/* ---------- Sigrun på enga ---------- */
export const sigrun1: Jobb = {
    id: 'vaktsjef1',
    mester: 'vaktsjef',
    sted: ENGA,
    rydd: [[ENGA, 12]],
    lokk: 'Sigrun roper ved vaktplassen',
    fraByen: true,
    steg: [
        { slag: 'moet', hvem: 'vaktsjef', r: 40, skal: 'Bli med Sigrun ut på enga' },
        {
            slag: 'kamp',
            kort: 'jenga',
            p: ENGA,
            r: 15,
            med: ['vaktsjef'],
            skal: 'Løp ut på enga med Sigrun',
            raad: 'Slå tyvene sammen med Sigrun',
            ikon: 'bygg:kiste',
            si: [
                ['vaktsjef', 'Kom! Vi tar dem igjen på enga!', 'peke'],
                ['vaktsjef', 'De klarer ikke å åpne kassa. Løp!', null],
            ],
            rop: [
                ['vaktsjef', 'Slipp den kassa!'],
                ['vaktsjef', 'Jeg tar den store!'],
                ['vaktsjef', 'Godt slag!'],
            ],
        },
        {
            slag: 'gjor',
            p: [ENGA],
            r: 3.4,
            knapp: 'Løft lokket sammen',
            tid: 1.6,
            figur: 'baere',
            skal: 'Åpne pengekassa med Sigrun',
            ikon: 'bygg:kiste',
            si: [['vaktsjef', 'Lokket er tungt. Ta tak i den andre siden!', 'juble']],
        },
        {
            slag: 'kamp',
            kort: 'jenga2',
            p: ENGA,
            r: 20,
            med: ['vaktsjef'],
            skal: 'Forsvar pengekassa med Sigrun',
            ikon: 'bygg:kiste',
            si: [['vaktsjef', 'Alt er her! Men se, de henter venner!', 'peke']],
            rop: [
                ['vaktsjef', 'Rygg mot rygg!'],
                ['vaktsjef', 'Hold dem unna kassa!'],
            ],
        },
    ],
    folk: {
        vaktsjef: {
            rolle: 'vaktsjef',
            sted: [
                [0, 'deg'],
                [2, ved(ENGA, 1.7, 0.6)],
            ],
            mot: ENGA,
            holder: 'sverd',
        },
    },
    ting: [
        { m: 'kiste', p: ENGA, r: 1.2, hinder: 0.9, til: 3 },
        { m: 'kistebunn', p: ENGA, r: 1.2, hinder: 0.9, fra: 3 },
    ],
};

/* ---------- Embla i Kobbergruva ---------- */
const STOLLEN: P = { x: -110, z: -7 },
    VENDT = 0.38,
    st = foran(STOLLEN, VENDT),
    SMIA = st(4.6, 7.6),
    HYLLA = st(-9.5, 6);
export const embla2: Jobb = {
    id: 'smed2',
    mester: 'smed',
    sted: st(0, 5),
    rydd: [[st(0, 6), 12]],
    lokk: 'Noen roper fra Kobbergruva',
    steg: [
        { slag: 'moet', hvem: 'smed', r: 14, skal: 'Gå til Kobbergruva' },
        {
            slag: 'gjor',
            p: [st(0, 1.9)],
            r: 3.4,
            knapp: 'Hakk i steinen',
            tid: 1.8,
            figur: 'smi',
            med: ['hakke', 1],
            skal: 'Hakk løs steinen foran Embla',
            ikon: 'hakke1',
            si: [
                ['smed', 'Hei! Her inne! Taket raste ned bak meg!', 'vinke'],
                ['smed', 'Hakk i vei. Jeg har ikke hele dagen!', 'peke'],
            ],
        },
        {
            slag: 'lag',
            hva: ['hakke', 2],
            skal: 'Smi ei kobberhakke ved smia',
            raad: 'Det ligger mer malm oppe på bergkanten',
            si: [
                ['deg', 'Steinhakka biter ikke på den!'],
                ['smed', 'Da må du smi ei av kobber. Smia er varm!', 'peke'],
                ['smed', 'Malmen ligger rundt deg. Mest oppe på bergkanten!', 'peke'],
            ],
        },
        {
            slag: 'kamp',
            kort: 'jsmie',
            p: SMIA,
            r: 24,
            skal: 'Slå tussene ved smia',
            si: [
                ['smed', 'Fin lyd! Men den hører tussene også.', 'prate'],
                ['smed', 'Bak deg! De vil ha hammeren min!', 'peke'],
            ],
            rop: [
                ['smed', 'Jeg skulle gjerne hjulpet til!'],
                ['smed', 'Ikke la dem ta ambolten!'],
            ],
        },
        {
            slag: 'gjor',
            p: [st(-0.95, 1.7), st(0.95, 1.8), st(0, 2.3)],
            r: 2.9,
            knapp: 'Hakk løs steinen',
            tid: 1.9,
            figur: 'smi',
            med: ['hakke', 2],
            faa: [['kobbermalm', 4]],
            ov: ['grave', 8],
            skal: 'Hakk Embla fri',
            ikon: 'hakke2',
            si: [['smed', 'Kobber mot stein. Nå skal du se!', 'juble']],
        },
        {
            slag: 'kamp',
            kort: 'jstollen',
            p: st(0, 7),
            r: 24,
            med: ['smed'],
            skal: 'Slå trollet sammen med Embla',
            si: [
                ['smed', 'Takk! Og nå løper vi. Noe våknet der inne.', 'juble'],
                ['smed', 'Det er et troll! Ta det fra siden!', 'peke'],
            ],
            rop: [
                ['smed', 'Jeg slår, du slår!'],
                ['smed', 'Dette er for taket mitt!'],
            ],
        },
    ],
    folk: {
        smed: {
            rolle: 'smed',
            sted: [
                [0, st(0, -0.7)],
                [5, st(1.5, 7)],
            ],
            mot: st(0, 8),
            holder: 'hammer',
        },
    },
    ting: [
        { m: 'stollen', p: STOLLEN, r: VENDT },
        { m: '', p: st(-3.6, -1), hinder: 2.5 },
        { m: '', p: st(3.6, -1), hinder: 2.5 },
        { m: '', p: st(0, -4.4), hinder: 2.9 },
        { m: 'blokk', p: st(-0.95, 1.7), r: 0.4, hinder: 0.9, bit: [4, 0] },
        { m: 'blokk', p: st(0.95, 1.8), r: 2.1, hinder: 0.9, bit: [4, 1] },
        { m: 'blokk', p: st(0, 2.3), r: 4, s: 0.9, hinder: 0.8, bit: [4, 2] },
        { m: 'smie', p: SMIA, r: VENDT - 2.1, hinder: 1.1 },
        { m: 'ovn', p: st(4.9, 11.8), r: VENDT - 1.9, hinder: 1.2 },
        { m: 'vedstabel', p: st(0.4, 14.6), r: VENDT + 0.2, hinder: 1.1 },
        { m: 'bergkant3', p: HYLLA, hinder: 3, hoyde: 3.6 },
    ],
    kilder: [
        {
            ting: 'kobbermalm',
            n: 2,
            m: 'malmhaug',
            knapp: 'Hakk ut kobber',
            lyd: 'stein',
            ov: ['grave', 8],
            p: [st(-4.6, 10.5), st(-3.4, 15)],
        },
        {
            ting: 'kobbermalm',
            n: 6,
            m: 'malmhaug',
            knapp: 'Hakk ut kobber',
            lyd: 'stein',
            ov: ['grave', 14],
            p: [{ ...HYLLA, y: 3.6 }],
        },
        {
            ting: 'tre',
            n: 4,
            m: '',
            knapp: 'Ta ved fra stabelen',
            lyd: 'hugg',
            p: [st(0.4, 14.6)],
        },
    ],
    benker: [
        { benk: 'smie', p: SMIA, r: 2.3 },
        { benk: 'ovn', p: st(4.9, 11.8), r: 2.3 },
    ],
};

/* ---------- Solveig på veien ---------- */
const VOGNA: P = { x: 40, z: 138 },
    TYVER: P[] = [ved(VOGNA, 14, 5), ved(VOGNA, -14, 8), ved(VOGNA, 10, -13), ved(VOGNA, -9, -14)];
const KUNDER = ['#7a8f4a', '#a8553f', '#5b6fa8', '#8a6aa0'];
const kunde = (
    navn: string,
    i: number,
    hode: string,
    hud: string,
    haar: string,
    x: number,
    z: number
) => ({
    navn,
    gjor: 'På vei til byen',
    klaer: { kjole: KUNDER[i], bukse: '#4a4050', hud, haar, hode, ansikt: i },
    sted: [
        [0, null],
        [3, ved(VOGNA, x, z)],
    ] as const,
    mot: VOGNA,
});
export const solveig1: Jobb = {
    id: 'marked1',
    mester: 'marked',
    sted: VOGNA,
    rydd: [[VOGNA, 12]],
    lokk: 'Noen roper om hjelp på sørveien',
    steg: [
        { slag: 'moet', hvem: 'marked', r: 12, skal: 'Finn Solveig på sørveien' },
        {
            slag: 'kamp',
            kort: 'jtyver',
            p: VOGNA,
            r: 24,
            skal: 'Ta igjen de fire tyvene',
            raad: 'Tyvene løp hver sin vei',
            si: [
                ['marked', 'Stopp tyvene! De tar alle varene mine!', 'peke'],
                ['marked', 'De løp hver sin vei. Ta dem!', 'peke'],
            ],
            rop: [
                ['marked', 'Den der er stjålet!'],
                ['marked', 'Pass på, der kommer sjefen deres!'],
            ],
        },
        {
            slag: 'gjor',
            p: TYVER,
            r: 2.8,
            knapp: 'Ta opp varene',
            tid: 0.5,
            figur: 'baere',
            skal: 'Samle varene de mistet',
            ikon: 'tegn:mynt',
            si: [['marked', 'De slapp alt sammen! Kan du samle det?', 'juble']],
        },
        {
            slag: 'selg',
            skal: 'Gi hver kunde det de trenger',
            ikon: 'tegn:mynt',
            si: [
                ['marked', 'Se, det kommer folk! Nå skal vi selge.', 'vinke'],
                ['marked', 'Hør hva de trenger. Rett vare gir best betalt.', 'prate'],
            ],
            varer: [
                { ting: 'skinn', m: 'ting:skinn', p: ved(VOGNA, -3.6, -2.4) },
                { ting: 'urt', m: 'ting:urt', p: ved(VOGNA, -1.2, -3.4) },
                { ting: 'krukke', m: 'ting:krukke', p: ved(VOGNA, 1.2, -3.4) },
                { ting: 'tau', m: 'ting:tau', p: ved(VOGNA, 3.6, -2.4) },
            ],
            kunder: [
                {
                    hvem: 'k1',
                    vil: 'skinn',
                    sier: 'Jeg fryser hver eneste natt. Har du noe varmt?',
                    takk: 'Så mykt! I natt sover jeg godt.',
                },
                {
                    hvem: 'k2',
                    vil: 'urt',
                    sier: 'Sønnen min har så vondt i magen.',
                    takk: 'Det blir god te. Tusen takk!',
                },
                {
                    hvem: 'k3',
                    vil: 'krukke',
                    sier: 'Vannet renner ut mellom fingrene mine!',
                    takk: 'Endelig noe å bære vann i!',
                },
                {
                    hvem: 'k4',
                    vil: 'tau',
                    sier: 'Kua mi rømmer hver eneste dag!',
                    takk: 'Nå blir hun stående. Takk!',
                },
            ],
        },
    ],
    folk: {
        marked: {
            rolle: 'marked',
            sted: [[0, ved(VOGNA, 2.4, 2.2)]],
            figur: [[0, 1, 'vinke']],
            mot: VOGNA,
        },
        k1: kunde('Torvald', 0, 'skjegg', '#e2ac86', '#8a8a92', -7.5, 1.5),
        k2: kunde('Ylva', 1, 'fletter', '#f0c8a0', '#c98a3c', -4.2, 5.4),
        k3: kunde('Kåre', 2, 'kort', '#8d5a3c', '#2c2230', 0.2, 6.8),
        k4: kunde('Brita', 3, 'krolle', '#e2ac86', '#7a4a2c', 6.6, 5),
    },
    ting: [
        { m: 'vogn', p: VOGNA, r: 1.2, hinder: 1.5 },
        { m: 'ting:skinn', p: TYVER[0], fra: 2, bit: [2, 0] },
        { m: 'ting:urt', p: TYVER[1], fra: 2, bit: [2, 1] },
        { m: 'ting:krukke', p: TYVER[2], fra: 2, bit: [2, 2] },
        { m: 'ting:tau', p: TYVER[3], fra: 2, bit: [2, 3] },
    ],
};
const HALVVEIS: P = { x: 20, z: 108 },
    PORTEN: P = { x: 10, z: 78 };
export const solveig2: Jobb = {
    id: 'marked2',
    mester: 'marked',
    sted: VOGNA,
    rydd: [[VOGNA, 12]],
    lokk: 'Det uler langs sørveien',
    steg: [
        { slag: 'moet', hvem: 'marked', r: 12, skal: 'Finn Solveig på sørveien' },
        {
            slag: 'kamp',
            kort: 'julver',
            p: VOGNA,
            r: 24,
            faa: [['skinn', 3]],
            skal: 'Jag ulvene bort fra vogna',
            si: [
                ['marked', 'Hysj! Ulvene har fulgt etter meg hele dagen.', 'peke'],
                ['marked', 'Der er de! Still deg foran vogna!', 'peke'],
            ],
            rop: [
                ['marked', 'Det lukter tørket kjøtt av vogna mi!'],
                ['marked', 'Der kommer det flere!'],
            ],
        },
        {
            slag: 'lag',
            hva: ['hjelm', 1],
            skal: 'Sy ei hette ved Solveigs benk',
            si: [
                ['marked', 'Fine skinn! Og du fryser på ørene.', 'juble'],
                ['marked', 'Sy deg ei hette. Den tåler tenner også!', 'peke'],
            ],
        },
        {
            slag: 'folg',
            hvem: 'marked',
            vei: [{ x: 34, z: 128 }, { x: 27, z: 118 }, HALVVEIS],
            skal: 'Følg Solveig hjem til porten',
            si: [['marked', 'Den kler deg! Går du sammen med meg hjem?', 'juble']],
        },
        {
            slag: 'kamp',
            kort: 'jveien',
            p: HALVVEIS,
            r: 24,
            skal: 'Beskytt Solveig mot ulvene',
            si: [['marked', 'De ga seg ikke! Og der er lederen!', 'peke']],
            rop: [
                ['marked', 'Bak meg! Nei, bak deg!'],
                ['marked', 'Hetta holder! Ikke gi deg!'],
            ],
        },
        {
            slag: 'folg',
            hvem: 'marked',
            vei: [{ x: 15, z: 97 }, { x: 11, z: 86 }, PORTEN],
            skal: 'Følg Solveig det siste stykket',
            si: [['marked', 'Puh! Jeg ser porten. Kom!', 'vinke']],
        },
    ],
    folk: {
        marked: {
            rolle: 'marked',
            sted: [
                [0, ved(VOGNA, 2.4, 2.2)],
                [4, HALVVEIS],
                [6, PORTEN],
            ],
            figur: [[0, 1, 'vinke']],
            mot: VOGNA,
        },
    },
    ting: [
        { m: 'vogn', p: VOGNA, r: 1.2, hinder: 1.5 },
        { m: 'pakkebenk', p: ved(VOGNA, -5.4, 3), r: 2, hinder: 1 },
    ],
    benker: [{ benk: 'arbeidsbenk', p: ved(VOGNA, -5.4, 3), r: 2.4 }],
    kilder: [
        {
            ting: 'skinn',
            n: 1,
            m: 'skinnrull',
            knapp: 'Ta et skinn',
            lyd: 'plukk',
            fra: 2,
            p: [ved(VOGNA, -7.4, 0.4)],
        },
    ],
};

/* ---------- stokkene på nordveien ---------- */
const VEIEN: P = { x: -33, z: -240 };
/** En stokk tvers over veien, og det som gjør at du ikke går gjennom den. */
const stokk = (z: number, r: number, bit: [number, number]) => [
    { m: 'stokk', p: ved(VEIEN, 0, z), r, bit },
    ...[-2.3, 0, 2.3].map((x) => ({
        m: '',
        p: ved(VEIEN, Math.cos(r) * x, z - Math.sin(r) * x),
        hinder: 0.95,
        bit,
    })),
];
export const tyra2: Jobb = {
    id: 'snekker2',
    mester: 'snekker',
    sted: VEIEN,
    rydd: [[VEIEN, 11]],
    lokk: 'Nordveien er sperret av stokker',
    steg: [
        {
            slag: 'lag',
            hva: ['oks', 2],
            skal: 'Smi ei kobberøks hos Embla',
        },
        { slag: 'moet', hvem: 'snekker', r: 11, skal: 'Møt Tyra på nordveien' },
        {
            slag: 'gjor',
            p: [ved(VEIEN, 0, 5), ved(VEIEN, 0.4, 2.6), ved(VEIEN, -0.3, 0.4)],
            r: 3,
            knapp: 'Hogg stokken',
            tid: 1.7,
            figur: 'smi',
            med: ['oks', 2],
            faa: [['tre', 6]],
            ov: ['hogge', 14],
            skal: 'Hogg stokkene på veien',
            ikon: 'oks2',
            si: [
                ['snekker', 'Fin øks! Her får du bruk for den.', 'vinke'],
                ['snekker', 'Noen har lagt stokker over hele veien.', 'peke'],
            ],
            rop: [
                ['snekker', 'Hør så fint det synger i øksa!'],
                ['snekker', 'Hogg på skrå, så går det fortere!'],
            ],
        },
        {
            slag: 'kamp',
            kort: 'jbakhold',
            p: ved(VEIEN, 0, 1),
            r: 24,
            med: ['snekker'],
            skal: 'Slå dem som ligger i bakhold',
            si: [
                ['snekker', 'Vent. Stokker felles ikke av seg selv …', 'peke'],
                ['snekker', 'Bakhold! De ventet på oss!', 'peke'],
            ],
            rop: [
                ['snekker', 'Ta dem som kaster først!'],
                ['snekker', 'Jeg har også ei øks!'],
            ],
        },
        {
            slag: 'gjor',
            p: [ved(VEIEN, 0.5, -1.8), ved(VEIEN, -0.4, -4)],
            r: 3,
            knapp: 'Hogg stokken',
            tid: 1.7,
            figur: 'smi',
            med: ['oks', 2],
            faa: [['tre', 6]],
            ov: ['hogge', 14],
            skal: 'Hogg de siste to stokkene',
            ikon: 'oks2',
            si: [['snekker', 'To igjen. Så er veien åpen!', 'juble']],
        },
    ],
    folk: {
        snekker: {
            rolle: 'snekker',
            sted: [
                [0, ved(VEIEN, 4.6, 9)],
                [4, ved(VEIEN, 3.8, 3)],
            ],
            figur: [[0, 2, 'vinke']],
            mot: VEIEN,
            holder: 'oks',
        },
    },
    ting: [
        ...stokk(5, 0.08, [2, 0]),
        ...stokk(2.6, -0.1, [2, 1]),
        ...stokk(0.4, 0.14, [2, 2]),
        ...stokk(-1.8, -0.06, [4, 0]),
        ...stokk(-4, 0.1, [4, 1]),
    ],
};
