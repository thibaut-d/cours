import numpy as np
from scipy.integrate import solve_ivp

# x : force (N) ; h, y : position (m) ; du : largeur d'un petit coup (s)
du = 0.0001
t = du * np.arange(20000)
b = np.sqrt(99)
h = np.exp(-t) * np.sin(b * t) / b
x = np.where(np.arange(20000) < 3000, 2.0, 0.0)
y = du * np.convolve(x, h)[:len(t)]

def f(t, u):
    force = 2.0 if t < 0.3 else 0.0
    return [u[1], force - 2 * u[1] - 100 * u[0]]

s = solve_ivp(f, (0, 2), [0, 0], t_eval=t, max_step=0.001)
for i in (1000, 3000, 6000, 9000, 15000):
    print(f"{t[i]:.1f} s : {100 * y[i]:z6.2f}  {100 * s.y[0, i]:z6.2f} cm")
