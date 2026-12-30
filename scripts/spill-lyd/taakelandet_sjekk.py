"""Leser notene uten å lage lyd: går taktene opp, og passer melodien til akkordene?

    python scripts/spill-lyd/taakelandet_sjekk.py mg.sf2

Skriver ut lange toner i melodien som gnisser mot akkorden. Noen skal gjøre det, men ingen skal være der ved et uhell.
"""
import taakelandet as t
import taakelandet_land as land

for navn, st in (t.STYKKER | land.STYKKER).items():
    for d, b in st.deler.items():
        assert len(b['ak'].split()) == 8 and len(b['kurve'].split()) == 8, (navn, d)
        for k, (takt, ak) in enumerate(zip(b['mel'].split('|'), t.ledd(b['ak']))):
            pos = 0
            for n, l in (x.split(':') for x in takt.split()):
                l = float(l)
                a = ak[min(len(ak) - 1, int(pos * len(ak) / st.takt + 1e-6))]
                kl = [t.klasse(x) for x in t.KLANG[a].split()]
                if n != '-' and l >= min(2, st.takt / 3 + .01):
                    x = t.T(n)[0] % 12
                    if x not in kl and any((x - c) % 12 in (1, 6, 11) for c in kl):
                        print(f'{navn}-{d} takt {k + 1}: {n} ({l:g}) over {a}')
                pos += l
            assert abs(pos - st.takt) < .01, (navn, d, k + 1, pos)
