// Tastatur, mus, pekeplate og berøring, samlet til det spillet trenger å vite.
// Musa og tastene virker som i World of Warcraft. Reglene for hvor figuren er vendt, står i front.ts.
// Har du bare trackpad, ser to fingre rundt uten at du klikker, et knip zoomer, og resten går på tastene.

import { erMac, gjettPeker, hentPeker, Hjulvakt, lagrePeker, rettUt, type Peker } from './peker';

export type Trykk =
    | 'slag'
    | 'hopp'
    | 'rull'
    | 'bruk'
    | 'spis'
    | 'bytt'
    | 'sekk'
    | 'deg'
    | 'kart'
    | 'logg'
    | 'vri'
    | 'bygg'
    | 'angre'
    | 'rop'
    | 'chat'
    | 'folge'
    | 'dyr'
    | 'lukk'
    | 'hoyreklikk'
    | 'vern'
    | 'evne'
    | 'svartbok'
    /** Rute 1 til 7 på linja nederst. */
    | `rute${number}`;
type Lytt = <K extends keyof WindowEventMap>(
    m: HTMLElement | Window,
    n: K,
    f: (e: WindowEventMap[K]) => void,
    o?: AddEventListenerOptions
) => void;
/** Et sted på skjermen, fra -1 til 1 begge veier. */
const punkt = (el: HTMLElement, e: MouseEvent): [number, number] => {
    const r = el.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
};
const TAST: Record<string, Trykk> = {
    KeyJ: 'slag',
    Space: 'hopp',
    ShiftLeft: 'rull',
    ShiftRight: 'rull',
    KeyK: 'rull',
    KeyE: 'bruk',
    KeyF: 'bruk',
    KeyQ: 'spis',
    KeyV: 'bytt',
    KeyI: 'sekk',
    KeyP: 'deg',
    KeyB: 'bygg',
    KeyZ: 'angre',
    KeyM: 'kart',
    KeyL: 'logg',
    KeyR: 'vri',
    KeyX: 'evne',
    KeyN: 'svartbok',
    KeyT: 'rop',
    Enter: 'chat',
    NumpadEnter: 'chat',
    KeyG: 'folge',
    KeyH: 'dyr',
    Escape: 'lukk',
};

/** Så langt må musa flyttes før det er å se seg rundt, og ikke et klikk. */
const SLARK = 4;
/** Så langt må eleven dra med høyre knapp før vi er sikre på at det er ei mus. */
const MUSDRAG = 80;
/** Et knip melder små tall. Ganget med dette følger bildet fingrene. */
const KNIP = 9;
/** Fortsett å gå uten å holde noe inne. */
const AUTO = ['NumLock', 'KeyC'];

/** Eldre trykk enn dette, i millisekunder, er ikke noe eleven vil nå lenger. */
const GAMMELT = 400;
/**
 * Henger maskinen, samler nettleseren opp trykkene og leverer dem etterpå. Da hoppet figuren videre av seg selv
 * lenge etter at eleven hadde sluttet. `trykket` er når fingeren traff, og `bilde` er hvor lenge bildet på
 * skjermen varer. På en treg maskin er et trykk fra forrige bilde fortsatt nytt.
 */
export const forGammelt = (trykket: number, naa: number, bilde: number) => {
    const alder = naa - trykket;
    // Noen nettlesere har en helt annen klokke. Da vet vi ikke, og trykket gjelder.
    return alder > Math.max(GAMMELT, bilde * 1.5) && alder < 60_000;
};

export class Styring {
    /** Dit eleven vil gå. y er framover: dit figuren er vendt med taster, dit kameraet ser med spaken. */
    readonly gaa = { x: 0, y: 0 };
    /** A og D snur deg når du ikke styrer med musa. 1 er mot høyre. */
    snu = 0;
    /** Museknappene som holdes inne for å styre kameraet. */
    venstre = false;
    hoyre = false;
    /** Spaken på skjermen er i bruk nå, eller var den siste som ble brukt. */
    medSpak = false;
    /** Blikket ble snudd uten mus. Neste gang du går, går du dit kameraet ser. */
    blikketLeder = false;
    /** To fingre har sett rundt minst én gang. */
    harSveipet = false;
    private valgtPeker = hentPeker();
    /** Eleven har bare trackpad, så vidt vi vet. */
    trackpad = (this.valgtPeker ?? gjettPeker()) === 'trackpad';
    private hjul = new Hjulvakt();
    private auto = false;
    /** Hvor mye blikket er dratt siden sist. */
    readonly blikk = { x: 0, y: 0, zoom: 0 };
    sistDratt = -9;
    /** Rute 4 holdes inne for å sikte med krukka. */
    sikter = 0;
    /** Slagknappen holdes inne, så slagene kommer etter hverandre. */
    holdSlag = false;
    /** Hvor lenge det forrige bildet sto på skjermen, i millisekunder. */
    bilde = 16;
    /** Hoppknappen holdes inne, så hoppet blir høyere. */
    holdHopp = false;
    /** Der musa peker, fra -1 til 1, og når den sist ble rørt. */
    peker: { x: number; y: number; tid: number } | null = null;
    private nede = new Set<string>();
    private spak = { x: 0, y: 0 };
    private drag: { id: number; x: number; y: number; langt: number; tid: number } | null = null;
    /** Musa: der den er, hvor langt den er dratt, og hva de to knappene ble brukt til. */
    private mus = { x: 0, y: 0, langt: 0, tid: 0, slo: false, hopp: false, sluppet: -999 };
    private vent = 0;
    private sistFinger = -999;
    private el: HTMLElement;
    private rydd: (() => void)[] = [];
    private trykk: (t: Trykk) => void;
    /** Når et vindu er åpent, går tastene dit i stedet. */
    sperret = false;

    constructor(
        el: HTMLElement,
        trykk: (t: Trykk) => void,
        /** Et kort trykk rett i verden, mens du bygger. */
        paaVerden: (x: number, y: number) => void = () => {},
        bygger: () => boolean = () => false,
        /** Står du ved noe du kan slå på? */
        harMaal: () => boolean = () => false,
        /** Et kort trykk på noen du kan se nærmere på. Svarer med om det var noen der. */
        paaFolk: (x: number, y: number, finger: boolean) => boolean = () => false,
        /** Eleven byttet mellom mus og trackpad. */
        nyPeker: () => void = () => {}
    ) {
        this.nyPeker = nyPeker;
        this.trykk = trykk;
        this.el = el;
        const paa: Lytt = (m, n, f, o) => {
            m.addEventListener(n, f as EventListener, o);
            this.rydd.push(() => m.removeEventListener(n, f as EventListener, o));
        };
        paa(window, 'keydown', (e) => {
            if (
                e.ctrlKey ||
                e.metaKey ||
                e.altKey ||
                // Escape lukker boka også mens du skriver i den.
                (e.code !== 'Escape' && (e.target as HTMLElement).closest?.('input, textarea'))
            )
                return;
            const tall = /^(Digit|Numpad)([1-7])$/.exec(e.code);
            if (e.repeat) {
                if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
                return;
            }
            const t = TAST[e.code];
            if (this.sperret) {
                if (t && ['sekk', 'deg', 'kart', 'svartbok', 'lukk', 'bruk'].includes(t)) trykk(t);
                return;
            }
            this.nede.add(e.code);
            if (AUTO.includes(e.code)) this.auto = !this.auto;
            else if (['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'].includes(e.code)) this.auto = false;
            // Krukka kan du sikte med mens du holder. Alt annet virker med en gang.
            if (tall?.[2] === '4') this.sikter = 4;
            else if (tall) trykk(`rute${+tall[2]}`);
            else if (t) {
                if (t === 'slag') this.holdSlag = true;
                if (t === 'hopp') {
                    e.preventDefault();
                    if (forGammelt(e.timeStamp, performance.now(), this.bilde)) return;
                    this.holdHopp = true;
                }
                trykk(t);
            }
            // Enter skal ikke trykke på knappen du brukte sist.
            if (
                e.code === 'Space' ||
                e.code.startsWith('Arrow') ||
                e.code === 'Tab' ||
                t === 'chat'
            )
                e.preventDefault();
        });
        paa(window, 'keyup', (e) => {
            this.nede.delete(e.code);
            if (TAST[e.code] === 'slag') this.holdSlag = false;
            if (TAST[e.code] === 'hopp') this.holdHopp = false;
            if (/^(Digit|Numpad)4$/.test(e.code) && this.sikter) {
                this.sikter = 0;
                if (!this.sperret) trykk('rute4');
            }
        });
        paa(window, 'blur', () => this.slipp());
        paa(window, 'contextmenu', (e) => {
            // Slipper du høyre knapp over en knapp på skjermen, skal heller ikke menyen komme.
            if (this.hoyre || e.timeStamp - this.mus.sluppet < 400 || el.contains(e.target as Node))
                e.preventDefault();
        });
        this.fingre(el, paa, paaVerden, bygger, paaFolk);
        this.musa(el, paa, paaVerden, bygger, harMaal, paaFolk);
        paa(
            window,
            'wheel',
            (e) => {
                // Over knappene og målet gjelder det også, men ikke over noe du kan bla i.
                const t = e.target as HTMLElement;
                if (
                    t !== el &&
                    (!t.closest?.('.taake') ||
                        t.closest('.taake-vindu, .taake-bak, .taake-byggerad, .taake-forord'))
                )
                    return;
                e.preventDefault();
                this.rull(e);
            },
            { passive: false }
        );
    }
    private nyPeker: () => void;
    /** Valget eleven gjør selv, gjelder til det gjøres om. */
    velgPeker(v: Peker) {
        this.valgtPeker = v;
        lagrePeker(v);
        this.settPeker(v);
    }
    private settPeker(v: Peker) {
        const ny = (this.valgtPeker ?? v) === 'trackpad';
        if (ny === this.trackpad) return;
        this.trackpad = ny;
        this.nyPeker();
    }
    /** Musehjulet zoomer. To fingre på en trackpad ser rundt, og et knip zoomer. */
    private rull(e: WheelEvent) {
        const mac = erMac(),
            fingre = this.hjul.fingre(e, mac);
        if (fingre) this.settPeker('trackpad');
        else if (this.hjul.erMus) this.settPeker('mus');
        const ser = this.valgtPeker ? this.valgtPeker === 'trackpad' : fingre;
        if (!ser) this.blikk.zoom += e.deltaY;
        else if (e.ctrlKey) this.blikk.zoom += e.deltaY * KNIP;
        else {
            // På Mac følger siden fingrene, så der kommer tallene motsatt vei.
            const v = mac ? -1 : 1,
                [x, y] = rettUt(e.deltaX * v, e.deltaY * v);
            this.se(x, y);
            if (x) this.blikketLeder = this.harSveipet = true;
        }
    }
    /** Fingre og penn: dra for å se deg rundt. Knappene ligger på skjermen. */
    private fingre(
        el: HTMLElement,
        paa: Lytt,
        paaVerden: (x: number, y: number) => void,
        bygger: () => boolean,
        paaFolk: (x: number, y: number, finger: boolean) => boolean
    ) {
        paa(el, 'pointerdown', (e) => {
            if (e.pointerType === 'mouse') return;
            // Ellers melder nettleseren om et museklikk rett etterpå.
            e.preventDefault();
            this.sistFinger = e.timeStamp;
            if (this.drag) return;
            this.drag = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                langt: 0,
                // Da fingeren traff, ikke da spillet rakk å svare. På en treg maskin er det stor forskjell.
                tid: e.timeStamp,
            };
            el.setPointerCapture(e.pointerId);
        });
        paa(el, 'pointermove', (e) => {
            const d = this.drag;
            if (!d || d.id !== e.pointerId) return;
            const dx = e.clientX - d.x,
                dy = e.clientY - d.y;
            d.x = e.clientX;
            d.y = e.clientY;
            d.langt += Math.abs(dx) + Math.abs(dy);
            if (d.langt >= 6) this.se(dx * 1.5, dy * 1.5);
        });
        const slutt = (e: PointerEvent) => {
            const d = this.drag;
            if (!d || d.id !== e.pointerId) return;
            this.drag = null;
            this.sistFinger = e.timeStamp;
            if (e.type !== 'pointerup' || d.langt >= 14 || e.timeStamp - d.tid >= 420) return;
            if (bygger()) paaVerden(...punkt(el, e));
            else if (!this.sperret) paaFolk(...punkt(el, e), true);
        };
        paa(el, 'pointerup', slutt);
        paa(el, 'pointercancel', slutt);
    }
    /**
     * Musa, som i World of Warcraft. Mens en knapp holdes, er pekeren låst til spillet, så du kan snu deg
     * så langt du vil. Slipper du, er pekeren tilbake der den var.
     */
    private musa(
        el: HTMLElement,
        paa: Lytt,
        paaVerden: (x: number, y: number) => void,
        bygger: () => boolean,
        harMaal: () => boolean,
        paaFolk: (x: number, y: number, finger: boolean) => boolean
    ) {
        const m = this.mus,
            slaa = () => {
                m.slo = this.holdSlag = true;
                this.trykk('slag');
            };
        paa(el, 'mousedown', (e) => {
            if (this.sperret || e.timeStamp - this.sistFinger < 900) return;
            // Mellomrom skal hoppe, ikke trykke på knappen du brukte sist.
            (document.activeElement as HTMLElement | null)?.blur?.();
            if (e.button === 1) {
                e.preventDefault();
                this.auto = !this.auto;
                this.settPeker('mus');
            }
            if (e.button !== 0 && e.button !== 2) return;
            if (!this.venstre && !this.hoyre) {
                m.x = e.clientX;
                m.y = e.clientY;
                m.langt = 0;
            }
            m.tid = e.timeStamp;
            if (e.button === 2) this.hoyre = true;
            else {
                this.venstre = true;
                m.slo = false;
                if (!bygger() && harMaal()) slaa();
            }
            if (this.venstre && this.hoyre) this.auto = false;
            clearTimeout(this.vent);
            this.vent = window.setTimeout(() => {
                // Holdt rolig: da er det ikke et klikk. Venstre slår videre, høyre styrer.
                if (this.venstre && !this.hoyre && m.langt < SLARK && !m.slo && !bygger()) slaa();
                if (this.hoyre) this.laas();
            }, 170);
        });
        paa(window, 'mousemove', (e) => {
            const laast = document.pointerLockElement === el;
            if (!laast && el.contains(e.target as Node)) {
                const [x, y] = punkt(el, e);
                this.peker = { x, y, tid: performance.now() / 1000 };
            }
            if (!this.venstre && !this.hoyre) return;
            // Slapp eleven knappen utenfor vinduet, får vi ikke vite det før nå.
            if (this.venstre && !(e.buttons & 1)) this.slippMus(0);
            if (this.hoyre && !(e.buttons & 2)) this.slippMus(2);
            const dx = laast ? e.movementX : e.clientX - m.x,
                dy = laast ? e.movementY : e.clientY - m.y;
            m.x = e.clientX;
            m.y = e.clientY;
            // Rett etter at pekeren låses, og av og til ellers, melder nettleseren om et langt hopp.
            if (m.hopp || Math.abs(dx) + Math.abs(dy) > 420) return void (m.hopp = false);
            m.langt += Math.abs(dx) + Math.abs(dy);
            if (m.langt < SLARK) return;
            if (this.hoyre && m.langt > MUSDRAG) this.settPeker('mus');
            this.laas();
            this.se(dx, dy);
        });
        paa(window, 'mouseup', (e) => {
            const min = e.button === 0 ? this.venstre : e.button === 2 && this.hoyre;
            if (!min) return;
            const klikk = m.langt < SLARK && e.timeStamp - m.tid < 420,
                alene = !(this.venstre && this.hoyre);
            this.slippMus(e.button);
            if (e.button === 2) m.sluppet = e.timeStamp;
            if (!klikk || !alene || this.sperret) return;
            if (e.button === 0 && bygger()) paaVerden(...punkt(el, e));
            else if (e.button === 0 && !m.slo) {
                if (!paaFolk(...punkt(el, e), false)) this.trykk('slag');
            }
            // Høyreklikk bruker det du står ved, eller slår det som står foran deg.
            else if (e.button === 2) this.trykk('hoyreklikk');
        });
        const laast = () => {
            if (document.pointerLockElement !== el) return;
            this.mus.hopp = true;
            this.peker = null;
            if (!this.venstre && !this.hoyre) document.exitPointerLock();
        };
        document.addEventListener('pointerlockchange', laast);
        this.rydd.push(() => document.removeEventListener('pointerlockchange', laast));
    }
    /** Låser pekeren til spillet. Går det ikke, drar du bare i bildet som før. */
    private laas() {
        const { el } = this;
        if (document.pointerLockElement || !el.requestPointerLock || this.spurt) return;
        this.spurt = true;
        try {
            const svar = el.requestPointerLock() as unknown;
            if (svar instanceof Promise) svar.catch(() => {});
        } catch {
            /* Nettleseren sa nei. */
        }
    }
    private spurt = false;
    private slippMus(knapp: number) {
        if (knapp === 0) this.venstre = this.holdSlag = false;
        else this.hoyre = false;
        if (this.venstre || this.hoyre) return;
        clearTimeout(this.vent);
        this.spurt = false;
        if (document.pointerLockElement === this.el) document.exitPointerLock();
    }
    private se(dx: number, dy: number) {
        this.blikk.x += dx;
        this.blikk.y += dy;
        this.sistDratt = performance.now() / 1000;
    }
    /** Styrespaken på mobil. */
    settSpak(x: number, y: number) {
        this.spak = { x, y };
        if (x || y) this.medSpak = true;
    }
    trykkNed(t: Trykk) {
        this.trykk(t);
    }
    slipp() {
        this.nede.clear();
        this.sikter = 0;
        this.holdSlag = this.holdHopp = this.auto = false;
        this.spak = { x: 0, y: 0 };
        this.slippMus(0);
        this.slippMus(2);
    }
    /** `sidelengs`: du henger i en vegg, og da går A og D til siden. */
    les(sidelengs = false) {
        const n = (...k: string[]) => (k.some((x) => this.nede.has(x)) ? 1 : 0),
            ad = n('KeyD', 'ArrowRight') - n('KeyA', 'ArrowLeft'),
            side = sidelengs || this.hoyre,
            // Begge museknappene løper fram, men ikke mens du slår.
            fram =
                n('KeyW', 'ArrowUp') || this.auto || (this.venstre && this.hoyre && !this.mus.slo);
        let x = side ? ad : 0,
            y = (fram ? 1 : 0) - n('KeyS', 'ArrowDown');
        this.snu = side || this.sperret ? 0 : ad;
        // Snur du deg selv, skal ikke kameraet dra deg tilbake til den du slåss mot med en gang.
        if (this.snu && this.trackpad) this.sistDratt = performance.now() / 1000;
        if (x || y || ad || this.venstre || this.hoyre) this.medSpak = false;
        x += this.spak.x;
        y += this.spak.y;
        const l = Math.hypot(x, y);
        if (l > 1) {
            x /= l;
            y /= l;
        }
        if (this.sperret) x = y = 0;
        this.gaa.x = x;
        this.gaa.y = y;
    }
    dispose() {
        this.slipp();
        for (const f of this.rydd) f();
    }
}
