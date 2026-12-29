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
        'Her kjøper du din egen bit av landet. Den kan ingen ta fra deg.',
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
        'Hvor skal vi? Jeg kjører til landsbyer du har vært i.',
        'Hopp opp! Har du full sekk, koster det litt mer.',
        'Hesten er klar. Den får en gulrot når vi er framme.',
        'Er veien stengt, må noen rydde den først.',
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
