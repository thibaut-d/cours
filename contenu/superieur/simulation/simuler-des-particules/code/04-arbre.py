import numpy as np

def planter(p, coin, cote):     # p : points x + iy
    if len(p) == 1:
        return 1, p[0], cote, []
    c = cote / 2
    m = coin + (1 + 1j) * c
    quart = (p.real >= m.real) + 2 * (p.imag >= m.imag)
    fils = [planter(p[quart == q], coin + (q % 2 + q // 2 * 1j) * c, c)
            for q in range(4) if (quart == q).any()]
    return len(p), p.mean(), cote, fils

def tirer(x, noeud, theta):     # attraction, nombre de termes
    masse, centre, cote, fils = noeud
    d = abs(centre - x)
    if d == 0 and not fils:
        return 0, 0
    if not fils or cote < theta * d:
        return masse * (centre - x) / d**3, 1
    f, c = zip(*(tirer(x, a, theta) for a in fils))
    return sum(f), sum(c)

essais = [(1000, t) for t in (0, 0.3, 0.5, 1)]
for n, theta in essais + [(4000, 0.5), (16000, 0.5)]:
    p = np.random.default_rng(2026).uniform(0, 1, (n, 2)) @ [1, 1j]
    arbre = planter(p, 0j, 1.0)
    ecart, termes = [], 0
    for x in p[:200]:
        e = p[p != x] - x
        vraie = (e / abs(e)**3).sum()
        f, c = tirer(x, arbre, theta)
        ecart.append(100 * abs(f / vraie - 1))
        termes += c / 200
    print(f"{n:5} {theta:.1f} {termes:4.0f} {np.median(ecart):5.2f} %")
