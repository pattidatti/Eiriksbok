// Båten fra øya til fastlandet. `skrog` er slik den ligger på stranda før du har seilet.

import { ny } from './bygg';

export const baat = (seil: boolean) => {
    const b = ny()
        .kule(1.5, '#a8703f', 0, 0.35, 0, 0, 0, 0, [0.75, 0.45, 1.8], 2)
        .ror(0.09, 0.07, 4.2, 7, '#8a5d38', 0, 2.3, 0.2, 0, 0, 0);
    if (seil) b.kule(1.3, '#f2e6cf', 0, 2.7, 0.15, 0, 0, 0, [1, 1.05, 0.08], 2);
    return b.geo(0.2);
};
