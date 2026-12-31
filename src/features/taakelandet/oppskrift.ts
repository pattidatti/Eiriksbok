// Det vinduene sier om en oppskrift: hva den heter, hvor du lager den, og hvordan du lærer den.

import { tilOppdrag } from './regler/oppdragsting';
import { bysted } from './regler/byfolk';
import { FASTE, PLASSER, eid, neste, utstyrFra, type Utstyrsplass } from './regler/neste';
import { MESTER, laeresAv } from './regler/prover';
import { mine } from './regler/skatter';
import { niva, paaOya, type Spiller } from './regler/spiller';
import {
    FERDIGHET,
    OPPSKRIFTER,
    SEKKENE,
    TING,
    UTSTYRNAVN,
    xpTil,
    type Benk,
    type Oppskrift,
    type Tingen,
} from './regler/ting';

export const navnPaa = ({ ut }: Oppskrift) =>
    'ting' in ut
        ? TING[ut.ting].navn
        : 'sekk' in ut
          ? SEKKENE[ut.sekk].navn
          : UTSTYRNAVN(ut.utstyr, ut.trinn);
const VED: Record<Benk, string> = {
        arbeidsbenk: 'ved arbeidsbenken',
        ovn: 'i ovnen',
        smie: 'i smia',
        gryte: 'i gryta',
    },
    FLERE: Partial<Record<Tingen, string>> = {
        krukke: 'tomme krukker',
        aate: 'krukker med åte',
        stek: 'steker',
        tau: 'tau',
        stekfisk: 'stekte fisker',
        fisk: 'fisker',
    };
/** «hos Embla i smia». På øya er det bare Runa som har en benk. */
export const hvor = (s: Pick<Spiller, 'gjort'>, benk: Benk) =>
    paaOya(s) && benk === 'arbeidsbenk'
        ? 'hos Runa'
        : `hos ${bysted(benk)?.hvem ?? 'mesteren'} ${VED[benk]}`;
/** Har du det alt, eller noe som er bedre? */
export const eies = (sp: Spiller, op: Oppskrift) => {
    const q = utstyrFra(op);
    return (
        !!q &&
        (eid(sp, q[0]) >= q[1] || (q[0] === 'sekk' && sp.sekk.length >= SEKKENE[q[1]].plasser))
    );
};
/** Kan eleven ikke lage dette ennå, samme hvor mye hen har i sekken? */
export const laast = (sp: Spiller, op: Oppskrift) =>
    niva(sp, op.ferdighet) < op.niva || !!laeresAv(sp, op);
/** Oppskriften på noe bedre enn det beste du eier på en plass. */
export const bedre = (sp: Spiller, k: Utstyrsplass) =>
    neste({ ...sp.utstyr, [k]: k === 'sekk' ? sp.utstyr.sekk : eid(sp, k) }, k);
/** Plassene eleven ser. En ny plass dukker opp når du har noe til den, eller kan lage det første. */
export const synlige = (sp: Spiller) =>
    PLASSER.filter((k) => {
        if (FASTE.includes(k) || eid(sp, k)) return true;
        // En kappe du har vunnet, er noe å ta på der, selv om du ikke har sydd noen.
        if (k === 'kappe' && mine(sp, 'kappe').length) return true;
        const op = paaOya(sp) ? null : neste(sp.utstyr, k);
        return !!op && !laast(sp, op);
    });
/** Hva eleven kan gjøre for å lære en oppskrift. «Krever Smi 16» sier ingenting om hvordan. */
export const veien = (sp: Spiller, op: Oppskrift) => {
    const l = laeresAv(sp, op);
    if (l) return `${MESTER[l].navn} kan lære deg det`;
    const f = op.ferdighet,
        igjen = xpTil(f, op.niva) - sp.xp[f],
        kan = OPPSKRIFTER.filter(
            (o) => o.ferdighet === f && !tilOppdrag(o.id) && !laast(sp, o) && !eies(sp, o)
        ),
        // Barrene du smelter til en hjelm, er trening de også.
        verdt = (o: Oppskrift) =>
            o.xp +
            o.inn.reduce((a, [t, k]) => {
                const q = OPPSKRIFTER.find((r) => r.id === t);
                return a + (q?.ferdighet === f ? q.xp * k : 0);
            }, 0),
        navnet = (o: Oppskrift) => navnPaa(o).toLowerCase(),
        utstyr = kan.filter((o) => !('ting' in o.ut)),
        rett = utstyr.find((o) => verdt(o) >= igjen);
    // Først hvorfor, så hva: «Øv på å smi: lag kobberøks først».
    const hvorfor = `Øv på å ${FERDIGHET[f].toLowerCase()}:`;
    if (rett) return `${hvorfor} lag ${navnet(rett)} først`;
    // Heller to ting du får bruk for, enn mange barrer.
    const beste = [...utstyr].sort((a, b) => verdt(b) - verdt(a)),
        nok = beste.findIndex(
            (_, i) => beste.slice(0, i + 1).reduce((a, o) => a + verdt(o), 0) >= igjen
        );
    if (nok === 1) return `${hvorfor} lag ${navnet(beste[0])} og ${navnet(beste[1])} først`;
    if (nok > 1) return `${hvorfor} lag mer utstyr ${VED[beste[0].benk]} først`;
    const ov = kan.filter((o) => 'ting' in o.ut).sort((a, b) => b.xp - a.xp)[0],
        ganger = ov ? Math.ceil(igjen / ov.xp) : 99;
    if (ganger > 25) return `Øv mer på å ${FERDIGHET[f].toLowerCase()}. Kommer på nivå ${op.niva}.`;
    const t = (ov.ut as { ting: Tingen }).ting,
        navn = TING[t].navn.toLowerCase();
    return `${hvorfor} lag ${ganger} ${ganger < 2 ? navn : (FLERE[t] ?? `${navn}r`)} ${ov.benk === op.benk ? '' : `${VED[ov.benk]} `}først`;
};
