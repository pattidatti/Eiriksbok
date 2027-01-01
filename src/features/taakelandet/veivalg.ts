// Hvilket oppdrag pila viser vei til, og hvordan du bytter. Brukes av oppdragsboka og målet oppe i hjørnet.

import { lyd } from './lyd';
import { punktet, type Naa } from './maalene';
import { BRUA } from './regler/brutroll';
import { GARDER } from './regler/gardene';
import { BORGHILD } from './regler/haug';
import { ANNET, BASER, SKOGEN, STORE, stortFra, type Side, type StortId } from './regler/logg';
import { EVENTYRET, VINGEN } from './regler/prover';
import { DORA, STABELEN, ved, type Skogoppdrag } from './regler/skogfolk';
import { naaMaal } from './regler/spiller';
import { steget } from './regler/vinge';
import type { Spill } from './spill';

/** Siden et mål fra et eventyr hører til. Målene på Skogkanten heter «skogen:oppdrag:steg». */
export const stortSide = (q: Naa) => {
    const n = stortFra(q.id);
    if (n && n >= BASER) return q.id.split(':').slice(0, 2).join(':');
    return n === SKOGEN ? `skog:${q.id.split(':')[1]}` : n ? STORE[n - 1] : null;
};
/** Siden som hører til det pila viser vei til nå. */
export const fulgt = (s: Spill, sider: Side[], naa: Naa[]) => {
    const m = s.samfunn.merke;
    if (m) return m.id?.startsWith('logg:') ? m.id.slice(5) : null;
    const q = naa[0];
    if (!q) return null;
    const stort = stortSide(q);
    if (stort) return stort;
    if (q.hos) return `mester:${q.hos}`;
    if (q.id === 'vinge') return 'vinge';
    const maal = naaMaal(s.sp);
    return (
        sider.find(
            (p) => p.gruppe === 'eventyr' && p.steg.some((t) => t.naa && t.tekst === maal?.tekst)
        )?.id ?? null
    );
};
/** Der den som setter deg i gang med et stort eventyr, står. */
const giveren = (s: Spill, hvem: StortId) => {
    if (hvem === 'tyven') {
        const a = s.byliv.hvem('utroper');
        return a && { x: a.x, z: a.z };
    }
    return hvem === 'haugen' ? BORGHILD : hvem === 'bryllupet' ? s.perpost.punkt : BRUA;
};
/** Der et oppdrag på Skogkanten begynner, sett fra et annet sted i landet. */
const skogstedet = (s: Spill, o: Skogoppdrag) => {
    if (s.sp.gjort[`skog:${o}`] && s.skogen.punkt) return null;
    return o === 'dor' ? (s.sp.gjort['skog:dor'] ? DORA : STABELEN) : ved(0, 0);
};
/** Pila viser vei til denne siden fra nå av. */
export const visVei = (s: Spill, p: Side) => {
    const v = p.vei!,
        g = s.sp.gjort,
        flagg = (q?: { x: number; z: number } | null) => {
            s.samfunn.folgEventyret();
            if (q)
                s.samfunn.merke = {
                    x: q.x,
                    z: q.z,
                    navn: p.tittel,
                    ikon: 'merke',
                    id: `logg:${p.id}`,
                };
        };
    g['folger:stor'] = ANNET;
    switch (v.slag) {
        case 'eventyr':
            g.folger = EVENTYRET;
            flagg(null);
            break;
        case 'vinge':
            g.folger = VINGEN;
            flagg(steget(s.sp) === 'hils' ? s.falk.punkt : null);
            break;
        case 'mester':
            if (g[`mott:${v.hvem}`]) s.mestrene.folg(v.hvem);
            // Mange av dem er ute i landet. Pila skal dit hen faktisk er, ikke til en tom benk i byen.
            else flagg(punktet(s, `mester:${v.hvem}`));
            break;
        case 'stort':
            g['folger:stor'] = STORE.indexOf(v.hvem) + 1;
            // Har du ikke begynt, går du til den som setter deg i gang.
            flagg(p.status === 'ny' ? giveren(s, v.hvem) : null);
            break;
        case 'skog':
            g['folger:stor'] = SKOGEN;
            s.skogen.folg(v.hvem);
            flagg(skogstedet(s, v.hvem));
            break;
        case 'base':
            g['folger:stor'] = stortFra(v.bok)!;
            s.historier[v.bok].folg(v.hvem);
            flagg(s.historier[v.bok].punkt ? null : s.historier[v.bok].begynnelsen(v.hvem));
            break;
        case 'gard':
            flagg(GARDER.find((q) => q.id === v.id));
            break;
    }
    lyd('klikk');
    s.tavle.endret();
};
