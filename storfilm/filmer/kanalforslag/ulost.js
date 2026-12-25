import { W, H, til, ell, P } from '/stiler/vlogg.js';
// Uløst: gammel kriminalfilm i svart og hvitt. Bare lys og skygge, ingen strek og ingen tegneserieøyne. Rødt er spor.
const S = '#08080a', LY = '#e9e6dd', RO = '#c8201c';
const fyll = (g, d, f) => { g.fillStyle = f; g.fill(P(d)); };
export function ulost(g, t) {
    let l = g.createLinearGradient(0, 0, W, 0); l.addColorStop(0, '#141416'); l.addColorStop(.45, '#55534f'); l.addColorStop(1, '#1b1b1d'); g.fillStyle = l; g.fillRect(0, 0, W, H);
    // lyset gjennom persiennene faller skrått over veggen
    g.save(); g.filter = 'blur(5px)'; for (let i = 0; i < 13; i++) { const y = -60 + i * 84; g.fillStyle = `rgba(236,230,214,${.62 - Math.abs(i - 5) * .05})`; g.beginPath(); g.moveTo(560, y); g.lineTo(1660, y - 150); g.lineTo(1660, y - 104); g.lineTo(560, y + 46); g.fill(); } g.restore();
    // stolpen med ordet, midt i lyset
    g.save(); g.filter = 'blur(14px)'; fyll(g, 'M1330,1080 L1344,250 L1440,150 L1560,240 L1590,1080 Z', 'rgba(0,0,0,.75)'); g.restore();
    const st = 'M1240,1080 L1250,220 L1352,110 L1470,214 L1486,1080 Z'; l = g.createLinearGradient(1240, 0, 1490, 0); l.addColorStop(0, '#f1ecdf'); l.addColorStop(.55, '#a8a297'); l.addColorStop(1, '#151517'); fyll(g, st, l);
    g.save(); g.clip(P(st)); for (let i = 0; i < 80; i++) { const x = 1240 + til(i) * 250, y = til(i + 50) * 1000 + 100; g.strokeStyle = `rgba(20,18,18,${.15 + til(i + 7) * .3})`; g.lineWidth = 1 + til(i + 3) * 4; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 6, y + 90, x - 8, y + 190, x + 3, y + 300); g.stroke(); }
    g.font = '118px Stencil'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'CROATOAN'].forEach((b, i) => { const y = 272 + i * 104; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(b, 1361, y + 5); g.fillStyle = '#17130f'; g.fillText(b, 1356, y); }); g.restore();
    // Vera i profil: en svart form med hatt og høy krage, og lys bare der lampa treffer
    const vera = 'M0,1080 L0,900 C80,800 210,760 300,742 L318,650 C262,600 236,520 240,430 L120,420 C96,410 98,392 122,386 L262,352 C276,250 330,176 450,170 C530,168 590,196 622,232 C650,262 664,300 668,336 L862,372 C884,380 880,402 858,404 L700,408 C704,436 700,454 712,478 L764,556 C770,568 764,576 746,580 L728,584 C734,600 744,606 742,620 C740,630 730,632 732,642 C738,654 726,668 716,672 C722,706 700,736 654,736 C620,736 596,730 580,726 L574,760 C680,780 800,860 850,1080 Z';
    fyll(g, vera, S);
    // lyset på ansiktet: pannen, nesa, haka og kanten på hatten
    fyll(g, 'M650,408 L698,408 C702,436 698,454 710,478 L762,556 C768,568 762,576 744,580 L726,584 C732,600 742,606 740,618 L700,622 C694,590 676,574 684,548 C672,500 650,452 650,408 Z', LY); fyll(g, 'M712,640 L730,642 C736,654 724,668 714,672 C720,706 698,734 654,734 C690,716 690,690 684,668 Z', LY);
    fyll(g, 'M700,618 L742,617 C742,630 732,632 732,642 L698,642 C688,634 688,624 700,618 Z', RO); g.fillStyle = S; g.fillRect(694, 627, 44, 4);
    fyll(g, 'M668,336 L862,372 C876,378 878,390 868,394 L640,348 Z', LY); fyll(g, 'M622,232 C650,262 664,300 666,334 L640,330 C642,296 636,262 622,232 Z', LY); fyll(g, 'M262,352 C400,372 540,360 668,336 L668,304 C540,330 400,342 266,322 Z', RO);
    // brillene blender. Øyet ser vi ikke.
    g.save(); g.translate(690, 476); g.rotate(.06); g.fillStyle = S; g.fill(ell(0, 0, 42, 46)); g.fillStyle = '#fffdf4'; g.fill(ell(3, 0, 32, 37)); g.fillStyle = S; g.beginPath(); g.moveTo(-14, 34); g.lineTo(10, -40); g.lineTo(20, -36); g.lineTo(-4, 40); g.fill(); g.fillRect(-190, -8, 156, 9); g.restore();
    // kragen og hånda med lupa
    fyll(g, 'M574,742 L650,880 L600,1080 L560,1080 L596,880 L548,770 Z', '#8b877e'); fyll(g, 'M850,1080 C860,960 900,880 960,820 L1034,870 C1000,940 990,1010 990,1080 Z', S); fyll(g, 'M960,820 L1034,870 L1020,896 L944,842 Z', LY);
    fyll(g, 'M952,808 C940,760 966,716 1010,694 C1040,680 1060,700 1052,716 L1022,742 L1076,724 C1096,720 1100,742 1086,750 L1064,760 C1082,762 1082,782 1066,788 C1074,800 1064,814 1050,814 C1052,840 1040,862 1032,872 Z', LY); g.strokeStyle = S; g.lineWidth = 4; g.stroke(P('M1022,742 L1000,762 M1064,760 L1026,774 M1066,788 L1030,798'));
    g.lineCap = 'round'; g.strokeStyle = S; g.lineWidth = 26; g.stroke(P('M1030,760 L1130,640')); g.lineWidth = 20; g.stroke(ell(1226, 540, 136)); g.save(); g.clip(ell(1226, 540, 126)); g.fillStyle = 'rgba(255,250,235,.28)'; g.fillRect(1080, 390, 300, 300); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(1120, 520); g.lineTo(1230, 400); g.lineTo(1262, 420); g.lineTo(1136, 560); g.fill(); g.restore();
    // røyken fra lampa er støv, og filmen har korn og riper
    for (let i = 0; i < 26000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)'; g.fillRect(til(i) * W, til(i + .37) * H, 2.6, 2.6); } g.fillStyle = 'rgba(255,255,255,.16)'; for (const x of [412, 1130, 1742]) g.fillRect(x, 0, 2, H);
    l = g.createRadialGradient(1050, 500, 420, 960, 540, 1180); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = l; g.fillRect(0, 0, W, H);
    g.fillStyle = LY; g.textAlign = 'right'; g.font = '104px Stencil'; g.fillText('ULØST', 1860, 880); g.fillStyle = RO; g.font = '42px Stencil'; g.fillText('ROANOKE, 1590', 1858, 982);
}
