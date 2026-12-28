// Etter slaget: stjerner, og den ene tingen som avgjorde mest. Alt bygger på det som
// faktisk skjedde i simuleringen, ikke på ferdigskrevne tekster per slag.

import { kampkraft, type Slag } from './sim';
import type { SlagData } from './slagene';
import type { Regnskap } from './typer';

export interface Dom {
    vant: boolean;
    halvIgjen: boolean;
    maalNaadd: boolean;
    stjerner: number;
    /** Hvorfor det gikk som det gikk. Tapte eleven, sier den også hva som kan hjelpe. */
    grunn: string;
}

const sumSkade = (r: Regnskap) => Math.max(1, r.front + r.flanke + r.bak + r.piler);

export const lagDom = (slag: Slag, data: SlagData): Dom => {
    const [mitt, deres] = slag.regnskap;
    const vant = slag.vinner === 0;
    const halvIgjen = vant && kampkraft(slag, 0) >= 0.5;
    const maalNaadd = vant && data.maal.naadd(mitt);
    const alt = sumSkade(mitt);
    const altDeres = sumSkade(deres);

    // [hvor mye det betydde, teksten]
    const bra: [number, string][] = [
        [
            (mitt.flanke + mitt.bak) / alt + mitt.omgaatt.size * 0.08,
            'Du kom rundt dem. Da mister de motet.',
        ],
        [(mitt.piler / alt) * 2, 'Pilene dine gjorde mye av jobben.'],
        [mitt.ovenfra / alt, 'Du slo ovenfra. Det er sterkt.'],
        [mitt.vedBru / alt, 'På brua kom de bare noen få om gangen.'],
        [mitt.spydMotRytter > 60 ? 0.3 + mitt.spydMotRytter / alt : 0, 'Spydene stoppet hestene.'],
        [mitt.lokket.size ? 0.3 + mitt.lokket.size * 0.1 : 0, 'Du lokket dem ut. Lurt!'],
        [0.05, 'Hæren din holdt lengst.'],
    ];
    const uthvilte = slag.enheter.filter(
        (e) => e.side === 0 && e.styrke > 98 && e.tilstand !== 'flykter' && e.tilstand !== 'borte'
    ).length;
    const ille: [number, string][] = [
        [slag.paaTid ? 9 : 0, `${data.tidTekst} Angrip før det er for sent.`],
        [
            (deres.flanke + deres.bak) / altDeres + deres.omgaatt.size * 0.06,
            'De kom rundt deg. Pass på sidene.',
        ],
        [deres.piler / altDeres, 'Pilene deres tok mange. Send ryttere mot dem.'],
        [mitt.nedenfra / alt, 'Du slåss oppover. Lokk dem ned først.'],
        [mitt.ritMotSpyd * 0.25, 'Hestene red inn i spyd. Ri rundt.'],
        [uthvilte >= 2 ? 0.45 : 0, `${uthvilte} avdelinger var ikke med. Bruk alle.`],
        [0.2, 'Prøv et annet sted eller andre soldater.'],
    ];
    const grunn = (vant ? bra : ille).reduce((a, b) => (b[0] > a[0] ? b : a))[1];
    return {
        vant,
        halvIgjen,
        maalNaadd,
        stjerner: vant ? 1 + Number(halvIgjen) + Number(maalNaadd) : 0,
        grunn,
    };
};
