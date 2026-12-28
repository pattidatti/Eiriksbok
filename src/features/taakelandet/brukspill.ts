// Det vinduene og skjermbildet trenger fra spillet.

import { useSyncExternalStore } from 'react';
import type { Ferdighet } from './regler/ting';
import type { Spill } from './spill';

export const useSpill = (s: Spill) => {
    useSyncExternalStore(s.tavle.lytt, s.tavle.les);
    return s.tavle.s;
};
export const FERDIKON: Record<Ferdighet, string> = {
    hogge: 'oks0',
    grave: 'hakke0',
    fiske: 'fett',
    dyrke: 'urt',
    smi: 'barre',
    snekre: 'tre',
    koke: 'stek',
    brygge: 'krukke',
    sy: 'skinn',
    slaas: 'vaapen1',
    klatre: 'tau',
};
