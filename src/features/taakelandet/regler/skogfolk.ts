// Oppdragene på Skogkanten. De starter på fire måter: noen kommer løpende, det ligger et spor på bakken, et monster
// mister en ting, og kokken har et problem du kan se. Det finnes ingen oppslagstavle her.
// Rene regler uten grafikk. Det du ser og gjør, står i hendelser/skogen.ts.
//
// Alt om historien står i `sp.gjort`, ett tall per oppdrag: `skog:vev`, `skog:dor`, `skog:stovel` og `skog:gryte`.

import { STED } from './kart';
import type { Replikk } from './krims';
import type { Spiller } from './spiller';
import { klem } from './tall';
import type { Tingen } from './ting';
import { naermesteSted, type Oppdrag } from './verden';

export type P = { x: number; z: number };
export const SKOGKANTEN = 3;
const M = STED[SKOGKANTEN];
/** Et punkt i meter fra bålet: x mot øst og z mot sør. */
export const ved = (x: number, z: number): P => ({ x: M.x + x, z: M.z + z });

/* ---------- stedene ---------- */
/** Der Gunnhild kommer løpende fra, gjennom bjørneporten og bort til bålet. */
export const LOPER: P[] = [ved(-30, -33.5), ved(-18.7, -20.9), ved(-9.5, -9), ved(-4.6, -4.6)];
/** Trærne Vetle henger mellom, og de tre trådene som holder ham. */
export const VEVET = { ...ved(-30, -92), r: 0.35 };
export const TRAADER: P[] = [
    [-5.4, 1.2],
    [5.4, 1.2],
    [0, 4.6],
].map(([a, b]) => ({
    x: VEVET.x + a * Math.cos(VEVET.r) + b * Math.sin(VEVET.r),
    z: VEVET.z - a * Math.sin(VEVET.r) + b * Math.cos(VEVET.r),
}));
/** Stabelen det mangler en stokk i, og veien stokken ble dratt: ut porten og inn i skogen. */
export const STABELEN = ved(22, 3.2);
export const SLEPET: P[] = [
    ved(24.6, 6.6),
    ved(26.4, 11.5),
    ved(29.5, 16.6),
    ved(37, 24),
    ved(41, 34),
    ved(38, 45),
    ved(43, 56),
    ved(47, 66),
    ved(46.4, 76.5),
];
/** Huset til Rusk. Døra er på den siden sporet kommer fra. */
export const HUSET = { ...ved(48, 84), r: Math.PI - 0.12 };
/** Et punkt i målene til huset: til høyre for døra, og ut foran den. */
export const vedHuset = (a: number, b: number): P => ({
    x: HUSET.x + a * Math.cos(HUSET.r) + b * Math.sin(HUSET.r),
    z: HUSET.z - a * Math.sin(HUSET.r) + b * Math.cos(HUSET.r),
});
export const RUSK = vedHuset(2.9, 3.4);
export const DORA = vedHuset(0, 3.4);
/** Lykta til Tiril henger ved bjørneporten, på utsiden. */
export const LYKTA = ved(-20.4, -28.6);
/** De små fotsporene kommer ut av skogen, bort til lykta, og går inn igjen. */
export const SMAASPOR: P[] = [
    ved(-6, -48),
    ved(-10.5, -41.5),
    ved(-16, -35),
    ved(-19.4, -30.2),
    ved(-17, -34.4),
    ved(-12, -42),
    ved(-8, -49),
];
/** Her er gresset tråkket ned, så du ser sporene og det som ligger på bakken. */
export const nedtraakket = (x: number, z: number) => {
    if (Math.hypot(x - M.x, z - M.z) > 125) return false;
    const naer = (l: P[], r: number) =>
        l.some((a, i) => {
            const b = l[i + 1];
            if (!b) return false;
            const dx = b.x - a.x,
                dz = b.z - a.z,
                u = klem(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
            return Math.hypot(a.x + dx * u - x, a.z + dz * u - z) < r;
        });
    return (
        Math.hypot(HUSET.x - x, HUSET.z - z) < 6 ||
        [...TRAADER, VEVET].some((p) => Math.hypot(p.x - x, p.z - z) < 2.2) ||
        Math.hypot(LYKTA.x - x, LYKTA.z - z) < 2.4 ||
        naer(SLEPET, 1.4) ||
        naer(SMAASPOR, 0.9)
    );
};
/** Ingen monstre flytter inn her. */
export const iSkogoppdrag = (x: number, z: number, kant: number) =>
    [VEVET, HUSET].some((p) => Math.hypot(p.x - x, p.z - z) < kant);

/* ---------- hvor langt du er kommet ---------- */
export type Skogoppdrag = 'vev' | 'dor' | 'stovel' | 'gryte';
export const TRINN = {
    /** Gunnhild har fortalt, og trådene er brent. Så er de hjemme, og du har fått takk. */
    vev: { fakkel: 1, los: 2, ferdig: 3 },
    /** Du følger sporet, Rusk har spurt om dør, og døra henger. */
    dor: { spor: 1, dor: 2, ferdig: 3 },
    /** Du har støvelen, Aslak har fortalt, lykta henger, og du har sett sporene. */
    stovel: { funnet: 1, lykt: 2, henger: 3, spor: 4, ferdig: 5 },
    /** Borgar har fortalt, og gryta er full. */
    gryte: { kok: 1, ferdig: 2 },
} as const;
type Eier = Pick<Spiller, 'gjort'>;
export const trinnet = (s: Eier, o: Skogoppdrag) => s.gjort[`skog:${o}`] ?? 0;
export const videre = (s: Eier, o: Skogoppdrag, til: number) => {
    if (trinnet(s, o) >= til) return false;
    s.gjort[`skog:${o}`] = til;
    return true;
};
export const iGang = (s: Eier, o: Skogoppdrag) =>
    trinnet(s, o) > 0 && trinnet(s, o) < TRINN[o].ferdig;
/** Den som er i land og har vært på Skogkanten, kan begynne. */
export const kjent = (s: Eier) => !!s.gjort.iland && !!s.gjort[`her:${SKOGKANTEN}`];
/** Så lenge ventes det før Gunnhild kommer løpende, etter at du kom til plassen. */
export const LOPERTID = 9;
/** Mister denne edderkoppen støvelen? Det skjer én gang, og bare i skogen rundt basen. */
export const misterStovelen = (s: Eier, k: { dyr: string; x: number; z: number }) =>
    k.dyr === 'edderkopp' &&
    kjent(s) &&
    !trinnet(s, 'stovel') &&
    naermesteSted(k.x, k.z) === SKOGKANTEN;

/** Oppskriftene til oppdragene. Du ser dem først når du trenger dem. */
export const FOR_SKOGEN: Record<string, (s: Eier) => boolean> = {
    fakkel: (s) => trinnet(s, 'vev') === TRINN.vev.fakkel,
    husdor: (s) => trinnet(s, 'dor') === TRINN.dor.dor,
    barnelykt: (s) => trinnet(s, 'stovel') === TRINN.stovel.lykt,
    hoggergryte: (s) => trinnet(s, 'gryte') === TRINN.gryte.kok,
};
export const LONN: Record<Skogoppdrag, number> = { vev: 160, dor: 140, stovel: 180, gryte: 100 };

/* ---------- småjobbene, uten tavle ---------- */
/** Hvem som spør om hva. Det er noen som faktisk trenger det. */
const SPOR: Record<string, string> = {
    silke: 'marked',
    skinn: 'snekker',
    kjott: 'bank',
    fett: 'krukkemaker',
};
/** Å slå åtte monstre er ikke et oppdrag lenger. Resten får et ansikt, og ingen ber om to ting på én gang. */
export const jobbene = (l: Oppdrag[]): { hvem: string; o: Oppdrag }[] => {
    const ledige = ['smed', 'marked', 'snekker', 'krukkemaker', 'bank'],
        ut: { hvem: string; o: Oppdrag }[] = [];
    for (const o of l) {
        if (o.slag === 'jakt' || o.slag === 'gard') continue;
        const vil =
                o.slag === 'sted' ? 'vakt' : o.slag === 'reis' ? 'kusk' : (SPOR[o.ting!] ?? 'smed'),
            hvem = ut.some((q) => q.hvem === vil)
                ? ledige.find((r) => !ut.some((q) => q.hvem === r))
                : vil;
        if (hvem) ut.push({ hvem, o });
    }
    return ut;
};
/** Det de sier når de spør. */
export const jobbtekst = (o: Oppdrag, ting: string): string =>
    o.slag === 'sted'
        ? 'Monstrene ligger ved veien. Kan du jage dem?'
        : o.slag === 'reis'
          ? `${o.tekst}. Vi klarer oss her nå.`
          : `Jeg mangler ${o.n} ${ting}. Kan du skaffe det?`;

/* ---------- det de sier ---------- */
/** Høyst ti ord i hver, og én ting om gangen. */
export const SIER = {
    lop: ['Hjelp! Hjelp!', 'Edderkoppene tok Vetle!', 'Kan noen hjelpe meg?'],
    vevStart: [
        ['gunnhild', 'Edderkoppene tok Vetle! Vi hogget sammen.', 'prate'],
        ['gunnhild', 'Han henger i et tre, helt spunnet inn.', 'peke'],
        ['gunnhild', 'Øksa biter ikke på vevet. Men ild gjør det.', 'prate'],
        ['gunnhild', 'Lag en fakkel! Kvae finner du på stokkene.', 'peke'],
    ],
    vevVent: ['Tre og kvae. Så har du en fakkel.', 'Skynd deg. Han er redd for høyder.'],
    vevKlar: ['Fin fakkel! Han henger nord for porten.'],
    vevHenger: ['Hallo? Er det noen der nede?', 'Ikke se ned, Vetle. Ikke se ned.', 'Det klør!'],
    vevBrent: ['Den ene er borte! Eh... hørte du det?', 'Én til! Nå henger jeg skeivt.'],
    vevNed: [
        ['vetle', 'Au! Bakken! Å, så deilig!', 'juble'],
        ['vetle', 'Jeg løper hjem. Kom til bålet etterpå!', 'vinke'],
    ],
    vevHjem: [
        ['gunnhild', 'Du fikk ham ned! Uten å brenne ham!', 'juble'],
        ['vetle', 'Bare litt i skjegget.', 'prate'],
        ['gunnhild', 'Her. Vi har spart hele vinteren.', 'peke'],
    ],
    vevEtterG: ['Nå hogger vi bare om dagen.', 'Vetle vil ikke klatre mer. Rart, ikke sant?'],
    vevEtterV: ['Jeg finner fortsatt silke i ørene.', 'Edderkopper nynner. Visste du det?'],
    dorSer: 'Det mangler en stokk. Noen har dratt den ut porten!',
    dorTips: [
        'Det mangler en stokk i stabelen ved østporten.',
        'Så du sporet? Noen har dratt på noe tungt.',
    ],
    dorStart: [
        ['rusk', 'Ikke si det til noen! Den var bare liten.', 'prate'],
        ['rusk', 'Jeg fikk ikke plass hos mamma lenger.', 'prate'],
        ['rusk', 'Så jeg bygger mitt eget hus. Helt alene!', 'juble'],
        ['rusk', 'Men det blåser rett inn. Jeg mangler dør!', 'peke'],
        ['rusk', 'Kan du lage en? Du har små fingre.', 'prate'],
    ],
    dorVent: ['Åtte tre og litt tau. Tror jeg.', 'Det trekker sånn på tærne.'],
    dorHengt: [
        ['rusk', 'En dør! Min egen dør!', 'juble'],
        ['rusk', 'Nå kan jeg si: Hvem der?', 'juble'],
        ['rusk', 'Ta denne. Den lå i elva.', 'peke'],
    ],
    dorBank: ['Hvem der?', 'Kom inn! Nei, vent. Du er for liten.', 'Jeg sover! Nesten.'],
    dorSover: 'Zzz...',
    stovelFunn: 'Det står «Tiril» sydd inni støvelen.',
    stovelVis: {
        kokk: 'Den går ikke i gryta mi.',
        smed: 'Fine sømmer. Den er gammel, den der.',
        krukkemaker: 'Så liten! Den er til et barn på fem.',
        snekker: 'Tiril? Nei, ingen her heter det.',
        marked: 'Én støvel? Kom tilbake når du har to.',
        bank: 'Tiril... Spør Aslak ved langbordet. Vær snill.',
        kusk: 'Den har ligget lenge i skogen.',
        vakt: 'Ingen barn går ut denne porten.',
        noen: 'Stakkars. Da går hun med én bar fot.',
    } as Record<string, string>,
    stovelStart: [
        ['aslak', '...', null],
        ['aslak', 'Hvor fant du den?', 'prate'],
        ['aslak', 'Tiril er søsteren min. Hun gikk inn i tåka.', 'prate'],
        ['aslak', 'Hun var fem år. Jeg var sju.', 'prate'],
        ['aslak', 'Heng en lykt ved porten. Så finner hun hjem.', 'peke'],
    ],
    stovelVent: [
        'Bruk støvelen i lykta. Da kjenner hun den.',
        'Krukke, silke og støvelen. Det holder.',
    ],
    stovelHenger: ['Den lyser helt inn i skogen. Takk.', 'Nå venter vi. Det er jeg god til.'],
    stovelIdag: 'Det er små spor under lykta!',
    stovelSpor: ['Små spor. Den ene foten er bar.', 'De går bort til lykta. Og så inn igjen.'],
    stovelHjem: [
        ['aslak', 'Én bar fot? Så små spor?', 'prate'],
        ['aslak', 'Men det er seksti år siden...', 'prate'],
        ['aslak', 'Hun lever. Og hun er fortsatt fem år.', 'prate'],
        ['aslak', 'Jeg lar lykta brenne. Ta dette, og takk.', 'peke'],
    ],
    stovelEtter: ['I dag var sporene litt nærmere.', 'Går du inn i tåka en dag? Se etter henne.'],
    aslakFoer: ['Jeg sitter her. Herfra ser jeg skogen.', 'Skogen gir, og skogen tar.'],
    gryteLyd: 'Skrap... skrap...',
    gryteStart: [
        ['borgar', 'Hysj! Gryta er tom.', 'prate'],
        ['borgar', 'Jeg rører så ingen skal se det.', 'prate'],
        ['borgar', 'Ulvene tok alt kjøttet i natt.', 'peke'],
        ['borgar', 'Finn kjøtt og urter. Så koker vi hoggergryte!', 'juble'],
    ],
    gryteVent: ['Fire kjøtt og tre urter. Så koker du.', 'De begynner å se på støvlene sine.'],
    gryteFull: [
        ['borgar', 'MAT! Kom og spis, alle sammen!', 'juble'],
        ['borgar', 'Nå slipper jeg å late som.', 'juble'],
    ],
    gryteRop: ['Endelig!', 'Det lukter helt hit!', 'Er det kjøtt i?', 'Mer til meg!', 'Skål!'],
    gryteEtter: ['Ta en skål! Det er nok til alle.', 'Smak! Hemmeligheten er å ha noe i.'],
    rolig: 'Alt er rolig i landet.',
} satisfies Record<string, string | string[] | Replikk[] | Record<string, string>>;
/** Tingene som hører til her. */
export const SKOGTING: Tingen[] = ['fakkel', 'husdor', 'barnestovel', 'barnelykt', 'hoggergryte'];
