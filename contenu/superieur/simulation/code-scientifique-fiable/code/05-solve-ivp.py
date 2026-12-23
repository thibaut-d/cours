from math import exp

from scipy.integrate import solve_ivp


def pente(t, T):    # h, °C -> °C/h
    return -40 * (T - 5) * 3600 / 1.44e6


exact = 5 + 15 * exp(-1)
for rtol, atol in ((1e-3, 1e-6), (1e-6, 1e-9), (1e-9, 1e-12)):
    s = solve_ivp(pente, (0, 10), [20], rtol=rtol, atol=atol)
    T = s.y[0, -1]
    print(f"{rtol:.0e}  {T:.4f} °C  {abs(T - exact):.0e} °C")
