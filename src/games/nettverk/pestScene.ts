// Tegner Svartedauden-kapittelet. Reglene ligger i pest.ts.
import { createArcadeSynth } from '../../components/microgames/arcade/synth';
import { BLEKK, Lerret, type Punkt } from './lerret';
import { Pest, PEST, type PestBy } from './pest';

export interface PestHud {
    dato: string;
    del: number;
    iLive: number;
    ledige: number;
    kjettinger: number;
    melding: string;
    fase: Pest['fase'];
    tapt: number;
    sult: number;
    frie: string[];
}

export class PestScene extends Lerret {
    readonly spill: Pest;
    private readonly paaHud: (h: PestHud) => void;
    readonly lyd = createArcadeSynth();
    private stier: Path2D[] = [];
    private hudTid = 0;
    private banner: { tekst: string; til: number } | null = null;
    private venter = true;
    private forsteSult = false;

    constructor(lerret: HTMLCanvasElement, fro: number, paaHud: (h: PestHud) => void) {
        const spill = new Pest(fro);
        super(lerret, spill.kart, {
            sjo: '#aebfc4',
            sjoKyst: '#9fb2b8',
            land: '#e6dcc6',
            kyst: '#a3967c',
        });
        this.spill = spill;
        this.paaHud = paaHud;
        for (const r of spill.ruter)
            for (let i = 0; i + 1 < r.stopp.length; i++)
                this.stier.push(this.veiSti(spill.kart.vei(r.stopp[i], r.stopp[i + 1]), 0));
    }

    override dispose() {
        super.dispose();
        this.lyd.dispose();
    }

    private byVed(p: Punkt): string | null {
        let best: string | null = null;
        let bd = 44;
        for (const b of this.spill.kart.byer.values()) {
            const d = Math.hypot(b.x - p.x, b.y - p.y);
            if (d < bd) [best, bd] = [b.id, d];
        }
        return best;
    }

    protected override trykk(p: Punkt) {
        this.lyd.unlock();
        const id = this.byVed(p);
        if (!id) return;
        if (this.spill.veksle(id) && this.venter) {
            this.venter = false;
            this.si(
                'Skipene snur ved havna. Men en stengt by får ikke mat, så klikk igjen for å åpne.',
                8
            );
        }
        this.sprett.set(id, 1);
    }

    private si(tekst: string, sek: number) {
        this.banner = { tekst, til: this.ur + sek };
    }

    protected steg(dt: number) {
        // Tida står til eleven har stengt den første havna
        if (!this.venter) this.spill.steg(dt);
    }

    protected etterBilde() {
        const g = this.spill;
        for (const h of g.hendelser) {
            const b = h.by ? g.kart.by(h.by) : null;
            switch (h.type) {
                case 'stengt':
                    this.lyd.noise(0.18, 0.25, 1800);
                    this.lyd.tone(190, 120, 0.16, 'square', 0.08);
                    break;
                case 'apnet':
                    this.lyd.tone(262, 392, 0.14, 'triangle', 0.1);
                    break;
                case 'tomt':
                    this.lyd.tone(180, 120, 0.15, 'square', 0.06);
                    this.si('Du har ingen flere kjettinger. Åpne en annen havn først.', 4);
                    break;
                case 'syk':
                    this.sprett.set(h.by!, 1);
                    this.si(`Pesten er i ${b!.navn}.`, 4);
                    this.lyd.tone(147, 139, 1.1, 'sine', 0.2);
                    this.lyd.tone(220, 208, 0.9, 'sine', 0.08);
                    break;
                case 'over':
                    this.si(`Pesten er over i ${b!.navn}. Havna kan åpnes.`, 4);
                    break;
                case 'galei':
                    this.si(`Et skip med syke om bord er på vei til ${b!.navn}!`, 7);
                    this.lyd.tone(196, 147, 0.6, 'sawtooth', 0.05);
                    break;
                case 'avvist':
                    this.si(`${b!.navn} jaget pestskipet. Nå prøver det en annen havn.`, 6);
                    break;
                case 'galeiBorte':
                    this.si('Pestskipet fant ingen havn.', 5);
                    break;
                case 'kjetting':
                    this.si('Du har fått en kjetting til.', 4);
                    this.lyd.arp(262, [0, 7], 0.1, 0.05);
                    break;
                case 'sult':
                    if (!this.forsteSult)
                        this.si(
                            `${b!.navn} har ikke mer mat! Folk sulter så lenge havna er stengt.`,
                            6
                        );
                    this.forsteSult = true;
                    this.lyd.tone(247, 185, 0.4, 'triangle', 0.09);
                    break;
                case 'ferdig':
                    this.lyd.arp(220, [0, 3, 7, 12], 0.2, 0.06);
                    break;
            }
        }
        g.hendelser.length = 0;
        if (this.ur < this.hudTid) return;
        this.hudTid = this.ur + 0.12;
        const byer = [...g.byer.values()];
        this.paaHud({
            dato: g.dato,
            del: g.tid / PEST.lengde,
            iLive: 1 - g.tapt,
            ledige: g.ledige,
            kjettinger: g.kjettinger,
            melding: this.venter
                ? 'Pesten er i Kaffa. Klikk på byen for å stenge havna.'
                : this.banner && this.banner.til > this.ur
                  ? this.banner.tekst
                  : '',
            fase: g.fase,
            tapt: g.tapt,
            sult: byer.reduce((s, b) => s + b.doede.sult, 0) / byer.length,
            frie: byer.filter((b) => b.tilstand === 'frisk').map((b) => g.kart.by(b.id).navn),
        });
    }

    protected tegn() {
        const c = this.c;
        const g = this.spill;
        c.strokeStyle = '#f7f2e4';
        c.lineWidth = 9;
        for (const p of this.stier) c.stroke(p);
        c.strokeStyle = '#8b9ba0';
        c.lineWidth = 4;
        for (const p of this.stier) c.stroke(p);

        for (const s of g.skip) {
            if (s.kai > 0) continue;
            const p = this.skipPunkt(g.kart.vei(s.fra, s.til), s.d, 0);
            this.tegnSkip(p, s.smitte > 0, 30);
        }
        for (const x of g.galeier) {
            const p = this.skipPunkt(g.kart.vei(x.fra, x.til), x.d, 0);
            this.tegnSkip(p, true, 46);
            this.tekst('Pestskip', p.x, p.y - 27, 17, '#7a1020', 800);
        }
        for (const b of g.byer.values()) this.tegnBy(b);
    }

    private tegnSkip(p: { x: number; y: number; vinkel: number }, syk: boolean, l: number) {
        const c = this.c;
        if (syk) {
            c.beginPath();
            c.arc(p.x, p.y, l * 0.62 + (this.rolig ? 0 : Math.sin(this.ur * 7) * 2), 0, 7);
            c.fillStyle = 'rgba(150,20,45,.25)';
            c.fill();
        }
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.vinkel);
        this.skrog(l, l * 0.5, syk ? '#23131b' : '#b98a4e', '#fffdf6');
        c.restore();
    }

    private tegnBy(b: PestBy) {
        const c = this.c;
        const by = this.spill.kart.by(b.id);
        const sp = this.sprett.get(b.id) ?? 0;
        const over = Math.hypot(by.x - this.peker.x, by.y - this.peker.y) < 44;
        const syk = b.tilstand === 'syk';
        const R = 21;
        c.save();
        c.translate(by.x, by.y);
        const st = 1 + (this.rolig ? 0 : Math.sin(sp * Math.PI) * 0.25) + (over ? 0.08 : 0);
        c.scale(st, st);
        if (syk) {
            c.beginPath();
            c.arc(0, 0, 40 + (this.rolig ? 0 : Math.sin(this.ur * 4) * 4), 0, 7);
            c.fillStyle = 'rgba(150,20,45,.28)';
            c.fill();
        }
        // Maten: en ring som tømmes
        c.beginPath();
        c.arc(0, 0, R + 5, 0, 7);
        c.fillStyle = '#fffdf6';
        c.fill();
        c.beginPath();
        c.arc(0, 0, R + 1.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * b.mat);
        c.strokeStyle = b.mat > 0.3 ? '#4c9a4f' : '#e08a12';
        c.lineWidth = 6;
        c.stroke();
        if (b.mat === 0) {
            c.beginPath();
            c.arc(0, 0, R + 1.5, 0, 7);
            c.strokeStyle = Math.sin(this.ur * 9) > 0 ? '#e02d12' : '#f7c4b8';
            c.stroke();
        }
        // Folket: fylt opp nedenfra. Det svarte er de som er borte.
        const r = R - 4;
        c.beginPath();
        c.arc(0, 0, r, 0, 7);
        c.fillStyle = '#2b2029';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = syk ? '#c2455c' : b.tilstand === 'over' ? '#b9b2a4' : '#f0c566';
        c.fillRect(-r, r - b.folk * r * 2, r * 2, r * 2);
        c.restore();
        if (b.stengt) {
            c.strokeStyle = '#fffdf6';
            c.lineWidth = 15;
            c.beginPath();
            c.moveTo(-32, 0);
            c.lineTo(32, 0);
            c.stroke();
            c.strokeStyle = BLEKK;
            c.lineWidth = 3.4;
            for (let i = -2; i <= 2; i++) {
                c.beginPath();
                c.ellipse(i * 12, 0, 8, i % 2 ? 3 : 5, 0, 0, 7);
                c.stroke();
            }
        }
        c.restore();
        this.tekst(
            by.navn,
            by.x,
            by.y + (by.over ? -43 : 43),
            19,
            syk ? '#8d1530' : BLEKK,
            syk ? 800 : 700
        );
    }
}
