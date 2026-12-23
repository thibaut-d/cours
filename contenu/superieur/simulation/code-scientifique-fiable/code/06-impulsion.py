from scipy.integrate import solve_ivp


def pente(t, T, P):    # h, °C, W -> °C/h
    return (P - 40 * (T - 5)) * 3600 / 1.44e6


def tout(t, T):
    return pente(t, T, 600 if 6 <= t < 7 else 0)


s = solve_ivp(tout, (0, 10), [20])
print(s.success, f"{s.y[0, -1]:.2f} °C")
print(s.t.round(2))

T = [20]
for debut, fin, P in ((0, 6, 0), (6, 7, 600), (7, 10, 0)):
    T = solve_ivp(pente, (debut, fin), T, args=(P,)).y[:, -1]
print(f"{T[0]:.2f} °C")
