// Å finne noen i byen: du velger et sted på kartet eller i lista, og pila og kompasset viser veien til du er der.

import { lyd } from './lyd';
import { BYSTEDER, bysted, type Bysted } from './regler/byfolk';
import { BYRADIUS } from './regler/kart';
import { overSkiltet } from './scene/skilt';
import type { Spill } from './spill';

/** Et punkt eleven har satt på kartet. Er det et sted i byen, har det navn og bilde. */
export type Kartflagg = {
    x: number;
    z: number;
    y?: number;
    id?: string;
    navn?: string;
    ikon?: string;
};
/** Så nær må du være for at du er framme. */
const FRAMME = 3.6;
export type Bystedet = Bysted & {
    /** Der du står når du bruker stedet. */
    x: number;
    z: number;
    /** Der skiltet henger. */
    skiltet: { x: number; y: number; z: number };
};
/** Stedene som finnes i byen nå, med plassen sin. */
export const bystedene = (s: Spill): Bystedet[] =>
    BYSTEDER.flatMap((q) => {
        const p = s.by.brukssted(q.id),
            k = s.by.skilt.find((v) => v.id === q.id);
        return p && k ? [{ ...q, x: p.x, z: p.z, skiltet: overSkiltet(k) }] : [];
    });
/** Er du i byen, eller rett utenfor? Da er det byen kartet viser først. */
export const iByen = ({ jeg, hule }: Spill) => !hule && Math.hypot(jeg.x, jeg.z) < BYRADIUS + 25;
/** Pila går til dette stedet. Velger du det en gang til, blir den borte. Svarer om pila er på vei dit nå. */
export const velgSted = (s: Spill, id: string) => {
    const S = s.samfunn,
        q = bystedene(s).find((k) => k.id === id);
    if (!q) return false;
    if (S.merke?.id === id) {
        S.merke = null;
        lyd('klikk');
        s.tavle.endret();
        return false;
    }
    S.merke = { x: q.x, z: q.z, y: q.skiltet.y + 2.4, id, navn: q.navn, ikon: `skilt:${id}` };
    lyd('mynt');
    s.tavle.si(`Følg pila til ${q.hvem}.`);
    s.tavle.endret();
    return true;
};
/** Kommer du fram til stedet du valgte, er pila ferdig. */
export const sjekkFramme = (s: Spill) => {
    const m = s.samfunn.merke;
    if (!m?.id || s.hule || Math.hypot(m.x - s.jeg.x, m.z - s.jeg.z) > FRAMME) return;
    s.samfunn.merke = null;
    lyd('fro', 0.5);
    s.tavle.endret();
};
/** Bildet til en peiling som «skilt:smie». */
export const erSkilt = (ikon: string) => ikon.startsWith('skilt:') && !!bysted(ikon.slice(6));
