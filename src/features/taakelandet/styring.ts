// Tastatur, mus, pekeplate og berøring, samlet til det spillet trenger å vite.

export type Trykk =
    | 'slag'
    | 'hopp'
    | 'rull'
    | 'bruk'
    | 'spis'
    | 'sekk'
    | 'kart'
    | 'vri'
    | 'bygg'
    | 'angre'
    | 'rop'
    | 'folge'
    | 'lukk'
    | `kast${number}`;
const TAST: Record<string, Trykk> = {
    KeyJ: 'slag',
    Space: 'hopp',
    ShiftLeft: 'rull',
    ShiftRight: 'rull',
    KeyK: 'rull',
    KeyE: 'bruk',
    KeyF: 'bruk',
    KeyQ: 'spis',
    KeyI: 'sekk',
    KeyB: 'bygg',
    KeyZ: 'angre',
    KeyM: 'kart',
    KeyR: 'vri',
    KeyT: 'rop',
    KeyG: 'folge',
    Escape: 'lukk',
};

export class Styring {
    /** Dit eleven vil gå, sett fra kameraet. y er framover. */
    readonly gaa = { x: 0, y: 0 };
    /** Hvor mye blikket er dratt siden sist. */
    readonly blikk = { x: 0, y: 0, zoom: 0 };
    sistDratt = -9;
    /** Tallet som holdes inne for å sikte med en krukke. */
    sikter = 0;
    /** Slagknappen holdes inne, så slagene kommer etter hverandre. */
    holdSlag = false;
    /** Hoppknappen holdes inne, så hoppet blir høyere. */
    holdHopp = false;
    /** Der musa peker, fra -1 til 1, og når den sist ble rørt. */
    peker: { x: number; y: number; tid: number } | null = null;
    private nede = new Set<string>();
    private spak = { x: 0, y: 0 };
    private drag: {
        id: number;
        x: number;
        y: number;
        langt: number;
        tid: number;
        knapp: number;
    } | null = null;
    private rydd: (() => void)[] = [];
    private trykk: (t: Trykk) => void;
    /** Når et vindu er åpent, går tastene dit i stedet. */
    sperret = false;

    constructor(
        el: HTMLElement,
        trykk: (t: Trykk) => void,
        /** Et kort trykk rett i verden, mens du bygger. */
        paaVerden: (x: number, y: number) => void = () => {},
        bygger: () => boolean = () => false
    ) {
        this.trykk = trykk;
        const paa = <K extends keyof WindowEventMap>(
            m: HTMLElement | Window,
            n: K,
            f: (e: WindowEventMap[K]) => void,
            o?: AddEventListenerOptions
        ) => {
            m.addEventListener(n, f as EventListener, o);
            this.rydd.push(() => m.removeEventListener(n, f as EventListener, o));
        };
        paa(window, 'keydown', (e) => {
            if (
                e.ctrlKey ||
                e.metaKey ||
                e.altKey ||
                (e.target as HTMLElement).closest?.('input, textarea')
            )
                return;
            const tall = /^(Digit|Numpad)([1-6])$/.exec(e.code);
            if (e.repeat) {
                if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
                return;
            }
            const t = TAST[e.code];
            if (this.sperret) {
                if (t && ['sekk', 'kart', 'lukk'].includes(t)) trykk(t);
                return;
            }
            this.nede.add(e.code);
            if (tall) this.sikter = +tall[2];
            else if (t) {
                if (t === 'slag') this.holdSlag = true;
                if (t === 'hopp') this.holdHopp = true;
                trykk(t);
            }
            if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab')
                e.preventDefault();
        });
        paa(window, 'keyup', (e) => {
            this.nede.delete(e.code);
            if (TAST[e.code] === 'slag') this.holdSlag = false;
            if (TAST[e.code] === 'hopp') this.holdHopp = false;
            const tall = /^(Digit|Numpad)([1-6])$/.exec(e.code);
            if (tall && this.sikter === +tall[2]) {
                this.sikter = 0;
                if (!this.sperret) trykk(`kast${+tall[2]}`);
            }
        });
        paa(window, 'blur', () => this.slipp());
        paa(el, 'contextmenu', (e) => e.preventDefault());
        paa(el, 'pointerdown', (e) => {
            if (this.drag) return;
            this.drag = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                langt: 0,
                // Da fingeren traff, ikke da spillet rakk å svare. På en treg maskin er det stor forskjell.
                tid: e.timeStamp,
                knapp: e.button,
            };
            el.setPointerCapture(e.pointerId);
            if (e.button === 2 && !this.sperret) trykk('rull');
            // Venstre knapp slår. Holder du den inne uten å dra, slår du videre.
            if (e.button === 0 && e.pointerType !== 'touch' && !this.sperret && !bygger()) {
                this.holdSlag = true;
                trykk('slag');
            }
        });
        paa(el, 'pointermove', (e) => {
            if (e.pointerType === 'mouse') {
                const r = el.getBoundingClientRect();
                this.peker = {
                    x: ((e.clientX - r.left) / r.width) * 2 - 1,
                    y: 1 - ((e.clientY - r.top) / r.height) * 2,
                    tid: performance.now() / 1000,
                };
            }
            const d = this.drag;
            if (!d || d.id !== e.pointerId) return;
            const dx = e.clientX - d.x,
                dy = e.clientY - d.y;
            d.x = e.clientX;
            d.y = e.clientY;
            d.langt += Math.abs(dx) + Math.abs(dy);
            if (d.langt < 6) return;
            this.holdSlag = false;
            const k = e.pointerType === 'touch' ? 1.5 : 1;
            this.blikk.x += dx * k;
            this.blikk.y += dy * k;
            this.sistDratt = performance.now() / 1000;
        });
        const slutt = (e: PointerEvent) => {
            const d = this.drag;
            if (!d || d.id !== e.pointerId) return;
            this.drag = null;
            this.holdSlag = false;
            const slark = e.pointerType === 'touch' ? 14 : 9;
            if (d.langt < slark && e.timeStamp - d.tid < 420 && d.knapp === 0 && bygger()) {
                const r = el.getBoundingClientRect();
                paaVerden(
                    ((e.clientX - r.left) / r.width) * 2 - 1,
                    1 - ((e.clientY - r.top) / r.height) * 2
                );
            }
        };
        paa(el, 'pointerup', slutt);
        paa(el, 'pointercancel', () => {
            this.drag = null;
            this.holdSlag = false;
        });
        paa(
            el,
            'wheel',
            (e) => {
                e.preventDefault();
                this.blikk.zoom += e.deltaY;
            },
            { passive: false }
        );
    }
    /** Styrespaken på mobil. */
    settSpak(x: number, y: number) {
        this.spak = { x, y };
    }
    trykkNed(t: Trykk) {
        this.trykk(t);
    }
    slipp() {
        this.nede.clear();
        this.sikter = 0;
        this.holdSlag = this.holdHopp = false;
        this.spak = { x: 0, y: 0 };
    }
    les(dt: number) {
        const n = (...k: string[]) => (k.some((x) => this.nede.has(x)) ? 1 : 0);
        let x = this.spak.x + n('KeyD') - n('KeyA'),
            y = this.spak.y + n('KeyW', 'ArrowUp') - n('KeyS', 'ArrowDown');
        const l = Math.hypot(x, y);
        if (l > 1) {
            x /= l;
            y /= l;
        }
        if (this.sperret) x = y = 0;
        this.gaa.x = x;
        this.gaa.y = y;
        const snu = n('ArrowRight') - n('ArrowLeft');
        if (snu && !this.sperret) {
            this.blikk.x += snu * dt * 520;
            this.sistDratt = performance.now() / 1000;
        }
    }
    dispose() {
        for (const f of this.rydd) f();
    }
}
