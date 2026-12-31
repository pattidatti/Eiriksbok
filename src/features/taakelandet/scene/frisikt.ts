// Du skal alltid se deg selv. Kameraet vet om vegger og bakke, men ikke om alt som er tegnet: søyler, trinn,
// kister og hauger. Derfor spør vi skjermkortet om hodet ditt slapp gjennom. Gjorde det ikke det på en stund,
// går kameraet tett på deg, og så gradvis høyere til du synes.
//   Oye     spør skjermkortet, uten å vente på svaret
//   Frisikt bestemmer hvor nær og hvor bratt kameraet skal være

import * as T from 'three';

/** Så lenge kan hodet være borte før kameraet gjør noe. En stolpe du løper forbi, teller ikke. */
const TAAL = 0.25;
type Trinn = {
    naer: number;
    /** Så bratt ser kameraet minst ned. */
    vipp: number;
    /** Tett på løfter kameraet seg over hodet ditt. */
    loft?: boolean;
    /** Let etter den første frie vinkelen oppover. */
    sok?: boolean;
    /** Bry deg ikke om vegger. Mellom to søyler er det ikke plass etter reglene, men du kan synes likevel. */
    fritt?: boolean;
};
const VANLIG: Trinn = { naer: 1e3, vipp: -9, loft: true },
    TETT: Trinn = { naer: 1.7, vipp: -9, loft: true },
    OPP: Trinn = { naer: 2.6, vipp: 0.7, sok: true, fritt: true },
    OVER: Trinn = { naer: 4.2, vipp: 1.5, fritt: true },
    INNTIL: Trinn = { naer: 1.6, vipp: -9, fritt: true },
    SKRAA: Trinn = { naer: 2.4, vipp: 1.1, fritt: true },
    // Mange steiner får et hull når du står bak dem. Da ser kameraet deg best fra vanlig avstand.
    HULL: Trinn = { naer: 6.5, vipp: -9, fritt: true },
    // Siste utvei. Her blir det en stund, så kameraet ikke hopper rundt og rundt.
    NAKKE: Trinn = { naer: 0.85, vipp: 0.3, fritt: true };
/** Det kameraet prøver, etter tur. Er det ikke plass bak deg i det hele tatt, hjelper det ikke å gå nærmere. */
const REKKE = [TETT, OPP, OVER, INNTIL, SKRAA, NAKKE],
    TRANG = [HULL, INNTIL, OPP, OVER, SKRAA, NAKKE];
const UTFART = 3.4;
/** Kortere enn dette er det ikke plass til kameraet bak deg. */
const TRANGT = 2.2;

export class Frisikt {
    private trinn = VANLIG;
    private rekke = REKKE;
    /** Så langt unna får kameraet være nå. */
    private grense = 1e3;
    private borte = 0;
    private ventet = 0;
    /** Når du ble synlig igjen, regnet fra da kameraet flyttet seg. */
    private sett = 0;
    /** Hvor lenge siden kameraet slapp, og hvor det sto da. */
    private fri = 9;
    private god = TETT;
    /** Svarene siden kameraet flyttet seg, og om det kom et akkurat nå. */
    private svar = 0;
    private nytt = false;
    /** Hvor lenge du må synes før kameraet prøver seg utover. Lengre for hver gang det var for tidlig. */
    private vent = 0.5;
    /** Kameraet har prøvd å slippe herfra. Da blir det der det er til du flytter deg. */
    private laast = false;
    private her = { x: 0, z: 0, vend: 0 };
    get naer() {
        return this.grense;
    }
    get valg() {
        return this.trinn;
    }
    /** Holder regelen kameraet et annet sted enn det ellers ville stått? */
    get paa() {
        return this.trinn !== VANLIG || this.grense < 1e3;
    }
    nullstill() {
        this.trinn = VANLIG;
        this.borte = this.ventet = this.sett = this.svar = 0;
        this.grense = 1e3;
        this.fri = 9;
        this.laast = false;
    }
    /** `ser` er det siste svaret fra skjermkortet, eller null når det ikke er noe nytt. */
    steg(
        dt: number,
        ser: boolean | null,
        p: { x: number; z: number },
        vend: number,
        /** Hvor langt unna kameraet er nå, og hvor langt unna det ellers ville vært. */
        naa: number,
        vil: number
    ) {
        this.ventet += dt;
        this.fri += dt;
        this.nytt = ser !== null;
        if (this.nytt) this.svar++;
        this.borte = ser ? 0 : ser === false || this.borte ? this.borte + dt : 0;
        if (this.trinn !== VANLIG) this.hold(ser, p, vend, naa, vil);
        else if (this.borte) {
            // Ble du borte rett etter at kameraet slapp, var det for tidlig. Da går det tilbake dit det
            // var, og blir der til du flytter deg.
            if (this.fri < 1.5) {
                if (ser !== false) return;
                this.prov(this.god, p, vend);
                if (this.god === TETT) this.grense = Math.max(this.grense, naa - 0.9);
                this.laast = true;
                this.vent = Math.min(2.4, this.vent * 1.7);
            } else if (this.borte > TAAL) {
                this.rekke = vil < 1 ? TRANG : REKKE;
                this.prov(this.rekke[0], p, vend);
            }
        } else if (this.grense < 1e3) {
            this.grense += dt * UTFART;
            this.fri = 0;
            if (this.grense > vil) this.grense = 1e3;
        } else if (this.fri > 4) this.vent = 0.5;
    }
    /** Kameraet står et annet sted enn det ellers ville. Virker det, og når kan det slippe? */
    private hold(
        ser: boolean | null,
        p: { x: number; z: number },
        vend: number,
        naa: number,
        vil: number
    ) {
        if (this.borte) {
            this.sett = 0;
            if (ser !== false || this.ventet < (this.trinn === NAKKE ? 2 : 0.09) || this.svar < 1)
                return;
            if (this.trinn === TETT && this.grense > TETT.naer) return this.prov(TETT, p, vend);
            const nr = this.rekke.indexOf(this.trinn);
            return this.prov(this.rekke[(nr + 1) % this.rekke.length], p, vend);
        }
        if (!this.sett) this.sett = this.ventet;
        const h = this.her;
        if (Math.hypot(p.x - h.x, p.z - h.z) > 1.3 || Math.abs(Math.sin((vend - h.vend) / 2)) > 0.2)
            this.laast = false;
        // Er det trangere der kameraet ellers ville stått, blir det her.
        if (this.laast || this.ventet - this.sett < this.vent) return;
        if (vil < Math.max(TRANGT, naa * 0.85)) return;
        // Nå glir det rolig ut til det stopper av seg selv.
        this.god = this.trinn;
        this.trinn = VANLIG;
        this.fri = 0;
        this.grense = naa;
    }
    private prov(trinn: Trinn, p: { x: number; z: number }, vend: number) {
        this.trinn = trinn;
        this.grense = trinn.naer;
        this.ventet = this.sett = 0;
        // Er et spørsmål alt på vei, gjelder svaret der kameraet sto før.
        this.svar = this.nytt ? 0 : -1;
        this.her = { x: p.x, z: p.z, vend };
    }
}

const NDC = new T.Vector3();
/**
 * Er punktet utenfor kanten av bildet? Ser du opp mot himmelen, er hodet ditt under bildet. Da er det ingenting
 * som står i veien, og kameraet skal ikke flytte seg.
 */
export const utenfor = (p: T.Vector3, kam: T.Camera) => {
    NDC.copy(p).applyMatrix4(kam.matrixWorldInverse);
    if (NDC.z >= 0) return true;
    NDC.applyMatrix4(kam.projectionMatrix);
    return Math.max(Math.abs(NDC.x), Math.abs(NDC.y)) > 0.97;
};

/**
 * En usynlig prikk i hodet ditt. Den tegnes etter verden og før figurene, så verken hatten din eller en venn
 * teller som noe i veien. Skjermkortet svarer et par bilder etterpå, og vi venter aldri på det.
 */
export class Oye {
    private readonly m: T.Points;
    private q: WebGLQuery | null = null;
    private spurt = false;
    private spor = true;
    private ute = false;
    private g: WebGL2RenderingContext;
    private kam: T.Camera;
    constructor(til: T.Object3D, g: WebGL2RenderingContext, kam: T.Camera) {
        this.g = g;
        this.kam = kam;
        const form = new T.BufferGeometry().setAttribute(
            'position',
            new T.Float32BufferAttribute([0, 0, 0], 3)
        );
        this.m = new T.Points(
            form,
            new T.ShaderMaterial({
                colorWrite: false,
                depthWrite: false,
                vertexShader: `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = 5.; }`,
                fragmentShader: `void main(){ gl_FragColor = vec4(1.); }`,
            })
        );
        this.m.frustumCulled = false;
        this.m.renderOrder = OYE;
        let teller = false;
        this.m.onBeforeRender = (_, __, c) => {
            if (this.spurt || c !== kam || !(this.q ??= g.createQuery())) return;
            g.beginQuery(g.ANY_SAMPLES_PASSED, this.q);
            teller = true;
        };
        this.m.onAfterRender = () => {
            if (!teller) return;
            g.endQuery(g.ANY_SAMPLES_PASSED);
            teller = false;
            this.spurt = true;
        };
        til.add(this.m);
    }
    /** Flytter prikken litt mot kameraet, så håret ikke er i veien for seg selv på noen måte. */
    legg(x: number, y: number, z: number, c: { x: number; y: number; z: number }) {
        const dx = c.x - x,
            dy = c.y - y,
            dz = c.z - z,
            n = Math.min(0.3, Math.hypot(dx, dy, dz) * 0.4) / (Math.hypot(dx, dy, dz) || 1);
        this.m.position.set(x + dx * n, y + dy * n, z + dz * n);
        this.ute = utenfor(this.m.position, this.kam);
        this.m.visible = this.spor && !this.ute;
    }
    /** Svaret på det siste spørsmålet, eller null hvis det ikke har kommet. Utenfor bildet er ingenting i veien. */
    svar(): boolean | null {
        const { g, q } = this,
            klart = q && this.spurt && g.getQueryParameter(q, g.QUERY_RESULT_AVAILABLE);
        if (klart) this.spurt = false;
        if (this.ute) return true;
        return klart ? !!g.getQueryParameter(q, g.QUERY_RESULT) : null;
    }
    /** Når kameraet er et annet sted enn bak deg, spør vi ikke. */
    settPaa(ja: boolean) {
        this.spor = ja;
    }
    dispose() {
        this.m.removeFromParent();
        this.m.geometry.dispose();
        (this.m.material as T.Material).dispose();
        if (this.q) this.g.deleteQuery(this.q);
    }
}
/** Rekkefølgen: alt som står på bakken, så bakken og fjellet på 2, så øyet, så figurene. */
export const OYE = 2.2,
    ETTER_OYET = 2.3;
