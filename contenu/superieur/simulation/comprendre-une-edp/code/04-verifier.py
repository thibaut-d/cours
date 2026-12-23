from math import exp, pi, sin

alpha, L = 8e-7, 0.20
tau = L**2 / (alpha * pi**2)          # 1,41 h, en s

def bosse(x, t, duree):
    return 5 + 75 * x + 5 * sin(pi * x / L) * exp(-t / duree)

essais = {
    "A": lambda x, t: 20,
    "B": lambda x, t: 5 + 75 * x,
    "C": lambda x, t: bosse(x, t, tau),
    "D": lambda x, t: bosse(x, t, 2 * tau),
}
x, t, h, s = 0.05, 3600, 0.001, 1.0
for nom, T in essais.items():
    gauche = (T(x, t + s) - T(x, t - s)) / (2 * s)
    droite = alpha * (T(x - h, t) - 2 * T(x, t) + T(x + h, t)) / h**2
    print(f"{nom} : {3600 * gauche:z7.3f} {3600 * droite:z7.3f} °C/h")
