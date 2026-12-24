import numpy as np
from boucle import TS, boucle

def pid(kp, ki=0, kd=0, gel=True):
    I, f, a = 0.0, None, kd / (kd + 2 * kp * TS)
    def loi(e):
        nonlocal I, f
        avant = e if f is None else f
        f = a * avant + (1 - a) * e  # écart filtré
        v = 600 + kp * e + I + kd * (f - avant) / TS
        bute = (v < 0) & (e < 0) | (v > 1200) & (e > 0)
        I = I + np.where(gel & bute, 0, ki * e * TS)
        return v
    return loi
if __name__ == "__main__":
    air = 20 + boucle(1, [-5] * 1440, pid(400, 100))
    print(f"PI : min {air.min():.2f} °C, 120 h : {air[-1, 0]:.2f} °C")
    for gel in (False, True):
        air = 20 + boucle(1, [0] * 864, pid(400, 100, gel=gel), depart=-8.0)
        print(f"gel {gel} : max {air.max():.2f} °C")
