// Merket til hver by i Innlandet, ved Atlanterhavet og ved Middelhavet: bygget byen er kjent for, slik det sto rundt 1340.
// De nordlige byene er tegnet i hansaTegn.ts, og flaten er den samme: x fra -39 til 39, bakken på y 13.
import { hus, SEPIA, sortre, taarn, tilfeldig } from '../hansaKart';

type C = CanvasRenderingContext2D;
const TEGL = '#a8412a';
const SKIFER = '#4b6470';
const IRR = '#5f9183';
const TAKSTEIN = '#c4623a';
const HVIT = '#f6ecd2';
const SAND = '#e3c890';
const GRAA = '#cfc3a8';

const strek = (c: C, b: number, f = SEPIA) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke();
};
const fyll = (c: C, f: string, b = 1) => {
    c.fillStyle = f;
    c.fill();
    if (b) strek(c, b);
};
const boks = (c: C, x: number, y: number, b: number, h: number, f: string, kant = 1) => {
    c.beginPath();
    c.rect(x, y - h, b, h);
    fyll(c, f, kant);
    if (b < 5) return;
    c.fillStyle = 'rgba(56,34,15,.17)';
    c.fillRect(x + b * 0.62, y - h, b * 0.38, h);
};
const form = (c: C, p: number[], f: string, b = 1) => {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    fyll(c, f, b);
};
/** En kuppel med en liten topp. */
const kuppel = (c: C, x: number, y: number, r: number, f: string, hoy = 1) => {
    c.beginPath();
    c.ellipse(x, y, r, r * hoy, 0, Math.PI, 0);
    c.closePath();
    fyll(c, f, 1);
    c.beginPath();
    c.ellipse(x + r * 0.3, y, r * 0.66, r * hoy * 0.94, 0, -Math.PI / 2, 0);
    c.lineTo(x + r * 0.3, y);
    c.closePath();
    c.fillStyle = 'rgba(40,24,10,.2)';
    c.fill();
    c.beginPath();
    c.moveTo(x, y - r * hoy);
    c.lineTo(x, y - r * hoy - 3.4);
    strek(c, 1.3);
};
const bue = (c: C, x: number, y: number, b: number, h: number, f = '#4a2c14') => {
    c.beginPath();
    c.moveTo(x - b / 2, y);
    c.lineTo(x - b / 2, y - h + b / 2);
    c.arc(x, y - h + b / 2, b / 2, Math.PI, 0);
    c.lineTo(x + b / 2, y);
    c.closePath();
    fyll(c, f, 0.7);
};
const tinder = (c: C, x: number, y: number, b: number, f: string, n = Math.round(b / 5)) => {
    c.beginPath();
    const s = b / (n * 2 - 1);
    for (let i = 0; i < n; i++) c.rect(x + i * 2 * s, y - 3.2, s, 3.4);
    fyll(c, f, 0.8);
};
/** Et hvitkalket hus med lavt tak av takstein. */
const sorhus = (c: C, x: number, y: number, b: number, h: number, vegg = HVIT) => {
    boks(c, x, y, b, h, vegg, 0.9);
    form(
        c,
        [x - 1.4, y - h, x + 2, y - h - 4.4, x + b - 2, y - h - 4.4, x + b + 1.4, y - h],
        TAKSTEIN,
        0.9
    );
    c.fillStyle = '#4a2c14';
    c.fillRect(x + b / 2 - 1.2, y - 5, 2.4, 5);
};
const berg = (c: C, topp: number, f = '#a8a088') => {
    form(c, [-38, 14, -31, topp + 6, -18, topp, 16, topp - 1, 30, topp + 5, 38, 14], f);
    c.beginPath();
    for (const x of [-26, -8, 12, 25]) {
        c.moveTo(x, 13);
        c.lineTo(x + 5, topp + 5);
    }
    strek(c, 0.7, 'rgba(56,34,15,.45)');
};
const vannet = (c: C) => {
    c.beginPath();
    c.ellipse(0, 12, 39, 5.4, 0, 0, 7);
    fyll(c, '#7fb0b4', 0.9);
};

export const SORIKONER: Record<string, (c: C) => void> = {
    // Domkirken der keiserne ble valgt, og teltene på messen
    frankfurt: (c) => {
        hus(c, 0, 9, 13, 17, SKIFER, 14);
        boks(c, -13, 11, 13, 33, '#c98468');
        taarn(c, -10.5, -22, 8, 7, 11, SKIFER);
        for (const y of [-14, -4]) bue(c, -6.5, y, 4, 7);
        hus(c, 27, 12, 8, 10, TEGL, 4);
        for (const [x, f] of [
            [-37, '#b3301e'],
            [-25, '#2f6f92'],
            [13, '#d99a2c'],
        ] as const) {
            form(c, [x, 14, x + 1.4, 4, x + 6.5, -3, x + 11.6, 4, x + 13, 14], '#fbf1d6');
            form(c, [x + 4, 14, x + 4.6, 0, x + 6.5, -3, x + 8.4, 0, x + 9, 14], f, 0.7);
        }
    },
    // Keiserborgen på berget med det runde tårnet
    nurnberg: (c) => {
        berg(c, 3, '#b49478');
        hus(c, -28, 5, 11, 12, TEGL, 12);
        boks(c, 6, 4, 18, 10, GRAA);
        tinder(c, 6, -6, 18, GRAA);
        taarn(c, -5, 5, 11, 33, 12, SKIFER);
        taarn(c, 24, 6, 8, 18, 9, TEGL);
        bue(c, 15, 4, 5, 7);
    },
    // Borgen over elva, og broa med buer
    praha: (c) => {
        berg(c, 0, '#98a070');
        boks(c, -30, 2, 56, 10, HVIT);
        for (let i = 0; i < 9; i++) {
            c.fillStyle = '#5a3a20';
            c.fillRect(-27 + i * 6, -5, 2, 3);
        }
        form(c, [-32, -8, -29, -13, 25, -13, 28, -8], TAKSTEIN);
        hus(c, -5, -8, 10, 13, SKIFER, 8);
        taarn(c, 9, -7, 7, 20, 12, SKIFER);
        taarn(c, -26, -8, 6, 11, 10, IRR);
        boks(c, -38, 14, 76, 7, GRAA);
        for (const x of [-29, -15, -1, 13, 27]) bue(c, x, 14, 8, 6, '#6fa3aa');
    },
    // Mariakirken med to ulike tårn, og kledehallen
    krakow: (c) => {
        hus(c, -4, 9, 12, 18, TEGL, 12);
        taarn(c, -16, 11, 10, 33, 17, SKIFER);
        taarn(c, -4, 11, 9, 27, 8, IRR);
        boks(c, -38, 14, 19, 9, '#efd9a6');
        tinder(c, -38, 5, 19, '#efd9a6');
        for (const x of [-34, -28.5, -23]) bue(c, x, 14, 4, 6.6);
        hus(c, 23, 13, 10, 12, '#8c6b35', 5);
    },
    // Den høye domkirken mellom bindingsverkshusene
    rouen: (c) => {
        hus(c, -5, 9, 13, 21, IRR, 20);
        taarn(c, 4, -14, 6, 7, 17, IRR);
        taarn(c, -18, 12, 10, 34, 12, SKIFER);
        taarn(c, -3, 12, 10, 34, 5, SKIFER);
        c.beginPath();
        c.arc(-5.5, -4, 3.4, 0, 7);
        fyll(c, '#5b8fd6', 0.9);
        for (const x of [-38, -28]) hus(c, x, 14, 8, 11, '#8a5a2c', 2);
        hus(c, 26, 14, 9, 11, '#8a5a2c', 3);
    },
    // Den store klokka mellom to runde tårn, og vintønner
    bordeaux: (c) => {
        hus(c, -38, 13, 10, 12, TEGL, 5);
        hus(c, 24, 13, 9, 13, TEGL, 5);
        boks(c, -10, 13, 20, 33, SAND);
        bue(c, 0, 13, 9, 14);
        bue(c, 0, -7, 8, 10, '#3a2414');
        c.beginPath();
        c.arc(0, -9, 2.7, Math.PI, 0);
        c.lineTo(3.6, -6.6);
        c.lineTo(-3.6, -6.6);
        c.closePath();
        fyll(c, '#d8a531', 0.8);
        taarn(c, -19, 14, 10, 35, 12, SKIFER);
        taarn(c, 9, 14, 10, 35, 12, SKIFER);
        for (const [x, y] of [
            [-26, 14],
            [-22, 9],
            [25, 14.5],
        ]) {
            c.beginPath();
            c.arc(x, y - 1, 3.4, 0, 7);
            fyll(c, '#c98f4e', 1);
            c.beginPath();
            c.arc(x, y - 1, 1.3, 0, 7);
            fyll(c, '#8a3466', 0.6);
        }
    },
    // Borgen på toppen av bakken, med hvite hus nedover
    lisboa: (c) => {
        berg(c, -4, '#b7a878');
        boks(c, -16, -3, 32, 13, SAND);
        tinder(c, -16, -16, 32, SAND);
        for (const x of [-21, -4, 13]) {
            boks(c, x, -2, 9, 22, SAND);
            tinder(c, x, -24, 9, SAND, 3);
        }
        for (const [x, y] of [
            [-34, 14],
            [-22, 10],
            [-9, 14],
            [3, 10],
            [16, 14],
            [25, 9],
        ])
            sorhus(c, x, y, 10, 7);
    },
    // Tårnet som ble bygd til en moské, og et appelsintre
    sevilla: (c) => {
        sorhus(c, -38, 13, 14, 11);
        sorhus(c, 15, 12, 18, 14);
        boks(c, -9, 13, 17, 42, '#dfa86e');
        tinder(c, -9, -29, 17, '#dfa86e', 4);
        boks(c, -5, -29, 9, 8, '#dfa86e');
        kuppel(c, -0.5, -37, 4.4, '#d8a531');
        for (const y of [-14, -1]) {
            bue(c, -3.6, y, 3.4, 8);
            bue(c, 2.6, y, 3.4, 8);
        }
        c.beginPath();
        for (const y of [-26, -12, 2]) {
            c.moveTo(-9, y);
            c.lineTo(8, y);
        }
        strek(c, 0.8);
        c.beginPath();
        c.moveTo(-16, 14);
        c.lineTo(-16, 5);
        strek(c, 2);
        c.beginPath();
        c.arc(-16, 1, 7, 0, 7);
        fyll(c, '#6f8a42', 1.1);
        for (const [x, y] of [
            [-19, -1],
            [-14, -3],
            [-13, 3],
            [-18, 4],
        ]) {
            c.beginPath();
            c.arc(x, y, 1.6, 0, 7);
            fyll(c, '#f0912a', 0.5);
        }
    },
    // Den brede kirken til sjøfolkene, med to åttekantede tårn
    barcelona: (c) => {
        sorhus(c, -39, 13, 12, 10, '#efd9a6');
        sorhus(c, 26, 13, 11, 11, '#efd9a6');
        boks(c, -14, 13, 28, 27, SAND);
        form(c, [-16, -14, 0, -20, 16, -14], TAKSTEIN);
        c.beginPath();
        c.arc(0, -4, 6.4, 0, 7);
        fyll(c, '#5b8fd6', 1.1);
        c.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 6;
            c.moveTo(-Math.cos(a) * 6, -4 - Math.sin(a) * 6);
            c.lineTo(Math.cos(a) * 6, -4 + Math.sin(a) * 6);
        }
        strek(c, 0.8, '#fbf1d6');
        bue(c, 0, 13, 7, 9);
        for (const x of [-23, 14]) {
            boks(c, x, 14, 9, 43, SAND);
            tinder(c, x, -29, 9, SAND, 3);
            bue(c, x + 4.5, -14, 3.6, 10);
        }
    },
    // Klosteret som så ut som en borg, ved den gamle havna
    marseille: (c) => {
        vannet(c);
        sorhus(c, -38, 9, 13, 9);
        sorhus(c, 25, 9, 12, 10);
        boks(c, -10, 8, 26, 19, SAND);
        tinder(c, -10, -11, 26, SAND);
        for (const x of [-19, 12]) {
            boks(c, x, 9, 12, 33, SAND);
            tinder(c, x, -24, 12, SAND, 3);
            bue(c, x + 6, -8, 3.4, 8);
        }
        bue(c, 2.6, 8, 7, 11);
        for (const [x, f] of [
            [-22, '#a8412a'],
            [20, '#2f6f92'],
        ] as const) {
            form(c, [x - 8, 11, x + 9, 11, x + 6, 15, x - 5, 15], f);
            form(c, [x, 10, x, 0, x + 8, 9], '#fbf1d6', 0.8);
        }
    },
    // Fyrtårnet Lanterna på klippen
    genova: (c) => {
        vannet(c);
        berg(c, 4, '#a49a84');
        for (const x of [-34, -23]) sorhus(c, x, 11, 10, 14, x < -30 ? '#efb98a' : '#f0d9a0');
        sorhus(c, 23, 11, 12, 15, '#efb98a');
        boks(c, -8, 6, 17, 21, GRAA);
        tinder(c, -9.5, -15, 20, GRAA);
        boks(c, -5, -15, 11, 16, GRAA);
        tinder(c, -6.5, -31, 14, GRAA, 4);
        c.beginPath();
        c.moveTo(-3, -32);
        c.quadraticCurveTo(-4, -39, 0.6, -43);
        c.quadraticCurveTo(5, -38, 4, -32);
        c.closePath();
        fyll(c, '#ff9d1e', 1);
        for (const y of [-1, -20]) bue(c, 0.5, y, 3.4, 7);
    },
    // Rådhuset med det høye tårnet, og dåpskapellet i hvit stein
    firenze: (c) => {
        sorhus(c, -39, 13, 12, 11, '#efd9a6');
        boks(c, -7, 12, 27, 24, '#cfa873');
        boks(c, -9, -10, 31, 5, '#cfa873');
        tinder(c, -9, -15, 31, '#cfa873');
        for (const x of [-1, 7, 15]) bue(c, x, 0, 4, 7);
        boks(c, 3, -15, 8, 20, '#cfa873');
        tinder(c, 1.4, -35, 11, '#cfa873', 3);
        form(c, [3, -38, 7, -45, 11, -38], SKIFER);
        bue(c, 6.6, 12, 6, 9);
        form(c, [-25, 14, -25, 2, -21, -1, -11, -1, -7, 2, -7, 14], '#fbf6e8');
        form(c, [-26, 2, -16, -9, -6, 2], '#efe6d0');
        c.beginPath();
        for (const x of [-20, -12]) {
            c.moveTo(x, 14);
            c.lineTo(x, 1);
        }
        c.moveTo(-25, 7);
        c.lineTo(-7, 7);
        strek(c, 0.9, '#4f7a62');
        sorhus(c, 26, 13, 11, 12, '#efb98a');
    },
    // Markuskirken med kuplene, klokketårnet og en gondol
    venezia: (c) => {
        vannet(c);
        boks(c, -24, 9, 40, 15, '#f3e3bd');
        for (const x of [-19, -11.6, -4, 3.6, 11]) bue(c, x, 9, 5, 9);
        for (const [x, r] of [
            [-17, 6],
            [9, 6],
            [-4, 8],
        ]) {
            boks(c, x - r * 0.8, -6, r * 1.6, 3, '#f3e3bd', 0.8);
            kuppel(c, x, -8, r, '#8a9aa0', 1.05);
        }
        boks(c, 20, 10, 10, 37, '#c4573a');
        boks(c, 19, -27, 12, 6, '#fbf1d6');
        form(c, [19, -33, 25, -47, 31, -33], IRR);
        form(c, [-38, 9, -33, 12.4, -14, 12.4, -8, 8.4, -10, 14, -15, 16, -32, 16], '#231a18');
        c.beginPath();
        c.moveTo(-27, 14);
        c.lineTo(-27, 4);
        strek(c, 2, '#b3301e');
        c.beginPath();
        c.moveTo(-31, 3);
        c.lineTo(-20, 17);
        strek(c, 1);
    },
    // Muren rundt byen med det runde tårnet øverst
    ragusa: (c) => {
        vannet(c);
        berg(c, 2, '#c9bfa6');
        for (const [x, y] of [
            [-24, 0],
            [-11, -4],
            [2, -1],
            [13, 2],
        ])
            sorhus(c, x, y, 12, 9, '#fbf1d6');
        boks(c, -6, -9, 8, 10, '#fbf1d6');
        kuppel(c, -2, -19, 4.6, '#8a9aa0');
        boks(c, -34, 12, 66, 11, '#e4d9bd');
        tinder(c, -34, 1, 66, '#e4d9bd');
        boks(c, -36, 13, 13, 28, '#e4d9bd');
        tinder(c, -37.6, -15, 16, '#e4d9bd', 4);
        boks(c, 24, 13, 11, 21, '#e4d9bd');
        tinder(c, 22.6, -8, 14, '#e4d9bd', 3);
        bue(c, 2, 12, 6.6, 8);
    },
    // Hagia Sofia, den største kirken i verden i nesten tusen år
    konstantinopel: (c) => {
        sorhus(c, -39, 13, 9, 9);
        sorhus(c, 30, 13, 9, 9);
        boks(c, -27, 13, 54, 15, '#e0a987');
        for (const x of [-21, -12.6, -4.2, 4.2, 12.6, 21]) bue(c, x, 9, 4, 7);
        kuppel(c, -17, -2, 9, '#8a9aa0', 0.8);
        kuppel(c, 17, -2, 9, '#8a9aa0', 0.8);
        boks(c, -14, -2, 28, 14, '#e8bd9c');
        boks(c, -12, -16, 24, 5, '#f0d3b8');
        for (let i = 0; i < 6; i++) {
            c.fillStyle = '#5a3a20';
            c.fillRect(-10 + i * 3.7, -20, 1.7, 3.4);
        }
        kuppel(c, 0, -21, 13, '#8a9aa0', 0.92);
        c.beginPath();
        c.moveTo(-3.4, -35.4);
        c.lineTo(3.4, -35.4);
        strek(c, 1.5, '#d8a531');
        for (const x of [-27, 22]) {
            boks(c, x, 13, 5, 23, '#d59a78', 0.9);
        }
    },
    // Fyrtårnet, ett av de sju underverkene, etter to store jordskjelv
    aleksandria: (c) => {
        vannet(c);
        berg(c, 6, '#dcc08a');
        const r = tilfeldig(3);
        sortre(c, -29, 9, 1.35, 'palme', r);
        sortre(c, 30, 9, 1.15, 'palme', r);
        boks(c, 16, 9, 12, 9, HVIT);
        kuppel(c, 22, 0, 5, '#e9d9b4');
        boks(c, -14, 9, 26, 23, '#efdcae');
        tinder(c, -15, -14, 28, '#efdcae');
        for (const y of [-6, 2]) for (const x of [-8, -1, 6]) bue(c, x, y, 2.8, 5);
        form(c, [-8, -14, -8, -32, -4, -29, -1, -34, 3, -30, 6, -31, 6, -14], '#efdcae');
        c.beginPath();
        c.moveTo(-1, -15);
        c.lineTo(1, -21);
        c.lineTo(-2, -26);
        strek(c, 0.9);
        for (const [x, y, s] of [
            [-19, 11, 3],
            [15, 13, 2.6],
            [-14, 13, 2],
        ])
            boks(c, x, y, s * 1.5, s, '#efdcae', 0.8);
    },
    // Den store moskeen med firkantet tårn, og hvite hus med kupler
    tunis: (c) => {
        const r = tilfeldig(9);
        sortre(c, 33, 13, 1.35, 'palme', r);
        for (const [x, h] of [
            [-38, 9],
            [-28, 12],
        ])
            boks(c, x, 13, 10, h, '#fbf6e8');
        kuppel(c, -23, 1, 4.6, '#fbf6e8');
        boks(c, -16, 13, 40, 13, '#f6e6bf');
        tinder(c, -16, 0, 40, '#f6e6bf');
        for (const x of [-11, -3.6, 3.6]) bue(c, x, 13, 5, 9);
        kuppel(c, -7, -3, 6.4, '#5f9183');
        boks(c, 10, 12, 12, 40, '#efd3a0');
        tinder(c, 10, -28, 12, '#efd3a0', 3);
        boks(c, 13, -28, 6, 7, '#efd3a0');
        form(c, [12, -35, 16, -42, 20, -35], '#4f9080');
        for (const y of [-14, -1]) {
            bue(c, 13.8, y, 2.8, 7);
            bue(c, 18.4, y, 2.8, 7);
        }
    },
};
