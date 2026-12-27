// Tegningene til «Sild og salt»: varene, byggene og bykartene. Lyset kommer fra øverst til venstre.
import natur from './kart/sild-natur.json';
import kart from './kart/sild.json';
import { aaker, hus, type Kartpynt, SEPIA, stoy, tilfeldig, tre } from './hansaKart';
import { bilde, medKant, tegnBybilde } from './hansaTegn';
import { type Byggslag, type SildVare } from './sild';
import { tegnVare } from './varer';

type C = CanvasRenderingContext2D;
const strek = (c: C, b: number, f = SEPIA) => {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke();
};

export const SILDPYNT: Kartpynt = {
    natur,
    byer: kart.byer,
    navn: [
        ['DANMARK', 548, 360, 27, -1.45, 7],
        ['SVERIGE', 1130, 175, 32, -0.35, 11],
        ['NORGE', 430, 28, 28, 0.02, 9],
        ['DET TYSK-ROMERSKE RIKET', 1080, 672, 27, -0.05, 6],
        ['Nordsjøen', 230, 250, 36, -0.06, 3, true],
        ['Østersjøen', 1235, 415, 32, -0.12, 3, true],
    ],
    skilt: { x: 1190, y: 800, tittel: 'SILD OG SALT', under: 'Hansaen, del 1' },
    kompass: { x: 215, y: 445 },
    sjoorm: { x: 1330, y: 300 },
    hval: { x: 110, y: 170 },
    sor: 170,
    luft: 1.45,
};

// --- Varene ----------------------------------------------------------------------------

function toenne(c: C, x: number, y: number, r: number) {
    c.save();
    c.translate(x, y);
    c.scale(r / 10, r / 10);
    c.beginPath();
    c.moveTo(-6, -9);
    c.quadraticCurveTo(-10.5, 0, -6, 9);
    c.lineTo(6, 9);
    c.quadraticCurveTo(10.5, 0, 6, -9);
    c.closePath();
    c.fillStyle = '#c98f4e';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = 'rgba(56,30,10,.28)';
    c.fillRect(2, -10, 10, 20);
    c.restore();
    strek(c, 1.8, '#2a2833');
    c.beginPath();
    for (const b of [-4.6, 4.6]) {
        c.moveTo(-8, b);
        c.lineTo(8, b);
    }
    strek(c, 2.2, '#4a4650');
    c.restore();
}

/** Tegner varen midt på (0, 0). `r` er omtrent halve bredden. */
export function tegnSildvare(c: C, v: SildVare, r: number) {
    c.lineCap = c.lineJoin = 'round';
    if (v === 'sild') return tegnVare(c, 'fisk', r);
    if (v === 'salt') return tegnVare(c, 'salt', r);
    if (v === 'tonner') return toenne(c, 0, 0, r);
    if (v === 'saltsild') {
        // Silda stikker opp av tønna
        c.save();
        c.translate(r * 0.1, -r * 0.55);
        c.rotate(-1.1);
        tegnVare(c, 'fisk', r * 0.75);
        c.restore();
        return toenne(c, 0, r * 0.22, r * 0.86);
    }
    c.save();
    c.scale(r / 10, r / 10);
    for (const [x, y] of [
        [-4.6, 4],
        [4.6, 4],
        [0, -4],
    ]) {
        c.beginPath();
        c.arc(x, y, 4.7, 0, 7);
        c.fillStyle = '#d9a766';
        c.fill();
        strek(c, 1.8, '#5a3516');
        c.beginPath();
        c.arc(x, y, 2, 0, 7);
        strek(c, 0.9, '#8a5a2c');
    }
    c.restore();
}

// --- Byggene ---------------------------------------------------------------------------
// Tegnes rundt (0, 0) midt på tomta, omtrent 60 enheter brede. Skaleres opp i bykartet.

const TEGL = '#a8412a';
const TRE = '#8c6b35';

const stabel = (c: C, x: number, y: number, n: number) => {
    for (let rad = n; rad > 0; rad--)
        for (let i = 0; i < rad; i++) {
            const [a, b] = [x + (i - (rad - 1) / 2) * 4.2, y - (n - rad) * 3.6];
            c.beginPath();
            c.arc(a, b, 2.1, 0, 7);
            c.fillStyle = '#d9a766';
            c.fill();
            strek(c, 0.7, '#5a3516');
        }
};

const BYGGTEGN: Record<Byggslag, (c: C) => void> = {
    hogst: (c) => {
        const r = tilfeldig(4);
        for (const [x, y, s] of [
            [-26, -4, 1.1],
            [-17, -8, 1.25],
            [22, -7, 1.2],
            [28, 0, 1],
        ])
            tre(c, x, y, s, x < 0, r);
        hus(c, -9, 3, 10, 9, TRE, 13);
        stabel(c, -18, 13, 4);
        for (const [x, y] of [
            [7, 12],
            [16, 9],
            [24, 13],
        ]) {
            c.beginPath();
            c.ellipse(x, y, 2.6, 1.5, 0, 0, 7);
            c.fillStyle = '#e4bd82';
            c.fill();
            strek(c, 0.8);
        }
        // Øksa i stubben
        c.beginPath();
        c.moveTo(16, 8.5);
        c.lineTo(21, 1.5);
        strek(c, 1.4, '#7a4c22');
        c.beginPath();
        c.moveTo(15, 9);
        c.lineTo(18.6, 7.8);
        c.lineTo(16, 5.4);
        c.closePath();
        c.fillStyle = '#c9d2d6';
        c.fill();
        strek(c, 0.7);
    },
    saltverk: (c) => {
        hus(c, -26, 5, 15, 12, TRE, 29);
        c.beginPath();
        c.rect(-4, -21, 5, 9);
        c.rect(9, -21, 5, 9);
        c.fillStyle = '#b9876a';
        c.fill();
        strek(c, 0.9);
        // Ilden under pannene
        for (const x of [-5, 5, 14]) {
            c.beginPath();
            c.arc(x, 3.5, 3, Math.PI, 0);
            c.closePath();
            c.fillStyle = '#f08a24';
            c.fill();
            strek(c, 0.8);
        }
        for (const [x, y, b] of [
            [23, 13, 6.5],
            [14, 14, 5],
        ]) {
            c.beginPath();
            c.moveTo(x - b, y);
            c.quadraticCurveTo(x - 1, y - b * 1.9, x + b, y);
            c.closePath();
            c.fillStyle = '#ffffff';
            c.fill();
            strek(c, 0.9);
        }
        stabel(c, -20, 14, 3);
    },
    bokker: (c) => {
        hus(c, -20, 4, 14, 12, TEGL, 24);
        c.fillStyle = '#4a2c14';
        c.fillRect(-2, -5, 16, 9);
        toenne(c, 6, 0.5, 4);
        for (const [x, y] of [
            [-17, 11],
            [-9, 12],
            [24, 9],
        ])
            toenne(c, x, y, 5);
        toenne(c, -13, 5, 4.4);
        for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.rect(5, 8 + i * 1.8, 13, 1.6);
            c.fillStyle = i % 2 ? '#d9a766' : '#c4904e';
            c.fill();
            strek(c, 0.5);
        }
    },
    fiske: (c) => {
        hus(c, -27, 1, 9, 8, TRE, 9);
        hus(c, -4, -2, 9, 8, '#6f8a94', 9);
        // Garn til tørk
        c.beginPath();
        c.moveTo(17, 5);
        c.lineTo(17, -8);
        c.moveTo(30, 6);
        c.lineTo(30, -7);
        strek(c, 1.4, '#6b431c');
        c.beginPath();
        c.moveTo(17, -7);
        c.quadraticCurveTo(24, -2, 30, -6);
        c.lineTo(29, 4);
        c.quadraticCurveTo(23, 7, 18, 3);
        c.closePath();
        c.fillStyle = 'rgba(70,80,70,.35)';
        c.fill();
        strek(c, 0.8, '#3f4a40');
        // Båter på stranda
        for (const [x, y, f] of [
            [-13, 13, '#c98f4e'],
            [12, 15, '#a8412a'],
        ] as const) {
            c.beginPath();
            c.moveTo(x - 11, y - 4);
            c.quadraticCurveTo(x, y - 1, x + 12, y - 5);
            c.quadraticCurveTo(x + 7, y + 3, x - 1, y + 3);
            c.quadraticCurveTo(x - 9, y + 3, x - 11, y - 4);
            c.closePath();
            c.fillStyle = f;
            c.fill();
            strek(c, 1);
            c.beginPath();
            c.moveTo(x - 7, y - 1);
            c.quadraticCurveTo(x, y + 1, x + 8, y - 2);
            strek(c, 0.7, 'rgba(56,30,10,.6)');
        }
    },
    salteri: (c) => {
        // Et langt telt med åpen side og bord under
        for (const x of [-26, -9, 9, 26]) {
            c.beginPath();
            c.moveTo(x, 6);
            c.lineTo(x, -9);
            strek(c, 1.5, '#6b431c');
        }
        c.beginPath();
        c.rect(-23, -1, 46, 4);
        c.fillStyle = '#d9a766';
        c.fill();
        strek(c, 0.9);
        for (const x of [-17, -6, 5, 16]) {
            c.save();
            c.translate(x, -2.5);
            tegnVare(c, 'fisk', 3.4);
            c.restore();
        }
        c.beginPath();
        c.moveTo(-30, -8);
        c.lineTo(-22, -20);
        c.lineTo(24, -20);
        c.lineTo(31, -8);
        c.closePath();
        c.fillStyle = '#fbf1d6';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = '#b3301e';
        for (let i = 0; i < 4; i++) c.fillRect(-26 + i * 15, -22, 7, 15);
        c.fillStyle = 'rgba(56,30,10,.16)';
        c.fillRect(-32, -11, 66, 4);
        c.restore();
        strek(c, 1.1);
        for (const [x, y] of [
            [-23, 12],
            [-14, 13.5],
            [15, 13],
            [24, 12],
        ])
            toenne(c, x, y, 4.8);
        c.beginPath();
        c.moveTo(-6, 13);
        c.quadraticCurveTo(0, 2, 6, 13);
        c.closePath();
        c.fillStyle = '#fff';
        c.fill();
        strek(c, 0.9);
    },
    lager: (c) => {
        hus(c, -20, 11, 20, 20, TEGL, 20);
        c.fillStyle = '#4a2c14';
        c.fillRect(-13, -3, 6, 5);
        c.fillRect(-13, -14, 6, 5);
        // Bjelken som heiser varene opp
        c.beginPath();
        c.moveTo(-10, -19);
        c.lineTo(-25, -19);
        strek(c, 1.6, '#6b431c');
        c.beginPath();
        c.moveTo(-24, -19);
        c.lineTo(-24, -4);
        strek(c, 0.7);
        toenne(c, -24, -1, 3.6);
        toenne(c, 24, 13, 4.6);
        toenne(c, -26, 13, 4.6);
    },
};

/** Bygget med en mørk strek rundt. `px` er skjermpiksler per enhet i bykartet. */
export function tegnBygg(c: C, slag: Byggslag, px: number, k = 2.9) {
    bilde(c, `bygg-${slag}-${k}`, 36 * k, px, (g) => {
        g.scale(k, k);
        BYGGTEGN[slag](g);
        medKant(g, px);
    });
}

// --- Bykartene ---------------------------------------------------------------------------

/** Midten av tomtene. De siste åpner når byen vokser. */
export const TOMTPLASS: [number, number][] = [
    [560, 335],
    [830, 335],
    [560, 555],
    [830, 555],
    [1100, 335],
    [1100, 555],
];
export const KAI = { x: 830, y: 735 };

type Vann = 'elv' | 'strand' | null;
const VANN: Record<string, Vann> = {
    lubeck: 'elv',
    hamburg: 'elv',
    skanor: 'strand',
    luneburg: null,
};

/** Bakken, gatene, havna og husene rundt tomtene. Males én gang når eleven går inn i byen. */
export function malBykart(
    c: C,
    id: string,
    antall: number,
    u: { x0: number; y0: number; x1: number; y1: number },
    px: number
) {
    const r = tilfeldig(id.length * 31 + id.charCodeAt(1));
    const strand = VANN[id] === 'strand';
    const [b, h] = [u.x1 - u.x0, u.y1 - u.y0];
    // Gress eller sand, med myke flekker
    const g = document.createElement('canvas');
    g.width = Math.ceil(b / 8);
    g.height = Math.ceil(h / 8);
    const gc = g.getContext('2d')!;
    const d = gc.createImageData(g.width, g.height);
    const [lys, mork] = strand
        ? [
              [240, 222, 172],
              [206, 196, 132],
          ]
        : [
              [226, 212, 158],
              [176, 184, 118],
          ];
    for (let j = 0; j < g.height; j++)
        for (let i = 0; i < g.width; i++) {
            const n = stoy(i / 13 + id.length * 9, j / 13) * 0.7 + stoy(i / 4, j / 4) * 0.3;
            d.data.set(
                [0, 1, 2].map((k) => lys[k] + (mork[k] - lys[k]) * n).concat(255),
                (j * g.width + i) * 4
            );
        }
    gc.putImageData(d, 0, 0);
    c.imageSmoothingQuality = 'high';
    c.drawImage(g, u.x0, u.y0, b, h);
    c.lineJoin = c.lineCap = 'round';

    // Gatene
    const gate = (p: [number, number][], bred: number) => {
        for (const [w, f] of [
            [bred + 7, 'rgba(96,62,26,.45)'],
            [bred, '#dcc08c'],
            [bred - 12, '#e6cf9f'],
        ] as const) {
            c.beginPath();
            p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
            strek(c, w, f);
        }
    };
    const vann = VANN[id] ? 712 : u.y1 + 80;
    const ned = VANN[id] ? 730 : u.y1 + 40;
    gate(
        [
            [u.x0 - 40, 470],
            [420, 446],
            [1260, 446],
            [u.x1 + 40, 415],
        ],
        38
    );
    gate(
        [
            [695, 225],
            [695, ned],
        ],
        34
    );
    if (antall > 4)
        gate(
            [
                [965, 225],
                [965, 660],
                [700, 668],
            ],
            30
        );

    // Hav eller elv nederst
    if (VANN[id]) {
        const kant = new Path2D();
        kant.moveTo(u.x0 - 20, u.y1 + 20);
        for (let x = u.x0 - 20; x <= u.x1 + 20; x += 40)
            kant.lineTo(x, vann + Math.sin(x / 130) * (strand ? 14 : 5) + (strand ? 0 : 4));
        kant.lineTo(u.x1 + 20, u.y1 + 20);
        kant.closePath();
        if (strand) strek2(c, kant, 74, 'rgba(250,236,192,.8)');
        const v = c.createLinearGradient(0, vann, 0, u.y1);
        v.addColorStop(0, '#8fbcb0');
        v.addColorStop(1, '#4f8086');
        c.fillStyle = v;
        c.fill(kant);
        c.save();
        c.clip(kant);
        for (const [w, a] of [
            [70, 0.16],
            [44, 0.24],
            [22, 0.34],
        ])
            strek2(c, kant, w, `rgba(232,244,224,${a})`);
        for (let i = 0; i < 90; i++) {
            const x = u.x0 + r() * b;
            const y = vann + 36 + r() * (u.y1 - vann);
            c.beginPath();
            c.moveTo(x - 11, y);
            c.quadraticCurveTo(x - 5, y - 5, x, y);
            c.quadraticCurveTo(x + 5, y - 5, x + 11, y);
            strek(c, 1.6, 'rgba(18,58,66,.4)');
        }
        c.restore();
        strek2(c, kant, 3, SEPIA);
        // Kai av tre, med påler
        const [k0, k1] = strand ? [640, 760] : [420, 1210];
        const kb = strand ? 92 : 40;
        c.fillStyle = 'rgba(16,40,44,.35)';
        c.fillRect(k0 + 5, vann - 6, k1 - k0, kb + 12);
        c.beginPath();
        c.rect(k0, vann - 12, k1 - k0, kb);
        c.fillStyle = '#c4955a';
        c.fill();
        strek(c, 3);
        c.beginPath();
        for (let x = k0 + 15; x < k1; x += 15) {
            c.moveTo(x, vann - 11);
            c.lineTo(x, vann - 13 + kb);
        }
        strek(c, 1.2, 'rgba(56,30,10,.5)');
        for (let x = k0 + 12; x <= k1; x += strand ? 48 : 86) {
            c.beginPath();
            c.rect(x - 5, vann + kb - 20, 10, 24);
            c.fillStyle = '#7a4c22';
            c.fill();
            strek(c, 2);
        }
    }

    // Tomtene: tråkket jord med stolper i hjørnene
    TOMTPLASS.slice(0, antall).forEach(([x, y]) => {
        c.save();
        c.translate(x, y);
        c.beginPath();
        c.roundRect(-108, -66, 216, 142, 22);
        c.fillStyle = 'rgba(120,78,34,.3)';
        c.fill();
        c.beginPath();
        c.roundRect(-102, -61, 204, 131, 18);
        c.fillStyle = '#d8b67c';
        c.fill();
        strek(c, 2, 'rgba(86,52,20,.55)');
        for (let i = 0; i < 26; i++) {
            c.beginPath();
            c.ellipse(-90 + r() * 180, -50 + r() * 110, 3 + r() * 5, 2, 0, 0, 7);
            c.fillStyle = r() > 0.5 ? 'rgba(110,70,28,.16)' : 'rgba(255,240,200,.28)';
            c.fill();
        }
        c.restore();
    });

    // Husene og trærne rundt. Alt sorteres nedover, så det nærmeste dekker det bak.
    const ting: { y: number; mal: () => void }[] = [];
    const tatt = (x: number, y: number) =>
        (Math.abs(x - 830) < 420 && y > 235 && y < 690) ||
        (y > 390 && y < 500) ||
        y > vann - 55 ||
        (Math.abs(x - 695) < 45 && y > 200);
    const tak = strand ? ['#fbf1d6', TRE, TRE] : [TEGL, '#8c3a22', TRE, '#b5702c'];
    const plass: [number, number][] = [];
    for (let i = 0; i < 420; i++) {
        const x = u.x0 + r() * b;
        const y = u.y0 + 40 + r() * h;
        const naer = Math.abs(x - 830) < 640 && y > 90 && y < 690;
        if (
            tatt(x + 20, y - 10) ||
            plass.some(([a, e]) => Math.abs(a - x) < 82 && Math.abs(e - y) < 60)
        )
            continue;
        if (Math.abs(x - 830) < 150 && y < 250) continue;
        plass.push([x, y]);
        const t = r();
        const s = 2.1 + r() * 0.35;
        if (naer && t < (strand ? 0.3 : 0.72)) {
            const f = tak[(r() * tak.length) | 0];
            const [hb, hh] = [11 + r() * 4, 9 + r() * 6];
            ting.push({
                y,
                mal: () => {
                    c.save();
                    c.translate(x - 22, y);
                    c.scale(s, s);
                    c.beginPath();
                    c.ellipse(13, 0.5, 17, 4, 0, 0, 7);
                    c.fillStyle = 'rgba(56,30,10,.25)';
                    c.fill();
                    hus(c, 0, 0, hb, hh, f, 11);
                    c.restore();
                },
            });
        } else if (t < 0.8 && !naer && !strand) {
            ting.push({
                y: y - 30,
                mal: () => {
                    c.save();
                    c.translate(x, y);
                    c.scale(2.4, 2.4);
                    aaker(c, 0, 0, r);
                    c.restore();
                },
            });
        } else
            for (let k = 0; k < 3; k++) {
                const [a, e] = [x + r() * 46 - 23, y + r() * 26 - 13];
                ting.push({ y: e, mal: () => tre(c, a, e, 2 + r() * 0.5, strand || r() < 0.3, r) });
            }
    }
    ting.push({
        y: 206,
        mal: () => {
            // Kirken eller borgen byen er kjent for
            c.save();
            c.translate(830, 178);
            c.scale(2.15, 2.15);
            tegnBybilde(c, id, px * 2.15);
            c.restore();
        },
    });
    ting.sort((a, e) => a.y - e.y);
    for (const t of ting) t.mal();
}

function strek2(c: C, p: Path2D, b: number, f: string) {
    c.strokeStyle = f;
    c.lineWidth = b;
    c.stroke(p);
}
