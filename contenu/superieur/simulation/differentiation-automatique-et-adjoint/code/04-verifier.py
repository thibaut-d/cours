import random
a = [5] * 7 + [20] * 17                       # c/kW², dès 22 h

def simuler(P):                               # avec une fenêtre entrouverte
    T = [20.0]
    for p in P:
        T.append(0.9 * T[-1] + 0.5 + 2.5 * p - 0.01 * (T[-1] - 5)**1.5)
    return T, sum(u * p * p for u, p in zip(a, P)) + sum(4 * (t - 20)**2 for t in T[1:])

def pente(P, d, fuite):                       # somme des g[k] * d[k]
    T, s, mu = simuler(P)[0], 0.0, 0.0
    for k in reversed(range(24)):
        mu = 8 * (T[k + 1] - 20) + (0.9 - fuite * (T[k + 1] - 5)**0.5) * mu
        s += (2 * a[k] * P[k] + 2.5 * mu) * d[k]
    return s

random.seed(2026)
P, d = [0.4] * 24, [random.uniform(-1, 1) for k in range(24)]
f = lambda s: simuler([p + s * q for p, q in zip(P, d)])[1]
for h in (0.1, 0.01, 0.001):
    D = (f(h) - f(-h)) / (2 * h)
    print(f"h = {h:5} : juste {abs(D - pente(P, d, 0.015)):.6f}, faux {abs(D - pente(P, d, 0)):.1f}")
h = 1e-12
print("h = 1e-12 : juste > 0.00001 ?", abs((f(h) - f(-h)) / (2 * h) - pente(P, d, 0.015)) > 1e-5)
