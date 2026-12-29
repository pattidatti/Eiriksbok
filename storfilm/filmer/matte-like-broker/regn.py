"""Regner ut hvert tall i «Like store brøker». Stopper hvis noe er feil. 12 ruter er ett brød."""
from fractions import Fraction as B
like = [((1, 2), (2, 4)), ((1, 2), (3, 6)), ((2, 3), (8, 12)), ((6, 12), (1, 2)), ((3, 4), (6, 8)), ((3, 4), (9, 12))]
for a, b in like:
    assert B(*a) == B(*b); print(f'{a[0]}/{a[1]} = {b[0]}/{b[1]} = {B(*a) * 12} ruter')
for (t, n), k in (((1, 2), 2), ((1, 2), 3), ((2, 3), 4), ((3, 4), 2), ((3, 4), 3)):
    assert B(t * k, n * k) == B(t, n); print(f'({t} * {k})/({n} * {k}) = {t * k}/{n * k}')
for (t, n), k in (((8, 12), 4), ((6, 12), 6)):
    assert t % k == n % k == 0 and B(t // k, n // k) == B(t, n); print(f'({t} : {k})/({n} : {k}) = {t // k}/{n // k}')
assert B(2, 12) < B(2, 3) and B(2, 12) * 12 == 2; print('2/12 = 2 ruter, 2/3 = 8 ruter')
assert (3 + 4, 4 + 4) == (7, 8) and B(7, 8) - B(3, 4) == B(1, 8); print('7/8 - 3/4 = 1/8 = 1,5 ruter')
