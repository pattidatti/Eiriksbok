// Ansiktene til folkene i byene, tegnet med de samme strekene som kartet.
import { bilde } from './hansaTegn';

type C = CanvasRenderingContext2D;
const BLEKK = '#2a1606';
interface Ansikt {
    hud: string;
    haar: string;
    klaer: string;
    /** Det personen har på hodet. */
    plagg: 'slor' | 'tonsur' | 'lue' | 'skaut' | 'straa' | 'hette' | 'hjelm' | 'hatt' | 'turban';
    plaggfarge: string;
    skjegg?: 'fullt' | 'bart';
    /** Streker i ansiktet. */
    gammel?: true;
    /** Streng mine. */
    streng?: true;
    bak: string;
}
const ANSIKT: Record<string, Ansikt> = {
    geseke: {
        hud: '#f0c79c',
        haar: '#7a4a22',
        klaer: '#8c2f39',
        plagg: 'slor',
        plaggfarge: '#fffaf0',
        gammel: true,
        bak: '#d9b36a',
    },
    klaus: {
        hud: '#eab98a',
        haar: '#6b4a2a',
        klaer: '#6b4c30',
        plagg: 'tonsur',
        plaggfarge: '#6b4c30',
        bak: '#c4c08a',
    },
    hinrich: {
        hud: '#d99a6c',
        haar: '#4a3324',
        klaer: '#5b6b73',
        plagg: 'lue',
        plaggfarge: '#a8412a',
        skjegg: 'fullt',
        bak: '#e2cf9b',
    },
    karin: {
        hud: '#f2c9a0',
        haar: '#c98a3a',
        klaer: '#2f5a68',
        plagg: 'skaut',
        plaggfarge: '#d9682f',
        bak: '#9fc0bd',
    },
    ingrid: {
        hud: '#f4d0ac',
        haar: '#e0b45a',
        klaer: '#b98a3e',
        plagg: 'skaut',
        plaggfarge: '#fffaf0',
        bak: '#b9cfd6',
    },
    jost: {
        hud: '#d9a070',
        haar: '#8c5a2a',
        klaer: '#6f8a55',
        plagg: 'straa',
        plaggfarge: '#e6bf5e',
        skjegg: 'bart',
        bak: '#dfd08a',
    },
    olof: {
        hud: '#e3ae80',
        haar: '#c9622a',
        klaer: '#7d7468',
        plagg: 'hette',
        plaggfarge: '#4f6b7a',
        skjegg: 'fullt',
        bak: '#cfc7b2',
    },
    tore: {
        hud: '#d89f74',
        haar: '#8f8a80',
        klaer: '#34506b',
        plagg: 'lue',
        plaggfarge: '#34506b',
        skjegg: 'fullt',
        gammel: true,
        bak: '#a9c6cc',
    },
    lysbet: {
        hud: '#8f5c3a',
        haar: '#2c1a10',
        klaer: '#7a4c6a',
        plagg: 'slor',
        plaggfarge: '#f2dfae',
        bak: '#d8b98f',
    },
    william: {
        hud: '#efc096',
        haar: '#5a3a20',
        klaer: '#a8412a',
        plagg: 'hjelm',
        plaggfarge: '#aab4b8',
        skjegg: 'bart',
        bak: '#c3bfae',
    },
    henning: {
        hud: '#dfa678',
        haar: '#d9a441',
        klaer: '#8a5a2c',
        plagg: 'lue',
        plaggfarge: '#2f6f4f',
        skjegg: 'bart',
        bak: '#bcd0b4',
    },
    mogens: {
        hud: '#ecc4a0',
        haar: '#2f2722',
        klaer: '#5a1f2c',
        plagg: 'hatt',
        plaggfarge: '#7a1a24',
        skjegg: 'bart',
        streng: true,
        bak: '#c9a2a0',
    },
    oksinja: {
        hud: '#f0c8a4',
        haar: '#5a3a22',
        klaer: '#7a2f3a',
        plagg: 'lue',
        plaggfarge: '#a8412a',
        gammel: true,
        bak: '#c9d6dc',
    },
    wulf: {
        hud: '#d69a6e',
        haar: '#3a2a20',
        klaer: '#3d4a52',
        plagg: 'hette',
        plaggfarge: '#2f3a44',
        skjegg: 'fullt',
        streng: true,
        bak: '#8fa9ad',
    },
    dorothea: {
        hud: '#f0c8a2',
        haar: '#d9b25a',
        klaer: '#4a6a9c',
        plagg: 'skaut',
        plaggfarge: '#e9e2cc',
        bak: '#a9bfd8',
    },
    mats: {
        hud: '#dba57a',
        haar: '#6a4a30',
        klaer: '#6b3d2a',
        plagg: 'lue',
        plaggfarge: '#c98a2c',
        skjegg: 'fullt',
        bak: '#c2ccae',
    },
    gudrun: {
        hud: '#f2caa6',
        haar: '#b5562a',
        klaer: '#4f7048',
        plagg: 'skaut',
        plaggfarge: '#b3301e',
        bak: '#b7c79a',
    },
    sigrid: {
        hud: '#eec39a',
        haar: '#9a948a',
        klaer: '#5b5868',
        plagg: 'slor',
        plaggfarge: '#dfe5e6',
        gammel: true,
        bak: '#a8c0c8',
    },
    esben: {
        hud: '#e6b288',
        haar: '#caa04a',
        klaer: '#a8412a',
        plagg: 'straa',
        plaggfarge: '#dcb860',
        skjegg: 'fullt',
        bak: '#cfdcc0',
    },
    margery: {
        hud: '#f1c9a8',
        haar: '#5a3420',
        klaer: '#7a5a2e',
        plagg: 'hatt',
        plaggfarge: '#4f6b3a',
        bak: '#cdd6a4',
    },
    elsbeth: {
        hud: '#ecbf96',
        haar: '#3a241a',
        klaer: '#6a2a4a',
        plagg: 'slor',
        plaggfarge: '#f0d9a0',
        bak: '#d6b0a8',
    },
    // Lederne for de andre handelshusene
    'r-brask': {
        hud: '#efc6a2',
        haar: '#3a2418',
        klaer: '#2f6f92',
        plagg: 'slor',
        plaggfarge: '#dfe9ee',
        streng: true,
        bak: '#a8c6d6',
    },
    'r-sturmer': {
        hud: '#d99f76',
        haar: '#2a1c16',
        klaer: '#5a2c7a',
        plagg: 'hatt',
        plaggfarge: '#7b3fa0',
        skjegg: 'fullt',
        streng: true,
        bak: '#c8b0d6',
    },
    'r-vanaken': {
        hud: '#f1cba8',
        haar: '#c08a3c',
        klaer: '#a8720a',
        plagg: 'hatt',
        plaggfarge: '#5a3a10',
        bak: '#e6d29c',
    },
    'r-rode': {
        hud: '#e2b48c',
        haar: '#a8a298',
        klaer: '#1d6a5a',
        plagg: 'lue',
        plaggfarge: '#174f44',
        skjegg: 'fullt',
        gammel: true,
        bak: '#a9cdbf',
    },
    'r-halding': {
        hud: '#d89a6c',
        haar: '#c8562a',
        klaer: '#b0442a',
        plagg: 'hette',
        plaggfarge: '#7a2a1a',
        skjegg: 'fullt',
        bak: '#a9c3cf',
    },
    // Hjelperne som kan passe på en region
    'f-grete': {
        hud: '#f2cda8',
        haar: '#8a5a2c',
        klaer: '#4f7048',
        plagg: 'skaut',
        plaggfarge: '#ffc928',
        bak: '#cbdcae',
    },
    'f-jurgen': {
        hud: '#cf9468',
        haar: '#4a3020',
        klaer: '#7a3b2a',
        plagg: 'lue',
        plaggfarge: '#2f5a68',
        skjegg: 'bart',
        bak: '#bcd0d6',
    },
    'f-sunniva': {
        hud: '#f4d2b0',
        haar: '#e6bd62',
        klaer: '#34506b',
        plagg: 'skaut',
        plaggfarge: '#dfe5e6',
        bak: '#a9c6cc',
    },
    'f-pieter': {
        hud: '#b97c50',
        haar: '#2a1a12',
        klaer: '#8c2f39',
        plagg: 'hatt',
        plaggfarge: '#2f3a44',
        skjegg: 'bart',
        bak: '#dcc39a',
    },
    kunigund: {
        hud: '#f2c9a0',
        haar: '#a8612c',
        klaer: '#7a3b2a',
        plagg: 'slor',
        plaggfarge: '#fffaf0',
        bak: '#d8c08a',
    },
    kunz: {
        hud: '#d99a6c',
        haar: '#3a2a1e',
        klaer: '#4b5560',
        plagg: 'lue',
        plaggfarge: '#8c2f39',
        skjegg: 'fullt',
        bak: '#c9b896',
    },
    eliska: {
        hud: '#f0c79c',
        haar: '#8a5a2c',
        klaer: '#4f7048',
        plagg: 'skaut',
        plaggfarge: '#c9622a',
        bak: '#cbd3ae',
    },
    zofia: {
        hud: '#f4d0ac',
        haar: '#e0b45a',
        klaer: '#b3301e',
        plagg: 'skaut',
        plaggfarge: '#fffaf0',
        bak: '#e2cf9b',
    },
    perrette: {
        hud: '#eab98a',
        haar: '#6b4a2a',
        klaer: '#2f6f92',
        plagg: 'skaut',
        plaggfarge: '#34506b',
        bak: '#b9cfd8',
    },
    guilhem: {
        hud: '#cf9468',
        haar: '#4a3020',
        klaer: '#6a2a4a',
        plagg: 'straa',
        plaggfarge: '#e2c06a',
        skjegg: 'bart',
        bak: '#d3cb94',
    },
    ines: {
        hud: '#c98d62',
        haar: '#2a1a12',
        klaer: '#2f5a68',
        plagg: 'skaut',
        plaggfarge: '#ffc928',
        bak: '#9fc6cc',
    },
    leonor: {
        hud: '#d99a6c',
        haar: '#2c1a10',
        klaer: '#b5702c',
        plagg: 'slor',
        plaggfarge: '#f3e6c4',
        bak: '#e6c890',
    },
    jaume: {
        hud: '#b97c50',
        haar: '#2a1a12',
        klaer: '#8a6a3e',
        plagg: 'lue',
        plaggfarge: '#b3301e',
        skjegg: 'bart',
        bak: '#d8c092',
    },
    honorat: {
        hud: '#c98d62',
        haar: '#a8a298',
        klaer: '#34506b',
        plagg: 'lue',
        plaggfarge: '#4f7048',
        skjegg: 'fullt',
        gammel: true,
        bak: '#a9d0d0',
    },
    battista: {
        hud: '#d99a6c',
        haar: '#3a2418',
        klaer: '#7a1a24',
        plagg: 'hatt',
        plaggfarge: '#2f3a44',
        skjegg: 'fullt',
        bak: '#c4d0c4',
    },
    bice: {
        hud: '#f0c79c',
        haar: '#5a3418',
        klaer: '#a8412a',
        plagg: 'slor',
        plaggfarge: '#e9c25a',
        bak: '#e8cfa0',
    },
    zanetta: {
        hud: '#eab98a',
        haar: '#c9622a',
        klaer: '#1d6a5a',
        plagg: 'skaut',
        plaggfarge: '#2f6f92',
        bak: '#a8d0c8',
    },
    nikola: {
        hud: '#d99a6c',
        haar: '#c4beb2',
        klaer: '#3a3f46',
        plagg: 'hatt',
        plaggfarge: '#7a1a24',
        skjegg: 'fullt',
        gammel: true,
        bak: '#cfd6c0',
    },
    theodora: {
        hud: '#d8a070',
        haar: '#2a1a12',
        klaer: '#7a2a6a',
        plagg: 'slor',
        plaggfarge: '#c98a2c',
        bak: '#d8c0dc',
    },
    karim: {
        hud: '#a86c40',
        haar: '#241610',
        klaer: '#2f6f92',
        plagg: 'turban',
        plaggfarge: '#fbf6e8',
        skjegg: 'fullt',
        bak: '#ecd59c',
    },
    salma: {
        hud: '#b97c50',
        haar: '#241610',
        klaer: '#b3422c',
        plagg: 'slor',
        plaggfarge: '#4f9080',
        bak: '#ecd09a',
    },
    'f-ludmila': {
        hud: '#f2c9a0',
        haar: '#c98a3a',
        klaer: '#34506b',
        plagg: 'skaut',
        plaggfarge: '#8c2f39',
        bak: '#cbd3ae',
    },
    'f-duarte': {
        hud: '#c98d62',
        haar: '#2a1a12',
        klaer: '#1d6a5a',
        plagg: 'hatt',
        plaggfarge: '#7a3b2a',
        skjegg: 'bart',
        bak: '#a9c6cc',
    },
    'f-caterina': {
        hud: '#eab98a',
        haar: '#3a2418',
        klaer: '#a8720a',
        plagg: 'slor',
        plaggfarge: '#7a1a24',
        bak: '#e6cfae',
    },
    'f-selim': {
        hud: '#a86c40',
        haar: '#241610',
        klaer: '#8c2f39',
        plagg: 'turban',
        plaggfarge: '#e9c25a',
        skjegg: 'bart',
        bak: '#c9d8c4',
    },
};

const velg = <T>(l: T[], n: number) => l[n % l.length];
/** En i slekta til eleven. Navnet er `s-<tall>-<k|m>-<b|v|g>`: tallet gir utseendet, så kjønn, og barn, voksen eller gammel. */
function slektning(id: string): Ansikt {
    const [, tall, kj, tid] = id.split('-');
    // Tallet stokkes, så to som ligger tett, ikke ligner
    const n = (Number(tall) * 7919 + 13) % 10007;
    const kvinne = kj === 'k';
    const barn = tid === 'b';
    const plagg: Ansikt['plagg'] = barn
        ? kvinne
            ? 'skaut'
            : 'lue'
        : kvinne
          ? velg<Ansikt['plagg']>(['slor', 'skaut', 'hatt', 'slor'], n)
          : velg<Ansikt['plagg']>(['hatt', 'lue', 'hatt'], n);
    return {
        hud: velg(['#f2caa6', '#eab98a', '#e2b48c', '#f4d2b0', '#d99a6c', '#c98d62'], n >> 1),
        haar:
            tid === 'g'
                ? velg(['#a8a298', '#c4beb2', '#8f8a80'], n)
                : velg(['#4a3324', '#8a5a2c', '#c9622a', '#e0b45a', '#2c1a10', '#6b4a2a'], n >> 3),
        klaer: velg(['#8c2f39', '#2f5a68', '#4f7048', '#6a2a4a', '#a8720a', '#34506b'], n >> 2),
        plagg,
        plaggfarge: velg(
            kvinne
                ? ['#b3301e', '#fffaf0', '#2f6f92', '#e9c25a', '#4f7048', '#7a4c6a']
                : ['#b3301e', '#5a3a10', '#2f6f92', '#7a1a24', '#4f7048', '#34506b'],
            n >> 4
        ),
        skjegg:
            kvinne || barn
                ? undefined
                : velg<Ansikt['skjegg']>([undefined, 'bart', 'fullt'], n >> 5),
        gammel: tid === 'g' || undefined,
        bak: velg(['#dcc39a', '#a9c6cc', '#cbdcae', '#e6cfae', '#c9b7d6'], n >> 1),
    };
}

/** Et rundt portrett med radius 50, midt i (0, 0). `px` er piksler per enhet. */
export function tegnAnsikt(c: C, id: string, px: number) {
    const a = ANSIKT[id] ?? (id.startsWith('s-') ? slektning(id) : null);
    if (a) bilde(c, `ansikt-${id}`, 54, px, (g) => mal(g, a));
}

function mal(c: C, a: Ansikt) {
    const fyll = (f: string, b = 2.6) => {
        c.fillStyle = f;
        c.fill();
        c.strokeStyle = BLEKK;
        c.lineWidth = b;
        c.stroke();
    };
    const form = (tegn: () => void, f: string, b?: number) => {
        c.beginPath();
        tegn();
        c.closePath();
        fyll(f, b);
    };
    const strek = (tegn: () => void, b = 2.2, f = BLEKK) => {
        c.beginPath();
        tegn();
        c.strokeStyle = f;
        c.lineWidth = b;
        c.stroke();
    };
    c.save();
    c.beginPath();
    c.arc(0, 0, 49, 0, 7);
    c.clip();
    const lys = c.createRadialGradient(-16, -22, 6, 0, 0, 62);
    lys.addColorStop(0, '#fff6dc');
    lys.addColorStop(1, a.bak);
    c.fillStyle = lys;
    c.fillRect(-50, -50, 100, 100);

    // Hår og plagg bak hodet
    if (a.plagg === 'slor')
        form(() => {
            c.moveTo(0, -37);
            c.bezierCurveTo(-34, -38, -32, 6, -36, 40);
            c.lineTo(36, 40);
            c.bezierCurveTo(32, 6, 34, -38, 0, -37);
        }, a.plaggfarge);
    else if (a.plagg === 'skaut')
        for (const s of [-1, 1])
            form(() => {
                // To fletter
                c.moveTo(s * 18, 0);
                c.bezierCurveTo(s * 34, 8, s * 25, 26, s * 28, 40);
                c.lineTo(s * 16, 40);
                c.bezierCurveTo(s * 15, 24, s * 20, 14, s * 12, 6);
            }, a.haar);
    else if (a.plagg === 'hette')
        form(() => {
            c.moveTo(0, -40);
            c.bezierCurveTo(-38, -38, -30, 14, -40, 36);
            c.lineTo(40, 36);
            c.bezierCurveTo(30, 14, 38, -38, 0, -40);
        }, a.plaggfarge);
    else form(() => c.ellipse(0, -7, 25, 26, 0, 0, 7), a.haar);

    // Skuldrene
    form(() => {
        c.moveTo(-48, 56);
        c.bezierCurveTo(-44, 28, -20, 27, -9, 23);
        c.lineTo(9, 23);
        c.bezierCurveTo(20, 27, 44, 28, 48, 56);
    }, a.klaer);
    form(() => {
        c.moveTo(-8, 12);
        c.lineTo(-9, 25);
        c.quadraticCurveTo(0, 34, 9, 25);
        c.lineTo(8, 12);
    }, a.hud);
    // Halslinning
    strek(
        () => {
            c.moveTo(-14, 25);
            c.quadraticCurveTo(0, 42, 14, 25);
        },
        4.5,
        a.streng ? '#e9c25a' : '#fffaf0'
    );

    // Ansiktet
    form(() => {
        c.moveTo(-20, -12);
        c.bezierCurveTo(-21, 10, -11, 22, 0, 22);
        c.bezierCurveTo(11, 22, 21, 10, 20, -12);
        c.bezierCurveTo(19, -32, -19, -32, -20, -12);
    }, a.hud);
    // Skygge på høyre side, for lyset kommer fra venstre
    c.beginPath();
    c.moveTo(19, -14);
    c.bezierCurveTo(20, 8, 11, 20, 1, 21);
    c.bezierCurveTo(12, 14, 13, 0, 12, -18);
    c.closePath();
    c.fillStyle = 'rgba(110,50,15,.16)';
    c.fill();
    if (!a.streng)
        for (const x of [-12, 12]) {
            c.beginPath();
            c.ellipse(x, 5, 4.6, 3.2, 0, 0, 7);
            c.fillStyle = 'rgba(214,88,60,.32)';
            c.fill();
        }
    if (a.skjegg === 'fullt')
        form(() => {
            c.moveTo(-20, -4);
            c.bezierCurveTo(-24, 20, -12, 33, 0, 34);
            c.bezierCurveTo(12, 33, 24, 20, 20, -4);
            c.bezierCurveTo(16, 8, 9, 5, 0, 5);
            c.bezierCurveTo(-9, 5, -16, 8, -20, -4);
        }, a.haar);
    // Øynene
    for (const x of [-8, 8]) {
        c.beginPath();
        c.ellipse(x, -5, 2.3, 2.9, 0, 0, 7);
        c.fillStyle = BLEKK;
        c.fill();
        c.beginPath();
        c.arc(x - 0.8, -6.1, 0.9, 0, 7);
        c.fillStyle = '#fff';
        c.fill();
        const s = Math.sign(x);
        strek(() => {
            c.moveTo(x - 5, -12 + (a.streng ? -s * 2 : s < 0 ? 0.6 : -0.6));
            c.quadraticCurveTo(
                x,
                a.streng ? -12 : -14.5,
                x + 5,
                -12 + (a.streng ? s * 2 : s < 0 ? -0.6 : 0.6)
            );
        }, 2.4);
        if (a.gammel)
            strek(
                () => {
                    c.moveTo(x + s * 6, -4);
                    c.lineTo(x + s * 9, -6);
                    c.moveTo(x + s * 6, -2);
                    c.lineTo(x + s * 9, -1);
                },
                1.1,
                'rgba(90,40,10,.6)'
            );
    }
    // Nese og munn
    strek(() => {
        c.moveTo(-0.5, -4);
        c.quadraticCurveTo(-4.5, 4, 1.5, 4);
    }, 1.8);
    if (a.skjegg === 'bart')
        form(
            () => {
                c.moveTo(0, 7);
                c.bezierCurveTo(-5, 4, -11, 8, -14, 12);
                c.bezierCurveTo(-8, 13, -3, 12, 0, 10);
                c.bezierCurveTo(3, 12, 8, 13, 14, 12);
                c.bezierCurveTo(11, 8, 5, 4, 0, 7);
            },
            a.haar,
            1.8
        );
    if (a.skjegg === 'fullt')
        // Leppene syns også i mørkt skjegg
        form(
            () => {
                c.moveTo(-7, 11);
                c.quadraticCurveTo(0, a.streng ? 9 : 13, 7, 11);
                c.quadraticCurveTo(0, a.streng ? 13 : 18.5, -7, 11);
            },
            '#c46a50',
            1.4
        );
    else
        strek(() => {
            const y = a.skjegg === 'bart' ? 15 : 12;
            c.moveTo(-6, y);
            c.quadraticCurveTo(0, a.streng ? y - 2 : y + 4.5, 6, y);
        }, 2);

    // Det personen har på hodet
    if (a.plagg === 'slor') {
        form(() => {
            c.moveTo(-23, -2);
            c.bezierCurveTo(-24, -40, 24, -40, 23, -2);
            c.bezierCurveTo(19, -25, -19, -25, -23, -2);
        }, a.plaggfarge);
        strek(
            () => {
                c.moveTo(-20, -15);
                c.quadraticCurveTo(0, -30, 20, -15);
            },
            2,
            'rgba(140,90,40,.5)'
        );
    } else if (a.plagg === 'tonsur') {
        for (const s of [-1, 1])
            form(() => {
                c.moveTo(s * 21, 0);
                c.bezierCurveTo(s * 28, -16, s * 22, -26, s * 13, -25);
                c.bezierCurveTo(s * 17, -18, s * 18, -12, s * 21, 0);
            }, a.haar);
        strek(
            () => {
                c.moveTo(-9, -24);
                c.quadraticCurveTo(-3, -27, 3, -26);
            },
            2.4,
            'rgba(255,255,255,.75)'
        );
    } else if (a.plagg === 'lue') {
        form(() => {
            c.moveTo(-23, -14);
            c.bezierCurveTo(-24, -48, 24, -50, 23, -14);
        }, a.plaggfarge);
        form(() => c.roundRect(-26, -22, 52, 10, 5), '#e9d3a2');
    } else if (a.plagg === 'skaut') {
        form(() => {
            c.moveTo(-23, -4);
            c.bezierCurveTo(-27, -42, 27, -42, 23, -4);
            c.bezierCurveTo(18, -24, -18, -24, -23, -4);
        }, a.plaggfarge);
        strek(
            () => {
                c.moveTo(-14, -19);
                c.quadraticCurveTo(-8, -20.5, -4, -26);
                c.moveTo(14, -19);
                c.quadraticCurveTo(8, -20.5, 4, -26);
            },
            2,
            a.haar
        );
    } else if (a.plagg === 'straa') {
        form(() => {
            c.moveTo(-17, -18);
            c.bezierCurveTo(-16, -42, 16, -42, 17, -18);
        }, a.plaggfarge);
        form(() => c.ellipse(0, -18, 36, 7.5, 0, 0, 7), a.plaggfarge);
        strek(
            () => {
                for (let x = -28; x < 30; x += 8) {
                    c.moveTo(x, -21);
                    c.lineTo(x + 4, -15);
                }
            },
            1.2,
            'rgba(120,75,20,.6)'
        );
        strek(
            () => {
                c.moveTo(-17, -24);
                c.quadraticCurveTo(0, -20, 17, -24);
            },
            4,
            '#a8412a'
        );
    } else if (a.plagg === 'hette') {
        c.beginPath();
        c.moveTo(-40, 36);
        c.bezierCurveTo(-30, 14, -38, -38, 0, -40);
        c.bezierCurveTo(38, -38, 30, 14, 40, 36);
        c.bezierCurveTo(20, 40, 24, 14, 22, -6);
        c.bezierCurveTo(20, -30, -20, -30, -22, -6);
        c.bezierCurveTo(-24, 14, -20, 40, -40, 36);
        c.closePath();
        fyll(a.plaggfarge);
        strek(
            () => {
                c.moveTo(-27, -6);
                c.bezierCurveTo(-24, -34, 24, -34, 27, -6);
            },
            2,
            'rgba(255,250,230,.5)'
        );
    } else if (a.plagg === 'hjelm') {
        form(() => {
            c.moveTo(-22, -15);
            c.bezierCurveTo(-22, -34, -8, -42, 0, -46);
            c.bezierCurveTo(8, -42, 22, -34, 22, -15);
        }, a.plaggfarge);
        form(() => c.roundRect(-30, -20, 60, 8, 4), a.plaggfarge);
        strek(
            () => {
                c.moveTo(-13, -24);
                c.quadraticCurveTo(-11, -34, -4, -39);
            },
            3,
            'rgba(255,255,255,.8)'
        );
    } else if (a.plagg === 'turban') {
        form(() => {
            c.moveTo(-23, -14);
            c.bezierCurveTo(-34, -30, -18, -47, 0, -46);
            c.bezierCurveTo(18, -47, 34, -30, 23, -14);
            c.quadraticCurveTo(0, -25, -23, -14);
        }, a.plaggfarge);
        strek(() => {
            for (const [x, y] of [
                [-27, -24],
                [-22, -34],
            ]) {
                c.moveTo(x, y);
                c.quadraticCurveTo(0, y - 9, 18, y + 12);
            }
            c.moveTo(27, -26);
            c.quadraticCurveTo(8, -36, -10, -20);
        }, 1.6);
    } else {
        // En fin hatt med fjær
        form(() => {
            c.moveTo(-22, -20);
            c.bezierCurveTo(-26, -44, 26, -46, 22, -20);
        }, a.plaggfarge);
        form(() => c.ellipse(0, -19, 31, 6, -0.06, 0, 7), a.plaggfarge);
        form(
            () => {
                c.moveTo(14, -22);
                c.bezierCurveTo(20, -48, 38, -46, 42, -34);
                c.bezierCurveTo(32, -36, 26, -30, 18, -21);
            },
            '#fffaf0',
            2
        );
        c.beginPath();
        c.arc(14, -23, 3.6, 0, 7);
        fyll('#e9c25a', 1.8);
    }
    c.restore();
    // Rammen
    c.beginPath();
    c.arc(0, 0, 48, 0, 7);
    c.strokeStyle = BLEKK;
    c.lineWidth = 6;
    c.stroke();
    c.strokeStyle = '#e0ab4a';
    c.lineWidth = 2.8;
    c.stroke();
}
