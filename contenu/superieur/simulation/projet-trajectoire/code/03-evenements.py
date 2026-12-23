import numpy as np
from scipy.integrate import solve_ivp

def vol(angle, v0, k):
    def f(t, u):
        v = np.hypot(u[2], u[3])
        return [u[2], u[3], -k * v * u[2], -9.81 - k * v * u[3]]
    mur = lambda t, u: u[0] - 9.15
    but = lambda t, u: u[0] - 20
    but.terminal = True
    a = np.radians(angle)
    depart = [0, 0.11, v0 * np.cos(a), v0 * np.sin(a)]
    s = solve_ivp(f, (0, 5), depart, events=(mur, but), rtol=1e-8, atol=1e-10)
    return s.y_events[0][0][1], s.y_events[1][0][1], s.t_events[1][0]

for k in (0, 0.01326):
    m, b, t = vol(20, 25, k)
    print(f"{k:<7} {m:.4f} m   {b:.4f} m   {t:.3f} s")
