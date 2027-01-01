// Fanene hos en mester i byen: prøvene, og verkstedet som før. Har mesteren noe til deg, ligger prøvene øverst.
// Ellers er du rett i verkstedet.

import { useState } from 'react';
import { lyd } from './lyd';
import type { VED_BENKEN } from './mestrene';
import { SLITT, reparasjoner } from './regler/slitasje';
import type { Spill } from './spill';

export const useMesterfaner = <F extends string>(
    s: Spill,
    benk: keyof typeof VED_BENKEN,
    andre: [fane: F, navn: string][]
) => {
    const [her] = useState(() => s.mestrene.iByen),
        [fane, settFane] = useState<F | 'prover'>(() =>
            her &&
            (s.medMester ||
                // Har du noe utslitt med til smia, står reparasjonen framme.
                (s.mestrene.vedBenken(benk) &&
                    !(benk === 'smie' && reparasjoner(s.sp).some((q) => q.igjen <= SLITT))))
                ? 'prover'
                : andre[0][0]
        ),
        alle: [F | 'prover', string][] = her ? [['prover', 'Prøver'], ...andre] : andre,
        knapper =
            alle.length > 1
                ? alle.map(([f, navn]) => (
                      <button
                          key={f}
                          type="button"
                          className={fane === f ? 'paa' : ''}
                          onClick={() => {
                              settFane(f);
                              lyd('klikk');
                          }}
                      >
                          {navn}
                      </button>
                  ))
                : undefined;
    return [fane, knapper] as const;
};
