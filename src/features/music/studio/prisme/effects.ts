/* Effektene inne i Prisme: vreng, trebånd, kor, ekko og rom. Kjører på lydtråden, prøve for prøve. */

const TAU = Math.PI * 2;

/** Rask utgave av tanh. */
export function soft(x: number): number {
    if (x > 3) return 1;
    if (x < -3) return -1;
    const y = x * x;
    return (x * (27 + y)) / (27 + 9 * y);
}

export interface FxValues {
    vreng: number;
    vrengtype: number;
    press: number;
    kor: number;
    ekko: number;
    /** Ekkotiden i sekunder. */
    ekkotid: number;
    igjen: number;
    rom: number;
    storrelse: number;
}

function drive(type: number, x: number): number {
    if (type === 1) return x > 0.9 ? 0.9 : x < -0.9 ? -0.9 : x;
    if (type === 2) return Math.sin(x * 1.5) * 0.95;
    if (type === 3) return x > 0 ? soft(x * 1.7) : soft(x * 0.5) * 0.8;
    return soft(x);
}

/** En lengde lyd som går i ring. */
class Line {
    data: Float32Array;
    mask: number;
    at = 0;
    constructor(size: number) {
        const length = 2 ** Math.ceil(Math.log2(size + 4));
        this.data = new Float32Array(length);
        this.mask = length - 1;
    }
    push(x: number) {
        this.at = (this.at + 1) & this.mask;
        this.data[this.at] = x;
    }
    read(delay: number): number {
        const whole = Math.floor(delay);
        const part = delay - whole;
        const a = this.data[(this.at - whole) & this.mask];
        return a + (this.data[(this.at - whole - 1) & this.mask] - a) * part;
    }
}

const ROOM = [1423, 1637, 1811, 2083, 2333, 2617, 2903, 3251];

export class Effects {
    private rate: number;
    private held = [0, 0];
    private hold = 0;
    private before = [0, 0];
    private dcIn = [0, 0];
    private dcOut = [0, 0];
    private wetDrive = 0;
    private wetPress = 0;
    private wetChorus = 0;
    private wetEcho = 0;
    private wetRoom = 0;
    /** Deling i bass, midt og topp: tilstanden til to filtre på hver side. */
    private split = new Float64Array(8);
    private follow = [0.01, 0.01, 0.01];
    private gains = [1, 1, 1];
    private goals = [1, 1, 1];
    private count = 0;
    private chorus: [Line, Line] | null = null;
    private turn = 0;
    private echo: [Line, Line] | null = null;
    private echoTime = 0;
    private echoTone = [0, 0];
    private room: Line[] | null = null;
    private roomTone = new Float64Array(8);
    private roomLow = [0, 0];
    /** Regnes bare ut når størrelsen på rommet endres. */
    private roomSize = -1;
    private roomKeep = new Float64Array(8);
    private roomWhole = new Int32Array(8);
    private roomPart = new Float64Array(8);
    private spread: [Line, Line] | null = null;
    private out = new Float64Array(8);

    constructor(rate: number) {
        this.rate = rate;
    }

    run(left: Float32Array, right: Float32Array, from: number, to: number, fx: FxValues) {
        const near = 0.002;
        const { vreng, press, kor, ekko, rom } = fx;
        if (vreng > near || this.wetDrive > near) this.driven(left, right, from, to, fx);
        if (press > near || this.wetPress > near) this.pressed(left, right, from, to, press);
        if (kor > near || this.wetChorus > near) this.chorused(left, right, from, to, kor);
        if (ekko > near || this.wetEcho > near) this.echoed(left, right, from, to, fx);
        if (rom > near || this.wetRoom > near) this.roomed(left, right, from, to, fx);
    }

    private driven(l: Float32Array, r: Float32Array, from: number, to: number, fx: FxValues) {
        const { vreng, vrengtype: type } = fx;
        const { before, dcIn, dcOut, held } = this;
        const push = 1 + vreng * vreng * 26;
        const trim = 1 / (1 + vreng * 1.3);
        const goal = Math.min(1, vreng * 5);
        const span = 1 + vreng * vreng * 40;
        const levels = 2 ** (12 - vreng * 9);
        let wet = this.wetDrive;
        for (let i = from; i < to; i++) {
            wet += (goal - wet) * 0.004;
            if (type === 4) this.hold += 1;
            const step = type === 4 && this.hold >= span;
            if (step) this.hold -= span;
            for (let c = 0; c < 2; c++) {
                const data = c === 0 ? l : r;
                const x = data[i];
                let y: number;
                if (type === 4) {
                    if (step) held[c] = Math.round(x * levels) / levels;
                    y = held[c];
                } else {
                    // To ganger så mange prøver, så vrengen skurrer mindre i toppen.
                    const half = (x + before[c]) * 0.5;
                    y = (drive(type, half * push) + drive(type, x * push)) * 0.5 * trim;
                }
                before[c] = x;
                const clean = y - dcIn[c] + 0.9985 * dcOut[c];
                dcIn[c] = y;
                dcOut[c] = clean;
                data[i] = x + (clean - x) * wet;
            }
        }
        this.wetDrive = wet;
    }

    /** Presser bass, midt og topp hver for seg. Svake lyder løftes og sterke holdes nede. */
    private pressed(l: Float32Array, r: Float32Array, from: number, to: number, amount: number) {
        const z = this.split;
        const { follow, gains, goals } = this;
        const g1 = Math.tan((Math.PI * 130) / this.rate);
        const g2 = Math.tan((Math.PI * 2400) / this.rate);
        const k = 1.414;
        const a1 = 1 / (1 + g1 * (g1 + k));
        const a2 = 1 / (1 + g2 * (g2 + k));
        const fall = Math.exp(-1 / (0.07 * this.rate));
        const trims = [1.35, 1, 1.5];
        const parts = this.out;
        let wet = this.wetPress;
        for (let i = from; i < to; i++) {
            wet += (amount - wet) * 0.004;
            for (let c = 0; c < 2; c++) {
                const x = c === 0 ? l[i] : r[i];
                const o = c * 4;
                const u3 = x - z[o + 1];
                const u1 = a1 * z[o] + g1 * a1 * u3;
                const u2 = z[o + 1] + g1 * u1;
                z[o] = 2 * u1 - z[o];
                z[o + 1] = 2 * u2 - z[o + 1];
                const w3 = x - z[o + 3];
                const w1 = a2 * z[o + 2] + g2 * a2 * w3;
                const w2 = z[o + 3] + g2 * w1;
                z[o + 2] = 2 * w1 - z[o + 2];
                z[o + 3] = 2 * w2 - z[o + 3];
                const high = x - k * w1 - w2;
                parts[c * 3] = u2;
                parts[c * 3 + 1] = x - u2 - high;
                parts[c * 3 + 2] = high;
            }
            this.count += 1;
            const think = this.count >= 16;
            if (think) this.count = 0;
            let left = 0;
            let right = 0;
            for (let b = 0; b < 3; b++) {
                const top = Math.max(Math.abs(parts[b]), Math.abs(parts[b + 3]));
                follow[b] =
                    top > follow[b] ? follow[b] + (top - follow[b]) * 0.02 : follow[b] * fall;
                if (think) {
                    const db = 20 * Math.log10(follow[b] + 1e-5);
                    const over = db + 20;
                    const move =
                        over > 0 ? -over * 0.72 : db < -62 ? 0 : Math.min(15, -over * 0.42);
                    goals[b] = 10 ** (move / 20) * trims[b];
                }
                gains[b] += (goals[b] - gains[b]) * 0.006;
                left += parts[b] * gains[b];
                right += parts[b + 3] * gains[b];
            }
            l[i] += (left - l[i]) * wet;
            r[i] += (right - r[i]) * wet;
        }
        this.wetPress = wet;
    }

    private chorused(l: Float32Array, r: Float32Array, from: number, to: number, amount: number) {
        this.chorus ??= [new Line(this.rate * 0.04), new Line(this.rate * 0.04)];
        const [a, b] = this.chorus;
        const ms = this.rate / 1000;
        // Sinus og cosinus dreies et lite steg for hver prøve. Det er mye raskere enn å regne ut på nytt.
        const step = 0.42 / this.rate;
        const turnS = Math.sin(TAU * step);
        const turnC = Math.cos(TAU * step);
        let s = Math.sin(TAU * this.turn);
        let c = Math.cos(TAU * this.turn);
        let mix = this.wetChorus;
        for (let i = from; i < to; i++) {
            mix += (amount - mix) * 0.004;
            a.push(l[i]);
            b.push(r[i]);
            const next = s * turnC + c * turnS;
            c = c * turnC - s * turnS;
            s = next;
            const wetL = a.read((9 + 2.6 * s) * ms) + b.read((15 - 3.1 * c) * ms);
            const wetR = b.read((10.5 - 2.6 * s) * ms) + a.read((17 + 3.1 * c) * ms);
            const wet = mix * 0.62;
            const dry = 1 - mix * 0.3;
            l[i] = l[i] * dry + wetL * wet;
            r[i] = r[i] * dry + wetR * wet;
        }
        this.wetChorus = mix;
        this.turn = (this.turn + step * (to - from)) % 1;
    }

    private echoed(l: Float32Array, r: Float32Array, from: number, to: number, fx: FxValues) {
        this.echo ??= [new Line(this.rate * 3), new Line(this.rate * 3)];
        const [a, b] = this.echo;
        const goal = Math.min(2.9, fx.ekkotid) * this.rate;
        if (this.echoTime === 0) this.echoTime = goal;
        const again = fx.igjen * 0.88;
        const tone = this.echoTone;
        let wet = this.wetEcho;
        let time = this.echoTime;
        for (let i = from; i < to; i++) {
            wet += (fx.ekko - wet) * 0.004;
            time += (goal - time) * 0.0004;
            const x = a.read(time);
            const y = b.read(time);
            tone[0] += (x - tone[0]) * 0.36;
            tone[1] += (y - tone[1]) * 0.36;
            // Ekkoet hopper fra side til side.
            a.push((l[i] + r[i]) * 0.5 + tone[1] * again);
            b.push(tone[0] * (again + (1 - again) * 0.6));
            l[i] += x * wet * 0.8;
            r[i] += y * wet * 0.8;
        }
        this.wetEcho = wet;
        this.echoTime = time;
    }

    private roomed(l: Float32Array, r: Float32Array, from: number, to: number, fx: FxValues) {
        this.room ??= ROOM.map(() => new Line(ROOM[7] * 2.2 * (this.rate / 44100)));
        this.spread ??= [new Line(1200), new Line(1200)];
        const { room, roomTone: tone, roomKeep: keep, roomWhole: whole, roomPart: part } = this;
        const { out, roomLow: low } = this;
        const [a, b] = this.spread;
        if (fx.storrelse !== this.roomSize) {
            this.roomSize = fx.storrelse;
            const scale = (0.55 + fx.storrelse * 1.35) * (this.rate / 44100);
            const seconds = 0.5 + fx.storrelse ** 2 * 7.5;
            ROOM.forEach((n, i) => {
                keep[i] = 10 ** ((-3 * n * scale) / (seconds * this.rate));
                whole[i] = Math.floor(n * scale);
                part[i] = n * scale - whole[i];
            });
        }
        const damp = 0.62 - fx.storrelse * 0.24;
        // Styrken følger en kurve. Den regnes ut i hver ende, med en rett linje imellom.
        const count = to - from;
        const amount = fx.rom + (this.wetRoom - fx.rom) * 0.996 ** count;
        let wet = this.wetRoom ** 1.3;
        let dry = 1 - this.wetRoom * 0.35;
        const wetStep = (amount ** 1.3 - wet) / count;
        const dryStep = (1 - amount * 0.35 - dry) / count;
        this.wetRoom = amount;
        // Alle de åtte linjene er like lange og skrives samtidig, så de deler plass og maske.
        const { mask } = room[0];
        let at = room[0].at;
        for (let i = from; i < to; i++) {
            // Bassen holdes unna, så rommet ikke blir grumsete.
            low[0] += (l[i] - low[0]) * 0.03;
            low[1] += (r[i] - low[1]) * 0.03;
            const da = a.data[(a.at - 371) & a.mask];
            const db = b.data[(b.at - 523) & b.mask];
            const inL = l[i] - low[0] - da * 0.62;
            const inR = r[i] - low[1] - db * 0.62;
            a.push(inL);
            b.push(inR);
            const xL = (da + inL * 0.62) * 0.42;
            const xR = (db + inR * 0.62) * 0.42;
            let sum = 0;
            for (let n = 0; n < 8; n++) {
                const { data } = room[n];
                const near = at - whole[n];
                const x = data[near & mask];
                const y = x + (data[(near - 1) & mask] - x) * part[n];
                const t = tone[n] + (y * keep[n] - tone[n]) * damp;
                tone[n] = t;
                out[n] = t;
                sum += t;
            }
            sum *= 0.25;
            at = (at + 1) & mask;
            for (let n = 0; n < 8; n += 2) {
                room[n].data[at] = out[n] - sum + xL;
                room[n + 1].data[at] = out[n + 1] - sum + xR;
            }
            wet += wetStep;
            dry += dryStep;
            l[i] = l[i] * dry + (out[0] + out[2] - out[4] + out[6]) * wet;
            r[i] = r[i] * dry + (out[1] + out[3] - out[5] + out[7]) * wet;
        }
        room[0].at = at;
    }
}
