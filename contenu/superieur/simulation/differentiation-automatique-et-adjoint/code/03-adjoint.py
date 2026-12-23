a = [5] * 7 + [20] * 17                       # c/kW², dès 22 h

def simuler(P):
    T = [20.0]
    for p in P:
        T.append(0.9 * T[-1] + 0.5 + 2.5 * p)
    return T, sum(u * p * p for u, p in zip(a, P)) + sum(4 * (t - 20)**2 for t in T[1:])

def gradient(P):
    T, g, mu = simuler(P)[0], [0.0] * 24, 0.0
    for k in reversed(range(24)):             # on remonte le temps
        mu = 8 * (T[k + 1] - 20) + 0.9 * mu
        g[k] = 2 * a[k] * P[k] + 2.5 * mu
    return g

P, h = [0.4] * 24, 1e-6
f, g = simuler(P)[1], gradient(P)
print(f"f = {f:.1f} c ; heures 0, 6, 9, 23 :", *(f"{g[k]:.1f}" for k in (0, 6, 9, 23)), "c/kW")
D = [(simuler(P[:k] + [P[k] + h] + P[k + 1:])[1] - f) / h for k in range(24)]
print("25 simulations : écart < 0.01 c/kW ?", max(abs(x - y) for x, y in zip(D, g)) < 0.01)
