import numpy as np
v, Co = 343, 0.7
def pas(p, q, a, S):
    P = np.pad(p, 1, mode='reflect')
    voisins = P[2:, 1:-1] + P[:-2, 1:-1] + P[1:-1, 2:] + P[1:-1, :-2]
    return (2*p - (1 - a)*q + Co**2 * (voisins - 4*p + S)) / (1 + a)
def niveau(panneaux, f, m):             # m : cases par mètre
    a, p, q, S = np.zeros((4, 6*m + 1, 4*m + 1))
    a[[0, -1]] += Co/39; a[:, [0, -1]] += Co/39     # quatre murs
    if 'A' in panneaux: a[0, :2*m + 1] += Co/3 - Co/39
    if 'B' in panneaux: a[-1, 2*m:] += Co/3 - Co/39
    somme, n = 0, 49 * m                # 100 ms
    for u in f * np.arange(n) * Co/(m*v) - 3:
        S[m, m] = 10 * np.exp(-u**2) * np.sin(2*np.pi*u)
        p, q = pas(p, q, a, S), p
        somme += (p[4*m:5*m + 1:m//2, 5*m//2:7*m//2 + 1:m//2]**2).mean()
    return 10 * np.log10(somme / n / 2e-5**2)
for f, m in (125, 10), (250, 10), (500, 20):
    vide = niveau('', f, m)
    print(f, f"{vide:.1f} dB", *(f"{vide - niveau(c, f, m):.2f}" for c in ('A', 'B', 'AB')))
