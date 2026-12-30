// Det folk i byen sier når eleven åpner vinduet deres. Den første setningen forklarer hva
// de gjør, og kommer alltid først. Etterpå bytter de på.

import type { Rolle } from './scene/roller';

const HILSENER: Record<Rolle, string[]> = {
    marked: [
        'Hei! Selg meg det du har funnet, så får du kobber.',
        'Er det lite av noe i byen, betaler jeg mer for det.',
        'Ferske epler! Men stein og tre kjøper jeg også.',
        'Så fint at du kom igjen. Hva har du med?',
    ],
    bank: [
        'Det du legger her, kan ingen ta. Trykk på en ting, så flytter jeg den.',
        'Legg igjen det fineste før du går ut i tåka.',
        'Jeg har telt alt to ganger. Ingenting mangler!',
        'Er sekken full? Her er det god plass.',
    ],
    vert: [
        'Kom inn i varmen! Sov litt, så får du liv igjen.',
        'Suppa er varm, og senga er redd opp.',
        'Du ser sliten ut. Sett deg ved peisen!',
        'Mørkt ute? Bli her til det blir morgen.',
    ],
    tomt: [
        'Klar tre prøver, så får du et stykke land.',
        'Finn et sted du liker. Der kan du bygge akkurat som du vil.',
        'Bygg nær en vei, så går det flere forbi.',
        'Et øyeblikk, jeg må bare ha mer blekk.',
    ],
    kart: [
        'Jeg kjøper det du har sett av landet. Vis meg kartet ditt!',
        'Det er så mye jeg ikke har tegnet ennå. Har du sett noe nytt?',
        'Hvor har du vært i dag? Jeg vil vite alt!',
        'Gå dit ingen har gått før. Så kommer du hit og forteller.',
    ],
    kusk: [
        'Hvor skal vi? Jeg kjører til alle steder du har vært.',
        'Hopp opp! Har du full sekk, koster det litt mer.',
        'Hesten er klar. Den får en gulrot når vi er framme.',
        'Ligger det en monsterleir ved veien, koster det dobbelt.',
    ],
    smed: [
        'Her blir metall til verktøy og våpen.',
        'Kom med metall, så lager vi noe som varer.',
        'Pass fingrene! Det er varmt her.',
        'Hører du klangen? Det er godt metall, det.',
    ],
    krukkemaker: [
        'Her blir leire til krukker og malm til metall.',
        'Har du leire med? Da lager vi krukker!',
        'Ovnen er varm. Hva skal vi brenne?',
        'Tomme krukker fyller du på arbeidsbenken.',
    ],
    snekker: [
        'Her fyller du krukker og syr klær.',
        'Hva skal vi lage i dag?',
        'Fyll noen krukker før du går ut i tåka.',
        'Rolig og nøye, så blir det bra.',
    ],
    kokk: [
        'Her lager du mat. Mat gir liv når du er ute.',
        'Har du kjøtt eller fisk? Da får gryta noe å gjøre!',
        'Gå aldri ut i tåka uten mat i sekken.',
        'Det lukter godt, ikke sant?',
    ],
    utroper: [
        'Alt som står her, har skjedd eller må gjøres.',
        'Les, les! Nyheter fra hele landet!',
        'Noen der ute trenger hjelp. Kanskje av deg?',
        'Ta et oppdrag, så får du betalt.',
    ],
    kaptein: [
        'Vil du seile? Vinden er god i dag.',
        'Båten din er den fineste i hele elva.',
        'Jeg har seilt her siden jeg var mindre enn deg.',
    ],
    stall: [
        'Hei! Her får du vite alt om dyr du kan ri på.',
        'Hvert dyr har sin egen måte å bli venn på.',
        'Gå rolig fram. Dyr liker ikke dem som maser.',
        'En god sal gjør at dyret orker mer.',
    ],
    falk: [
        'Hører du vinden? Med en god vinge kan du ri på den.',
        'En vinge bygger du ikke på en dag. Men vi har god tid.',
        'Jeg falt seksten ganger. Så fløy jeg.',
        'Se på ørnene. Det er de som har lært meg alt.',
    ],
    vaktsjef: [
        'Jeg heter Sigrun, og jeg passer på byen.',
        'Stå støtt, og se på det du slår.',
        'Rull unna når de løfter armen!',
        'Så du noe rart der ute? Fortell!',
    ],
};
const nr: Partial<Record<Rolle, number>> = {};
/** Neste setning fra en av dem. Etter den første bytter de tre andre på. */
export const hils = (r: Rolle) => {
    const l = HILSENER[r],
        n = (nr[r] = (nr[r] ?? -1) + 1);
    return l[n ? 1 + ((n - 1) % (l.length - 1)) : 0];
};
export const folkebilde = (r: Rolle) => `/images/taakelandet/folk/${r}.webp`;
/** Henter bildene på forhånd, så de er klare når det første vinduet åpnes. */
export const hentFolk = () => {
    for (const r of Object.keys(HILSENER) as Rolle[]) new Image().src = folkebilde(r);
};
