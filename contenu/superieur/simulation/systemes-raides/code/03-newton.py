K = 0.9 * 5.67e-8 * 1 / 4000  # rayonnement / capacite

def f(T):   # pente, en K/s
    return -K * (T**4 - 293**4)

def df(T):  # dérivée de f, en 1/s
    return -4 * K * T**3

u, h = 800.0, 300.0  # K, s
print(f"explicite : {u + h * f(u):.0f} K")
v = u  # premier essai : l'état connu
for n in range(1, 11):
    F = v - u - h * f(v)
    s = -F / (1 - h * df(v))
    v = v + s
    print(n, f"{v:.4f} K, correction {s:.4f}")
    if abs(s) < 0.001:
        break
