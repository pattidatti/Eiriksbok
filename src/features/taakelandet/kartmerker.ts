// Alt du har funnet, og alt du er på vei til. Kartet tegner det som står her, så ingenting du har funnet
// noen gang forsvinner fra det.

import { SETT, alleFunn, harGjort, type Funn } from './regler/funn';
import { FESTNINGER } from './regler/festninger';
import { GRUVER } from './regler/gruver';
import { erFri } from './regler/gardene';
import { AAPNINGER } from './regler/huler';
import { DALGROTTA, STED } from './regler/kart';
import { storleirI } from './regler/storleirer';
import { LYSENE } from './regler/spiller';
import { FUNNTEGN, type Merke } from './kart/symboler';
import type { Spill } from './spill';

export type Kartmerke = {
    x: number;
    z: number;
    navn: string;
    slag: 'funn' | 'hule' | 'gard' | 'lys' | 'leir' | 'gruve';
    /** Den lille tegningen. */
    tegn: Merke;
    /** Noe du skal: et oppdrag du har tatt, eller et av de tre lysene. */
    maal?: boolean;
    /** Monstrene har det. */
    tatt?: boolean;
};
let alle: Funn[] | null = null;
export const kartmerker = (s: Spill): Kartmerke[] => {
    const { sp, samfunn, gardene } = s,
        ut: Kartmerke[] = [];
    // Hele landet regnes ut én gang. Funnene flytter seg aldri.
    if (samfunn.kart.grunn.funnKlare) alle ??= alleFunn();
    for (const f of alle ?? [])
        if (harGjort(sp, f, SETT))
            ut.push({ x: f.x, z: f.z, navn: f.navn, slag: 'funn', tegn: FUNNTEGN[f.slag] });
    for (const h of AAPNINGER)
        if (sp.gjort[`hule:${h.id}`])
            ut.push({ x: h.x, z: h.z, navn: h.navn, slag: 'hule', tegn: 'hule' });
    if (sp.gjort.hule || samfunn.kart.harSett(DALGROTTA.x, DALGROTTA.z))
        ut.push({ ...DALGROTTA, navn: 'Dalgrotta', slag: 'hule', tegn: 'hule' });
    for (const id in sp.gjort) {
        if (!id.startsWith('storleir:')) continue;
        const [i, j] = id.slice(9).split(',').map(Number),
            l = storleirI(i, j);
        if (l)
            ut.push({
                x: l.x,
                z: l.z,
                navn: `Tusseleir, nivå ${l.niva}`,
                slag: 'leir',
                tegn: 'leir',
            });
    }
    for (const g of GRUVER)
        if (sp.gjort[`gruve:${g.id}`])
            ut.push({ x: g.x, z: g.z, navn: g.navn, slag: 'gruve', tegn: 'gruve' });
    for (const f of FESTNINGER)
        if (sp.gjort[`sett:festning:${f.id}`] || sp.gjort[`kart:festning:${f.id}`])
            ut.push({
                x: f.x,
                z: f.z,
                navn: `${f.navn}, nivå ${f.niva}`,
                slag: 'leir',
                tegn: 'festning',
            });
    for (const g of gardene.kjente) {
        const fri = erFri(sp.gjort, g);
        ut.push({
            x: g.x,
            z: g.z,
            navn: g.navn,
            slag: 'gard',
            tatt: !fri,
            maal: samfunn.mine.some((q) => q.o.gard === g.id),
            tegn: fri ? 'gard' : 'tattgard',
        });
    }
    if (sp.gjort['kjempe:dal'])
        for (const l of LYSENE) {
            const q = STED.find((p) => p.navn === l.sted)!;
            if (!sp.gjort[`lys:${l.id}`])
                ut.push({
                    x: q.x,
                    z: q.z,
                    navn: q.navn,
                    slag: 'lys',
                    maal: true,
                    tegn: `lys-${l.id}`,
                });
        }
    return ut;
};
