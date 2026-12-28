/* Miksen til de ferdige låtene: nivå, plass og EQ for hvert spor, og masteren til slutt.
   Nivåene er målt ut fra trommene, og masteren mot hvordan ferdige utgivelser i sjangeren
   fordeler lyden fra bunn til topp. */

/** [hertz, desibel, hvor smalt]. `kutt` og `tak` er stedet lyden kuttes, i hertz. */
type Bend = [number, number, number?];
export interface EqPlan {
    kutt?: number;
    bunn?: Bend;
    a?: Bend;
    b?: Bend;
    c?: Bend;
    luft?: Bend;
    tak?: number;
    /** Desibel ut av EQ-en, på masteren. */
    ut?: number;
}
export interface TrackMix {
    volume: number;
    pan?: number;
    /** Desibel ekstra ut av EQ-en, når lyden er svak fra før. */
    ut?: number;
    eq: EqPlan;
}
export interface Mix {
    tracks: Record<string, TrackMix>;
    master: { eq: EqPlan; lim: number; bredde: number; loft: number };
}

export const MIXES: Record<string, Mix> = {
    pop: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: {
                    kutt: 30,
                    a: [380, -4, 0.35],
                    c: [3800, 0.5, 0.2],
                    b: [1000, -1.5, 0.2],
                    luft: [9000, -1.5],
                },
            },
            Bass: {
                volume: 0.65,
                eq: {
                    kutt: 38,
                    bunn: [90, 1],
                    a: [260, -4, 0.35],
                    b: [850, 1.5, 0.3],
                    c: [2400, 1.5, 0.3],
                    tak: 7000,
                },
            },
            Piano: {
                volume: 0.75,
                pan: -0.18,
                eq: {
                    kutt: 150,
                    a: [330, -4, 0.3],
                    c: [3200, 1, 0.2],
                    luft: [9000, 1],
                    b: [1000, -1.5, 0.2],
                },
            },
            Gitar: {
                volume: 0.71,
                pan: 0.55,
                eq: {
                    kutt: 180,
                    a: [400, -3, 0.3],
                    c: [3500, 0.5, 0.2],
                    luft: [9000, 0.5],
                    b: [1000, -1.5, 0.2],
                },
            },
            Teppe: {
                volume: 0.87,
                ut: 1,
                eq: {
                    kutt: 250,
                    a: [420, -3.5, 0.25],
                    c: [2600, -4, 0.25],
                    luft: [9000, 1],
                    b: [1000, -1.5, 0.2],
                },
            },
            Versmelodi: {
                volume: 0.87,
                pan: 0.06,
                ut: 5.5,
                eq: {
                    kutt: 180,
                    a: [350, -3, 0.3],
                    c: [3000, 0.5, 0.2],
                    luft: [9000, 0.5],
                    b: [1000, -1.5, 0.2],
                },
            },
            Krok: {
                volume: 0.87,
                eq: {
                    kutt: 190,
                    a: [350, -3, 0.3],
                    c: [3000, -0.5, 0.2],
                    luft: [9000, 0.5],
                    b: [1000, -1.5, 0.2],
                },
            },
            Pynt: {
                volume: 0.78,
                pan: -0.5,
                eq: {
                    kutt: 300,
                    a: [350, -3, 0.3],
                    c: [3000, -1.5, 0.2],
                    luft: [9000, 0.5],
                    b: [1000, -1.5, 0.2],
                },
            },
            Sus: {
                volume: 0.69,
                eq: { kutt: 250, tak: 14000, b: [1000, -1.5, 0.2], c: [3000, -2.5, 0.2] },
            },
        },
        master: {
            eq: {
                kutt: 28,
                a: [95, 4, 0.3],
                b: [650, -3, 0.15],
                c: [3000, -3, 0.15],
                luft: [8500, -1.5],
                ut: -0.5,
            },
            lim: 0.4,
            bredde: 0.85,
            loft: 3,
        },
    },
    rock: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: { kutt: 30, a: [380, -3.5, 0.35], c: [3800, 1, 0.2], luft: [9000, 2.5] },
            },
            Bass: {
                volume: 0.68,
                eq: {
                    kutt: 38,
                    bunn: [90, 1],
                    a: [260, -3.5, 0.35],
                    b: [850, 3.5, 0.3],
                    c: [2400, 2, 0.3],
                    tak: 7000,
                },
            },
            'Gitar venstre': {
                volume: 0.56,
                pan: -0.85,
                eq: { kutt: 95, a: [330, -3, 0.35], b: [900, -0.5, 0.4], tak: 10500 },
            },
            'Gitar høyre': {
                volume: 0.55,
                pan: 0.85,
                eq: {
                    kutt: 95,
                    a: [330, -3, 0.35],
                    b: [900, -0.5, 0.4],
                    c: [2600, 1, 0.3],
                    tak: 10500,
                },
            },
            Sologitar: {
                volume: 0.53,
                pan: 0.08,
                eq: { kutt: 170, a: [420, -2, 0.3], c: [2400, 1.5, 0.25], tak: 11000 },
            },
            Orgel: {
                volume: 0.53,
                pan: -0.25,
                ut: -2.5,
                eq: { kutt: 200, a: [400, -3, 0.3], luft: [9000, 2.5] },
            },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, 0.5, 0.3],
                b: [650, 3, 0.15],
                c: [3000, -2.5, 0.15],
                luft: [8500, 3],
                ut: -6,
            },
            lim: 0.4,
            bredde: 1.15,
            loft: 3,
        },
    },
    film: {
        tracks: {
            'Store trommer': {
                volume: 0.8,
                eq: {
                    kutt: 30,
                    a: [300, -3.5, 0.35],
                    c: [3500, 1, 0.2],
                    luft: [9000, 5.5],
                    b: [1000, -3, 0.2],
                },
            },
            Piano: {
                volume: 0.87,
                pan: -0.15,
                ut: 12.5,
                eq: {
                    kutt: 90,
                    a: [330, -3, 0.3],
                    c: [3200, 1, 0.2],
                    luft: [9000, 5.5],
                    b: [1000, -3, 0.2],
                },
            },
            'Korte strykere': {
                volume: 0.87,
                pan: 0.35,
                ut: 9.5,
                eq: {
                    kutt: 130,
                    a: [350, -3, 0.3],
                    c: [3000, 1, 0.2],
                    luft: [8500, 5.5],
                    b: [1000, -3, 0.2],
                },
            },
            'Dype strykere': {
                volume: 0.87,
                pan: -0.3,
                ut: 8.5,
                eq: {
                    kutt: 45,
                    a: [240, -3, 0.35],
                    b: [1200, -1, 0.25],
                    c: [3200, 1, 0.2],
                    luft: [8000, 5.5],
                },
            },
            Strykere: {
                volume: 0.87,
                pan: 0.15,
                ut: 4.5,
                eq: {
                    kutt: 170,
                    a: [350, -3, 0.3],
                    c: [3000, 0.5, 0.2],
                    luft: [8500, 5.5],
                    b: [1000, -3, 0.2],
                },
            },
            Messing: {
                volume: 0.87,
                pan: -0.22,
                ut: 8.5,
                eq: {
                    kutt: 110,
                    a: [350, -2.5, 0.3],
                    c: [3000, 1, 0.2],
                    luft: [8500, 5.5],
                    b: [1000, -3, 0.2],
                },
            },
            Kor: {
                volume: 0.87,
                ut: 4,
                eq: { kutt: 180, a: [400, -3, 0.3], luft: [9000, 5.5], b: [1000, -3, 0.2] },
            },
            Overganger: {
                volume: 0.87,
                ut: 1,
                eq: { kutt: 35, b: [1000, -3, 0.2], c: [3000, -3, 0.2], luft: [9000, 3] },
            },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, -2.5, 0.3],
                b: [650, -3, 0.15],
                c: [3000, -3, 0.15],
                luft: [8500, 3],
                ut: -10,
            },
            lim: 0.2,
            bredde: 0.85,
            loft: 3,
        },
    },
    synthwave: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: { kutt: 30, a: [380, -3.5, 0.35], c: [3800, 3, 0.2], b: [1000, -2, 0.2] },
            },
            Bass: {
                volume: 0.87,
                ut: 3.5,
                eq: { kutt: 32, a: [260, -3, 0.35], b: [900, 0.5, 0.25], c: [2600, 3, 0.3] },
            },
            Teppe: {
                volume: 0.87,
                ut: 2.5,
                eq: {
                    kutt: 230,
                    a: [420, -3, 0.25],
                    c: [2600, -1.5, 0.25],
                    luft: [9000, 2],
                    b: [1000, -2, 0.2],
                },
            },
            Arpeggio: {
                volume: 0.8,
                pan: 0.4,
                eq: {
                    kutt: 220,
                    a: [350, -2.5, 0.3],
                    c: [3000, 2, 0.2],
                    luft: [9000, 1.5],
                    b: [1000, -2, 0.2],
                },
            },
            Synthsolo: {
                volume: 0.87,
                ut: 5,
                eq: {
                    kutt: 180,
                    a: [350, -2.5, 0.3],
                    c: [3000, 2, 0.2],
                    luft: [9000, 1.5],
                    b: [1000, -2, 0.2],
                },
            },
            Nattbjeller: {
                volume: 0.87,
                pan: -0.4,
                ut: 4,
                eq: {
                    kutt: 250,
                    a: [350, -2.5, 0.3],
                    c: [3000, 1, 0.2],
                    luft: [9000, 1.5],
                    b: [1000, -2, 0.2],
                },
            },
            Sus: { volume: 0.78, eq: { kutt: 250, tak: 14000, b: [1000, -2, 0.2] } },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                b: [650, -1, 0.15],
                c: [3000, 1, 0.15],
                luft: [8500, -2],
                ut: -5.5,
            },
            lim: 0.4,
            bredde: 0.75,
            loft: 3,
        },
    },
    dataspill: {
        tracks: {
            Støytrommer: {
                volume: 0.8,
                eq: { kutt: 40, a: [400, -1, 0.3], luft: [8000, -3.5], c: [3000, 2, 0.2] },
            },
            Trekantbass: {
                volume: 0.87,
                ut: 9.5,
                eq: {
                    kutt: 45,
                    a: [300, -1, 0.3],
                    b: [1000, 3, 0.2],
                    c: [2800, 5, 0.2],
                    luft: [9000, -1.5],
                },
            },
            Melodi: {
                volume: 0.87,
                pan: -0.1,
                ut: 11,
                eq: { kutt: 180, c: [3500, 3, 0.2], tak: 13000, a: [330, 1, 0.2] },
            },
            Ekko: {
                volume: 0.87,
                pan: 0.7,
                ut: 5,
                eq: { kutt: 250, tak: 9000, a: [330, 1, 0.2], c: [3000, 2, 0.2] },
            },
            'Raske akkorder': {
                volume: 0.87,
                pan: 0.45,
                ut: 6.5,
                eq: { kutt: 250, a: [450, -1, 0.3], tak: 11000, c: [3000, 2, 0.2] },
            },
            Andrestemme: {
                volume: 0.87,
                pan: -0.65,
                ut: 3,
                eq: { kutt: 200, c: [3000, 4, 0.2], a: [330, 1, 0.2], luft: [9000, -1.5] },
            },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, -4, 0.3],
                c: [3000, 2, 0.15],
                luft: [8500, -3],
                ut: -14,
            },
            lim: 0.25,
            bredde: 1.3,
            loft: 3,
        },
    },
    hiphop: {
        tracks: {
            Trommer: { volume: 0.8, eq: { kutt: 30, a: [350, -3, 0.35], c: [3300, 3, 0.2] } },
            Bass: {
                volume: 0.87,
                ut: 2.5,
                eq: {
                    kutt: 34,
                    bunn: [70, 1],
                    a: [230, -3.5, 0.35],
                    b: [800, 3.5, 0.25],
                    c: [2200, 3, 0.25],
                    tak: 5500,
                },
            },
            'El-piano': {
                volume: 0.82,
                pan: -0.25,
                eq: { kutt: 130, a: [330, -3.5, 0.3], c: [3200, 4, 0.2], luft: [9000, 3] },
            },
            Strykere: {
                volume: 0.7,
                pan: 0.4,
                eq: { kutt: 200, a: [350, -3, 0.3], c: [3000, 3, 0.2], luft: [8500, 3] },
            },
            Trompet: {
                volume: 0.87,
                pan: 0.12,
                ut: 6,
                eq: { kutt: 200, a: [350, -2.5, 0.3], c: [3000, 2.5, 0.2], luft: [9000, 2] },
            },
            Vibrafon: {
                volume: 0.87,
                pan: -0.5,
                ut: 4,
                eq: { kutt: 250, a: [350, -2.5, 0.3], c: [3000, 1.5, 0.2], luft: [9000, 2] },
            },
            'Gammel plate': { volume: 0.87, ut: 15.5, eq: { kutt: 300, tak: 11000 } },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, 3],
                a: [95, 4, 0.3],
                b: [650, -0.5, 0.15],
                c: [3000, 0.5, 0.15],
                luft: [8500, -2],
                ut: -6,
            },
            lim: 0.4,
            bredde: 1.3,
            loft: 3,
        },
    },
    trap: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: {
                    kutt: 30,
                    bunn: [95, 2.5],
                    a: [420, -5, 0.35],
                    c: [3300, 5, 0.2],
                    b: [1000, -3, 0.2],
                    luft: [9000, -1],
                },
            },
            '808': {
                volume: 0.69,
                eq: { kutt: 30, bunn: [48, -4], a: [95, 4.5, 0.3], b: [700, 1, 0.25], tak: 4500 },
            },
            'Kalde klokker': {
                volume: 0.87,
                pan: -0.2,
                ut: 14,
                eq: {
                    kutt: 300,
                    a: [350, -4.5, 0.3],
                    c: [3000, 4, 0.2],
                    luft: [9000, 1],
                    b: [1000, -3, 0.2],
                },
            },
            Fløyte: {
                volume: 0.87,
                pan: 0.35,
                ut: 13,
                eq: {
                    kutt: 250,
                    a: [350, -4.5, 0.3],
                    c: [3000, 4, 0.2],
                    luft: [9000, 1],
                    b: [1000, -3, 0.2],
                },
            },
            'Mørkt teppe': {
                volume: 0.87,
                ut: 9.5,
                eq: {
                    kutt: 200,
                    a: [420, -5, 0.25],
                    c: [2600, -0.5, 0.25],
                    luft: [9000, 3],
                    b: [1000, -3, 0.2],
                },
            },
            Kor: {
                volume: 0.87,
                pan: -0.1,
                ut: 6.5,
                eq: {
                    kutt: 220,
                    a: [420, -5, 0.3],
                    c: [3200, 4, 0.2],
                    luft: [9000, 3],
                    b: [1000, -3, 0.2],
                },
            },
            Overganger: {
                volume: 0.87,
                ut: 6,
                eq: {
                    kutt: 250,
                    tak: 14000,
                    a: [330, -2, 0.2],
                    b: [1000, -3, 0.2],
                    c: [3000, 1, 0.2],
                },
            },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, 2.5, 0.3],
                b: [650, -3, 0.15],
                c: [3000, 3, 0.15],
                luft: [8500, 2.5],
                ut: -9,
            },
            lim: 0.3,
            bredde: 0.85,
            loft: 3,
        },
    },
    lofi: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: {
                    kutt: 35,
                    a: [380, -3, 0.35],
                    c: [3000, 2, 0.2],
                    luft: [8000, -1.5],
                    b: [1000, 3, 0.2],
                },
            },
            Kontrabass: {
                volume: 0.87,
                ut: 1,
                eq: {
                    kutt: 40,
                    a: [220, -3.5, 0.35],
                    b: [750, 5.5, 0.25],
                    c: [2200, 3, 0.25],
                    tak: 6000,
                },
            },
            'Mykt el-piano': {
                volume: 0.82,
                pan: -0.2,
                eq: {
                    kutt: 120,
                    a: [330, -4.5, 0.3],
                    c: [3200, 3.5, 0.2],
                    luft: [9000, 2],
                    b: [1000, 3, 0.2],
                },
            },
            'Dempet piano': {
                volume: 0.87,
                pan: 0.3,
                ut: 3.5,
                eq: {
                    kutt: 160,
                    a: [330, -3.5, 0.3],
                    c: [3200, 4, 0.2],
                    luft: [9000, 2],
                    b: [1000, 3, 0.2],
                },
            },
            Vibrafon: {
                volume: 0.87,
                pan: 0.5,
                eq: {
                    kutt: 250,
                    a: [350, -2.5, 0.3],
                    c: [3000, 1.5, 0.2],
                    luft: [9000, 2],
                    b: [1000, 3, 0.2],
                },
            },
            'Varmt teppe': {
                volume: 0.81,
                eq: {
                    kutt: 220,
                    a: [420, -3, 0.25],
                    c: [2600, -1.5, 0.25],
                    luft: [9000, 3],
                    b: [1000, 3, 0.2],
                },
            },
            'Gammel plate': {
                volume: 0.87,
                ut: 10,
                eq: { kutt: 300, tak: 10000, b: [1000, 3, 0.2] },
            },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -0.5],
                a: [95, 4, 0.3],
                b: [650, 3, 0.15],
                c: [3000, 3, 0.15],
                luft: [8500, -2],
                ut: -8,
            },
            lim: 0.35,
            bredde: 0.95,
            loft: 3,
        },
    },
    house: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: {
                    kutt: 28,
                    bunn: [95, 2.5],
                    a: [400, -3, 0.35],
                    c: [3300, 3.5, 0.2],
                    luft: [10000, -4],
                },
            },
            Bass: {
                volume: 0.87,
                ut: 2,
                eq: {
                    kutt: 32,
                    a: [260, -3, 0.35],
                    b: [900, 2.5, 0.25],
                    c: [2600, 3, 0.3],
                    luft: [9000, -2],
                },
            },
            Piano: {
                volume: 0.87,
                ut: 4.5,
                eq: { kutt: 170, a: [330, -3, 0.3], c: [3200, 4, 0.2], luft: [9000, 1] },
            },
            Orgelstøt: {
                volume: 0.87,
                pan: 0.4,
                ut: 4,
                eq: { kutt: 200, a: [400, -2.5, 0.3], c: [2800, 3, 0.2] },
            },
            Strykere: {
                volume: 0.85,
                eq: { kutt: 240, a: [350, -3, 0.3], c: [3000, 2, 0.2], luft: [8500, 1] },
            },
            Stemmebiter: {
                volume: 0.87,
                pan: -0.35,
                ut: 5.5,
                eq: { kutt: 220, a: [350, -2.5, 0.3], c: [3000, 3, 0.2] },
            },
            Sus: { volume: 0.87, ut: 4, eq: { kutt: 250, tak: 14000 } },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, 1.5, 0.3],
                b: [650, 1, 0.15],
                c: [3000, 3, 0.15],
                luft: [8500, 1.5],
                ut: -4,
            },
            lim: 0.4,
            bredde: 0.75,
            loft: 3,
        },
    },
    edm: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: {
                    kutt: 28,
                    bunn: [95, 2.5],
                    a: [400, -3, 0.35],
                    c: [3300, 2.5, 0.2],
                    luft: [10000, -4.5],
                    b: [1000, -1, 0.2],
                },
            },
            Bass: {
                volume: 0.83,
                eq: {
                    kutt: 32,
                    a: [260, -3, 0.35],
                    b: [900, 1.5, 0.25],
                    c: [2600, 2, 0.3],
                    luft: [9000, -2.5],
                },
            },
            Supersag: {
                volume: 0.87,
                eq: {
                    kutt: 160,
                    a: [380, -3, 0.3],
                    c: [3200, 0.5, 0.2],
                    luft: [9500, -0.5],
                    b: [1000, -1, 0.2],
                },
            },
            Kjennemelodi: {
                volume: 0.87,
                ut: 4,
                eq: {
                    kutt: 190,
                    a: [350, -2.5, 0.3],
                    c: [3000, 2, 0.2],
                    luft: [9000, -0.5],
                    b: [1000, -1, 0.2],
                },
            },
            Plukk: {
                volume: 0.75,
                pan: 0.4,
                eq: {
                    kutt: 230,
                    a: [350, -2.5, 0.3],
                    c: [3000, 1.5, 0.2],
                    luft: [9000, -0.5],
                    b: [1000, -1, 0.2],
                },
            },
            Piano: {
                volume: 0.87,
                pan: -0.1,
                ut: 7.5,
                eq: {
                    kutt: 130,
                    a: [330, -3, 0.3],
                    c: [3200, 2.5, 0.2],
                    luft: [9000, 0.5],
                    b: [1000, -1, 0.2],
                },
            },
            Sang: {
                volume: 0.87,
                ut: 10.5,
                eq: {
                    kutt: 180,
                    a: [350, -2.5, 0.3],
                    c: [3000, 3, 0.2],
                    luft: [9000, -0.5],
                    b: [1000, -1, 0.2],
                },
            },
            Stigning: {
                volume: 0.87,
                ut: 1,
                eq: { kutt: 200, tak: 14000, b: [1000, -1, 0.2], c: [3000, -1, 0.2] },
            },
            Smell: {
                volume: 0.83,
                eq: { kutt: 32, b: [1000, -1, 0.2], c: [3000, -1, 0.2], luft: [9000, -2.5] },
            },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, 3.5, 0.3],
                b: [650, 0.5, 0.15],
                luft: [8500, 1],
                ut: -4.5,
            },
            lim: 0.4,
            bredde: 0.7,
            loft: 3,
        },
    },
    reggaeton: {
        tracks: {
            Dembow: {
                volume: 0.8,
                eq: {
                    kutt: 30,
                    bunn: [95, 2.5],
                    a: [420, -5.5, 0.35],
                    c: [3300, 4.5, 0.2],
                    luft: [9500, -1],
                },
            },
            Bass: {
                volume: 0.6,
                eq: { kutt: 30, bunn: [48, -4], a: [95, 4.5, 0.3], b: [700, 1, 0.25], tak: 4500 },
            },
            Nylongitar: {
                volume: 0.87,
                pan: -0.45,
                ut: 11,
                eq: { kutt: 140, a: [330, -5.5, 0.3], c: [3200, 4.5, 0.2], luft: [9000, 2] },
            },
            'Tropisk plukk': {
                volume: 0.87,
                pan: 0.15,
                ut: 9.5,
                eq: { kutt: 200, a: [350, -5.5, 0.3], c: [3000, 4, 0.2] },
            },
            Svar: {
                volume: 0.87,
                pan: 0.55,
                ut: 5.5,
                eq: { kutt: 230, a: [350, -5.5, 0.3], c: [3000, 3, 0.2] },
            },
            Teppe: {
                volume: 0.87,
                ut: 3,
                eq: { kutt: 230, a: [420, -5.5, 0.25], c: [2600, -1.5, 0.25], luft: [9000, 2] },
            },
            Sus: { volume: 0.85, eq: { kutt: 250, tak: 14000, a: [330, -3, 0.2] } },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, 4, 0.3],
                b: [650, -3, 0.15],
                c: [3000, 3, 0.15],
                luft: [8500, 2.5],
                ut: -4.5,
            },
            lim: 0.35,
            bredde: 1.25,
            loft: 3,
        },
    },
    dubstep: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: {
                    kutt: 28,
                    bunn: [95, 2.5],
                    a: [400, -3.5, 0.35],
                    c: [3300, 2, 0.2],
                    luft: [10000, -4.5],
                    b: [1000, -3, 0.2],
                },
            },
            'Dyp bunn': {
                volume: 0.87,
                ut: 1.5,
                eq: { kutt: 30, bunn: [48, -3], a: [95, 5, 0.3], tak: 400 },
            },
            Knurr: {
                volume: 0.87,
                ut: 10,
                eq: {
                    kutt: 95,
                    a: [330, -2.5, 0.3],
                    c: [3200, 0.5, 0.2],
                    luft: [9500, -1.5],
                    b: [1000, -3, 0.2],
                },
            },
            Yoi: {
                volume: 0.87,
                ut: 8.5,
                eq: {
                    kutt: 95,
                    a: [330, -2.5, 0.3],
                    c: [3200, 0.5, 0.2],
                    luft: [9500, -1.5],
                    b: [1000, -3, 0.2],
                },
            },
            Skrik: {
                volume: 0.87,
                ut: 6,
                eq: { kutt: 140, c: [3800, -3.5, 0.3], tak: 14000, b: [1000, -3, 0.2] },
            },
            Himmel: {
                volume: 0.87,
                ut: 12,
                eq: {
                    kutt: 200,
                    a: [420, -3.5, 0.25],
                    c: [2600, -3, 0.25],
                    luft: [9000, 1.5],
                    b: [1000, -3, 0.2],
                },
            },
            Melodi: {
                volume: 0.87,
                pan: 0.15,
                ut: 13.5,
                eq: {
                    kutt: 230,
                    a: [350, -3, 0.3],
                    c: [3000, 1.5, 0.2],
                    luft: [9000, -0.5],
                    b: [1000, -3, 0.2],
                },
            },
            Akkordstøt: {
                volume: 0.87,
                ut: 8.5,
                eq: {
                    kutt: 180,
                    a: [400, -3.5, 0.3],
                    c: [3200, 0.5, 0.2],
                    luft: [9500, -0.5],
                    b: [1000, -3, 0.2],
                },
            },
            Stigning: {
                volume: 0.87,
                ut: 6,
                eq: { kutt: 200, tak: 14000, b: [1000, -3, 0.2], c: [3000, -1.5, 0.2] },
            },
            Smell: {
                volume: 0.87,
                ut: 3.5,
                eq: { kutt: 32, b: [1000, -3, 0.2], c: [3000, -1.5, 0.2], luft: [9000, -2.5] },
            },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, 4, 0.3],
                b: [650, -3, 0.15],
                c: [3000, 0.5, 0.15],
                luft: [8500, 2],
                ut: -6,
            },
            lim: 0.35,
            bredde: 0.7,
            loft: 3,
        },
    },
    neurofunk: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: {
                    kutt: 28,
                    bunn: [95, 2.5],
                    a: [400, -3, 0.35],
                    c: [3300, 3.5, 0.2],
                    luft: [10000, -4],
                },
            },
            Neurobass: {
                volume: 0.87,
                ut: 6.5,
                eq: { kutt: 35, a: [320, -3, 0.3], c: [3200, 2, 0.2], luft: [9500, -1] },
            },
            Snakk: {
                volume: 0.87,
                ut: 3,
                eq: { kutt: 60, a: [320, -3, 0.3], c: [3200, 2.5, 0.2], luft: [9500, -1] },
            },
            Reese: {
                volume: 0.87,
                eq: {
                    kutt: 35,
                    a: [280, -3, 0.3],
                    b: [1000, 2.5, 0.25],
                    c: [3000, 3, 0.2],
                    luft: [9000, -2],
                },
            },
            Himmel: {
                volume: 0.87,
                ut: 7,
                eq: { kutt: 220, a: [420, -3, 0.25], c: [2600, -1.5, 0.25], luft: [9000, 2] },
            },
            Alarm: {
                volume: 0.87,
                pan: 0.2,
                ut: 9.5,
                eq: { kutt: 230, a: [350, -2.5, 0.3], c: [3000, 3, 0.2] },
            },
            Zap: { volume: 0.87, pan: -0.5, ut: 1, eq: { kutt: 300, tak: 14000 } },
            Stigning: { volume: 0.87, ut: 1.5, eq: { kutt: 200, tak: 14000 } },
            Smell: { volume: 0.82, eq: { kutt: 32, luft: [9000, -2] } },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, -4],
                a: [95, 4, 0.3],
                b: [650, 1.5, 0.15],
                c: [3000, 3, 0.15],
                luft: [8500, -0.5],
                ut: -4.5,
            },
            lim: 0.35,
            bredde: 0.8,
            loft: 3,
        },
    },
    dnb: {
        tracks: {
            Trommer: {
                volume: 0.8,
                eq: { kutt: 32, a: [350, -4, 0.35], c: [3300, 5.5, 0.2], luft: [9500, -5] },
            },
            'Reese-bass': {
                volume: 0.87,
                eq: {
                    kutt: 90,
                    a: [300, -4, 0.3],
                    b: [1000, 3, 0.2],
                    c: [2800, 5, 0.2],
                    luft: [9000, -2],
                },
            },
            'El-piano': {
                volume: 0.67,
                pan: -0.3,
                eq: { kutt: 160, a: [330, -4.5, 0.3], c: [3200, 5.5, 0.2], luft: [9000, 1] },
            },
            'Luftig teppe': {
                volume: 0.62,
                eq: { kutt: 260, a: [420, -4, 0.25], c: [2600, -0.5, 0.25], luft: [9000, 1] },
            },
            Stemme: {
                volume: 0.87,
                pan: 0.03,
                ut: 4.5,
                eq: { kutt: 190, a: [350, -3.5, 0.3], c: [3000, 5, 0.2] },
            },
            'Piano-pynt': {
                volume: 0.72,
                pan: 0.5,
                eq: { kutt: 200, a: [330, -3, 0.3], c: [3200, 5, 0.2], luft: [9000, 1] },
            },
            Sub: { volume: 0.53, eq: { kutt: 30, bunn: [48, -2.5], a: [95, 4, 0.3], tak: 350 } },
            Sus: {
                volume: 0.76,
                eq: { kutt: 250, tak: 14000, a: [330, -1, 0.2], c: [3000, 1, 0.2] },
            },
            Smell: {
                volume: 0.58,
                eq: { kutt: 32, a: [330, -1, 0.2], c: [3000, 1, 0.2], luft: [9000, -2] },
            },
        },
        master: {
            eq: {
                kutt: 28,
                bunn: [45, 4],
                a: [95, 4, 0.3],
                b: [650, -3, 0.15],
                c: [3000, 3, 0.15],
                luft: [8500, -3],
            },
            lim: 0.35,
            bredde: 0.9,
            loft: 3.1,
        },
    },
};
