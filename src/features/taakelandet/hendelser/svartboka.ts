// Historien om Svartboka, slik du ser den: Haldis og hytta hennes, sidene du tar tilbake, den første runa, og
// steinringen du bare kommer ut av med Hjemgang. Reglene og alt de sier, står i regler/trollfolk.ts, modellene i
// scene/bokdeler.ts, og formlene i formler.ts.

import type * as T from 'three';
import { lyd } from '../lyd';
import type { P } from '../regler/fortelling';
import { bakke } from '../regler/kart';
import { KLATREVEIER, fot, framsida, ute } from '../regler/klatreveier';
import { breddeAv, type Kryp } from '../regler/kryp';
import { BOKBAAL, BOKGRAV, BOKHAAND, BOKRING, BOKSKRIVER } from '../regler/scener';
import { niva } from '../regler/spiller';
import { klem } from '../regler/tall';
import { xpTil } from '../regler/ting';
import {
    BOKNIVA,
    BRENNBAALET,
    GRAVHAUGEN,
    HYTTA,
    KAMPLONN,
    RINGBREDDE,
    RUNESTEINEN,
    S,
    SIER,
    SKRIVEREN,
    SLUTTNIVA,
    STEINHAANDA,
    STEINRINGEN,
    SVARTBOKA,
    type Bokoppdrag,
} from '../regler/trollfolk';
import { nyFormel } from '../regler/trolldom';
import { BOKMODELLER } from '../scene/bokdeler';
import { nyFigur } from '../scene/figur';
import { baalmodell } from '../scene/leirmodeller';
import { navngi } from '../scene/navnelapper';
import { runesteinform } from '../scene/trolldeler';
import type { Spill } from '../spill';
import { villyd } from '../villyd';
import { Fortelling, L, type Baal, type Handling, type Skritt } from './fortelling';

const ved2 = (p: P, x: number, z: number): P => ({ x: p.x + x, z: p.z + z }),
    /** Hytta står bak henne, med døra mot Elva. */
    HUSET = ved2(HYTTA, -2, -5),
    HALDIS = ved2(HYTTA, 1.6, 2.6),
    BORDET = ved2(HYTTA, 3.6, 2),
    GRYTA = ved2(HYTTA, -3.4, 2.6),
    /** Der du lander når Hjemgang tar deg ut av ringen, og der Skriveren kommer etter. */
    LANDER = ved2(RUNESTEINEN, -1.5, 3.2),
    KOMMER = ved2(RUNESTEINEN, 0, 13),
    /** Sidene øverst på steinhånda. */
    HAANDA = KLATREVEIER.find((k) => k.id === 'kv4')!,
    TOPPEN = (() => {
        const q = HAANDA.rute[HAANDA.rute.length - 1];
        return ute(HAANDA, framsida(HAANDA), q.u - 0.5, q.v - 0.6);
    })(),
    STEINER = 10,
    PAPIR = ['#f2e6c4', '#e6d5a6', '#fbf3da'],
    BLAA = ['#8fe0ff', '#ffffff', '#b8f0ff'];
const rundt = (i: number, r = RINGBREDDE): P & { a: number } => {
    const a = (i / STEINER) * Math.PI * 2;
    return { x: STEINRINGEN.x + Math.sin(a) * r, z: STEINRINGEN.z + Math.cos(a) * r, a };
};

export class Svartboka extends Fortelling<Bokoppdrag> {
    protected readonly orden = ['boka'] as const;
    private m: Record<string, T.Mesh> = {};
    constructor(s: Spill) {
        super(s, SVARTBOKA);
        this.personer = {
            haldis: {
                f: navngi(
                    nyFigur({
                        kjole: '#5a4a86',
                        bukse: '#3c3452',
                        hud: '#e6b896',
                        haar: '#eceaf2',
                        hode: 'hale',
                        ansikt: 0,
                    }),
                    { id: 'svart:haldis', navn: 'Haldis', rolle: 'Trollkjerring', langt: 60 }
                ),
                sted: () => HALDIS,
                mot: () => this.midt,
            },
        };
    }
    private get t() {
        return this.trinn('boka');
    }
    private get kan() {
        return niva(this.s.sp, 'slaas') >= BOKNIVA;
    }
    steg(dt: number) {
        // Boka i hånda vet bare hva du har gjort. Dette lar den vise oppdraget når du er sterk nok.
        if (!this.s.sp.gjort['svart:klar'] && this.kan) this.s.sp.gjort['svart:klar'] = 1;
        super.steg(dt);
    }
    get vaaknested() {
        if (!this.t || this.t >= S.ferdig || this.s.hule || !this.naer(this.midt, 300)) return null;
        // Bare der historien skjer. Faller du ved brygga, er det brygga som gjelder.
        const steder = [HYTTA, BRENNBAALET, GRAVHAUGEN, STEINHAANDA, STEINRINGEN];
        if (!steder.some((p) => this.naer(p, 70))) return null;
        return { ...ved2(HYTTA, 4, 6), r: Math.PI, y: undefined, hvor: 'hos Haldis' };
    }
    begynnelsen(): P {
        return HYTTA;
    }

    /* ---------- mål ---------- */
    protected begynn(): Skritt | null {
        return !this.t && this.kan
            ? {
                  id: 'rop',
                  tekst: 'Noen roper nord for Elva!',
                  om: 'Følg den blå røyken',
                  ikon: 'tegn:folk',
                  p: HYTTA,
              }
            : null;
    }
    protected skritt(): Skritt | null {
        const { t } = this,
            q = SVARTBOKA.oppdrag.boka.skritt[t],
            m = (p: P & { y?: number }, ikon = 'tegn:folk', tekst = q.skal, om = ''): Skritt => ({
                id: `${t}${tekst === q.skal ? '' : tekst.length}`,
                tekst,
                om,
                ikon,
                p,
            });
        switch (t) {
            case S.haldis:
                return this.klar.baal
                    ? m(BRENNBAALET, 'tegn:svartbok', 'Ta sidene ut av bålet')
                    : m(BRENNBAALET, 'tegn:fare');
            case S.baal:
                return this.klar.grav ? m(GRAVHAUGEN, 'tegn:svartbok') : m(GRAVHAUGEN, 'tegn:fare');
            case S.grav:
                return this.klar.haand
                    ? m({ ...TOPPEN, y: this.toppen + 1.5 }, 'tegn:svartbok')
                    : m(STEINHAANDA, 'tegn:fare', 'Gå til steinhånda');
            case S.bok: {
                const q2 = this.lages('leirrune', `${t}lag`, q.skal, 'Trykk på steinen hos Haldis');
                // Har du alt du trenger, er det steinen til Haldis som gjelder, ikke arbeidsbenken.
                return q2.id === `${t}lag` ? { ...q2, p: RUNESTEINEN } : q2;
            }
            case S.rune:
                if (this.lukket)
                    return m(STEINRINGEN, 'formel:hjemgang', 'Kom deg ut med Hjemgang');
                return this.har('leirrune')
                    ? m(STEINRINGEN, 'tegn:fare')
                    : {
                          ...this.lages('leirrune', `${t}lag`, 'Riss ei ny leirrune', q.skal),
                          ...(this.naer(RUNESTEINEN, 60) ? { p: RUNESTEINEN } : {}),
                      };
            case S.ute:
                return m(KOMMER, 'tegn:fare');
            default:
                return m(HALDIS);
        }
    }
    protected baal(): Baal[] {
        return [
            ...(this.t < S.baal ? [{ ...BRENNBAALET, h: 0.35, s: 1.7 }] : []),
            // Røyken fra gryta er blå, så du finner fram første gang.
            ...(!this.t && this.kan
                ? [{ ...GRYTA, h: 0.2, s: 0.7, farge: ['#9fd0ff', '#6f9fe0'] as [string, string] }]
                : []),
        ];
    }

    /* ---------- kampene om sidene ---------- */
    private klar = { baal: false, grav: false, haand: false };
    private set = new Set<string>();
    private ropt = 0;
    private lonn(trinn: number) {
        this.s.gaKamp(KAMPLONN[trinn] ?? 0);
    }
    /** Det du tenker første gang du ser noe. */
    private ser(id: string, p: P, r: number, tekst: string) {
        if (this.set.has(id) || !this.naer(p, r)) return;
        this.set.add(id);
        this.tenk(tekst, 3.8);
    }
    private sidene(dt: number) {
        const { t } = this;
        if (!t && this.kan && this.naer(HYTTA, 110) && (this.ropt -= dt) < 0) {
            this.ropt = 8;
            const { f } = this.personer.haldis;
            this.rop(this.neste(SIER.lokk), f, 2.7);
            f.gjor = 'vinke';
            villyd(this.s, 'rop', f.x, f.z, 0.8, 120);
        }
        if (t === S.haldis && !this.klar.baal) {
            this.ser('baal', BRENNBAALET, 42, SIER.baalSer);
            if (this.naer(BRENNBAALET, 32))
                this.slaass(BOKBAAL, BRENNBAALET, () => {
                    this.klar.baal = true;
                    this.tenk(SIER.baalVant);
                });
        }
        if (t === S.baal && !this.klar.grav) {
            this.ser('grav', GRAVHAUGEN, 34, SIER.gravSer);
            // De våkner først når du er helt framme.
            if (
                this.naer(GRAVHAUGEN, 13) &&
                !this.kamp &&
                this.slaass(BOKGRAV, GRAVHAUGEN, () => {
                    this.klar.grav = true;
                    this.tenk(SIER.gravVant);
                })
            ) {
                this.rop(this.neste(SIER.gravRop), GRAVHAUGEN, 3.2, 3);
                lyd('stein', 0.9);
                this.s.kamera.stot(0.2);
            }
        }
        if (t === S.grav && !this.klar.haand) {
            this.ser('haand', STEINHAANDA, 44, SIER.haandSer);
            if (this.naer(STEINHAANDA, 20))
                this.slaass(BOKHAAND, ved2(STEINHAANDA, 9, 9), () => {
                    this.klar.haand = true;
                    this.tenk(SIER.haandVant);
                });
        }
        if (t === S.bok && this.har('leirrune') && !this.s.lager.naa) {
            this.til('boka', S.rune);
            this.siAlt(SIER.rune);
        }
    }
    private ta(p: P, trinn: number, tekst: string, y?: number) {
        this.til('boka', trinn);
        this.lonn(trinn);
        const h = (y ?? this.s.gulv(p.x, p.z)) + 1;
        this.s.effekter.sprut(p.x, h, p.z, 26, [...PAPIR, '#8fe0ff'], {
            fart: 3,
            opp: 6,
            s: 0.2,
            liv: 1.4,
            g: 5,
        });
        lyd('rull', 0.8);
        this.tenk(tekst, 4.4);
    }

    /* ---------- boka og runa ---------- */
    private faarBoka() {
        const { s } = this;
        this.til('boka', S.bok);
        this.siAlt(SIER.bok);
        s.sp.gjort.svartbok = 1;
        nyFormel(s.sp, 'gnist');
        nyFormel(s.sp, 'hjemgang');
        this.glitter(BORDET, 34, BLAA);
        s.tavle.nyttSted('Svartboka', 'Nå kan du trolldom');
        s.tavle.endret();
        s.lagre?.();
    }

    /* ---------- steinringen ---------- */
    private ringVunnet = false;
    private lukket = false;
    private lukker = 0;
    private mumler = 0;
    private ringen(dt: number) {
        const { s, t } = this;
        if (t !== S.rune) {
            this.lukket = false;
            return;
        }
        if (!this.ringVunnet) {
            this.ser('ring', STEINRINGEN, 36, SIER.ringSer);
            if (this.naer(STEINRINGEN, RINGBREDDE - 2))
                this.slaass(BOKRING, STEINRINGEN, () => (this.ringVunnet = true));
        }
        if (!this.lukket) return;
        // Du er stengt inne. Steinene holder deg, samme hvor høyt du hopper.
        const j = s.jeg,
            d = L(j, STEINRINGEN),
            maks = RINGBREDDE - 1.3;
        if (d > maks && d < RINGBREDDE + 14) {
            j.x = STEINRINGEN.x + ((j.x - STEINRINGEN.x) / d) * maks;
            j.z = STEINRINGEN.z + ((j.z - STEINRINGEN.z) / d) * maks;
        } else if (d > RINGBREDDE + 14) this.aapne();
        if ((this.mumler -= dt) < 0) {
            this.mumler = 5.5;
            const q = rundt(Math.floor(Math.random() * STEINER));
            this.rop(this.neste(SIER.lukketEr), q, 3.6, 3);
            villyd(s, 'stonn', q.x, q.z, 1, 60);
        }
    }
    private lukk() {
        const { s } = this,
            { formler } = s;
        this.lukket = true;
        this.lukker = 0;
        this.mumler = 1.6;
        lyd('stein', 1);
        lyd('dunk', 1);
        s.kamera.stot(0.5);
        this.tenk(SIER.lukket, 3);
        formler.puls = 'hjemgang';
        // Ingen skal bli sittende fast fordi runa er brukt opp.
        formler.gratis = this.har('leirrune') ? null : 'hjemgang';
        nyFormel(s.sp, 'hjemgang');
        formler.egenHjem = () => {
            this.aapne();
            s.flyttTil(LANDER.x, LANDER.z, 0);
            s.kropp.landet();
            this.til('boka', S.ute);
            this.lonn(S.ute);
            this.kommerOm = 3.2;
            return true;
        };
        s.tavle.endret();
    }
    private aapne() {
        const { formler } = this.s;
        this.lukket = false;
        this.ringVunnet = false;
        formler.puls = formler.gratis = formler.egenHjem = null;
    }

    /* ---------- Skriveren ---------- */
    private kommerOm = 0;
    private mal: Kryp | null = null;
    private brol = 0;
    private skriveren(dt: number) {
        const { s, t } = this;
        if (t !== S.ute) return;
        this.kommerOm = Math.max(0, this.kommerOm - dt);
        const p = KOMMER;
        // Lyset samler seg der han er på vei.
        if (this.kommerOm > 0) {
            if (Math.random() < dt * 40)
                s.effekter.sprut(p.x, s.gulv(p.x, p.z) + 1.6, p.z, 3, [...BLAA, '#3a2f4a'], {
                    fart: 2.4,
                    opp: 3,
                    s: 0.22,
                    liv: 0.9,
                    glo: true,
                });
            return;
        }
        const slutt = () => {
            this.mal = null;
            s.tavle.sett({ sjef: null });
            s.formler.puls = null;
        };
        if (
            !this.kamp &&
            this.naer(p, 24) &&
            this.slaass(
                BOKSKRIVER,
                p,
                () => {
                    slutt();
                    this.til('boka', S.slaatt);
                    this.tenk(SIER.skriverVant, 4);
                    this.glitter(p, 40, [...PAPIR, ...BLAA]);
                },
                slutt
            )
        ) {
            s.tavle.nyttSted(SKRIVEREN.navn, 'Han skrev Svartboka for 300 år siden');
            this.brol = 3;
            villyd(s, 'brol', p.x, p.z, 1, 110);
            s.kamera.stot(0.35);
            s.formler.puls = 'gnist';
            this.si('haldis', SIER.fulgte, 'peke');
        }
        if (!this.kamp) return;
        const k = this.fiender.find((q) => (q.stor ?? 1) >= SKRIVEREN.stor - 0.02);
        if (!k) return;
        if (k !== this.mal) this.mal = k;
        // Har du prøvd Gnist på ham, trenger ikke ruta banke mer.
        if (s.tavle.s.venter.gnist) s.formler.puls = null;
        s.tavle.sett({ sjef: { navn: SKRIVEREN.navn, liv: Math.ceil(k.liv), maks: k.maks } });
        if ((this.brol -= dt) < 0) {
            this.brol = 8;
            this.rop(this.neste(SIER.skriver), k, 5, 2.6);
        }
        // Sidene flyr rundt ham.
        if (Math.random() < dt * 16) {
            const a = s.naa * 2.4 + Math.random(),
                r = breddeAv(k) + 0.8;
            s.effekter.sprut(
                k.x + Math.sin(a) * r,
                s.gulv(k.x, k.z) + 1 + Math.random() * 2.6,
                k.z + Math.cos(a) * r,
                1,
                PAPIR,
                { fart: 0.5, opp: 0.8, s: 0.26, liv: 0.9, g: 0.5 }
            );
        }
    }

    /* ---------- det du kan gjøre ---------- */
    private readonly toppen = fot(HAANDA) + HAANDA.h;
    protected merkene() {
        const { t } = this;
        this.merk(
            'haldis',
            !t && this.kan ? 'ny' : t === S.haand || t === S.slaatt ? 'klar' : null
        );
    }
    protected handlinger(): Handling[] {
        const { s, t } = this,
            l: Handling[] = [],
            gjor = (p: P, r: number, tekst: string, g: () => void) =>
                l.push({ p, r, tekst, gjor: g });
        if (this.kamp || this.lukket) return l;
        if (this.kan || t)
            l.push(
                ...this.prat(
                    'haldis',
                    t === S.haand
                        ? 'Gi Haldis sidene'
                        : t === S.slaatt
                          ? 'Gi Haldis den siste sida'
                          : 'Snakk med Haldis',
                    () => {
                        this.ties();
                        if (!t) {
                            this.til('boka', S.haldis);
                            this.siAlt(SIER.haldis);
                        } else if (t === S.haand) this.faarBoka();
                        else if (t === S.slaatt) this.slutten();
                        else
                            this.si(
                                'haldis',
                                this.neste(
                                    t < S.haand
                                        ? SIER.haldisVent
                                        : t === S.bok
                                          ? SIER.bokVent
                                          : t === S.rune
                                            ? SIER.runeVent
                                            : t === S.ute
                                              ? [SIER.fulgte]
                                              : SIER.etter
                                )
                            );
                    }
                )
            );
        if (t === S.haldis && this.klar.baal)
            gjor(BRENNBAALET, 3.6, 'Redd sidene', () => this.ta(BRENNBAALET, S.baal, SIER.tatt1));
        if (t === S.baal && this.klar.grav)
            gjor(GRAVHAUGEN, 6, 'Ta sidene', () => this.ta(GRAVHAUGEN, S.grav, SIER.tatt2));
        if (t === S.grav && s.jeg.y > this.toppen - 0.8)
            gjor(TOPPEN, 3, 'Ta sidene', () => {
                this.klar.haand = true;
                this.ta(TOPPEN, S.haand, SIER.tatt3, this.toppen);
            });
        if (t === S.rune && this.ringVunnet)
            gjor(STEINRINGEN, 3.4, 'Ta den siste sida', () => this.lukk());
        if (t >= S.bok) gjor(RUNESTEINEN, 2.8, 'Riss runer', () => s.vindu('runestein'));
        return l;
    }
    private slutten() {
        const { s } = this;
        this.siAlt(SIER.slutt);
        this.lonn(S.ferdig);
        this.belonn('boka', [['leirrune', 3]], HALDIS);
        const mangler = xpTil('trolldom', SLUTTNIVA) - (s.sp.xp.trolldom ?? 0);
        if (mangler > 0) this.om(2.5, () => s.gaXp('trolldom', mangler));
    }

    /* ---------- hvert bilde ---------- */
    private hoy: T.Mesh[] = [];
    private brede: T.Mesh[] = [];
    protected bygg() {
        const { s } = this,
            M = BOKMODELLER,
            sett = (navn: string, g: T.BufferGeometry, p: P, r = 0, y = 0) =>
                (this.m[navn] = this.mesh(g, p, r, y));
        sett('hytta', M.hytta(), HUSET, 0.25);
        sett('gryta', M.gryta(), GRYTA);
        sett('bord', M.bord(), BORDET);
        sett('bok', M.boka(), BORDET, 0.5, 0.94);
        sett('rune', runesteinform(2.5), RUNESTEINEN, -0.5);
        sett('baal', baalmodell(), BRENNBAALET);
        sett('haug', M.haugen(), GRAVHAUGEN, 0.4);
        sett('pult', M.pulten(), STEINRINGEN, 0.3);
        const ark = M.sidene();
        sett('ark1', ark, ved2(BRENNBAALET, 1.5, 0.9), 0.4);
        sett('ark2', ark, GRAVHAUGEN, 0.7, 1.3);
        sett('ark3', ark, TOPPEN, 1.1);
        sett('ark4', ark, STEINRINGEN, 0.3, 1.12);
        const hoye = [M.hoy1(), M.hoy2(), M.hoy3()],
            bred = M.bred();
        for (let i = 0; i < STEINER; i++) {
            const p = rundt(i),
                q = rundt(i + 0.5);
            this.hoy.push(this.mesh(hoye[i % 3], p, p.a));
            this.brede.push(this.mesh(bred, q, q.a));
        }
        for (const [p, r] of [
            [HYTTA, 15],
            [HUSET, 8],
            [RUNESTEINEN, 7],
            [KOMMER, 12],
            [BRENNBAALET, 14],
            [GRAVHAUGEN, 11],
            [STEINRINGEN, 18],
        ] as [P, number][])
            s.natur.rydd(p.x, p.z, r);
    }
    protected stegHer(dt: number) {
        const { m, s, t } = this;
        this.sidene(dt);
        this.ringen(dt);
        this.skriveren(dt);
        m.ark1.visible = t < S.baal;
        m.ark2.visible = t < S.grav;
        m.ark3.visible = t < S.haand;
        m.ark3.position.y = this.toppen;
        m.ark4.visible = t <= S.rune && !this.lukket;
        m.bok.visible = t >= S.ferdig || (t === S.haand && this.prater);
        // De brede steinene ligger under bakken til ringen lukker seg.
        this.lukker = klem(this.lukker + (this.lukket ? dt * 2.2 : -dt * 0.9), 0, 1);
        this.brede.forEach((b, i) => {
            const u = klem(this.lukker * 1.6 - (i % 5) * 0.12, 0, 1),
                y = bakke(b.position.x, b.position.z);
            b.visible = u > 0;
            b.position.y = y - 5 * (1 - u) * (1 - u);
            if (this.lukket && u > 0 && u < 1 && Math.random() < dt * 12)
                s.stov(b.position.x, y, b.position.z, 3);
        });
    }
    protected forlatt() {
        if (this.lukket) this.aapne();
    }
    protected hindre(): [P, number][] {
        return [
            [HUSET, 2.9],
            [BORDET, 0.8],
            [GRYTA, 0.8],
            [RUNESTEINEN, 0.7],
            ...(this.t < S.baal ? ([[BRENNBAALET, 1]] as [P, number][]) : []),
            [GRAVHAUGEN, 3.3],
            [STEINRINGEN, 1.1],
            ...Array.from({ length: STEINER }, (_, i): [P, number] => [rundt(i), 1]),
        ];
    }
}
