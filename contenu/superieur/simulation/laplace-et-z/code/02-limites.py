import numpy as np
from scipy.integrate import solve_ivp

def frapper(acc, y0, v0, t0=0):
    t = np.linspace(t0, t0 + 12, 12001)
    f = lambda t, u: [u[1], acc(t, u[0]) - 2 * u[1]]
    s = solve_ivp(f, (t0, t0 + 12), [y0, v0], t_eval=t, rtol=1e-9, atol=1e-10)
    return s.y[0]

lame = lambda t, y: 50 * y - 2 * y**3
for v in (-1, -40):  # cm/s
    y = frapper(lame, 5, v)
    print(f"{v:4} cm/s : {y[160] - 5:.5f} cm ; fin {y[-1]:.2f} cm")

mou = lambda t, y: -(100 - 4 * t) * y
for t0 in (0, 10):  # s
    y = frapper(mou, 0, 100, t0)
    print(f"{t0:3} s : {y[:1000].max():.1f} cm")
