// Karttråden: her skaleres kartet, snøen og tåka til den størrelsen skjermen trenger.
import { Ferdigkart, hentKartbilde } from './ferdigkart';
import type { Bestilling, Felt, Kartord, Kartsvar } from './kartmaler';

const ut = self as unknown as {
    postMessage: (s: Kartsvar, gi: Transferable[]) => void;
    onmessage: ((e: MessageEvent<Kartord>) => void) | null;
};
let kilde: { bilde: ImageBitmap; s: number; ox: number; oy: number } | null = null;
let ferdig: Ferdigkart | null = null;
const over: Record<'snoe' | 'taake', { bilde: ImageBitmap | null; felt: Felt } | null> = {
    snoe: null,
    taake: null,
};
let sist: Bestilling | null = null;
let lerret: OffscreenCanvas | null = null;
let vent: ReturnType<typeof setTimeout> | undefined;
/** Så lenge ventes det på fliser fra nettet før kartet sendes slik det er. */
const TAALMOD = 350;

/** `nok` er sant når det ikke skal ventes lenger. */
function mal(nok = false) {
    if (!sist) return;
    const { b, h, skala, ox, oy } = sist;
    lerret ??= new OffscreenCanvas(b, h);
    if (lerret.width !== b) lerret.width = b;
    if (lerret.height !== h) lerret.height = h;
    const c = lerret.getContext('2d', {
        alpha: false,
    }) as unknown as CanvasRenderingContext2D | null;
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.imageSmoothingQuality = 'low';
    if (kilde) {
        c.fillStyle = '#2f1c0d';
        c.fillRect(0, 0, b, h);
        const f = skala / kilde.s;
        c.imageSmoothingQuality = f < 0.75 ? 'high' : 'low';
        const { width, height } = kilde.bilde;
        c.drawImage(kilde.bilde, ox - kilde.ox * f, oy - kilde.oy * f, width * f, height * f);
        c.imageSmoothingQuality = 'low';
    } else {
        ferdig ??= new Ferdigkart(() => mal());
        ferdig.tegn(c, skala, ox, oy);
        if (ferdig.mangler && !nok) {
            vent ??= setTimeout(() => mal(true), TAALMOD);
            return;
        }
        clearTimeout(vent);
        vent = undefined;
    }
    for (const slag of ['snoe', 'taake'] as const) {
        const o = over[slag];
        if (!o?.bilde || !sist[slag]) continue;
        const { x, y, b: bredde, h: hoyde } = o.felt;
        c.globalAlpha = sist[slag];
        c.drawImage(o.bilde, ox + x * skala, oy + y * skala, bredde * skala, hoyde * skala);
    }
    const bilde = lerret.transferToImageBitmap();
    ut.postMessage({ ...sist, bilde }, [bilde]);
}

ut.onmessage = ({ data }) => {
    if (data.slag === 'tegn') {
        sist = data;
        return mal();
    }
    if (data.slag === 'kilde') {
        kilde?.bilde.close();
        kilde = data;
        // Det gamle kartet er borte. Det nye tegnes når spillet ber om det
        sist = null;
        return;
    }
    over[data.slag]?.bilde?.close();
    const o = (over[data.slag] = { bilde: data.bilde, felt: data.felt });
    if (!o.bilde)
        void hentKartbilde('vinter').then((b) => {
            o.bilde = b;
            if (sist?.snoe) mal();
        });
};
