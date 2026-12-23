import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq

def vol(angle, v0, k=0.01326):
    def f(t, u):
        v = np.hypot(u[2], u[3])
        return [u[2], u[3], -k * v * u[2], -9.81 - k * v * u[3]]
    plans = [lambda t, u: u[0] - 9.15, lambda t, u: u[0] - 20]
    plans[1].terminal = True
    a = np.radians(angle)
    depart = [0, 0.11, v0 * np.cos(a), v0 * np.sin(a)]
    s = solve_ivp(f, (0, 5), depart, events=plans, rtol=1e-8, atol=1e-10)
    return s.y_events[0][0][1], s.y_events[1][0][1]

for v0 in range(20, 28):
    bas = round(brentq(lambda q: vol(q, v0)[0] - 2.11, 10, 45), 2)
    haut = round(brentq(lambda q: vol(q, v0)[1] - 2.33, 10, 45), 2)
    print(f"{v0} m/s   {bas:.2f}°   {haut:.2f}°   {haut - bas:5.2f}°")
