// Tegningene av stedene eleven kan finne på kartet. Hver tegnes én gang og gjenbrukes som et lite bilde:
// i blyant til eleven har funnet stedet, og i farger etterpå. (0, 0) er midt på bakken, og alt er innenfor 40 enheter.
import { nyttLerret } from './flate';
import { hus, hval, SEPIA, sjoorm, taarn, tre } from './hansaKart';
import { bilde, medKant } from './hansaTegn';

type C = CanvasRenderingContext2D;

const form = (c: C, p: number[], fyll: string, b = 1.8) => {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
    c.fillStyle = fyll;
    c.fill();
    if (!b) return;
    c.strokeStyle = SEPIA;
    c.lineWidth = b;
    c.stroke();
};
const flekk = (c: C, x: number, y: number, a: number, b: number, fyll: string, kant = 1.8) => {
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, 7);
    c.fillStyle = fyll;
    c.fill();
    if (!kant) return;
    c.strokeStyle = SEPIA;
    c.lineWidth = kant;
    c.stroke();
};
const linje = (c: C, p: number[], b = 1.6, farge = SEPIA) => {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.strokeStyle = farge;
    c.lineWidth = b;
    c.stroke();
};
/** En stein med rund topp og en lys side. */
const stein = (c: C, x: number, y: number, b: number, h: number, f = '#a8a196') => {
    c.beginPath();
    c.moveTo(x - b / 2, y);
    c.lineTo(x - b * 0.42, y - h * 0.8);
    c.quadraticCurveTo(x, y - h * 1.12, x + b * 0.42, y - h * 0.8);
    c.lineTo(x + b / 2, y);
    c.closePath();
    c.fillStyle = f;
    c.fill();
    c.strokeStyle = SEPIA;
    c.lineWidth = 1.6;
    c.stroke();
    linje(c, [x - b * 0.2, y - h * 0.72, x - b * 0.24, y - h * 0.2], 1.4, 'rgba(255,250,236,.7)');
};
const boelge = (c: C, x: number, y: number, l: number) => {
    c.beginPath();
    c.moveTo(x - l, y);
    c.quadraticCurveTo(x - l / 2, y - 5, x, y);
    c.quadraticCurveTo(x + l / 2, y - 5, x + l, y);
    c.strokeStyle = '#2f6874';
    c.lineWidth = 2;
    c.stroke();
};
const jevn = () => 0.5;

const TEGN: Record<string, (c: C) => void> = {
    hval: (c) => hval(c, 0, 8, 0.72),
    sjoorm: (c) => sjoorm(c, 0, 10, 0.55),
    neuwerk: (c) => {
        flekk(c, 0, 14, 32, 9, '#cdb878');
        form(c, [-12, 12, -11, -20, 11, -20, 12, 12], '#a8452e');
        for (const y of [-12, -4, 4]) linje(c, [-11, y, 11, y], 0.9, 'rgba(60,20,8,.5)');
        form(c, [-15, -20, 0, -38, 15, -20], '#4d6470');
        form(c, [-3.5, 12, -3.5, 3, 3.5, 3, 3.5, 12], '#38220f', 0);
        for (const x of [-6, 4]) form(c, [x, -8, x + 3, -8, x + 3, -13, x, -13], '#ffe08a', 1);
    },
    jelling: (c) => {
        flekk(c, 0, 14, 31, 8, '#9aa862');
        stein(c, 9, 14, 30, 38, '#b3aa9a');
        stein(c, -18, 16, 16, 21, '#978f82');
        // Dyret og ormen som er hogd inn i steinen
        c.beginPath();
        c.moveTo(1, 5);
        c.bezierCurveTo(-3, -12, 12, -22, 16, -10);
        c.bezierCurveTo(19, 0, 4, -4, 10, -14);
        c.moveTo(16, -10);
        c.lineTo(17, 6);
        c.strokeStyle = '#a13a22';
        c.lineWidth = 2.6;
        c.stroke();
    },
    ales: (c) => {
        flekk(c, 0, 5, 38, 19, '#a5ae62');
        const p: [number, number][] = [];
        for (let i = 0; i <= 6; i++) {
            const t = i / 6;
            const y = Math.sin(t * Math.PI) * 11;
            p.push([-32 + t * 64, 4 - y], [-32 + t * 64, 4 + y + 0.01]);
        }
        p.sort((a, b) => a[1] - b[1]);
        for (const [x, y] of p) stein(c, x, y + 5, 6.4, Math.abs(x) > 30 ? 19 : 11, '#aaa399');
    },
    arkona: (c) => {
        form(c, [-34, 18, -30, -2, 10, -6, 26, 2, 34, 18], '#f3ecd8');
        for (const x of [-20, -8, 6, 18]) linje(c, [x, 2, x + 3, 16], 1, 'rgba(80,60,30,.5)');
        form(c, [-31, -2, -26, -8, 12, -11, 25, 1, 10, -4], '#8fa05a');
        c.save();
        c.translate(-8, -8);
        form(c, [-13, 0, -13, -13, 13, -13, 13, 0], '#9a6a38');
        form(c, [-17, -12, 0, -29, 17, -12], '#a13a22');
        form(c, [-4, 0, -4, -9, 4, -9, 4, 0], '#38220f', 0);
        c.restore();
    },
    bremen: (c) => {
        flekk(c, 0, 12, 37, 11, '#7f6a44');
        c.save();
        c.rotate(-0.16);
        c.beginPath();
        c.moveTo(-32, -10);
        c.quadraticCurveTo(-22, 13, 2, 13);
        c.quadraticCurveTo(24, 12, 32, -12);
        c.quadraticCurveTo(0, 1, -32, -10);
        c.fillStyle = '#7b5026';
        c.fill();
        c.strokeStyle = SEPIA;
        c.lineWidth = 2;
        c.stroke();
        for (const x of [-19, -8, 4, 16]) linje(c, [x, -4, x * 0.86, 10], 1.6);
        linje(c, [2, 0, 4, -26], 3.4);
        linje(c, [4, -24, 14, -19], 2);
        c.restore();
        flekk(c, -14, 17, 14, 4.5, '#95805a', 0);
        flekk(c, 16, 18, 13, 4, '#95805a', 0);
    },
    rammelsberg: (c) => gruve(c, '#dfe6ea'),
    falun: (c) => gruve(c, '#d07a3c'),
    skagen: (c) => {
        c.beginPath();
        c.moveTo(-30, 18);
        c.quadraticCurveTo(-12, -8, 2, -30);
        c.quadraticCurveTo(12, -4, 30, 18);
        c.closePath();
        c.fillStyle = '#ecd9a0';
        c.fill();
        c.strokeStyle = SEPIA;
        c.lineWidth = 1.8;
        c.stroke();
        for (const [x, y] of [
            [-26, -8],
            [-18, -22],
            [28, -4],
            [20, -20],
        ])
            boelge(c, x, y, 8);
        // Et vrak med masta på skrå
        form(c, [-13, 8, -8, 15, 9, 15, 14, 6], '#7b5026');
        linje(c, [0, 10, 7, -8], 2.6);
        linje(c, [2, -4, 11, -1], 1.8);
    },
    vadstena: (c) => {
        flekk(c, 0, 14, 34, 8, '#a5ae62');
        hus(c, -30, 13, 34, 15, '#7b8a92');
        taarn(c, 13, 13, 12, 26, 14, '#4d6470');
        hus(c, 20, 14, 11, 9, '#8c3a22');
        linje(c, [19, -27, 19, -37], 2);
        linje(c, [15.5, -33, 22.5, -33], 2);
    },
    eketorp: (c) => {
        flekk(c, 0, 4, 36, 22, '#9d978b', 2.2);
        flekk(c, 0, 3, 29, 16, '#b9bd78', 1.6);
        for (const [x, y] of [
            [-14, -2],
            [2, -5],
            [15, -1],
            [-10, 9],
            [7, 10],
        ])
            hus(c, x - 5, y + 3, 10, 6, '#8c6b35');
        for (let i = 0; i < 9; i++) {
            const a = 0.35 + (i * (Math.PI - 0.7)) / 8;
            linje(
                c,
                [Math.cos(a) * 30, 4 + Math.sin(a) * 16.5, Math.cos(a) * 35, 4 + Math.sin(a) * 21],
                1.2,
                'rgba(56,34,15,.55)'
            );
        }
        form(c, [-5, 27, -5, 17, 5, 17, 5, 27], '#c9b684', 1.4);
    },
    uppsala: (c) => {
        flekk(c, 0, 14, 38, 8, '#a5ae62');
        for (const [x, b, h] of [
            [24, 15, 18],
            [-22, 16, 20],
            [1, 18, 27],
        ]) {
            c.beginPath();
            c.moveTo(x - b, 14);
            c.bezierCurveTo(x - b * 0.5, 14 - h * 1.25, x + b * 0.5, 14 - h * 1.25, x + b, 14);
            c.closePath();
            c.fillStyle = '#7f9a52';
            c.fill();
            c.strokeStyle = SEPIA;
            c.lineWidth = 1.8;
            c.stroke();
            linje(c, [x - b * 0.4, 8, x - b * 0.2, 1 - h * 0.3], 1.4, 'rgba(255,250,220,.55)');
        }
    },
    malbork: (c) => {
        flekk(c, 0, 15, 37, 7, '#a5ae62');
        form(c, [-30, 14, -30, -4, 30, -4, 30, 14], '#b0492f');
        for (let x = -28; x < 30; x += 8)
            form(c, [x, -4, x, -9, x + 4, -9, x + 4, -4], '#b0492f', 1.2);
        form(c, [-17, -6, -17, -17, 13, -17, 13, -6], '#9c3c26');
        form(c, [-20, -16, -12, -28, 9, -28, 16, -16], '#6d3a2a');
        taarn(c, 15, 14, 11, 33, 11, '#4d6470');
        taarn(c, -31, 14, 9, 22, 10, '#4d6470');
        form(c, [-5, 14, -5, 4, 0, 0, 5, 4, 5, 14], '#38220f', 0);
    },
    rav: (c) => {
        flekk(c, 0, 12, 36, 11, '#ecd9a0');
        boelge(c, -16, 2, 11);
        boelge(c, 14, -1, 11);
        for (const [x, y, s] of [
            [-15, 12, 7],
            [15, 13, 6],
            [0, 8, 13],
        ]) {
            c.beginPath();
            c.moveTo(x - s, y + s * 0.4);
            c.quadraticCurveTo(x - s * 1.1, y - s, x, y - s * 1.1);
            c.quadraticCurveTo(x + s * 1.2, y - s * 0.7, x + s, y + s * 0.5);
            c.quadraticCurveTo(x, y + s, x - s, y + s * 0.4);
            c.fillStyle = '#e8942a';
            c.fill();
            c.strokeStyle = SEPIA;
            c.lineWidth = 1.7;
            c.stroke();
            flekk(c, x - s * 0.3, y - s * 0.4, s * 0.3, s * 0.2, '#ffe2a0', 0);
        }
    },
    visent: (c) => {
        for (const x of [-30, 29]) tre(c, x, 9, 1.5, true, jevn);
        flekk(c, 0, 16, 26, 4, 'rgba(50,30,8,.3)', 0);
        for (const x of [-15, -9, 7, 12]) linje(c, [x, 6, x, 16], 4);
        c.beginPath();
        c.moveTo(-20, 2);
        c.quadraticCurveTo(-16, -11, 0, -13);
        c.quadraticCurveTo(9, -24, 17, -13);
        c.quadraticCurveTo(25, -10, 25, 2);
        c.quadraticCurveTo(22, 12, 16, 7);
        c.quadraticCurveTo(4, 14, -18, 9);
        c.closePath();
        c.fillStyle = '#6d4521';
        c.fill();
        c.strokeStyle = SEPIA;
        c.lineWidth = 1.9;
        c.stroke();
        flekk(c, 13, -2, 9, 11, '#4a2c12', 0);
        c.beginPath();
        c.arc(24, -12, 6, 0.4, 2.8);
        c.strokeStyle = '#fff3d6';
        c.lineWidth = 2.6;
        c.stroke();
        flekk(c, 21, -3, 1.4, 1.4, '#fffdf6', 0);
        linje(c, [-20, 1, -24, 10], 2);
    },
    borgund: (c) => {
        flekk(c, 0, 15, 29, 7, '#8fa05a');
        for (const [y, b, h] of [
            [14, 24, 8],
            [4, 17, 8],
            [-7, 10, 8],
        ]) {
            form(c, [-b * 0.7, y, -b * 0.7, y - h, b * 0.7, y - h, b * 0.7, y], '#7a4a22');
            form(
                c,
                [-b, y - h + 1, -b * 0.55, y - h - 8, b * 0.55, y - h - 8, b, y - h + 1],
                '#4a2c16'
            );
        }
        form(c, [-6, -22, 0, -39, 6, -22], '#4a2c16');
        for (const s of [-1, 1]) {
            linje(c, [s * 9, -13, s * 15, -19, s * 19, -16], 2.2);
            linje(c, [s * 16, -2, s * 23, -8, s * 27, -5], 2.2);
        }
        form(c, [-3.5, 14, -3.5, 7, 3.5, 7, 3.5, 14], '#2a1606', 0);
    },
    dogger: (c) => {
        flekk(c, 0, 8, 35, 15, 'rgba(214,190,120,.85)', 0);
        boelge(c, -20, -6, 10);
        boelge(c, 18, -9, 10);
        // Støttenna til en mammut stikker opp av sanden
        for (const s of [-1, 1]) {
            c.beginPath();
            c.moveTo(s * 5, 12);
            c.quadraticCurveTo(s * 26, 8, s * 17, -18);
            c.quadraticCurveTo(s * 17, 1, s * 3, 5);
            c.closePath();
            c.fillStyle = '#fff6df';
            c.fill();
            c.strokeStyle = SEPIA;
            c.lineWidth = 1.8;
            c.stroke();
        }
        flekk(c, 0, 9, 9, 8, '#efe2bd');
        for (const x of [-3.6, 3.6]) flekk(c, x, 7, 2, 2.4, SEPIA, 0);
        boelge(c, 0, 24, 12);
    },
    sherwood: (c) => {
        flekk(c, 0, 14, 36, 8, '#7f9a52');
        for (const [x, y, s] of [
            [-24, 6, 2.1],
            [22, 5, 2.2],
            [-6, 1, 2.4],
        ])
            tre(c, x, y, s, false, jevn);
        // Bue med pil
        c.beginPath();
        c.arc(-1, 4, 15, -1.2, 1.2);
        c.strokeStyle = '#7b4a1c';
        c.lineWidth = 3.4;
        c.stroke();
        linje(c, [4.4, -10, 4.4, 18], 1.2);
        linje(c, [-9, 4, 20, 4], 2);
        form(c, [19, 0, 27, 4, 19, 8], '#d9dcd8', 1.4);
        form(c, [-9, 4, -14, 0, -11, 4, -14, 8], '#b3301e', 1.2);
    },
    stonehenge: (c) => {
        flekk(c, 0, 10, 38, 13, '#a5ae62');
        const par = (x: number, y: number, s: number) => {
            stein(c, x - 8 * s, y, 7 * s, 21 * s, '#a49d92');
            stein(c, x + 8 * s, y, 7 * s, 21 * s, '#a49d92');
            form(
                c,
                [
                    x - 13 * s,
                    y - 19 * s,
                    x - 12 * s,
                    y - 26 * s,
                    x + 13 * s,
                    y - 26 * s,
                    x + 12 * s,
                    y - 19 * s,
                ],
                '#b8b0a3'
            );
        };
        par(-16, 5, 0.8);
        par(15, 5, 0.8);
        par(0, 17, 1);
        stein(c, 28, 17, 8, 14);
        stein(c, -28, 17, 8, 12);
    },
    koln: (c) => {
        flekk(c, 0, 15, 34, 7, '#a5ae62');
        hus(c, -8, 14, 36, 20, '#5f7784');
        // Det ene tårnet er halvferdig, med heisekrana på toppen
        form(c, [-24, 14, -24, -20, -8, -20, -8, 14], '#cfc2a6');
        form(c, [4, 14, 4, -4, 18, -4, 18, 14], '#cfc2a6');
        for (const y of [-12, -2])
            form(c, [-18, y + 5, -18, y - 2, -14, y - 2, -14, y + 5], '#38220f', 0);
        linje(c, [-16, -20, -16, -33], 2.8);
        linje(c, [-22, -30, 4, -36], 2.6);
        linje(c, [2, -35, 2, -18], 1.2);
        form(c, [-2, -18, 6, -18, 6, -11, -2, -11], '#9a6a38', 1.4);
        form(c, [8, 14, 8, 6, 11, 3, 14, 6, 14, 14], '#38220f', 0);
    },
    peipus: (c) => {
        flekk(c, 0, 8, 37, 17, '#d5e6ea');
        linje(c, [-30, 6, -14, 10, -4, 4, 9, 12, 26, 6], 1.4, '#6c94a0');
        linje(c, [-4, 4, -8, -4], 1.2, '#6c94a0');
        // To skjold og to sverd
        for (const s of [-1, 1]) {
            c.save();
            c.scale(s, 1);
            linje(c, [-14, 14, 16, -24], 3.4);
            linje(c, [-14, 14, 16, -24], 1.4, '#e8ecec');
            linje(c, [-12, 4, -4, 11], 2.6);
            c.restore();
        }
        const skjold = (x: number, f: string) => {
            c.beginPath();
            c.moveTo(x - 9, -10);
            c.lineTo(x + 9, -10);
            c.quadraticCurveTo(x + 9, 7, x, 13);
            c.quadraticCurveTo(x - 9, 7, x - 9, -10);
            c.fillStyle = f;
            c.fill();
            c.strokeStyle = SEPIA;
            c.lineWidth = 1.9;
            c.stroke();
        };
        skjold(-18, '#fffdf6');
        linje(c, [-18, -8, -18, 10], 3, '#2a2833');
        linje(c, [-25, -2, -11, -2], 3, '#2a2833');
        skjold(18, '#b3301e');
        flekk(c, 18, -1, 3.6, 3.6, '#ffc928', 1.2);
    },
    lindisfarne: (c) => {
        flekk(c, 0, 14, 35, 9, '#a5ae62');
        hus(c, -24, 12, 28, 14, '#8c6b35');
        form(c, [8, 12, 8, -22, 20, -22, 20, 12], '#b3aa9a');
        form(c, [6, -21, 14, -33, 22, -21], '#6d7a80');
        form(c, [12, -12, 12, -17, 16, -17, 16, -12], SEPIA, 0);
        linje(c, [-29, 14, -29, -12], 2.8, '#9a9184');
        linje(c, [-35, -5, -23, -5], 2.8, '#9a9184');
    },
    santiago: (c) => {
        flekk(c, 0, 15, 34, 7, '#a5ae62');
        form(c, [-26, 14, -26, -14, 26, -14, 26, 14], '#d8c49a');
        for (const x of [-20, 20]) {
            form(c, [x - 7, 14, x - 7, -24, x + 7, -24, x + 7, 14], '#e6d4aa');
            form(c, [x - 8, -24, x, -38, x + 8, -24], '#b8a070');
            form(c, [x - 2, -8, x - 2, -17, x + 2, -17, x + 2, -8], '#38220f', 0);
        }
        // Skjellet pilegrimene bar
        c.beginPath();
        c.moveTo(0, 6);
        c.quadraticCurveTo(-15, -2, -9, -12);
        c.quadraticCurveTo(0, -19, 9, -12);
        c.quadraticCurveTo(15, -2, 0, 6);
        c.fillStyle = '#fffaf0';
        c.fill();
        c.strokeStyle = SEPIA;
        c.lineWidth = 1.8;
        c.stroke();
        for (const x of [-6, 0, 6]) linje(c, [0, 5, x, -13], 1.1);
        form(c, [-4, 14, -4, 9, 4, 9, 4, 14], '#38220f', 0);
    },
    alhambra: (c) => {
        form(c, [-36, 18, -30, 4, 28, 2, 36, 18], '#9aa060');
        form(c, [-28, 8, -28, -10, 28, -10, 28, 8], '#c9714a');
        for (const [x, h] of [
            [-26, 26],
            [-4, 34],
            [18, 24],
        ]) {
            form(c, [x, 8, x, 8 - h, x + 12, 8 - h, x + 12, 8], '#d98458');
            for (let i = 0; i < 3; i++)
                form(
                    c,
                    [
                        x + i * 4.6,
                        8 - h,
                        x + i * 4.6,
                        4 - h,
                        x + 2.8 + i * 4.6,
                        4 - h,
                        x + 2.8 + i * 4.6,
                        8 - h,
                    ],
                    '#d98458',
                    1
                );
            form(c, [x + 4, 0, x + 4, -7, x + 8, -7, x + 8, 0], '#38220f', 0);
        }
    },
    avignon: (c) => {
        flekk(c, 0, 14, 36, 8, '#b2b066');
        form(c, [-30, 13, -30, -12, 30, -12, 30, 13], '#ead9ac');
        for (const x of [-30, 14]) {
            form(c, [x, 13, x, -28, x + 16, -28, x + 16, 13], '#f2e4bc');
            for (const y of [0, 10])
                form(c, [x + y, -28, x + y, -33, x + y + 6, -33, x + y + 6, -28], '#f2e4bc', 1.3);
        }
        form(c, [-12, -12, -10, -24, -8, -12], '#e6d4a4', 1.3);
        form(c, [8, -12, 10, -24, 12, -12], '#e6d4a4', 1.3);
        form(c, [-5, 13, -5, 2, 0, -3, 5, 2, 5, 13], '#38220f', 0);
        for (const x of [-22, 22])
            form(c, [x - 2, -8, x - 2, -18, x + 2, -18, x + 2, -8], '#38220f', 0);
    },
    pisa: (c) => {
        flekk(c, 0, 15, 30, 7, '#a5ae62');
        c.save();
        c.translate(-2, 14);
        c.rotate(0.13);
        form(c, [-13, 0, -12, -40, 12, -40, 13, 0], '#f7efd9');
        for (let y = -8; y > -40; y -= 8) {
            linje(c, [-13, y, 13, y], 1.4);
            for (let x = -9; x < 11; x += 4.4)
                linje(c, [x, y - 1, x, y - 6], 1, 'rgba(70,40,14,.65)');
        }
        form(c, [-9, -40, -9, -49, 9, -49, 9, -40], '#f0e2bc');
        form(c, [-3, 0, -3, -6, 3, -6, 3, 0], '#38220f', 0);
        c.restore();
    },
    colosseum: (c) => {
        flekk(c, 0, 13, 38, 9, '#b8b06c');
        form(c, [-34, 12, -34, -22, -10, -26, 4, -25, 10, -14, 34, -9, 34, 12], '#e2c896');
        for (const [y, til] of [
            [8, 32],
            [-3, 32],
            [-14, 6],
        ])
            for (let x = -29; x < til; x += 9)
                form(
                    c,
                    [x - 2.6, y, x - 2.6, y - 5, x, y - 7.5, x + 2.6, y - 5, x + 2.6, y],
                    '#5a3a1c',
                    0
                );
        linje(c, [-34, 0.5, 34, 0.5], 1.3);
        linje(c, [-34, -10.5, 14, -11.5], 1.3);
    },
    etna: (c) => {
        form(c, [-40, 18, -14, -20, -4, -16, 6, -21, 14, -16, 40, 18], '#7a6a5c');
        form(
            c,
            [-22, -8, -14, -20, -4, -16, 6, -21, 14, -16, 21, -6, 12, -9, 4, -3, -6, -9, -12, -4],
            '#f4f0e6',
            1.2
        );
        for (const [x, y, r] of [
            [-2, -26, 7],
            [8, -33, 9],
            [21, -38, 7],
        ])
            flekk(c, x, y, r, r * 0.8, '#cfc6b6', 1.4);
        linje(c, [2, -17, 5, -6, 0, 4, 6, 16], 3.6, '#d9481f');
        linje(c, [2, -17, 5, -6, 0, 4, 6, 16], 1.4, '#ffd257');
    },
    olympos: (c) => {
        form(c, [-40, 18, -20, -10, -12, -4, 2, -32, 14, -8, 21, -14, 40, 18], '#8d8a80');
        form(c, [-7, -14, 2, -32, 11, -14, 6, -17, 2, -11, -2, -17], '#ffffff', 1.2);
        flekk(c, -18, -13, 13, 5, '#fff8ea', 1.4);
        flekk(c, 23, -20, 12, 4.6, '#fff8ea', 1.4);
        form(c, [16, -30, 25, -31, 20, -22, 27, -23, 14, -8, 18, -19, 12, -18], '#ffc928', 1.5);
    },
    pyramidene: (c) => {
        flekk(c, 0, 13, 42, 9, '#ecd59a', 0);
        for (const [x, b, h] of [
            [22, 17, 23],
            [-20, 20, 28],
            [1, 25, 38],
        ]) {
            form(c, [x - b, 14, x, 14 - h, x + b, 14], '#e8c67c');
            form(c, [x, 14 - h, x + b, 14, x + b * 0.25, 14], '#b98f4c', 1.2);
            for (let i = 1; i < 4; i++) {
                const y = 14 - (h * i) / 4;
                linje(
                    c,
                    [x - b * (1 - i / 4), y, x + b * 0.25 * (1 - i / 4), y],
                    0.8,
                    'rgba(90,56,16,.5)'
                );
            }
        }
    },
};

function gruve(c: C, malm: string) {
    form(c, [-36, 16, -20, -14, -10, -6, 4, -30, 20, -8, 26, -14, 36, 16], '#a39a8b');
    form(c, [4, -30, -3, -17, 4, -20, 10, -16], '#fffaf0', 1.2);
    form(c, [-13, 16, -13, 1, 0, -6, 13, 1, 13, 16], '#2a1606');
    linje(c, [-13, 16, -13, 1, 13, 1, 13, 16], 4.2, '#8a5a2c');
    form(c, [14, 17, 16, 8, 33, 8, 35, 17], '#7b5026');
    for (const [x, y] of [
        [19, 6],
        [25, 4],
        [30, 6],
    ])
        flekk(c, x, y, 3.8, 3.2, malm, 1.3);
    for (const x of [19, 30]) flekk(c, x, 18, 3, 3, '#38220f', 0);
}

/** Hvalen og sjøormen er malt på kartet fra før, så de skal ikke tegnes en gang til der. */
export const MALT = ['hval', 'sjoorm'];

/** Stedet slik det står på kartet: blyant til det er funnet, farger etterpå. */
export function tegnFunn(c: C, id: string, kjent: boolean, px: number) {
    const mal = TEGN[id];
    if (!mal) return;
    bilde(c, `funn-${id}-${kjent}`, 48, px, (g) => {
        g.translate(0, 6);
        mal(g);
        if (kjent) return medKant(g, px);
        // Fargene tas bort, og det som er igjen, blir brunt og lyst som en skisse
        g.setTransform(1, 0, 0, 1, 0, 0);
        const { width: w, height: h } = g.canvas;
        for (const [slag, farge] of [
            ['saturation', '#808080'],
            ['screen', '#8a7a58'],
            ['multiply', '#f0dcae'],
        ] as const) {
            // Bare der det allerede er tegnet noe
            const kopi = nyttLerret();
            kopi.width = w;
            kopi.height = h;
            const k = kopi.getContext('2d')!;
            k.drawImage(g.canvas, 0, 0);
            k.globalCompositeOperation = slag;
            k.fillStyle = farge;
            k.fillRect(0, 0, w, h);
            k.globalCompositeOperation = 'destination-in';
            k.drawImage(g.canvas, 0, 0);
            g.clearRect(0, 0, w, h);
            g.drawImage(kopi, 0, 0);
        }
    });
}
