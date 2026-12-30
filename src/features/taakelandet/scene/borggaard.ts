// Det som bare står i borggården til Ragna Murer: stein hun har hogd ferdig, og den hun holder på med.

import { fro, ny, tilf } from './bygg';
import { STEIN, STEIN2, STEIN3, TRE } from './hus';

const sten = () => [STEIN, STEIN2, STEIN3][Math.floor(tilf() * 3)];
/** Hogde steiner i tre skift på to stokker, med et par som ligger igjen på bakken. */
const steinstabel = () => {
    fro(811);
    const b = ny();
    for (const x of [-0.75, 0.75]) b.boks(0.16, 0.16, 1.3, TRE, x, 0.08, 0);
    for (let rad = 0; rad < 3; rad++)
        for (const z of [-0.3, 0.3])
            for (let i = 0; i < 4 - rad; i++)
                b.boks(
                    0.54,
                    0.33,
                    0.54,
                    sten(),
                    (i - (3 - rad) / 2) * 0.58,
                    0.34 + rad * 0.35,
                    z + (tilf() - 0.5) * 0.05,
                    0,
                    (tilf() - 0.5) * 0.08
                );
    return b
        .boks(0.5, 0.32, 0.5, STEIN3, 1.35, 0.16, 0.45, 0, 0.5)
        .boks(0.44, 0.3, 0.5, STEIN2, -1.4, 0.15, -0.2, 0, -0.3)
        .geo(0.16);
};
/** Steinen hun hogger på: en grov kloss på en stubbe, med flis rundt. */
const hoggestein = () => {
    fro(812);
    const b = ny()
        .ror(0.42, 0.48, 0.42, 9, TRE, 0, 0.21, 0)
        .boks(0.78, 0.42, 0.56, STEIN3, 0, 0.62, 0, 0, 0.12)
        .boks(0.34, 0.16, 0.4, STEIN2, 0.16, 0.86, -0.03, 0, 0.12);
    for (let i = 0; i < 12; i++) {
        const v = i * 2.4,
            d = 0.55 + tilf() * 0.45;
        b.boks(0.1, 0.05, 0.08, sten(), Math.sin(v) * d, 0.03, Math.cos(v) * d, 0, v);
    }
    return b.geo(0.16);
};
export const BORGGAARD = { steinstabel, hoggestein };
