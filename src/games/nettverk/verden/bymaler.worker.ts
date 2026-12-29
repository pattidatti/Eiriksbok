// Maletråden: her males storbyene, så spillet aldri stopper opp mens det skjer.
// Den husker byen den sist malte. Når et hus kommer eller går, sender den bare flekken der det står.
import { malFlekk } from '../sildTegn';
import type { Byord, Bysvar, Flekk, Nytt } from './bymaler';
import { Bybilde } from './storbyTegn';

const ut = self as unknown as {
    postMessage: (s: Bysvar, gi: Transferable[]) => void;
    onmessage: ((e: MessageEvent<Byord>) => void) | null;
};
let kant: HTMLCanvasElement | null = null;
let sist: { nr: number; bilde: Bybilde } | null = null;
/** Det som venter. Det siste eleven ba om, males først. */
const ko: { ord: Byord; bilde: Bybilde }[] = [];
let gaar = false;

const nyBy = ({ id, px, utseende }: Byord) => new Bybilde(id, px, utseende, (kant ??= malFlekk()));

async function ferdig(nr: number, b: Bybilde, nye: Nytt[] = []) {
    const [l, vinter, utenom] = await Promise.all(
        [b.l, b.vinter, b.utenom].map((x) => createImageBitmap(x))
    );
    const { hus, dyr, antall, stein, tomter, mur } = b;
    ut.postMessage(
        {
            nr,
            hele: { l, vinter, utenom, hus, dyr },
            flekker: [],
            nye,
            antall,
            stein,
            tomter,
            mur,
        },
        [l, vinter, utenom]
    );
}
/** En bit om gangen, så en by eleven er på vei inn i, kan gå foran i køen. */
function mal() {
    const neste = ko[0];
    gaar = !!neste;
    if (!neste) return;
    const fra = performance.now();
    while (!neste.bilde.steg() && performance.now() - fra < 16);
    if (neste.bilde.ferdig) {
        ko.splice(ko.indexOf(neste), 1);
        sist = { nr: neste.ord.nr, bilde: neste.bilde };
        void ferdig(neste.ord.nr, neste.bilde);
    }
    setTimeout(mal);
}
async function voks(ord: Byord, b: Bybilde) {
    const steder: [number, number, number, number][] = [];
    const nye = b.voks(ord.utseende, ord.voks!, steder) ?? [];
    if (ord.hele) return ferdig(ord.nr, b, nye);
    const flekker: Flekk[] = await Promise.all(
        steder.map(async (r) => {
            const { x0, y0 } = b.u;
            const x = Math.max(0, Math.floor((r[0] - x0) * b.px));
            const y = Math.max(0, Math.floor((r[1] - y0) * b.px));
            const w = Math.min(b.l.width, Math.ceil((r[2] - x0) * b.px)) - x;
            const h = Math.min(b.l.height, Math.ceil((r[3] - y0) * b.px)) - y;
            const klipp = (l: HTMLCanvasElement) =>
                l.width > 1 && w > 0 && h > 0 ? createImageBitmap(l, x, y, w, h) : null;
            const [l, vinter] = await Promise.all([klipp(b.l), klipp(b.vinter)]);
            return { x, y, l, vinter };
        })
    );
    const { antall, stein, tomter, mur } = b;
    ut.postMessage(
        { nr: ord.nr, hele: null, flekker, nye, antall, stein, tomter, mur },
        flekker.flatMap((f) => [f.l, f.vinter].filter((x) => x !== null))
    );
}
ut.onmessage = ({ data: ord }) => {
    if (ord.voks && sist?.nr === ord.nr) return void voks(ord, sist.bilde);
    const i = ko.findIndex((x) => x.ord.nr === ord.nr);
    if (i >= 0) ko.unshift(...ko.splice(i, 1));
    else ko.unshift({ ord, bilde: nyBy(ord) });
    if (!gaar) mal();
};
