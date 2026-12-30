// Alt som lever og skjer mellom stedene. Spillet har bare én av denne, og kaller den noen få ganger i
// hvert bilde. Selve innholdet ligger i egne filer:
//   regler/kjemper.ts, scene/kjemper.ts   de store som går faste runder, likt for alle
//   regler/regissor.ts, regler/scener.ts  hendelseslederen: når noe skjer, og hva slags øyeblikk
//   hendelser/                            scenene, og rommet de spilles i
//   regler/biter.ts, scene/biter.ts       små funn tett i tett
//   scene/smaadyr.ts                      frosker, ekorn, pinnsvin og ryper
//   regler/veifolk.ts, scene/veifolk.ts   de som jobber langs veien, og bålene deres om natta
//   hendelser/kongeveien.ts               stråkongen, krukkemakeren og leiren på veien til Dalgrotta
//   scene/morket.ts                       øynene og ulinga om natta
//   scene/ildfluer.ts                     svermene som lyser opp veien i mørket
//   villyd.ts                             lydene, laget i nettleseren
//
// Den store som går forbi leiren den første natta: `forsteNatt()` setter den i gang og svarer med turen
// (Forbigang i scene/kjemper.ts). Den kommer også av seg selv når eleven sitter hjemme eller ved et bål.
// Så lenge `natta` finnes og `natta.forbi` er falsk, er den ikke gått ennå.
//
// Sammen med andre: de store går etter klokka i verden, så alle ser dem på samme sted uten at noe sendes.
// Hendelsene deler dere: én av dere velger, og alle får den samme (se hendelser/leder.ts). Bålene dere tenner,
// ser alle. Små funn er bare dine.

import * as T from 'three';
import { SETT, funnRundt, harGjort } from './regler/funn';
import { UTKIKKEN, bakke } from './regler/kart';
import { lyd } from './lyd';
import { Biter } from './scene/biter';
import { felles } from './scene/bygg';
import type { Ildsted } from './scene/ild';
import { Kjemper, type Forbigang } from './scene/kjemper';
import { URKALLEN, UTSIKTEN } from './regler/kjemper';
import { gjor } from './regler/spiller';
import { Ildfluer } from './scene/ildfluer';
import { Morket } from './scene/morket';
import { Rekvisitter } from './scene/rekvisitter';
import { Smaadyr } from './scene/smaadyr';
import { Veifolk } from './scene/veifolk';
import type { Bruk, Spill } from './spill';
import { Kongeveien } from './hendelser/kongeveien';
import { Leder } from './hendelser/leder';
import { glemSverm } from './hendelser/dyrene';
import './villmark.css';

const VEILYS = new T.Color('#fff0a8');

export class Villmark {
    readonly kjemper: Kjemper;
    readonly leder: Leder;
    readonly biter: Biter;
    readonly smaadyr: Smaadyr;
    readonly veifolk: Veifolk;
    readonly ildfluer: Ildfluer;
    readonly kongeveien: Kongeveien;
    private morket: Morket;
    readonly ting: Rekvisitter;
    private s: Spill;
    /** Urkallen, som du ser fra Utkikken når du våkner der første gang. */
    private utsikt: Forbigang | null = null;
    /** Den store som går forbi den første natta, mens den er på vei. */
    natta: Forbigang | null = null;
    /** Den første dagen velger veien, så han går der skogen er åpen og du ser ham hele tida. */
    velgVei: (() => [number, number][] | null) | null = null;
    private sitter = 0;
    /** Lyset som flyr foran deg mot noe du ikke har funnet. */
    private veilys: { x: number; y: number; z: number; mx: number; mz: number; t: number } | null =
        null;
    constructor(s: Spill) {
        this.s = s;
        this.ting = new Rekvisitter(s.ute);
        this.kjemper = new Kjemper(s);
        this.leder = new Leder(s, this.ting, this.kjemper);
        this.biter = new Biter(s, this.ting);
        this.smaadyr = new Smaadyr(s);
        this.veifolk = new Veifolk(s);
        this.ildfluer = new Ildfluer(s);
        this.kongeveien = new Kongeveien(s);
        this.morket = new Morket(s);
        this.leder.ildfluer = () => this.ildfluer.folger;
        this.leder.faste = () => [
            ...this.veifolk.baal,
            ...this.biter.baal,
            ...this.kongeveien.baal,
        ];
        this.biter.visVei = this.leder.visVei = (x, y, z) => this.visVei(x, y, z);
        this.kjemper.letter = (x, y, z, n) => s.funn.dyr.letterFra(x, y, z, n);
    }
    private visVei(x: number, y: number, z: number) {
        const { s } = this,
            f = funnRundt(x, z, 420)
                .filter((q) => q.slag !== 'himmeloy' && !harGjort(s.sp, q, SETT))
                .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
        if (!f) return null;
        this.veilys = { x, y, z, mx: f.x, mz: f.z, t: 0 };
        lyd('fro', 0.5);
        return f.navn;
    }
    /** En annen har tent et bål. Er det på en bålplass, er det den som brenner. */
    tent(x: number, z: number, s: number, sek: number) {
        if (!this.biter.tent(x, z, sek)) this.leder.tent(x, z, s, sek);
    }
    /** Noe stort går forbi leiren. Gir turen, eller null hvis det ikke går an å komme fram her. */
    forsteNatt(): Forbigang | null {
        const { s } = this;
        if (this.natta || s.hule) return this.natta;
        const vei = this.velgVei?.();
        this.natta = vei
            ? this.kjemper.gaaRute('rise', vei, { snill: true })
            : this.kjemper.gaaForbi('rise', s.jeg.x, s.jeg.z, 33, { snill: true });
        if (!this.natta) return null;
        gjor(s.sp, 'storforbi');
        // De som sitter der sammen med deg, ser den samme, på den samme veien.
        if (s.nett?.naer) s.nett.si(['stor', this.natta.punkter.flat().map(Math.round)], true);
        return this.natta;
    }
    /** Noe stort går forbi leiren til en som er i nærheten. */
    storNatt(vei: number[]) {
        const { s } = this,
            g = s.sp.gjort,
            j = s.jeg;
        if (this.natta || s.hule || felles.natt.value < 0.35) return;
        const p: [number, number][] = [];
        for (let i = 0; i + 1 < vei.length; i += 2) p.push([vei[i], vei[i + 1]]);
        this.natta = this.kjemper.gaaRute('rise', p, { snill: true });
        // Sitter du ved bålet, var dette den første natta di også.
        if (
            this.natta &&
            g.baal &&
            !g.storforbi &&
            s.fiender.lys.some((b) => Math.hypot(b.x - j.x, b.z - j.z) < 12)
        )
            gjor(s.sp, 'storforbi');
    }
    private deStore(dt: number) {
        const { s } = this,
            g = s.sp.gjort,
            j = s.jeg;
        if (this.utsikt && this.utsikt.q.egen !== this.utsikt) this.utsikt = null;
        if (this.natta && this.natta.q.egen !== this.natta) this.natta = null;
        if (s.hule) return;
        if (
            !g['mott:falk'] &&
            !g.vinge &&
            !this.utsikt &&
            Math.hypot(j.x - UTKIKKEN.x, j.z - UTKIKKEN.z) < 60
        )
            this.utsikt = this.kjemper.gaaRute('troll', UTSIKTEN, { straks: true, ...URKALLEN });
        // Så lenge boka er åpen, venter han på deg og vugger litt fram og tilbake.
        if (this.utsikt && s.tavle.s.flyr === 'bok')
            this.utsikt.start = s.naa - 2.8 - Math.sin(s.naa * 0.7) * 0.35;
        if (g.storforbi || !g.skjote || felles.natt.value < 0.6) return;
        // Du må ha satt deg til ro, hjemme eller ved et bål.
        const ro =
            s.farten < 1 &&
            s.fiender.fare < 0.1 &&
            (s.bygging.hjemme || s.fiender.lys.some((b) => Math.hypot(b.x - j.x, b.z - j.z) < 9));
        this.sitter = ro ? this.sitter + dt : 0;
        if (this.sitter < 2.5) return;
        this.sitter = 0;
        // Er det ikke vei fram for noe så stort her, får du sove i fred.
        if (!this.forsteNatt()) gjor(s.sp, 'storforbi');
    }
    steg(dt: number) {
        this.deStore(dt);
        this.kjemper.steg(dt);
        this.leder.steg(dt);
        if (!this.s.hule) {
            this.biter.steg(dt);
            this.smaadyr.steg(dt);
            this.veifolk.steg(dt);
            this.kongeveien.steg(dt);
            this.ildfluer.steg(dt);
            this.morket.steg(
                dt,
                this.leder.morke,
                this.leder.naa?.k.id === 'folgeren' || !this.s.sp.gjort.skjote
            );
        }
        const v = this.veilys,
            j = this.s.jeg;
        if (!v) return;
        // Det venter på deg når du blir igjen, og slukner når dere er framme.
        v.t += dt;
        const d = Math.hypot(v.mx - v.x, v.mz - v.z),
            a = Math.hypot(v.x - j.x, v.z - j.z),
            f = a > 22 ? 0 : a > 14 ? 3 : 8;
        if (v.t > 1) {
            v.x += ((v.mx - v.x) / (d || 1)) * f * dt;
            v.z += ((v.mz - v.z) / (d || 1)) * f * dt;
        }
        v.y += (bakke(v.x, v.z) + 2.6 + Math.sin(v.t * 2) * 0.4 - v.y) * Math.min(1, dt * 3);
        if (d < 12 || v.t > 150 || a > 90 || this.s.hule) this.veilys = null;
    }
    bruk(): Bruk {
        return this.s.hule ? null : this.biter.bruk();
    }
    /** Folk du møter, går foran alt det andre du kan gjøre der du står. */
    folkebruk(): Bruk {
        return this.s.hule
            ? null
            : (this.leder.bruk() ?? this.kongeveien.bruk() ?? this.veifolk.bruk());
    }
    /** Bålene som scenene har tent, til lampene i spillet. */
    get baal(): Ildsted[] {
        return this.leder.baal;
    }
    tegn() {
        this.kjemper.tegn();
        this.smaadyr.tegn();
        this.ting.tom();
        this.leder.tegn();
        this.kjemper.spor((x, y, z, r, k) => this.ting.legg('trollspor', x, y, z, r, k));
        this.ting.ferdig();
    }
    dispose() {
        this.kjemper.dispose();
        this.leder.dispose();
        this.smaadyr.dispose();
        this.ting.dispose();
        glemSverm();
    }
    /** Lagt oppå scenene mens lederen tegner, så alt lyser i ett kall. */
    ekstra() {
        this.biter.tegn(this.leder.glo);
        this.s.dagen.mynter.tegn();
        this.veifolk.tegn(this.ting, this.leder.glo);
        if (!this.s.hule) this.kongeveien.tegn(this.ting, this.leder.glo);
        this.morket.tegn(this.leder.glo);
        if (!this.s.hule) this.ildfluer.tegn(this.leder.glo);
        const v = this.veilys,
            t = felles.tid.value;
        if (!v) return;
        const { glo } = this.leder;
        glo.legg(v.x, v.y, v.z, 2.6, VEILYS, 0.6, { glo: 1 });
        glo.legg(v.x, v.y, v.z, 0.6, VEILYS, 1, { glo: 1 });
        for (let i = 0; i < 9; i++) {
            const u = (t * 0.7 + i / 9) % 1;
            glo.legg(
                v.x + Math.sin(i * 2.4) * 0.4 * u,
                v.y - u * 2.2,
                v.z + Math.cos(i * 2.4) * 0.4 * u,
                0.26 * (1 - u),
                VEILYS,
                0.8,
                { glo: 1 }
            );
        }
    }
}
